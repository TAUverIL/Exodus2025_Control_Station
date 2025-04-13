import { LucideZap } from "lucide-react";
import Plot from "@/components/ui/plot.tsx";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { ErrorBoundary } from "react-error-boundary";
import Fallback from "@/components/Fallback.tsx";
import NumberFlow from "@number-flow/react";
import { useSensors } from "@/lib/hooks/useSensors";
import { useRover } from "@/lib/hooks/useRover.ts";

const VoltagePlot = () => {
  const { batteryVoltage } = useSensors();
  const { isConnected } = useRover();

  return (
    <DashboardCard
      name={"voltage-plot"}
      className={"group relative h-full overflow-hidden"}
      header={
        <header
          className={"flex w-full flex-row items-center justify-between gap-2"}
        >
          <section
            className={"flex w-full flex-row items-center gap-2 select-none"}
          >
            <LucideZap size={18} className={"text-amber-500"} />
            <h1>Voltage</h1>
          </section>
          <span className={"font-mono text-sm"}>
            {isConnected ? (
              <NumberFlow
                value={Number(
                  (batteryVoltage == null ? 0 : batteryVoltage).toFixed(2),
                )}
                suffix={"V"}
              />
            ) : (
              <span className={"select-none"}>N/A</span>
            )}
          </span>
        </header>
      }
    >
      <div className={"h-full w-full overflow-hidden font-mono"}>
        <ErrorBoundary FallbackComponent={Fallback}>
          {isConnected ? (
            <Plot
              currentValue={batteryVoltage}
              borderColor={"rgb(245 158 11)"}
              backgroundColor={"rgba(245 158 11 / 50%)"}
              unit={"V"}
            />
          ) : (
            <div className={"flex h-full w-full items-center justify-center"}>
              <h1
                className={
                  "pb-4 font-mono text-sm text-neutral-500 select-none"
                }
              >
                Not Connected to Rover
              </h1>
            </div>
          )}
        </ErrorBoundary>
      </div>
    </DashboardCard>
  );
};

export default VoltagePlot;
