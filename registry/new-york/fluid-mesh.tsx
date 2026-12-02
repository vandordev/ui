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

export interface FluidMeshProps extends ComponentProps<"div"> {
  /** Monochrome surface mode: follows the site theme or locks light/dark. */
  surface?: MotionSurface;
  /** Optional CSS color override for the base surface tone. */
  baseColor?: string;
  /** Optional CSS color override for mid-tone silk folds. */
  secondaryColor?: string;
  /** Optional CSS color override for ridge highlights. */
  primaryColor?: string;
  /** Animation drift speed multiplier. */
  speed?: number;
  /** Spatial frequency of the warped noise folds. */
  scale?: number;
  /** Blend intensity from 0 to 1. */
  intensity?: number;
  /** Enable damped cursor warp across the mesh. */
  interactive?: boolean;
}

const FRAGMENT_SHADER = `
  precision highp float;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_scale;
  uniform float u_intensity;
  uniform vec2 u_pointer;
  uniform float u_interactive;
  uniform vec3 u_baseColor;
  uniform vec3 u_secondaryColor;
  uniform vec3 u_primaryColor;

  ${SIMPLEX_NOISE_GLSL}

  float fbm(vec3 p) {
    float v = 0.0;
    v += 0.62 * snoise(p);
    v += 0.28 * snoise(p * 2.05 + vec3(4.1, 1.7, 2.3));
    return v;
  }

  void main() {
    vec2 uv = gl_FragCoord.xy / max(u_resolution, vec2(1.0));
    float aspect = u_resolution.x / max(u_resolution.y, 1.0);
    vec2 p = vec2((uv.x - 0.5) * aspect, uv.y - 0.5) * u_scale;
    p += (u_pointer - 0.5) * 0.45 * u_interactive;

    vec2 q = vec2(
      fbm(vec3(p, u_time)),
      fbm(vec3(p + vec2(3.4, 1.9), u_time * 0.85))
    );

    vec2 r = vec2(
      fbm(vec3(p + 1.35 * q + vec2(1.7, 9.2), u_time * 0.72)),
      fbm(vec3(p + 1.35 * q + vec2(8.3, 2.8), u_time * 0.65))
    );

    float fold = clamp(0.5 + 0.5 * fbm(vec3(p + 1.45 * r, u_time * 0.5)), 0.0, 1.0);
    float ridge = smoothstep(0.32, 0.88, clamp(length(r) * 0.75, 0.0, 1.0));

    vec3 color = mix(u_baseColor, u_secondaryColor, smoothstep(0.18, 0.82, fold) * u_intensity);
    color = mix(color, u_primaryColor, ridge * 0.48 * u_intensity);

    float vignette = 1.0 - smoothstep(0.45, 1.25, length(uv - 0.5) * 1.45);
    color = mix(u_baseColor, color, 0.6 + 0.4 * vignette);

    float dither = (fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453) - 0.5) / 255.0;
    gl_FragColor = vec4(clamp(color + dither, 0.0, 1.0), 1.0);
  }
`;

/**
 * WebGL domain-warped Simplex fluid mesh background producing slow atmospheric
 * monochrome silk folds with screen-space dithering and reduced-motion support.
 */
export const FluidMesh = ({
  surface = "auto",
  baseColor,
  secondaryColor,
  primaryColor,
  speed = 0.08,
  scale = 1.3,
  intensity = 0.75,
  interactive = true,
  className,
  children,
  ...props
}: FluidMeshProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const resolvedColorsRef = useRef<{
    base: RgbTuple;
    primary: RgbTuple;
    secondary: RgbTuple;
  }>({
    base: [0.98, 0.98, 0.99],
    primary: [0.37, 0.39, 0.42],
    secondary: [0.89, 0.89, 0.91],
  });
  const paramsRef = useRef({
    baseColor,
    intensity,
    interactive,
    primaryColor,
    scale,
    secondaryColor,
    speed,
    surface,
  });
  const redrawRef = useRef<(() => void) | null>(null);

  const syncColors = useCallback(() => {
    const host = canvasRef.current?.parentElement ?? null;
    const palette = resolveSurfaceColors(host, paramsRef.current.surface, {
      background: paramsRef.current.baseColor,
      border: paramsRef.current.secondaryColor,
      mid: paramsRef.current.primaryColor,
    });
    resolvedColorsRef.current = {
      base: palette.background,
      primary: palette.mid,
      secondary: palette.border,
    };
  }, []);

  useEffect(() => {
    paramsRef.current = {
      baseColor,
      intensity,
      interactive,
      primaryColor,
      scale,
      secondaryColor,
      speed,
      surface,
    };
    syncColors();
    redrawRef.current?.();
  }, [
    syncColors,
    surface,
    baseColor,
    secondaryColor,
    primaryColor,
    speed,
    scale,
    intensity,
    interactive,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    syncColors();

    let uResolution: WebGLUniformLocation | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uScale: WebGLUniformLocation | null = null;
    let uIntensity: WebGLUniformLocation | null = null;
    let uPointer: WebGLUniformLocation | null = null;
    let uInteractive: WebGLUniformLocation | null = null;
    let uBaseColor: WebGLUniformLocation | null = null;
    let uSecondaryColor: WebGLUniformLocation | null = null;
    let uPrimaryColor: WebGLUniformLocation | null = null;

    return mountShaderSurface({
      canvas,
      fragmentShader: FRAGMENT_SHADER,
      getSpeed: () => paramsRef.current.speed,
      isInteractive: () => paramsRef.current.interactive,
      maxDpr: 1,
      onDraw: ({ elapsed, gl, pointerX, pointerY, prefersReduced }) => {
        const { current } = paramsRef;
        const { base, primary, secondary } = resolvedColorsRef.current;

        gl.uniform3f(uBaseColor, base[0], base[1], base[2]);
        gl.uniform3f(uSecondaryColor, secondary[0], secondary[1], secondary[2]);
        gl.uniform3f(uPrimaryColor, primary[0], primary[1], primary[2]);
        gl.uniform1f(uScale, current.scale);
        gl.uniform1f(uIntensity, current.intensity);
        gl.uniform1f(
          uInteractive,
          !prefersReduced && current.interactive ? 1 : 0
        );
        gl.uniform1f(uTime, elapsed);
        gl.uniform2f(uPointer, pointerX, pointerY);
      },
      onInit: (gl, program) => {
        uResolution = gl.getUniformLocation(program, "u_resolution");
        uTime = gl.getUniformLocation(program, "u_time");
        uScale = gl.getUniformLocation(program, "u_scale");
        uIntensity = gl.getUniformLocation(program, "u_intensity");
        uPointer = gl.getUniformLocation(program, "u_pointer");
        uInteractive = gl.getUniformLocation(program, "u_interactive");
        uBaseColor = gl.getUniformLocation(program, "u_baseColor");
        uSecondaryColor = gl.getUniformLocation(program, "u_secondaryColor");
        uPrimaryColor = gl.getUniformLocation(program, "u_primaryColor");
      },
      onResize: ({ gl, height, width }) => {
        gl.uniform2f(uResolution, width, height);
      },
      onThemeChange: syncColors,
      pointerDamping: 0.04,
      registerRedraw: (fn) => {
        redrawRef.current = fn;
      },
      vertexShader: FULLSCREEN_QUAD_VERTEX_SHADER,
    });
  }, [syncColors]);

  return (
    <div
      data-slot="fluid-mesh"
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
