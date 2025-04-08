"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion, useAnimation } from "motion/react";
import { useLongPress } from "use-long-press";

interface ButtonHoldAndReleaseProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  holdDuration: number;
  handler: () => void;
}

function ButtonHoldAndRelease({
  className,
  holdDuration,
  handler,
  ...props
}: ButtonHoldAndReleaseProps) {
  const controls = useAnimation();

  const startCounter = async () => {
    controls.set({ width: "0%" });
    await controls.start({
      width: "100%",
      transition: {
        duration: holdDuration / 1000,
        ease: "easeIn",
      },
    });
  };

  const stopCounter = () => {
    controls.stop();
    controls.start({
      width: "0%",
      transition: { duration: 0.1, ease: "easeIn" },
    });
  };

  const handlers = useLongPress(() => {}, {
    cancelOutsideElement: true,
    onStart: startCounter,
    onCancel: stopCounter,
    onFinish: handler,
    threshold: holdDuration,
  });

  return (
    <Button
      className={cn("relative touch-none overflow-hidden", className)}
      variant={"destructive"}
      {...handlers()}
      onDrag={(e) => e.preventDefault()}
      onContextMenu={(e) => e.preventDefault()}
      {...props}
    >
      <motion.div
        initial={{ width: "0%" }}
        animate={controls}
        className={cn(
          "absolute top-0 left-0 min-h-full transition-[margin,padding]",
          "bg-red-200/30",
          "dark:bg-red-300/30",
        )}
      />
      {props.children}
    </Button>
  );
}

export { ButtonHoldAndRelease };
