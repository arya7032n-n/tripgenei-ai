import React from "react";
import { cn } from "../../lib/utils";

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  glass?: boolean;
}

const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, glass = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "rounded-[32px] p-xl overflow-hidden transition-all duration-500",
          {
            "glass-card": glass,
            "bg-white shadow-sm border border-outline-variant/30": !glass,
          },
          className
        )}
        {...props}
      />
    );
  }
);

Card.displayName = "Card";

export { Card };
