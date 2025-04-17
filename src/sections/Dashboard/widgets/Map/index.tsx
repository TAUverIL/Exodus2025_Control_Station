import { MapView } from "@/sections/Dashboard/widgets/Map/MapView.tsx";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { LucideMap } from "lucide-react";
import { ErrorBoundary } from "react-error-boundary";
import Fallback from "@/components/Fallback.tsx";
import { cn } from "@/lib/utils.ts";
import { memo, useMemo } from "react";
import { MapHeader } from "@/sections/Dashboard/widgets/Map/MapHeader";
import { useSensors } from "@/lib/hooks/useSensors.ts";
import { useSensorsData } from "@/lib/store";
import { convertGPSToXY, LatLngPoint } from "@/lib/utils/math.ts";
import { isNaN, isUndefined } from "lodash";

const Map = memo(() => {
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
      name={"map"}
      key={"navigation"}
      className={"grow justify-start"}
      header={
        <section
          className={
            "flex max-h-6 w-full flex-row items-center justify-between"
          }
        >
          <h1 className={"flex w-fit flex-row items-center gap-2 select-none"}>
            <LucideMap className={"text-teal-700"} size={18} />
            Navigation
          </h1>
          <MapHeader />
        </section>
      }
    >
      <ErrorBoundary FallbackComponent={Fallback}>
        <div
          className={cn(
            "group relative h-full w-full cursor-move overflow-hidden border",
          )}
        >
          <MapView orientation={orientation} position={[gps.x, 1.5, gps.y]} />
        </div>
      </ErrorBoundary>
    </DashboardCard>
  );
});

export default Map;
