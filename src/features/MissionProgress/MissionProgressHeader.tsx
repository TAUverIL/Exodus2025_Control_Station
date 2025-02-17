import { useMissionProgress } from "@/lib/store.ts";
import { LucideArrowLeft, LucideArrowRight } from "lucide-react";
import { Dispatch, SetStateAction } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";
import { Button } from "@/components/ui/button.tsx";
import EditMission from "@/features/MissionProgress/EditMission.tsx";

interface MissionProgressHeaderProps {
  setDirection: Dispatch<SetStateAction<number | null>>;
}

const MissionProgressHeader = ({
  setDirection,
}: MissionProgressHeaderProps) => {
  const { tasks, setDisplayedTaskIndex, displayedTaskIndex } =
    useMissionProgress();

  const changeTask = (direction: number) => {
    const newIndex = displayedTaskIndex + direction;
    if (newIndex >= 0 && newIndex < tasks.length) {
      setDirection(direction);
      setDisplayedTaskIndex(newIndex);
    }
  };

  const renderButton = (
    direction: number,
    Icon: typeof LucideArrowLeft,
    disabled: boolean,
    tooltipText: string,
  ) => (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            className="h-5 w-4 active:scale-90"
            onClick={(e) => {
              e.stopPropagation();
              changeTask(direction);
            }}
            size="icon"
            variant="link"
            disabled={disabled}
          >
            <Icon />
          </Button>
        </TooltipTrigger>
        <TooltipContent side={direction === -1 ? "left" : "right"}>
          {tooltipText}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );

  return (
    <AnimatePresence mode="popLayout">
      <header className="flex w-full items-center justify-between gap-2 select-none">
        <h1 className="flex grow items-center gap-2">
          <EditMission />
          Mission Progress
        </h1>
        <motion.section
          onClick={(e) => e.stopPropagation()}
          className="flex w-fit cursor-auto items-center gap-2"
        >
          <section className={"flex w-fit items-center gap-2"}>
            {renderButton(
              -1,
              LucideArrowLeft,
              displayedTaskIndex === 0,
              tasks[displayedTaskIndex - 1]?.title ?? "No mission",
            )}
            <motion.span
              layout
              className="flex min-w-fit items-center justify-center gap-1 text-sm"
            >
              {tasks[displayedTaskIndex]?.title ?? "No mission"}
            </motion.span>
            {renderButton(
              1,
              LucideArrowRight,
              displayedTaskIndex === tasks.length - 1,
              tasks[displayedTaskIndex + 1]?.title ?? "No mission",
            )}
          </section>
        </motion.section>
      </header>
    </AnimatePresence>
  );
};

export default MissionProgressHeader;
