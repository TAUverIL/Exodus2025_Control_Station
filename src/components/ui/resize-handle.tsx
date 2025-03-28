import { PanelResizeHandle } from "react-resizable-panels";
import { cn } from "@/lib/utils.ts";

interface ResizeHandleProps {
  direction: "horizontal" | "vertical";
}

const ResizeHandle = ({ direction }: ResizeHandleProps) => {
  return (
    <PanelResizeHandle
      className={cn(
        "group relative -m-1",
        direction === "horizontal" ? "h-full w-0.5" : "h-0.5 w-full",
      )}
    >
      <div
        className={cn(
          "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-lg bg-neutral-500/20 transition-all group-hover:bg-neutral-500/40 group-active:bg-neutral-500/60",
          direction === "horizontal" ? "h-8 w-0.5" : "h-0.5 w-8",
        )}
      ></div>
    </PanelResizeHandle>
  );
};

export default ResizeHandle;
