import { useCameraFeed } from "@/lib/store";
import { Switch } from "@/components/ui/switch.tsx";
import { cn } from "@/lib/utils.ts";
import ReactPlayer from "react-player";
import { useCallback, useMemo, useRef, useState } from "react";
import { FullscreenIcon, LoaderCircle, Unplug, VideoOff } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import {
  Dialog,
  DialogContent,
  DialogTrigger,
} from "@/components/ui/dialog.tsx";
import BooleanStatusDot from "@/components/ui/BooleanStatusDot.tsx";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs.tsx";

interface CameraProps {
  index: number;
  status: boolean;
  label: string;
  bitrate?: number;
  url?: string;
}

const Camera = ({ index, status, label, bitrate = 0, url }: CameraProps) => {
  const {
    setCameraStatus,
    openCameraIndex,
    setOpenCameraIndex,
    setCameraBuffering,
  } = useCameraFeed();
  const cameras = useCameraFeed((state) => state.cameras);
  const playerRef = useRef<ReactPlayer>(null);
  const [isRetrying, setIsRetrying] = useState(false);

  const handleReconnection = useCallback(() => {
    setIsRetrying(true);
    setTimeout(() => setIsRetrying(false), 2000);
  }, []);

  const isFullscreenView =
    openCameraIndex !== null && openCameraIndex === label;

  const displayedBitrate = status ? bitrate : 0;

  const NoSignalContent = () => (
    <section className="flex h-full flex-col items-center justify-center">
      <div className="flex flex-row items-center gap-3 font-mono select-none dark:text-white">
        <VideoOff className="inline text-rose-500" size={18} />
        NO SIGNAL
      </div>
      <ReconnectButton />
    </section>
  );

  const ReconnectButton = () => (
    <Button
      onClick={handleReconnection}
      variant="link"
      className="opacity-60 transition hover:opacity-100 dark:text-white"
    >
      <div className="flex flex-row items-center gap-2">
        {isRetrying ? (
          <>
            <LoaderCircle className="animate-spin" />
            <span>Reconnecting...</span>
          </>
        ) : (
          <>
            <Unplug />
            <span>Reconnect</span>
          </>
        )}
      </div>
    </Button>
  );

  const handleDialogChange = (open: boolean) => {
    setOpenCameraIndex(open ? label : null);
  };

  const currentCamera = useMemo(
    () => cameras.find((c) => c.label === openCameraIndex),
    [cameras, openCameraIndex],
  );

  return (
    <div className="flex w-full flex-col gap-2 @min-sm/cameras:w-full @min-3xl/cameras:max-w-[calc(50%-8px)] @min-6xl/cameras:max-w-[calc(33%-8px)]">
      <header className="flex flex-row flex-wrap items-center justify-between gap-1">
        <section className="flex flex-row items-center gap-1 overflow-x-visible text-sm">
          <Switch
            withDot
            dotOffColor="#e5e5e5"
            dotOnColor="#e11d48"
            className="-ml-0.5 scale-80"
            checked={status}
            onCheckedChange={() => setCameraStatus(index, !status)}
          />
          <h2>{label}</h2>
        </section>
        <section className="text-sm font-light text-neutral-500">
          <span className="font-mono">{displayedBitrate}kbps</span>
        </section>
      </header>

      <div
        className={cn(
          "flex aspect-video w-full flex-col gap-2 overflow-hidden rounded-sm",
          status
            ? "border border-neutral-400/50"
            : "items-center justify-center bg-neutral-100 not-dark:border not-dark:border-neutral-300/50 dark:bg-black",
        )}
      >
        {!status && !isFullscreenView ? (
          <NoSignalContent />
        ) : (
          <div className="group relative active:brightness-95">
            <Dialog onOpenChange={handleDialogChange}>
              <DialogTrigger asChild>
                <FullscreenIcon className="absolute right-2 bottom-2 z-50 size-0 cursor-pointer rounded-sm border-black/10 p-1.5 text-white opacity-0 transition-all group-hover:size-8 group-hover:border group-hover:bg-black/30 group-hover:opacity-100 group-hover:shadow group-hover:backdrop-blur-md hover:scale-105 active:scale-95" />
              </DialogTrigger>
              <DialogContent className="min-h-fit max-w-3/4 min-w-3/4 rounded-lg rounded-tl-none border-0 bg-black/30 p-0 transition-all dark:bg-white/20 [&>button]:hidden">
                <Tabs
                  value={openCameraIndex ?? ""}
                  onValueChange={setOpenCameraIndex}
                >
                  <div className="relative">
                    <TabsList className="absolute -top-8 max-w-full gap-1 overflow-x-auto rounded-none bg-transparent p-0">
                      {cameras
                        .filter((c) => c.status)
                        .map((c) => (
                          <TabsTrigger
                            key={c.label}
                            style={{ backdropFilter: "blur(10px)" }}
                            className={cn(
                              "flex flex-row items-center justify-center gap-3 rounded-t-lg rounded-b-none bg-black/30 px-4 py-1 hover:bg-black/50 data-[state=active]:bg-black/30 data-[state=active]:text-white data-[state=inactive]:bg-black/40 data-[state=inactive]:hover:bg-black/50 dark:data-[state=active]:bg-white/20 dark:data-[state=inactive]:bg-white/10 dark:data-[state=inactive]:hover:bg-white/[0.15]",
                              "data-[state=inactive]:mt-1.5 data-[state=inactive]:text-white/80 data-[state=inactive]:shadow-[inset_0_-4px_0px_0px_#00000015] data-[state=inactive]:hover:text-white/90",
                            )}
                            value={c.label}
                          >
                            <BooleanStatusDot
                              status={c.label === openCameraIndex}
                              colorOn="#e11d48"
                            />
                            <h1 className="text-shadow text-base select-none">
                              {c.label}
                            </h1>
                          </TabsTrigger>
                        ))}
                    </TabsList>
                    <TabsContent
                      className="mt-0 aspect-video rounded-lg transition-all"
                      value={openCameraIndex ?? ""}
                    >
                      {openCameraIndex !== null && currentCamera?.url ? (
                        <section className="h-full overflow-hidden rounded-lg rounded-tl-none p-2 backdrop-blur-md">
                          <div className="h-full overflow-hidden rounded-sm border border-black/20 bg-black">
                            <ReactPlayer
                              playing={currentCamera?.status}
                              onBuffer={() => setCameraBuffering(index, true)}
                              onBufferEnd={() =>
                                setCameraBuffering(index, false)
                              }
                              stopOnUnmount
                              volume={0}
                              height="100%"
                              width="100%"
                              url={currentCamera?.url}
                            />
                          </div>
                        </section>
                      ) : (
                        <section className="flex h-full flex-col items-center justify-center text-white backdrop-blur-2xl">
                          <div className="flex flex-row items-center gap-3 font-mono select-none">
                            <VideoOff
                              className="inline text-rose-500"
                              size={18}
                            />
                            NO SIGNAL
                          </div>
                          <Button
                            onClick={handleReconnection}
                            variant="link"
                            className="text-white opacity-60 transition hover:opacity-100"
                          >
                            <div className="flex flex-row items-center gap-2">
                              {isRetrying ? (
                                <>
                                  <LoaderCircle className="animate-spin" />
                                  <span>Reconnecting...</span>
                                </>
                              ) : (
                                <>
                                  <Unplug />
                                  <span>Reconnect</span>
                                </>
                              )}
                            </div>
                          </Button>
                        </section>
                      )}
                    </TabsContent>
                  </div>
                </Tabs>
              </DialogContent>
            </Dialog>

            <div
              className={cn(isFullscreenView && "scale-105 blur-sm transition")}
            >
              <ReactPlayer
                ref={playerRef}
                playing={openCameraIndex === null}
                volume={0}
                height="100%"
                width="100%"
                url={url}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Camera;
