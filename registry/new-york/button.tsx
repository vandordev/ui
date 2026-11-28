"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import { useRender } from "@base-ui/react/use-render";
import { cva } from "class-variance-authority";
import type { VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { motion, useReducedMotion } from "motion/react";
import type { HTMLMotionProps } from "motion/react";
import type * as React from "react";
import { cloneElement, isValidElement } from "react";

import { LoadingArc } from "./loading-arc";
import { motionTokens } from "./motion-tokens";

const buttonVariants = cva(
  "relative isolate inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md text-sm font-medium whitespace-nowrap transition-[background-color,color,border-color,box-shadow,filter] duration-(--motion-base) ease-(--ease-out) motion-reduce:transition-none [&:active:not([disabled]):not([aria-disabled=true])]:brightness-90 before:pointer-events-none before:absolute before:inset-x-[calc(var(--press)*min(4px,6%))] before:inset-y-[calc(var(--press)*min(1.5px,6%))] before:-z-10 before:rounded-[inherit] before:border before:border-transparent before:transition-[background-color,border-color,box-shadow] before:duration-(--motion-base) before:ease-(--ease-out) motion-reduce:before:transition-none [--press:0] [--button-edge:inset_0_1px_3px_rgb(0_0_0/0.34),0_1px_0_rgb(255_255_255/0.55)] dark:[--button-edge:inset_0_1px_3px_rgb(0_0_0/0.58),0_1px_0_rgb(255_255_255/0.05)] outline-none focus-visible:before:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:before:border-destructive aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    defaultVariants: {
      size: "default",
      variant: "default",
    },
    variants: {
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        icon: "size-9",
        "icon-lg": "size-10",
        "icon-sm": "size-8",
        "icon-xs": "size-6 rounded-md [&_svg:not([class*='size-'])]:size-3",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        sm: "h-8 gap-1.5 rounded-md px-3 has-[>svg]:px-2.5",
        xs: "h-6 gap-1 rounded-md px-2 text-xs has-[>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
      },
      variant: {
        default:
          "text-primary-foreground before:border-primary before:bg-primary before:shadow-(--button-edge) hover:before:bg-primary/90",
        destructive:
          "text-destructive-foreground before:border-destructive before:bg-destructive before:shadow-(--button-edge) hover:before:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40",
        ghost:
          "hover:text-accent-foreground hover:before:bg-accent dark:hover:before:bg-accent/50",
        link: "text-primary underline-offset-4 hover:underline",
        outline:
          "before:border-input before:bg-card before:shadow-(--button-edge) hover:text-accent-foreground hover:before:bg-accent dark:before:bg-input/30 dark:hover:before:bg-input/50",
        secondary:
          "text-secondary-foreground before:border-input before:bg-secondary before:shadow-(--button-edge) hover:before:bg-secondary/80",
      },
    },
  }
);

const Slot = ({ children, ref, ...props }: React.ComponentProps<"button">) =>
  useRender({
    props,
    ref,
    render: children as React.ReactElement,
  });
const MotionSlot = motion.create(Slot);
const MotionButton = motion.create(BaseButton);

const blockLoadingClick = (event: React.MouseEvent) => {
  event.preventDefault();
  event.stopPropagation();
};

type ButtonProps = Omit<HTMLMotionProps<"button">, "children" | "whileTap"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
    isLoading?: boolean;
    render?: React.ComponentProps<typeof BaseButton>["render"];
    nativeButton?: boolean;
    children?: React.ReactNode;
    whileTap?: HTMLMotionProps<"button">["whileTap"] | false;
  };

const Button = ({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  isLoading = false,
  children,
  disabled,
  // motion drives --press, which only insets the ::before box layer (see buttonVariants): the content never moves.
  whileTap = { "--press": 1 },
  transition = { duration: motionTokens.fast, ease: motionTokens.easeOut },
  ...props
}: ButtonProps) => {
  const shouldReduceMotion = useReducedMotion();
  const Comp = asChild ? MotionSlot : MotionButton;
  const isDisabled = disabled || isLoading;
  const iconOnly = size?.startsWith("icon");
  const loadingContent = (content: React.ReactNode) => (
    <>
      <LoadingArc
        size={size === "xs" || size === "icon-xs" ? 12 : 16}
        data-icon="inline-start"
        aria-hidden="true"
      />
      {iconOnly ? null : content}
    </>
  );
  let content = children;
  if (isLoading) {
    content =
      asChild && isValidElement<React.ComponentProps<"button">>(children)
        ? cloneElement(children, {
            "aria-busy": true,
            "aria-disabled": true,
            children: loadingContent(children.props.children),
            onClickCapture: blockLoadingClick,
          })
        : loadingContent(children);
  }

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ className, size, variant }))}
      {...props}
      disabled={isDisabled}
      aria-busy={isLoading ? true : props["aria-busy"]}
      aria-disabled={isLoading ? true : props["aria-disabled"]}
      onClickCapture={isLoading ? blockLoadingClick : props.onClickCapture}
      transition={transition}
      whileTap={
        isDisabled || shouldReduceMotion || whileTap === false
          ? undefined
          : whileTap
      }
    >
      {content}
    </Comp>
  );
};

export { Button, buttonVariants };
