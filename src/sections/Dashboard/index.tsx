import Battery from "@/widgets/Battery.tsx";
import Orientation from "@/widgets/Orientation.tsx";
import SensorsInformation from "@/widgets/SensorsInformation.tsx";
import VoltagePlot from "@/widgets/VoltagePlot.tsx";
import CurrentPlot from "@/widgets/CurrentPlot.tsx";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { LucideMap, LucideVideo } from "lucide-react";
import CamerasFeed from "@/widgets/CamerasFeed.tsx";
import MissionProgress from "@/widgets/MissionProgress.tsx";
import { useCameraFeed, usePanels } from "@/lib/store.ts";
import { AnimatePresence } from "motion/react";
import Map from "@/widgets/Map.tsx";
import { cn } from "@/lib/utils.ts";
// import { button, useControls } from "leva";

const Dashboard = () => {
  const { cameras } = useCameraFeed();
  const { camerasPanelMaximized, sensorsPanelMaximized } = usePanels();
  // const { setGps } = useSensorsData();

  // useControls({
  //   position: {
  //     value: [0, 5, 0],
  //     step: 0.1,
  //   },
  //   UpdatePosition: button((get) => {
  //     setGps(get("position"));
  //   }),
  // });

  return (
    <section
      className={"flex h-full w-full flex-row gap-2 overflow-hidden p-3"}
    >
      <section
        className={cn(
          "w-[22.5%] flex-col gap-2 overflow-hidden text-neutral-700",
          sensorsPanelMaximized ? "flex" : "hidden",
        )}
      >
        <Battery />
        <Orientation />
        <SensorsInformation />
        <VoltagePlot />
        <CurrentPlot />
      </section>
      <section
        className={"flex grow flex-col gap-2 overflow-hidden text-neutral-700"}
      >
        <AnimatePresence mode={"popLayout"}>
          <MissionProgress key={"mission-progress"} />
          <DashboardCard
            key={"navigation"}
            className={"grow justify-start"}
            header={
              <header
                className={
                  "flex w-full flex-row items-center gap-2 select-none"
                }
              >
                <LucideMap className={"text-teal-700"} size={18} />
                Navigation
              </header>
            }
          >
            <Map />
          </DashboardCard>
        </AnimatePresence>
      </section>
      <section
        className={cn(
          "w-[22.5%] flex-col gap-2 overflow-hidden text-neutral-700",
          camerasPanelMaximized ? "flex" : "hidden",
        )}
      >
        <DashboardCard
          className={"max-h-full"}
          header={
            <header className={"flex w-full flex-row items-center gap-2"}>
              <section
                className={"flex grow flex-row items-center gap-2 select-none"}
              >
                <LucideVideo size={18} />
                Cameras{" "}
                {cameras.filter((c) => c.status).length > 0 ? (
                  <span className={"font-mono text-xs text-rose-500"}>
                    ({cameras.filter((c) => c.status).length}/{cameras.length})
                  </span>
                ) : null}
              </section>
              <section>
                <span className={"text-sm text-neutral-500"}>
                  Total bitrate:{" "}
                  <span className={"font-mono"}>
                    {cameras
                      .filter((c) => c.status)
                      .reduce((acc, c) => acc + c.bitrate, 0)}
                    kbps
                  </span>
                </span>
              </section>
            </header>
          }
        >
          <CamerasFeed />
        </DashboardCard>
      </section>
    </section>
  );
};

export default Dashboard;
