import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";
import { LucideCheck, LucideLoader2 } from "lucide-react";
import { Progress } from "@/components/ui/progress.tsx";
import { motion } from "motion/react";
import { type Task } from "@/lib/store.ts";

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
        <div className={"flex flex-col items-start justify-start gap-1"}>
          <span
            className={
              "flex w-full flex-row items-center justify-between gap-2 text-sm"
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
              <span className={"truncate"}>{title}</span>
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
        <div className={"flex flex-col items-start justify-start gap-1"}>
          <span
            className={
              "flex w-full flex-row items-center justify-between gap-2 text-sm"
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
                      ? "bg-emerald-500 shadow-emerald-500 shadow-2xl"
                      : "bg-amber-500 shadow-amber-500 shadow-2xl"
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

interface TaskProps {
  task: Task;
  direction: number | null;
}

const Task = ({ task, direction }: TaskProps) => {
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
      key={task?.title}
      layoutId={task?.title}
      layout={"position"}
      className={
        "flex h-fit w-full flex-row flex-wrap items-stretch justify-between gap-1 overflow-auto *:h-fit *:grow"
      }
    >
      {task &&
        ("subTasks" in (task ?? {}) ? task["subTasks"] : []).map(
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

export default Task;
