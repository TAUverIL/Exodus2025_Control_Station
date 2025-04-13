import { cn } from "@/lib/utils.ts";
import { STATUS } from "@/lib/constants.ts";

interface StatusDotProps {
  status: STATUS;
  className?: string;
}

function StatusDot({ status, className }: StatusDotProps) {
  return (
    <div className={cn("relative flex size-2.5", className)}>
      <div
        className={cn(
          "absolute inline-flex h-full w-full rounded-full opacity-75",
          {
            [STATUS.ONLINE]: "animate-ping bg-emerald-400",
            [STATUS.OFFLINE]: "bg-neutral-400",
            [STATUS.ERROR]: "bg-rose-400",
            [STATUS.LIVE]: "animate-ping bg-rose-400",
          }[status],
        )}
      ></div>
      <div
        className={cn(
          "relative inline-flex size-2.5 rounded-full",
          {
            online: "border border-emerald-200/80 bg-emerald-500",
            offline: "bg-neutral-500",
            error: "bg-rose-500",
            live: "border border-rose-200/80 bg-rose-500",
          }[status],
        )}
      ></div>
    </div>
  );
}

export { StatusDot };
