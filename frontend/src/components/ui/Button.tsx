import React from "react";
import { cn } from "../../lib/utils";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "secondary" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center rounded-full font-label-caps text-label-caps transition-all active:scale-95",
          {
            "bg-primary text-on-primary hover:shadow-lg": variant === "primary",
            "bg-secondary text-on-secondary": variant === "secondary",
            "border border-outline-variant text-on-surface hover:bg-surface-container": variant === "outline",
            "text-on-surface-variant hover:bg-white/10": variant === "ghost",
            "px-sm py-2": size === "sm",
            "px-md py-3": size === "md",
            "px-xl py-4 font-headline-md text-headline-md": size === "lg",
          },
          className
        )}
        {...props}
      />
    );
  }
);

Button.displayName = "Button";

export { Button };
