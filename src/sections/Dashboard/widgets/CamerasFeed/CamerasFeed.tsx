import Camera from "@/sections/Dashboard/widgets/CamerasFeed/Camera.tsx";
import { useCameraFeed } from "@/lib/store";
import { AnimatePresence, LayoutGroup } from "motion/react";
import { LucideVideo } from "lucide-react";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { memo } from "react";

const CamerasFeed = memo(() => {
  const { cameras } = useCameraFeed();

  return (
    <DashboardCard
      name={"cameras-feed"}
      className={"@container/cameras h-full max-h-full overflow-hidden"}
      header={
        <header
          className={"flex w-full flex-row items-center justify-between gap-2"}
        >
          <h1 className={"flex w-fit flex-row items-center gap-2 select-none"}>
            <LucideVideo size={18} />
            Cameras{" "}
            {cameras.filter((c) => c.status).length > 0 ? (
              <span className={"grow font-mono text-xs text-rose-500"}>
                ({cameras.filter((c) => c.status).length}/{cameras.length})
              </span>
            ) : null}
          </h1>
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
      <LayoutGroup>
        <AnimatePresence mode={"popLayout"}>
          <div
            className={
              "no-scrollbar flex max-h-full w-full flex-row flex-wrap items-stretch gap-2 overflow-y-auto rounded"
            }
          >
            {cameras.map((c, i) => (
              <Camera
                index={i}
                key={c.label}
                url={c.url}
                status={c.status}
                label={c.label}
                bitrate={c.bitrate}
              />
            ))}
          </div>
        </AnimatePresence>
      </LayoutGroup>
    </DashboardCard>
  );
});

export default CamerasFeed;
