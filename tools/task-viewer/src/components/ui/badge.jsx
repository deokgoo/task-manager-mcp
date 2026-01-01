import * as React from "react";
import { cva } from "class-variance-authority";
import { cn } from "../../lib/utils";

const badgeVariants = cva(
  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-slate-400 focus:ring-offset-2",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-slate-100 text-slate-900 hover:bg-slate-100/80",
        secondary:
          "border-transparent bg-slate-700 text-slate-100 hover:bg-slate-700/80",
        destructive:
          "border-transparent bg-red-500 text-slate-50 hover:bg-red-500/80",
        outline: "text-slate-100",
        pending:
          "border-transparent bg-amber-500/20 text-amber-400 border-amber-500/30",
        inProgress:
          "border-transparent bg-blue-500/20 text-blue-400 border-blue-500/30",
        completed:
          "border-transparent bg-green-500/20 text-green-400 border-green-500/30",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
);

function Badge({ className, variant, ...props }) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}

export { Badge, badgeVariants };
