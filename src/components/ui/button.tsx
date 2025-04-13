import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";

import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex select-none items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-[color,box-shadow] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg:not([class*='size-'])]:size-4 [&_svg]:shrink-0 ring-ring/10 dark:ring-ring/20 dark:outline-ring/40 outline-ring/50 focus-visible:ring-4 focus-visible:outline-1 aria-invalid:focus-visible:ring-0",
  {
    variants: {
      variant: {
        main: cn(
          "from-secondary border  border-neutral-300/80 text-secondary-foreground bg-gradient-to-t to-neutral-50 transition-colors hover:from-neutral-200 hover:to-neutral-100 active:to-neutral-200 text-shadow-xs text-shadow-white dark:text-shadow-white/30 transition-all",
          "dark:from-neutral-800 dark:to-neutral-800 dark:border-neutral-700/30 dark:hover:from-neutral-700 dark:hover:to-neutral-700",
          "shadow-[inset_0_-2px_0px_0px_#ddd,inset_0px_1px_0px_0px_white,0_3px_0px_0_#22222205] active:shadow-[inset_0px_3px_1px_0px_#aaa]",
          "dark:shadow-[inset_0_-2px_0px_0px_black,inset_0px_1px_0px_0px_#444] dark:active:shadow-[inset_0px_3px_1px_0px_#111]",
          "active:[&>div]:pt-1 active:[&>div]:-mt-0.5",
          "disabled:shadow-[inset_0_1px_1px_0px_#ccc,inset_0px_-1px_0px_0px_white] disabled:border-y-0 disabled:border-x-white disabled:from-neutral-200 disabled:to-neutral-200",
        ),
        destructive: cn(
          "text-primary-foreground border border-rose-800/50 bg-gradient-to-t from-rose-600 to-rose-500 shadow-sm transition-colors hover:from-rose-700 hover:to-rose-600 active:to-rose-700 dark:text-white transition-all",
          "dark:hover:from-rose-500 dark:hover:to-rose-500",
          "shadow-[inset_0_-2px_0px_0px_#9f1239,inset_0px_1px_0px_0px_#fda4af80] active:shadow-[inset_0px_3px_1px_0px_#9f1239]",
          "text-shadow-[0px_-1px_#d4335f,0px_1px_#fda4af80]",
          "active:[&>div]:pt-1 active:[&>div]:-mt-0.5",
        ),
        success: cn(
          "from-emerald-100 text-emerald-700 border-emerald-400 active:shadow-none border bg-gradient-to-t to-emerald-50 shadow-sm transition-colors",
          "dark:from-emerald-700 dark:to-emerald-600 dark:text-emerald-50",
        ),
        default:
          "bg-primary text-primary-foreground shadow-sm hover:bg-primary/90",
        outline:
          "border border-input bg-background shadow-xs hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline cursor-pointer",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
      },
    },
    defaultVariants: {
      variant: "main",
      size: "sm",
    },
  },
);

function Button({
  className,
  variant,
  size,
  asChild = false,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    asChild?: boolean;
  }) {
  const Comp = asChild ? Slot : "button";

  return (
    <Comp
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { Button, buttonVariants };
