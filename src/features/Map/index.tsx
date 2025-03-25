import MapR3F, { Waypoint } from "@/features/Map/MapR3F.tsx";
import { useSensorsData } from "@/lib/store.ts";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { LucideMap } from "lucide-react";
import { ErrorBoundary } from "react-error-boundary";
import Fallback from "@/components/Fallback.tsx";

const Map = () => {
  const {
    sensorsData: { gps },
  } = useSensorsData();

  const waypoints: Waypoint[] = [
    {
      color: "red",
      position: [5, 5, 15],
    },
  ];

  return (
    <DashboardCard
      key={"navigation"}
      className={"grow justify-start"}
      header={
        <header
          className={"flex w-full flex-row items-center gap-2 select-none"}
        >
          <LucideMap className={"text-teal-700"} size={18} />
          Navigation
        </header>
      }
    >
      <div className={"h-full w-full"}>
        <ErrorBoundary FallbackComponent={Fallback}>
          <MapR3F mapView={true} position={gps} waypoints={waypoints} />
        </ErrorBoundary>
      </div>
    </DashboardCard>
  );
};

export default Map;
