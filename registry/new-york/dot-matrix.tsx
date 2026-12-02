"use client";

import { cn } from "cn";
import type { ComponentProps } from "react";
import { useCallback, useEffect, useRef } from "react";

import {
  FULLSCREEN_QUAD_VERTEX_SHADER,
  getSurfaceContainerClass,
  mountShaderSurface,
  resolveSurfaceColors,
  SIMPLEX_NOISE_GLSL,
} from "./shader-surface";
import type { MotionSurface, RgbTuple } from "./shader-surface";

export interface DotMatrixProps extends ComponentProps<"div"> {
  /** Monochrome surface mode: follows the site theme or locks light/dark. */
  surface?: MotionSurface;
  /** Optional CSS color override for resting grid dots (defaults to --border). */
  baseColor?: string;
  /** Optional CSS color override for wave and cursor pulse dots (defaults to --foreground). */
  pulseColor?: string;
  /** Grid spacing between dot centers in CSS pixels. */
  spacing?: number;
  /** Maximum dot radius fraction relative to half-cell size. */
  dotScale?: number;
  /** Simplex elevation wave speed multiplier. */
  speed?: number;
  /** Enable damped radial cursor pulse across nearby dots. */
  interactive?: boolean;
}

const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_dpr;
  uniform float u_time;
  uniform float u_spacing;
  uniform float u_dotScale;
  uniform vec2 u_pointer;
  uniform float u_interactive;
  uniform vec3 u_baseDot;
  uniform vec3 u_pulseDot;

  ${SIMPLEX_NOISE_GLSL}

  void main() {
    float cellPx = max(6.0, u_spacing * u_dpr);
    vec2 cellId = floor(gl_FragCoord.xy / cellPx);
    vec2 cellCenter = (cellId + 0.5) * cellPx;
    vec2 local = gl_FragCoord.xy - cellCenter;

    vec2 sampleUv = cellCenter / max(u_resolution.y, 1.0);
    float n = snoise(vec3(sampleUv * 2.35, u_time));
    float wave = clamp(0.5 + 0.5 * n, 0.0, 1.0);

    vec2 cellNorm = cellCenter / max(u_resolution, vec2(1.0));
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 delta = (cellNorm - u_pointer) * vec2(aspect, 1.0);
    float pulse = exp(-dot(delta, delta) * 16.0) * u_interactive;

    float radius = cellPx * 0.5 * u_dotScale * (0.4 + 0.65 * wave + 0.58 * pulse);
    float dist = length(local);
    float aa = 0.85 * u_dpr;
    float alpha = (1.0 - smoothstep(radius - aa, radius + aa, dist))
      * clamp(0.28 + 0.52 * wave + 0.45 * pulse, 0.0, 1.0);

    vec3 dotColor = mix(u_baseDot, u_pulseDot, clamp(wave * 0.55 + pulse * 0.9, 0.0, 1.0));
    gl_FragColor = vec4(dotColor * alpha, alpha);
  }
`;

/**
 * WebGL SDF anti-aliased dot-matrix background modulated by 3D Simplex wave
 * ripples and a damped radial cursor pulse in monochrome theme tokens.
 */
export const DotMatrix = ({
  surface = "auto",
  baseColor,
  pulseColor,
  spacing = 26,
  dotScale = 0.34,
  speed = 0.35,
  interactive = true,
  className,
  children,
  ...props
}: DotMatrixProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const resolvedColorsRef = useRef<{ base: RgbTuple; pulse: RgbTuple }>({
    base: [0.89, 0.89, 0.91],
    pulse: [0.11, 0.11, 0.12],
  });
  const paramsRef = useRef({
    baseColor,
    dotScale,
    interactive,
    pulseColor,
    spacing,
    speed,
    surface,
  });
  const redrawRef = useRef<(() => void) | null>(null);

  const syncColors = useCallback(() => {
    const host = canvasRef.current?.parentElement ?? null;
    const palette = resolveSurfaceColors(host, paramsRef.current.surface, {
      border: paramsRef.current.baseColor,
      foreground: paramsRef.current.pulseColor,
    });
    resolvedColorsRef.current = {
      base: palette.border,
      pulse: palette.foreground,
    };
  }, []);

  useEffect(() => {
    paramsRef.current = {
      baseColor,
      dotScale,
      interactive,
      pulseColor,
      spacing,
      speed,
      surface,
    };
    syncColors();
    redrawRef.current?.();
  }, [
    syncColors,
    surface,
    baseColor,
    pulseColor,
    spacing,
    dotScale,
    speed,
    interactive,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    syncColors();

    let uResolution: WebGLUniformLocation | null = null;
    let uDpr: WebGLUniformLocation | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uSpacing: WebGLUniformLocation | null = null;
    let uDotScale: WebGLUniformLocation | null = null;
    let uPointer: WebGLUniformLocation | null = null;
    let uInteractive: WebGLUniformLocation | null = null;
    let uBaseDot: WebGLUniformLocation | null = null;
    let uPulseDot: WebGLUniformLocation | null = null;

    return mountShaderSurface({
      canvas,
      fragmentShader: FRAGMENT_SHADER,
      getSpeed: () => paramsRef.current.speed,
      isInteractive: () => paramsRef.current.interactive,
      onDraw: ({
        elapsed,
        gl,
        pointerStrength,
        pointerX,
        pointerY,
        prefersReduced,
      }) => {
        const { current } = paramsRef;
        const { base, pulse } = resolvedColorsRef.current;

        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform3f(uBaseDot, base[0], base[1], base[2]);
        gl.uniform3f(uPulseDot, pulse[0], pulse[1], pulse[2]);
        gl.uniform1f(uSpacing, current.spacing);
        gl.uniform1f(uDotScale, current.dotScale);
        gl.uniform1f(
          uInteractive,
          !prefersReduced && current.interactive ? pointerStrength : 0
        );
        gl.uniform1f(uTime, elapsed);
        gl.uniform2f(uPointer, pointerX, pointerY);
      },
      onInit: (gl, program) => {
        uResolution = gl.getUniformLocation(program, "u_resolution");
        uDpr = gl.getUniformLocation(program, "u_dpr");
        uTime = gl.getUniformLocation(program, "u_time");
        uSpacing = gl.getUniformLocation(program, "u_spacing");
        uDotScale = gl.getUniformLocation(program, "u_dotScale");
        uPointer = gl.getUniformLocation(program, "u_pointer");
        uInteractive = gl.getUniformLocation(program, "u_interactive");
        uBaseDot = gl.getUniformLocation(program, "u_baseDot");
        uPulseDot = gl.getUniformLocation(program, "u_pulseDot");
      },
      onResize: ({ dpr, gl, height, width }) => {
        gl.uniform2f(uResolution, width, height);
        gl.uniform1f(uDpr, dpr);
      },
      onThemeChange: syncColors,
      pointerDamping: 0.08,
      registerRedraw: (fn) => {
        redrawRef.current = fn;
      },
      vertexShader: FULLSCREEN_QUAD_VERTEX_SHADER,
    });
  }, [syncColors]);

  return (
    <div
      data-slot="dot-matrix"
      data-surface={surface}
      className={cn(
        "relative overflow-hidden",
        getSurfaceContainerClass(surface),
        className
      )}
      {...props}
    >
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
      />
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};
