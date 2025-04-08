import { useSensorsData } from "@/lib/store.ts";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { LucideGaugeCircle, LucideInfo, LucideThermometer } from "lucide-react";

const SensorsInformation = () => {
  const temperature = useSensorsData((state) => state.sensorsData.temperature);
  const accelerometer = useSensorsData(
    (state) => state.sensorsData.accelerometer,
  );

  return (
    <DashboardCard
      name={"sensors-info"}
      header={
        <header
          className={
            "flex w-full flex-row items-center justify-between gap-2 select-none"
          }
        >
          <section className={"flex w-full flex-row items-center gap-2"}>
            <LucideInfo size={16} className={"text-purple-500"} />
            <h1>Sensors Data</h1>
          </section>
        </header>
      }
    >
      <div className={"flex w-full flex-col gap-2"}>
        <section
          className={
            "flex w-full flex-row flex-wrap items-center justify-between gap-2"
          }
        >
          <h2 className={"flex flex-row items-center gap-2 text-sm"}>
            <LucideGaugeCircle size={14} />
            Accelerometer
          </h2>
          <div className={"flex flex-row gap-1 text-xs"}>
            <span>X: {accelerometer.x.toFixed(2)}</span>
            <span>Y: {accelerometer.y.toFixed(2)}</span>
            <span>Z: {accelerometer.z.toFixed(2)}</span>
          </div>
        </section>

        <section
          className={"flex w-full flex-row items-center justify-between gap-2"}
        >
          <h2 className={"flex flex-row items-center gap-2 text-sm"}>
            <LucideThermometer size={14} />
            Temperature
          </h2>
          <div className={"flex flex-col gap-1"}>
            <span className={"text-xs"}>{temperature.toFixed(2)}°C</span>
          </div>
        </section>
      </div>
    </DashboardCard>
  );
};

export default SensorsInformation;
