import {
  LucideArrowDownUp,
  LucideArrowLeftRight,
  LucideRotate3d,
  LucideRotateCw,
} from "lucide-react";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { cn } from "@/lib/utils.ts";
import { OrientationView } from "@/sections/Dashboard/widgets/Orientation/OrientationView.tsx";
import { useSensors } from "@/lib/hooks/useSensors.ts";

const Orientation = () => {
  const { orientation } = useSensors();
  // const gpsSensor = useSensorsData((state) =>
  //   state.sensors.find((s) => s.id === "gps"),
  // );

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
        <OrientationView orientation={orientation} position={[0, 1.5, 0]} />
      </div>
    </DashboardCard>
  );
};

export default Orientation;
