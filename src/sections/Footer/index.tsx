import StatusIndicator from "@/components/ui/status-indicator.tsx";
import { STATUS } from "@/lib/constants.ts";
import Time from "@/components/ui/time.tsx";
import { useRoverStatus } from "@/lib/store.ts";

const Footer = () => {
  const {
    roverStatus: { driveMode },
  } = useRoverStatus();

  // const {
  //   toggleCamerasPanel,
  //   toggleSensorsPanel,
  //   camerasPanelMaximized,
  //   sensorsPanelMaximized,
  // } = usePanels();

  return (
    <footer
      className={
        "flex h-8 w-full flex-row items-center justify-between border-t border-neutral-300 bg-gradient-to-t from-neutral-300 to-neutral-300/50 px-3 font-mono text-neutral-800 dark:border-neutral-700/50 dark:from-neutral-800/50 dark:to-neutral-800/20 dark:text-neutral-200"
      }
    >
      <section className={"flex grow flex-row items-center gap-2"}>
        <StatusIndicator status={STATUS.ONLINE} />
        <span className={"text-xs text-zinc-500 select-none"}>|</span>
        <span
          className={"text-sm text-zinc-600 select-none dark:text-zinc-400"}
        >
          Drive Mode:{" "}
          <span className={"text-zinc-800 dark:text-zinc-200"}>
            {driveMode.toLocaleUpperCase()}
          </span>
        </span>
      </section>
      <section className={"flex flex-row items-center gap-2"}>
        {/*<section className={"flex flex-row items-center gap-2"}>*/}
        {/*  <Button*/}
        {/*    className={cn(*/}
        {/*      "h-fit rounded-none px-1 py-0 opacity-60 transition-all hover:opacity-100 active:bg-black active:text-white active:no-underline dark:active:bg-white dark:active:text-black",*/}
        {/*      sensorsPanelMaximized && "underline",*/}
        {/*    )}*/}
        {/*    variant={"link"}*/}
        {/*    onClick={toggleSensorsPanel}*/}
        {/*  >*/}
        {/*    SENSORS*/}
        {/*  </Button>*/}
        {/*  <Button*/}
        {/*    className={cn(*/}
        {/*      "h-fit rounded-none px-1 py-0 opacity-60 transition-all hover:opacity-100 active:bg-black active:text-white active:no-underline dark:active:bg-white dark:active:text-black",*/}
        {/*      camerasPanelMaximized && "underline",*/}
        {/*    )}*/}
        {/*    variant={"link"}*/}
        {/*    onClick={toggleCamerasPanel}*/}
        {/*  >*/}
        {/*    CAMERAS*/}
        {/*  </Button>*/}
        {/*</section>*/}
        {/*<span className={"text-xs text-zinc-500 select-none"}>|</span>*/}
        <Time />
      </section>
    </footer>
  );
};

export default Footer;
