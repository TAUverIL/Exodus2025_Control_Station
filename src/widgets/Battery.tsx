import {
  LucideBattery,
  LucideBatteryCharging,
  LucideBatteryFull,
  LucideBatteryLow,
  LucideBatteryMedium,
  LucideBatteryWarning,
} from "lucide-react";
import { useRoverStatus } from "@/lib/store.ts";
import { cn } from "@/lib/utils.ts";
import DashboardCard from "@/components/ui/dashboard-card.tsx";

const Battery = () => {
  const {
    roverStatus: { batteryLevel, isCharging },
  } = useRoverStatus();

  return (
    <section className={"flex w-full flex-row gap-2"}>
      <DashboardCard>
        <header
          className={"flex w-full flex-row items-center justify-between gap-2"}
        >
          <section className={"flex w-full flex-row items-center gap-2"}>
            {isCharging ? (
              <LucideBatteryCharging size={18} className={"text-lime-600"} />
            ) : batteryLevel > 66 ? (
              <LucideBatteryFull size={18} className={"text-emerald-600"} />
            ) : batteryLevel > 33 ? (
              <LucideBatteryMedium size={18} className={"text-amber-500"} />
            ) : batteryLevel > 10 ? (
              <LucideBatteryLow size={18} className={"text-rose-600"} />
            ) : batteryLevel > 0 ? (
              <LucideBatteryWarning size={18} className={"text-rose-600"} />
            ) : (
              <LucideBattery size={18} className={"text-neutral-600"} />
            )}
            <h1>Battery</h1>
          </section>
          <span className={"font-mono text-sm"}>{batteryLevel}%</span>
        </header>
        <div
          className={"flex h-3 w-full overflow-hidden rounded bg-neutral-200"}
        >
          <div
            className={cn("h-full transition-all", {
              "bg-emerald-500": batteryLevel > 66,
              "bg-amber-500": batteryLevel > 33 && batteryLevel <= 66,
              "bg-rose-500": batteryLevel <= 33,
              "animate-pulse bg-lime-500": isCharging,
            })}
            style={{ width: `${batteryLevel}%` }}
          ></div>
        </div>
      </DashboardCard>
      {/*<DashboardCard>*/}
      {/*  <header*/}
      {/*    className={"flex w-full flex-row items-center justify-between gap-2"}*/}
      {/*  >*/}
      {/*    <section className={"flex w-full flex-row items-center gap-2"}>*/}
      {/*      <LucideZap size={18} className={"text-amber-500"} />*/}
      {/*      <h1>Power</h1>*/}
      {/*    </section>*/}
      {/*    <span className={"font-mono text-sm"}>{voltage}V</span>|*/}
      {/*    <span className={"font-mono text-sm"}>{current}A</span>*/}
      {/*  </header>*/}
      {/*</DashboardCard>*/}
    </section>
  );
};

export default Battery;
