import { Button } from "@/components/ui/button.tsx";
import { LucidePause, LucidePlay, LucidePlugZap } from "lucide-react";
import Plot from "@/components/ui/plot.tsx";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { useSensorsData } from "@/lib/store.ts";
import { useState } from "react";

const CurrentPlot = () => {
  const {
    sensorsData: { current },
    setCurrent,
  } = useSensorsData();

  const handleCurrentRefresh = () => {
    const now = Date.now();
    const newData = {
      x: now,
      y: 40 + Math.random() * 9,
    };

    if (!currentPause) {
      setCurrent(newData.y);
      setCurrentData((prev) => {
        return [...prev, newData];
      });
    }
  };
  const [currentPause, setCurrentPause] = useState(false);
  const [currentData, setCurrentData] = useState<{ x: number; y: number }[]>(
    [],
  );

  return (
    <DashboardCard
      className={"group relative h-49 overflow-hidden"}
      header={
        <header
          className={"flex w-full flex-row items-center justify-between gap-2"}
        >
          <section
            className={"flex w-full flex-row items-center gap-2 select-none"}
          >
            <LucidePlugZap size={18} className={"text-indigo-600"} />
            <h1>Current</h1>
          </section>
          <span className={"font-mono text-sm"}>{current.toFixed(2)}mA</span>
        </header>
      }
    >
      <Button
        onClick={() => {
          setCurrentPause(!currentPause);
        }}
        className={
          "absolute bottom-2 left-2 size-8 scale-95 opacity-0 transition-all group-hover:scale-100 group-hover:opacity-100"
        }
        size={"icon"}
      >
        {!currentPause ? <LucidePause size={16} /> : <LucidePlay size={16} />}
      </Button>
      <div className={"h-full w-full overflow-hidden font-mono"}>
        <Plot
          data={currentData}
          pause={currentPause}
          onRefresh={handleCurrentRefresh}
          borderColor={"rgb(79 70 229)"}
          backgroundColor={"rgba(79 70 229 / 50%)"}
        />
      </div>
    </DashboardCard>
  );
};

export default CurrentPlot;
