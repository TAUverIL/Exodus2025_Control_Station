import { Button } from "@/components/ui/button.tsx";
import { LucidePause, LucidePlay, LucidePlugZap } from "lucide-react";
import Plot from "@/components/ui/plot.tsx";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { useSensorsData } from "@/lib/store.ts";
import { useCallback, useEffect, useState } from "react";
import { ErrorBoundary } from "react-error-boundary";
import Fallback from "@/components/Fallback.tsx";
import NumberFlow from "@number-flow/react";

const CurrentPlot = () => {
  const current = useSensorsData((state) => state.sensorsData.current);
  const setCurrent = useSensorsData((state) => state.setCurrent);

  const [currentPause, setCurrentPause] = useState(false);
  const [currentData, setCurrentData] = useState<
    { x: Date; y: number | null }[]
  >([]);

  const handleCurrentRefresh = useCallback(() => {
    const now = new Date();
    const newData = {
      x: now,
      y: !currentPause ? 40 + Math.random() * 9 : null,
    };

    setCurrent(newData.y ?? 0);
    setCurrentData((prev) => {
      return [...prev.slice(prev.length > 10 ? 1 : 0), newData];
    });
  }, [setCurrent, currentPause]);

  useEffect(() => {
    const interval = setInterval(() => {
      handleCurrentRefresh();
    }, 1000);
    return () => clearInterval(interval);
  }, [handleCurrentRefresh]);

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
            <NumberFlow
              value={Number((current == null ? 0 : current).toFixed(2))}
              suffix={"A"}
            />
          </span>
        </header>
      }
    >
      <Button
        onClick={() => {
          setCurrentPause(!currentPause);
        }}
        className={
          "absolute bottom-2 left-2 z-50 size-8 scale-95 opacity-0 transition-all group-hover:scale-100 group-hover:opacity-100"
        }
        size={"icon"}
      >
        {!currentPause ? <LucidePause size={16} /> : <LucidePlay size={16} />}
      </Button>
      <div className={"h-full w-full overflow-hidden font-mono"}>
        <ErrorBoundary FallbackComponent={Fallback}>
          <Plot
            data={currentData}
            borderColor={"rgb(79 70 229)"}
            backgroundColor={"rgba(79 70 229 / 50%)"}
            unit={"A"}
          />
        </ErrorBoundary>
      </div>
    </DashboardCard>
  );
};

export default CurrentPlot;
