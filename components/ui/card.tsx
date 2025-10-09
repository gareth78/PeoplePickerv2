import * as React from "react";
import { cn } from "@/lib/utils";

const Card = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement>>((props, ref) => {
  const { className, ...rest } = props;
  return <div ref={ref} className={cn("rounded-xl border border-border bg-card text-card-foreground shadow-subtle", className)} {...rest} />;
});
Card.displayName = "Card";

export { Card };
