"use client";

import { cn } from "@/lib/utils";

/**
 * A `surface` card (styles/globals.css) whose light follows the pointer.
 * `tint` washes the top of the card in a color of its own.
 */
export function Surface({
  as: Tag = "div",
  tint,
  className,
  style,
  onPointerMove,
  children,
  ...props
}: {
  as?: "div" | "article" | "li";
  tint?: string;
} & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag
      {...props}
      onPointerMove={(event: React.PointerEvent<HTMLElement>) => {
        const card = event.currentTarget;
        const { left, top } = card.getBoundingClientRect();
        card.style.setProperty("--surface-x", `${event.clientX - left}px`);
        card.style.setProperty("--surface-y", `${event.clientY - top}px`);
        onPointerMove?.(event);
      }}
      className={cn("surface", className)}
      style={tint ? ({ ...style, "--surface-tint": tint } as React.CSSProperties) : style}
    >
      {children}
    </Tag>
  );
}
