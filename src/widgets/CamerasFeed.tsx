import Camera from "@/components/Camera.tsx";
import { useCameraFeed } from "@/lib/store.ts";
import { AnimatePresence, LayoutGroup } from "motion/react";

const CamerasFeed = () => {
  const { cameras } = useCameraFeed();

  return (
    <div
      className={"flex h-full w-full flex-col gap-2 overflow-y-auto rounded"}
    >
      <AnimatePresence mode={"popLayout"}>
        <LayoutGroup>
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
        </LayoutGroup>
      </AnimatePresence>
    </div>
  );
};

export default CamerasFeed;
