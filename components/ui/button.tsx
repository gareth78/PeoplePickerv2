import * as React from "react";
import { cn } from "../../lib/utils";

type Props = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "default" | "outline" | "ghost";
  size?: "sm" | "md" | "lg";
};

export function Button({ className, variant = "default", size = "md", ...props }: Props) {
  const base = "inline-flex items-center justify-center rounded-md font-medium transition";
  const variants: Record<string, string> = {
    default: "bg-black text-white hover:opacity-90",
    outline: "border border-gray-300 hover:bg-gray-50",
    ghost: "text-gray-900 hover:bg-gray-100",
  };
  const sizes: Record<string, string> = {
    sm: "h-8 px-3 text-sm",
    md: "h-9 px-4 text-sm",
    lg: "h-10 px-5 text-base",
  };
  return <button className={cn(base, variants[variant], sizes[size], className)} {...props} />;
}
