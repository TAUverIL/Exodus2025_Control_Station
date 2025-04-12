import { brighten, cn } from "@/lib/utils.ts";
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
  colorOff = "#a3a3a3",
  className,
}: StatusDotProps) {
  return (
    <div className={cn("relative flex size-2.5", className)}>
      {status && (
        <div
          style={{ backgroundColor: colorOn }}
          className={cn(
            "absolute inline-flex h-full w-full animate-ping rounded-full opacity-75 transition-all",
          )}
        ></div>
      )}
      <div
        style={{
          backgroundColor: status ? colorOn : colorOff,
          borderColor: status ? brighten(colorOn, 40) : undefined,
        }}
        className={cn(
          "relative inline-flex size-2.5 rounded-full border transition-all",
        )}
      ></div>
    </div>
  );
}

export default BooleanStatusDot;
