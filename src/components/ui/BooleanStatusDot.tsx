import { cn } from "@/lib/utils.ts";
import { ClassNameValue } from "tailwind-merge";

interface StatusDotProps {
  status: boolean;
  colorOn: string;
  colorOff?: string;
  className?: ClassNameValue;
}

function BooleanStatusDot({
  status,
  colorOn,
  colorOff = "neutral-400",
  className,
}: StatusDotProps) {
  return (
    <div className={cn("relative flex size-2.5", className)}>
      {status && (
        <div
          className={cn(
            "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 transition-all",
            `bg-${colorOn}`,
          )}
        ></div>
      )}
      <div
        className={cn(
          "relative inline-flex size-2.5 rounded-full border transition-all",
          status ? `border-${colorOn}/80 bg-${colorOn}` : `bg-${colorOff}`,
        )}
      ></div>
    </div>
  );
}

export default BooleanStatusDot;
