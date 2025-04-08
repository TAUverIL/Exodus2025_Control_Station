import { memo, ReactNode } from "react";
import { cn } from "@/lib/utils.ts";
import { ClassNameValue } from "tailwind-merge";
import { LayoutGroup, motion } from "motion/react";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu";
import { Trash } from "lucide-react";
import { usePanelsLayout } from "@/lib/store.ts";

const DashboardCard = memo(
  ({
    children,
    header,
    className,
    name,
  }: {
    children: ReactNode;
    header?: ReactNode;
    className?: ClassNameValue;
    name: string;
  }) => {
    const { removeWidget, isEditable } = usePanelsLayout();
    return (
      <LayoutGroup>
        <motion.div
          layout={"position"}
          className={cn(
            "flex h-full max-h-full w-full flex-col items-start justify-start gap-2 overflow-hidden rounded-lg border border-neutral-300/80 bg-gradient-to-t from-white/80 to-white p-2 opacity-90 transition-all hover:opacity-100 dark:border-neutral-700/80 dark:from-neutral-900/80 dark:to-neutral-900",
            isEditable && "border-dashed",
            className,
          )}
        >
          <ContextMenu>
            <ContextMenuTrigger disabled={!isEditable} asChild>
              <div
                id={name + "-header"}
                className={cn(
                  "drag-handle w-full hover:*:text-neutral-900 dark:hover:*:text-neutral-100",
                  isEditable && "[&_h1]:cursor-grab",
                )}
              >
                {header}
              </div>
            </ContextMenuTrigger>
            <ContextMenuContent>
              <ContextMenuItem
                onClick={() => {
                  removeWidget(name);
                }}
                className={"flex flex-row items-center gap-2"}
              >
                <Trash className={"size-4 text-rose-600 dark:text-rose-500"} />
                Remove
              </ContextMenuItem>
            </ContextMenuContent>
          </ContextMenu>
          <div className={"h-full max-h-full w-full overflow-hidden"}>
            {children}
          </div>
        </motion.div>
      </LayoutGroup>
    );
  },
);

export default DashboardCard;
