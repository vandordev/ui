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

export interface SimplexTopoProps extends ComponentProps<"div"> {
  /** Monochrome surface mode: follows the site theme or locks light/dark. */
  surface?: MotionSurface;
  /** Optional CSS color override for contour lines (defaults to --muted-foreground). */
  lineColor?: string;
  /** Contour line opacity from 0 to 1. */
  opacity?: number;
  /** Animation speed multiplier (higher drifts faster). */
  speed?: number;
  /** Spatial zoom of the contour field (lower creates larger loops). */
  scale?: number;
  /** Number of elevation contour rings. */
  lines?: number;
  /** Anti-aliased contour line thickness in pixels. */
  lineWidth?: number;
  /** Enable damped cursor warp across the elevation field. */
  interactive?: boolean;
  /** Canvas positioning mode within a section or fixed to viewport. */
  position?: "absolute" | "fixed";
}

const GLOBAL_TIME_ORIGIN =
  typeof performance === "undefined" ? 0 : performance.now();

const FRAGMENT_SHADER = `
  #extension GL_OES_standard_derivatives : enable
  precision highp float;

  uniform vec2 u_canvasOffset;
  uniform float u_viewportHeight;
  uniform float u_time;
  uniform float u_scroll;
  uniform float u_scale;
  uniform float u_lines;
  uniform float u_lineWidth;
  uniform float u_opacity;
  uniform vec2 u_pointer;
  uniform float u_interactive;
  uniform vec3 u_lineColor;

  ${SIMPLEX_NOISE_GLSL}

  void main() {
    vec2 screenFrag = gl_FragCoord.xy + u_canvasOffset;
    vec2 uv = screenFrag / max(u_viewportHeight, 1.0);
    uv.y -= u_scroll * 0.00035;
    uv += (u_pointer - 0.5) * 0.22 * u_interactive;

    float n = snoise(vec3(uv * u_scale, u_time));
    n += 0.22 * snoise(vec3(uv * u_scale * 2.0 + 3.7, u_time * 0.7));

    float v = n * u_lines;
    #ifdef GL_OES_standard_derivatives
      float aa = max(fwidth(v), 0.0001);
    #else
      float aa = max(0.035 * u_lines, 0.0001);
    #endif

    float dist = abs(fract(v - 0.5) - 0.5) / aa;
    float alpha = (1.0 - smoothstep(0.0, u_lineWidth, dist)) * u_opacity;

    gl_FragColor = vec4(u_lineColor * alpha, alpha);
  }
`;

/**
 * WebGL 3D Simplex noise topographic contour background adapted to Vandor UI's
 * monochrome theme tokens with derivative anti-aliasing and reduced-motion support.
 */
export const SimplexTopo = ({
  surface = "auto",
  lineColor,
  opacity = 0.28,
  speed = 0.05,
  scale = 1.15,
  lines = 7.5,
  lineWidth = 1.2,
  interactive = true,
  position = "absolute",
  className,
  children,
  ...props
}: SimplexTopoProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const resolvedColorRef = useRef<RgbTuple>([0.37, 0.39, 0.42]);
  const paramsRef = useRef({
    interactive,
    lineColor,
    lineWidth,
    lines,
    opacity,
    scale,
    speed,
    surface,
  });
  const redrawRef = useRef<(() => void) | null>(null);

  const syncColors = useCallback(() => {
    const host = canvasRef.current?.parentElement ?? null;
    const palette = resolveSurfaceColors(host, paramsRef.current.surface, {
      mid: paramsRef.current.lineColor,
    });
    resolvedColorRef.current = palette.mid;
  }, []);

  useEffect(() => {
    paramsRef.current = {
      interactive,
      lineColor,
      lineWidth,
      lines,
      opacity,
      scale,
      speed,
      surface,
    };
    syncColors();
    redrawRef.current?.();
  }, [
    syncColors,
    surface,
    lineColor,
    opacity,
    speed,
    scale,
    lines,
    lineWidth,
    interactive,
  ]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) {
      return;
    }

    syncColors();

    let uCanvasOffset: WebGLUniformLocation | null = null;
    let uViewportHeight: WebGLUniformLocation | null = null;
    let uTime: WebGLUniformLocation | null = null;
    let uScroll: WebGLUniformLocation | null = null;
    let uScale: WebGLUniformLocation | null = null;
    let uLines: WebGLUniformLocation | null = null;
    let uLineWidth: WebGLUniformLocation | null = null;
    let uOpacity: WebGLUniformLocation | null = null;
    let uPointer: WebGLUniformLocation | null = null;
    let uInteractive: WebGLUniformLocation | null = null;
    let uLineColor: WebGLUniformLocation | null = null;
    let cachedRect: DOMRect | null = null;
    const invalidateRect = () => {
      cachedRect = null;
    };

    if (position === "absolute") {
      window.addEventListener("scroll", invalidateRect, {
        capture: true,
        passive: true,
      });
    }

    const unmount = mountShaderSurface({
      canvas,
      extensions: ["OES_standard_derivatives"],
      fragmentShader: FRAGMENT_SHADER,
      getSpeed: () => paramsRef.current.speed,
      initialTimeOrigin: GLOBAL_TIME_ORIGIN,
      isInteractive: () => paramsRef.current.interactive,
      onDraw: ({ dpr, elapsed, gl, pointerX, pointerY, prefersReduced }) => {
        const { current } = paramsRef;
        if (position === "absolute") {
          cachedRect ??= canvas.getBoundingClientRect();
          gl.uniform2f(
            uCanvasOffset,
            cachedRect.left * dpr,
            (window.innerHeight - cachedRect.bottom) * dpr
          );
        } else {
          gl.uniform2f(uCanvasOffset, 0, 0);
        }

        const [r, g, b] = resolvedColorRef.current;
        gl.clearColor(0, 0, 0, 0);
        gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform1f(uTime, elapsed);
        gl.uniform1f(uScroll, prefersReduced ? 0 : window.scrollY);
        gl.uniform1f(uScale, current.scale);
        gl.uniform1f(uLines, current.lines);
        gl.uniform1f(uLineWidth, current.lineWidth);
        gl.uniform1f(uOpacity, current.opacity);
        gl.uniform1f(
          uInteractive,
          !prefersReduced && current.interactive ? 1 : 0
        );
        gl.uniform3f(uLineColor, r, g, b);
        gl.uniform2f(uPointer, pointerX, pointerY);
      },
      onInit: (gl, program) => {
        uCanvasOffset = gl.getUniformLocation(program, "u_canvasOffset");
        uViewportHeight = gl.getUniformLocation(program, "u_viewportHeight");
        uTime = gl.getUniformLocation(program, "u_time");
        uScroll = gl.getUniformLocation(program, "u_scroll");
        uScale = gl.getUniformLocation(program, "u_scale");
        uLines = gl.getUniformLocation(program, "u_lines");
        uLineWidth = gl.getUniformLocation(program, "u_lineWidth");
        uOpacity = gl.getUniformLocation(program, "u_opacity");
        uPointer = gl.getUniformLocation(program, "u_pointer");
        uInteractive = gl.getUniformLocation(program, "u_interactive");
        uLineColor = gl.getUniformLocation(program, "u_lineColor");
      },
      onResize: ({ dpr, gl }) => {
        invalidateRect();
        gl.uniform1f(uViewportHeight, Math.max(1, window.innerHeight * dpr));
      },
      onThemeChange: syncColors,
      pointerDamping: 0.05,
      position,
      registerRedraw: (fn) => {
        redrawRef.current = fn;
      },
      vertexShader: FULLSCREEN_QUAD_VERTEX_SHADER,
    });

    return () => {
      if (position === "absolute") {
        window.removeEventListener("scroll", invalidateRect, {
          capture: true,
        });
      }
      unmount();
    };
  }, [position, syncColors]);

  const positionClass =
    position === "fixed" ? "fixed inset-0 z-0" : "absolute inset-0 z-0";

  return (
    <div
      data-slot="simplex-topo"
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
        className={cn("pointer-events-none h-full w-full", positionClass)}
      />
      <div className="relative z-10 h-full w-full">{children}</div>
    </div>
  );
};
