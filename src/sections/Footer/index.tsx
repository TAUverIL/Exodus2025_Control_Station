import StatusIndicator from "@/components/ui/status-indicator.tsx";
import { STATUS } from "@/lib/constants.ts";
import Time from "@/components/ui/time.tsx";
import { useMissionProgress, useRoverStatus } from "@/lib/store.ts";

const Footer = () => {
  const {
    roverStatus: { driveMode },
  } = useRoverStatus();

  const {} = useMissionProgress();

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
      <section>
        <Time />
      </section>
    </footer>
  );
};

export default Footer;
