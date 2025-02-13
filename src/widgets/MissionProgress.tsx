import {
  LucideArrowLeft,
  LucideArrowRight,
  LucideCheck,
  LucideLoader2,
  LucideRocket,
} from "lucide-react";
import { Progress } from "@/components/ui/progress.tsx";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";
import { type Task, useMissionProgress } from "@/lib/store.ts";
import { Button } from "@/components/ui/button.tsx";
import { AnimatePresence, motion } from "motion/react";
import { useState } from "react";

const TaskProgress = ({
  title,
  progress,
  max,
}: {
  title: string;
  progress: number;
  max: number;
}) => {
  const isFinished = progress === max;
  const inProgress = progress > 0 && progress < max;
  const notStarted = progress === 0;
  const color = isFinished ? "emerald-500" : "amber-500";
  return (
    <TooltipProvider>
      <Tooltip>
        <div className={"flex w-full flex-col items-start justify-start gap-1"}>
          <span
            className={
              "flex w-full flex-row items-center justify-between text-sm"
            }
          >
            <h2 className={"flex flex-row items-center gap-1.5 px-0.5"}>
              {inProgress ? (
                <LucideLoader2
                  className={"animate-spin opacity-70 duration-3000"}
                  size={14}
                />
              ) : isFinished ? (
                <LucideCheck className={"text-emerald-600"} size={14} />
              ) : null}
              {title}
            </h2>
            <span className={"pr-1 font-mono text-xs opacity-60"}>
              {isFinished ? "Complete" : `${progress}/${max}`}
            </span>
          </span>
          <TooltipTrigger className={"w-full cursor-help"}>
            <Progress
              indicatorClassName={`bg-${color}`}
              className={"h-2 w-full rounded-[3px]"}
              value={progress}
              max={max}
            />
          </TooltipTrigger>
        </div>
        <TooltipContent side={"bottom"}>
          {title}
          {": "}
          {notStarted
            ? "not started yet"
            : isFinished
              ? "completed"
              : "in progress"}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

const MultiStageTask = ({
  title,
  progress,
  numberOfStages,
}: {
  title: string;
  progress: number;
  numberOfStages: number;
}) => {
  const isFinished = progress === numberOfStages;
  const inProgress = progress > 0 && progress < numberOfStages;
  const activeStageIndex = progress;

  return (
    <TooltipProvider>
      <Tooltip>
        <div className={"flex w-full flex-col items-start justify-start gap-1"}>
          <span
            className={
              "flex w-full flex-row items-center justify-between text-sm"
            }
          >
            <h2 className={"flex flex-row items-center gap-1.5 px-0.5"}>
              {inProgress ? (
                <LucideLoader2
                  className={"animate-spin opacity-70 duration-3000"}
                  size={14}
                />
              ) : isFinished ? (
                <LucideCheck className={"text-emerald-600"} size={14} />
              ) : null}
              {title}
            </h2>
            <span className={"pr-1 font-mono text-xs opacity-60"}>
              {activeStageIndex}/{numberOfStages}
            </span>
          </span>
          <TooltipTrigger className={"flex w-full cursor-help flex-row gap-1"}>
            {Array.from({ length: numberOfStages }).map((_, i) => {
              const stageProgress = i < progress ? 100 : 0;
              return (
                <Progress
                  key={i}
                  indicatorClassName={
                    activeStageIndex - 1 > i ||
                    activeStageIndex == numberOfStages
                      ? "bg-emerald-500"
                      : "bg-amber-500"
                  }
                  className={"h-2 w-full rounded-[3px]"}
                  value={stageProgress}
                  max={100}
                />
              );
            })}
          </TooltipTrigger>
        </div>
        <TooltipContent side={"bottom"}>
          {title}
          {": "}
          {progress === 0
            ? "not started yet"
            : progress === numberOfStages
              ? "completed"
              : "in progress"}
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
};

const VARIANTS = {
  initial: (direction: number | null) => ({
    opacity: direction !== null ? 0.8 : 1,
    filter: direction !== null ? "blur(6px)" : "blur(0px)",
    x: direction !== null ? (direction > 0 ? 300 : -300) : 0,
  }),
  animate: { opacity: 1, filter: "blur(0px)", x: 0 },
  exit: (direction: number | null) => ({
    opacity: direction !== null ? 0.8 : 1,
    filter: direction !== null ? "blur(6px)" : "blur(0px)",
    x: direction !== null ? (direction > 0 ? -300 : 300) : 0,
  }),
};

const Task = ({
  task,
  direction,
}: {
  task: Task;
  direction: number | null;
}) => {
  return (
    <motion.section
      custom={direction}
      variants={VARIANTS}
      animate={"animate"}
      initial={"initial"}
      exit={"exit"}
      transition={{
        x: { type: "spring", stiffness: 300, damping: 40 },
        duration: 0.5,
      }}
      key={task.title}
      layoutId={task.title}
      layout
      className={"flex w-full flex-row gap-1"}
    >
      {(Boolean("subTasks" in (task ?? {})) ? task["subTasks"] : []).map(
        (subTask, i) =>
          subTask.isMultiStage ? (
            <MultiStageTask
              key={i}
              title={subTask.title}
              progress={subTask.progress}
              numberOfStages={subTask.numberOfStages ?? 0}
            />
          ) : (
            <TaskProgress
              key={i}
              title={subTask.title}
              progress={subTask.progress}
              max={subTask.maxProgress ?? 100}
            />
          ),
      )}
    </motion.section>
  );
};

const MissionProgress = () => {
  const { tasks, setDisplayedTaskIndex, displayedTaskIndex } =
    useMissionProgress();
  const [direction, setDirection] = useState<number | null>(null);

  const handleNextTask = () => {
    if (displayedTaskIndex + 1 < tasks.length) {
      setDirection(1);
      setDisplayedTaskIndex(displayedTaskIndex + 1);
    }
  };

  const handlePrevTask = () => {
    if (displayedTaskIndex - 1 >= 0) {
      setDirection(-1);
      setDisplayedTaskIndex(displayedTaskIndex - 1);
    }
  };

  return (
    <DashboardCard
      header={
        <AnimatePresence mode={"popLayout"}>
          <header
            className={
              "flex w-full flex-row items-center justify-between gap-2 select-none"
            }
          >
            <h1 className={"flex grow flex-row items-center gap-2"}>
              <LucideRocket className={"text-red-500"} size={18} />
              Mission Progress
            </h1>
            <motion.section
              onClick={(e) => e.stopPropagation()}
              className={"flex w-fit cursor-auto flex-row items-center gap-2"}
            >
              <motion.div
                className={
                  "flex h-fit w-fit flex-row items-center justify-center"
                }
                layout
              >
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        className={"h-5 w-4 active:scale-90"}
                        onClick={(e) => {
                          e.stopPropagation();
                          handlePrevTask();
                        }}
                        size={"icon"}
                        variant={"link"}
                        disabled={displayedTaskIndex === 0}
                      >
                        <LucideArrowLeft />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side={"left"}>
                      {tasks[displayedTaskIndex - 1]?.title ?? "No mission"}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </motion.div>
              <motion.span
                layout
                className={
                  "flex min-w-fit flex-row items-center justify-center gap-1 text-sm"
                }
              >
                {tasks[displayedTaskIndex]?.title ?? "No mission"}
              </motion.span>
              <motion.div
                className={
                  "flex h-fit w-fit flex-row items-center justify-center"
                }
                layout
              >
                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        className={"h-5 w-4 active:scale-90"}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleNextTask();
                        }}
                        size={"icon"}
                        variant={"link"}
                        disabled={displayedTaskIndex === tasks.length - 1}
                      >
                        <LucideArrowRight />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent side={"right"}>
                      {tasks[displayedTaskIndex + 1]?.title ?? "No mission"}
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </motion.div>
            </motion.section>
          </header>
        </AnimatePresence>
      }
    >
      <AnimatePresence mode={"popLayout"}>
        <Task direction={direction} task={tasks[displayedTaskIndex]} />
      </AnimatePresence>
    </DashboardCard>
  );
};

export default MissionProgress;
