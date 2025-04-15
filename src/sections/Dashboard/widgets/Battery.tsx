import {
  LucideBattery,
  LucideBatteryCharging,
  LucideBatteryFull,
  LucideBatteryLow,
  LucideBatteryMedium,
  LucideBatteryWarning,
} from "lucide-react";
import { cn } from "@/lib/utils.ts";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { useRover } from "@/lib/hooks/useRover.ts";

const Battery = () => {
  const { status, isConnected } = useRover();

  const isCharging = status?.is_charging ?? false;
  const batteryLevel = isConnected ? (status?.battery_level ?? 0) : 0;

  return (
    <DashboardCard
      name={"battery"}
      header={
        <header
          className={"flex w-full flex-row items-center justify-between gap-2"}
        >
          <section
            className={"flex w-full flex-row items-center gap-2 select-none"}
          >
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
          <span className={"font-mono text-sm select-none"}>
            {isConnected ? `${batteryLevel}%` : "N/A"}
          </span>
        </header>
      }
    >
      <div className={"flex h-3 w-full overflow-hidden rounded bg-neutral-200"}>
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
  );
};

export default Battery;
