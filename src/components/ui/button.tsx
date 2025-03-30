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
          "from-secondary text-secondary-foreground border-primary/20 border bg-gradient-to-t to-neutral-50 shadow-sm transition-colors hover:from-neutral-200 hover:to-neutral-100 active:to-neutral-200 active:shadow-none dark:to-secondary/40",
          "dark:border-primary/15  dark:from-neutral-900/40 dark:hover:from-neutral-900 dark:hover:to-neutral-800 dark:active:from-neutral-800",
        ),
        destructive:
          "text-primary-foreground border border-rose-700/50 bg-gradient-to-t from-rose-600 to-rose-500 shadow-sm transition-colors hover:from-rose-700 hover:to-rose-600 active:scale-[0.99] active:to-rose-700 active:shadow-none dark:text-white",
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
