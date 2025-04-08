import { Button } from "@/components/ui/button.tsx";
import { LucidePause, LucidePlay, LucideZap } from "lucide-react";
import Plot from "@/components/ui/plot.tsx";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { useSensorsData } from "@/lib/store.ts";
import { useCallback, useEffect, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import Fallback from "@/components/Fallback.tsx";
import NumberFlow from "@number-flow/react";

const VoltagePlot = () => {
  const voltage = useSensorsData((state) => state.sensorsData.voltage);
  const setVoltage = useSensorsData((state) => state.setVoltage);

  const [voltagePause, setVoltagePause] = useState(false);
  const [voltageData, setVoltageData] = useState<
    { x: Date; y: number | null }[]
  >([]);

  const handleVoltageRefresh = useCallback(() => {
    const now = new Date();
    const newData = {
      x: now,
      y: !voltagePause ? 4 + Math.random() : null,
    };

    setVoltage(newData.y ?? 0);
    setVoltageData((prev) => {
      return [...prev.slice(prev.length > 10 ? 1 : 0), newData];
    });
  }, [setVoltage, voltagePause]);

  useEffect(() => {
    const interval = setInterval(() => {
      handleVoltageRefresh();
    }, 1000);
    return () => clearInterval(interval);
  }, [handleVoltageRefresh]);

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
            <NumberFlow
              value={Number((voltage == null ? 0 : voltage).toFixed(2))}
              suffix={"V"}
            />
          </span>
        </header>
      }
    >
      <Button
        onClick={() => {
          setVoltagePause(!voltagePause);
        }}
        className={
          "absolute bottom-2 left-2 z-50 size-8 scale-95 opacity-0 transition-all group-hover:scale-100 group-hover:opacity-100"
        }
        size={"icon"}
      >
        {!voltagePause ? <LucidePause size={16} /> : <LucidePlay size={16} />}
      </Button>
      <div className={"h-full w-full overflow-hidden font-mono"}>
        <ErrorBoundary FallbackComponent={Fallback}>
          <Plot
            data={voltageData}
            borderColor={"rgb(245 158 11)"}
            backgroundColor={"rgba(245 158 11 / 50%)"}
            unit={"V"}
          />
        </ErrorBoundary>
      </div>
    </DashboardCard>
  );
};

export default VoltagePlot;
