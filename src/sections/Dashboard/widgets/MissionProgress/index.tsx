import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { useMissionProgress } from "@/lib/store.ts";
import { AnimatePresence } from "motion/react";
import { useState } from "react";
import MissionProgressHeader from "@/sections/Dashboard/widgets/MissionProgress/MissionProgressHeader.tsx";
import Task from "@/sections/Dashboard/widgets/MissionProgress/Task.tsx";

const MissionProgress = () => {
  const [direction, setDirection] = useState<number | null>(null);
  const { tasks, displayedTaskIndex } = useMissionProgress();

  return (
    <DashboardCard
      name={"mission-progress"}
      header={<MissionProgressHeader {...{ setDirection }} />}
    >
      <AnimatePresence mode={"popLayout"}>
        <Task direction={direction} task={tasks[displayedTaskIndex]} />
      </AnimatePresence>
    </DashboardCard>
  );
};

export default MissionProgress;
