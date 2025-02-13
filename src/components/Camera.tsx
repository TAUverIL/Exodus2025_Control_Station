import { useCameraFeed } from "@/lib/store.ts";
import { Switch } from "@/components/ui/switch.tsx";
import { motion } from "motion/react";
import { cn } from "@/lib/utils.ts";
import ReactPlayer from "react-player";
import { useRef } from "react";

interface CameraProps {
  index: number;
  status: boolean;
  label: string;
  bitrate?: number;
  url?: string;
}

const Camera = ({ index, status, label, bitrate, url }: CameraProps) => {
  const { setCameraStatus } = useCameraFeed();
  const playerRef = useRef<ReactPlayer>(null);

  return (
    <motion.div
      className={cn("flex w-full flex-col", status ? "gap-2" : "")}
      layout={"position"}
    >
      <header
        className={"flex flex-row flex-wrap items-center justify-between gap-1"}
      >
        <section
          className={
            "flex flex-row items-center gap-1 overflow-x-visible text-sm"
          }
        >
          <Switch
            withDot
            dotoffcolor={"neutral-200"}
            dotoncolor={"rose-600"}
            className={"-ml-0.5 scale-80"}
            checked={status}
            onCheckedChange={() => setCameraStatus(index, !status)}
          />
          <h2>{label}</h2>
        </section>
        <section className={"text-sm font-light text-neutral-500"}>
          <span className={"font-mono"}>{!status ? 0 : bitrate}kbps</span>
        </section>
      </header>

      <motion.div
        layout={"position"}
        className={cn(
          "flex aspect-video w-full flex-col gap-2 overflow-hidden rounded",
          status && "border border-neutral-400/50",
          !url && "bg-black",
        )}
        initial={{ height: 0, opacity: 0.7 }}
        animate={{
          height: status ? "auto" : 0,
          opacity: status ? 1 : 0.7,
        }}
        exit={{ height: 0, opacity: 0.7 }}
        transition={{
          height: { type: "spring", stiffness: 300, damping: 40 },
          opacity: { duration: 0.2 },
        }}
      >
        <ReactPlayer
          ref={playerRef}
          playing={true}
          volume={0}
          // controls={true}
          width={"100%"}
          url={url}
        />
      </motion.div>
    </motion.div>
  );
};

export default Camera;
