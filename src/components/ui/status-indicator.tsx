import { StatusDot } from "@/components/ui/status-dot.tsx";
import { STATUS, statusMessages } from "@/lib/constants.ts";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";

interface StatusIndicatorProps {
  status: STATUS;
  connectionHealth?: {
    strength: number;
    packetLoss: number;
    latency: number;
  };
}

const StatusIndicator = ({
  status,
  connectionHealth,
}: StatusIndicatorProps) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <span className={"flex w-fit items-center gap-3 text-sm"}>
            <StatusDot status={status} /> {statusMessages[status]}
          </span>
        </TooltipTrigger>
        <TooltipContent className={"flex min-w-40 flex-col gap-1 text-sm"}>
          <div className="font-bold">{statusMessages[status]}</div>
          {connectionHealth && status === STATUS.ONLINE && (
            <>
              <div className="flex justify-between gap-8">
                <span>Connection Strength:</span>
                <span
                  className={`font-mono ${connectionHealth.strength < 70 ? "text-amber-500" : "text-emerald-500"}`}
                >
                  {connectionHealth.strength}%
                </span>
              </div>
              <div className="flex justify-between gap-8">
                <span>Packet Loss:</span>
                <span
                  className={`font-mono ${connectionHealth.packetLoss > 10 ? "text-amber-500" : "text-emerald-500"}`}
                >
                  {connectionHealth.packetLoss}%
                </span>
              </div>
              <div className="flex justify-between gap-8">
                <span>Latency (Ping):</span>
                <span
                  className={`font-mono ${connectionHealth.latency > 100 ? "text-amber-500" : "text-emerald-500"}`}
                >
                  {connectionHealth.latency} ms
                </span>
              </div>
            </>
          )}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default StatusIndicator;
