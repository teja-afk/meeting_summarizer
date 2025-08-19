import React from "react";
import { cn } from "@/lib/utils";

interface BadgeProps {
  children: React.ReactNode;
  variant?: "default" | "secondary" | "outline";
  className?: string;
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-2 py-1 text-xs font-medium rounded-md",
        variant === "default" && "bg-gray-200 text-gray-700",
        variant === "secondary" && "bg-gray-100 text-gray-500",
        className
      )}
      {...props}
    />
  );
}
