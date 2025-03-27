import {
  LucideArrowDownUp,
  LucideArrowLeftRight,
  LucideRotate3d,
  LucideRotateCw,
} from "lucide-react";
import GyroIndicator from "@/sections/Dashboard/widgets/Map/MapR3F.tsx";
import { useSensorsData } from "@/lib/store.ts";
import DashboardCard from "@/components/ui/dashboard-card.tsx";

const Orientation = () => {
  const {
    sensorsData: { orientation, gps },
  } = useSensorsData();
  return (
    <DashboardCard
      name={"orientation"}
      header={
        <section
          className={
            "flex w-full flex-row flex-wrap items-center justify-between gap-1"
          }
        >
          <h1 className={"flex w-fit flex-row items-center gap-2 select-none"}>
            <LucideRotate3d size={18} className={"text-blue-600"} />
            Orientation
          </h1>
          <span
            className={
              "flex min-w-fit flex-row items-center gap-0.5 font-mono text-sm"
            }
          >
            <span className={"flex flex-row items-center gap-0.5"}>
              <LucideArrowDownUp size={14} />
              {orientation.pitch.toFixed(0)}°
            </span>
            <span className={"flex flex-row items-center gap-0.5"}>
              <LucideArrowLeftRight size={14} />
              {orientation.roll.toFixed(0)}°
            </span>
            <span className={"flex flex-row items-center gap-0.5"}>
              <LucideRotateCw size={14} />
              {orientation.yaw.toFixed(0)}°
            </span>
          </span>
        </section>
      }
    >
      <GyroIndicator orientation={orientation} position={gps} />
    </DashboardCard>
  );
};

export default Orientation;
