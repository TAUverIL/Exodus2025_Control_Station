import { useCameraFeed } from "@/lib/store.ts";
import { Switch } from "@/components/ui/switch.tsx";
import { motion } from "motion/react";
import { cn } from "@/lib/utils.ts";
import ReactPlayer from "react-player";
import { useCallback, useRef, useState } from "react";
import { LucideLoaderCircle, Unplug, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";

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
  const [isRetrying, setIsRetrying] = useState(false);

  const handleReconnection = useCallback(() => {
    setIsRetrying(true);
    setTimeout(() => {
      setIsRetrying(false);
    }, 2000);
  }, []);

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
            dotOffColor={"#e5e5e5"}
            dotOnColor={"#e11d48"}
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
          !url && "items-center justify-center bg-black",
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
        {!url ? (
          <section className={"flex flex-col items-center justify-center"}>
            <div
              className={
                "flex flex-row items-center gap-3 font-mono text-white select-none"
              }
            >
              <VideoOff className={"inline text-rose-500"} size={18} />
              NO SIGNAL
            </div>
            <Button
              onClick={handleReconnection}
              variant={"link"}
              className={"text-white opacity-60 transition hover:opacity-100"}
            >
              <motion.div
                className={"flex flex-row items-center gap-2"}
                layout={"position"}
              >
                {isRetrying ? (
                  <>
                    <LucideLoaderCircle className={"animate-spin"} />
                    <span>Reconnecting...</span>
                  </>
                ) : (
                  <>
                    <Unplug />
                    <span>Reconnect</span>
                  </>
                )}
              </motion.div>
            </Button>
          </section>
        ) : (
          <ReactPlayer
            ref={playerRef}
            playing={status}
            volume={0}
            // controls={true}
            width={"100%"}
            url={url}
          />
        )}
      </motion.div>
    </motion.div>
  );
};

export default Camera;
