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
}

const StatusIndicator = ({ status }: StatusIndicatorProps) => {
  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger>
          <span className={"flex w-fit items-center gap-3 text-sm"}>
            <StatusDot status={status} /> {statusMessages[status]}
          </span>
        </TooltipTrigger>
        <TooltipContent className={"text-sm text-ellipsis"}>
          {statusMessages[status]}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

export default StatusIndicator;
