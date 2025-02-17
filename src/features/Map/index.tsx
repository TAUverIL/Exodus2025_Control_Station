import MapR3F from "@/features/Map/MapR3F.tsx";
import { useSensorsData } from "@/lib/store.ts";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { LucideMap } from "lucide-react";

const Map = () => {
  const {
    sensorsData: { gps },
  } = useSensorsData();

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
        <MapR3F mapView={true} position={gps} />
      </div>
    </DashboardCard>
  );
};

export default Map;
