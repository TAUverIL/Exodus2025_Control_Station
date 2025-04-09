import {
  LucideArrowDownUp,
  LucideArrowLeftRight,
  LucideRotate3d,
  LucideRotateCw,
} from "lucide-react";
import { useSensorsData } from "@/lib/store.ts";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { cn } from "@/lib/utils.ts";
import { OrientationView } from "@/sections/Dashboard/widgets/Orientation/OrientationView.tsx";

const Orientation = () => {
  const gps = useSensorsData((state) => state.sensorsData.gps);
  const orientation = useSensorsData((state) => state.sensorsData.orientation);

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
      <div
        className={cn(
          "group relative h-full w-full cursor-move overflow-hidden border",
        )}
      >
        <OrientationView orientation={orientation} position={gps} />
      </div>
    </DashboardCard>
  );
};

export default Orientation;
