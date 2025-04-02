import { useRoverStatus } from "@/lib/store.ts";
import { Button } from "@/components/ui/button.tsx";
import { LucideBot, LucideGamepad, LucideLoaderCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { useState } from "react";

const DrivingMode = () => {
  const {
    switchDriveMode,
    roverStatus: { driveMode },
  } = useRoverStatus();

  const [isSwitching, setIsSwitching] = useState(false);

  const handleSwitchDriveMode = () => {
    setIsSwitching(true);

    const promise = () =>
      new Promise((resolve) =>
        setTimeout(() => {
          setIsSwitching(false);
          switchDriveMode();
          resolve({ name: "Switch Drive Mode" });
        }, 1000),
      );

    toast.promise(promise, {
      loading: "Switching drive mode...",
      success:
        "Drive mode switched to " +
        (driveMode === "manual" ? "autonomous" : "manual") +
        "!",
      error: "Failed to switch drive mode!",
      duration: 2000,
    });
  };

  return (
    <motion.div layout>
      <AnimatePresence mode={"popLayout"}>
        <Button
          disabled={isSwitching}
          className={
            "overflow-hidden @max-3xl/header:px-2 @max-3xl/header:text-[0px] [&>div]:transition-all [&>div]:@max-3xl/header:gap-0"
          }
          onClick={handleSwitchDriveMode}
        >
          <motion.div
            className={"flex flex-row items-center gap-2"}
            layout
            transition={{
              type: "spring",
              visualDuration: 0.4,
              bounce: 0.3,
            }}
            initial={{ y: 2, opacity: 0, filter: "blur(2px)" }}
            animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
            exit={{ y: 2, opacity: 0, filter: "blur(2px)" }}
            key={isSwitching ? "loading" : driveMode}
          >
            {isSwitching ? (
              <LucideLoaderCircle className={"animate-spin"} size={18} />
            ) : driveMode === "autonomous" ? (
              <LucideGamepad size={18} />
            ) : (
              <LucideBot size={18} />
            )}

            {isSwitching
              ? "Switching..."
              : driveMode === "manual"
                ? "Switch to Auto"
                : "Switch to Manual"}
          </motion.div>
        </Button>
      </AnimatePresence>
    </motion.div>
  );
};

export default DrivingMode;
