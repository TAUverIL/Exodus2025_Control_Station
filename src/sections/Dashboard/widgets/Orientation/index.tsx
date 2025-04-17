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
import { useMemo } from "react";
import { isNaN, isUndefined } from "lodash";
import { convertGPSToXY, LatLngPoint } from "@/lib/utils/math.ts";
import { useSensorsData } from "@/lib/store";

const Orientation = () => {
  const { orientation } = useSensors();
  const gpsSensor = useSensorsData((state) =>
    state.sensors.find((s) => s.id === "gps"),
  );

  const gps = useMemo(() => {
    if (
      isUndefined(gpsSensor?.value) ||
      !("lat" in (gpsSensor?.value as Record<string, number>)) ||
      isNaN((gpsSensor.value as Record<string, number>).lat)
    ) {
      return { x: 0, y: 0 };
    } else return convertGPSToXY(gpsSensor?.value as LatLngPoint);
  }, [gpsSensor?.value]);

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
        <OrientationView
          orientation={orientation}
          position={[gps.x, 1.5, gps.y]}
        />
      </div>
    </DashboardCard>
  );
};

export default Orientation;
