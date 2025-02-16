import StatusIndicator from "@/components/ui/status-indicator.tsx";
import { STATUS } from "@/lib/constants.ts";
import Time from "@/components/ui/time.tsx";
import { usePanels, useRoverStatus } from "@/lib/store.ts";
import { Button } from "@/components/ui/button.tsx";
import { cn } from "@/lib/utils.ts";

const Footer = () => {
  const {
    roverStatus: { driveMode },
  } = useRoverStatus();

  const {
    toggleCamerasPanel,
    toggleSensorsPanel,
    camerasPanelMaximized,
    sensorsPanelMaximized,
  } = usePanels();

  return (
    <footer
      className={
        "flex h-8 w-full flex-row items-center justify-between border border-t border-neutral-300 bg-gradient-to-t from-neutral-300 to-neutral-300/50 px-3 font-mono text-neutral-800"
      }
    >
      <section className={"flex grow flex-row items-center gap-2"}>
        <StatusIndicator status={STATUS.ONLINE} />
        <span className={"text-xs text-zinc-500 select-none"}>|</span>
        <span className={"text-sm text-zinc-600 select-none"}>
          Drive Mode:{" "}
          <span className={"text-zinc-800"}>
            {driveMode.toLocaleUpperCase()}
          </span>
        </span>
      </section>
      <section className={"flex flex-row gap-2"}>
        <Button
          className={cn("px-1", sensorsPanelMaximized && "underline")}
          variant={"link"}
          onClick={toggleSensorsPanel}
        >
          Sensors
        </Button>
        <Button
          className={cn("px-1", camerasPanelMaximized && "underline")}
          variant={"link"}
          onClick={toggleCamerasPanel}
        >
          Cameras
        </Button>
        <Time />
      </section>
    </footer>
  );
};

export default Footer;
