import { LucideRotate3d } from "lucide-react";
import GyroIndicator from "@/components/GyroIndicator.tsx";
import { useSensorsData } from "@/lib/store.ts";
import DashboardCard from "@/components/ui/dashboard-card.tsx";

const Orientation = () => {
  const {
    sensorsData: { orientation },
  } = useSensorsData();
  return (
    <DashboardCard>
      <section
        className={
          "flex w-full flex-row flex-wrap items-center justify-between gap-1"
        }
      >
        <header className={"flex w-fit flex-row items-center gap-2"}>
          <LucideRotate3d size={18} className={"text-blue-600"} />
          Orientation
        </header>
        <span className={"min-w-fit font-mono text-sm"}>
          P{orientation.pitch.toFixed(0)}°, R{orientation.roll.toFixed(0)}
          °, Y{orientation.yaw.toFixed(0)}°
        </span>
      </section>
      <GyroIndicator {...orientation} />
    </DashboardCard>
  );
};

export default Orientation;
