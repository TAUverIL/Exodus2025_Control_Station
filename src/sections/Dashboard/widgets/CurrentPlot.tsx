import { LucidePlugZap } from "lucide-react";
import Plot from "@/components/ui/plot.tsx";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { ErrorBoundary } from "react-error-boundary";
import Fallback from "@/components/Fallback.tsx";
import NumberFlow from "@number-flow/react";
import { useSensors } from "@/lib/hooks/useSensors";
import { useRover } from "@/lib/hooks/useRover.ts";

const CurrentPlot = () => {
  const { batteryCurrent } = useSensors();
  const { isConnected } = useRover();

  return (
    <DashboardCard
      name={"current-plot"}
      className={"group relative h-full overflow-hidden"}
      header={
        <header
          className={"flex w-full flex-row items-center justify-between gap-2"}
        >
          <section
            className={"flex w-full flex-row items-center gap-2 select-none"}
          >
            <LucidePlugZap size={18} className={"text-indigo-700"} />
            <h1>Current</h1>
          </section>
          <span className={"font-mono text-sm"}>
            {isConnected ? (
              <NumberFlow
                value={Number(
                  (batteryCurrent == null ? 0 : batteryCurrent).toFixed(2),
                )}
                suffix={"A"}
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
              currentValue={batteryCurrent}
              borderColor={"rgb(79 70 229)"}
              backgroundColor={"rgba(79 70 229 / 50%)"}
              unit={"A"}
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

export default CurrentPlot;
