import { useRoverStatus } from "@/lib/store";
import { Button } from "@/components/ui/button.tsx";
import { LucideBot, LucideGamepad, LucideLoaderCircle } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { useState } from "react";
import { rover } from "@/lib/services/rover";

const DrivingMode = () => {
  const {
    switchDriveMode,
    roverStatus: { driveMode },
    isConnected,
  } = useRoverStatus();

  const [isSwitching, setIsSwitching] = useState(false);

  const handleSwitchDriveMode = async () => {
    setIsSwitching(true);

    // If connected to ROS, send the command via ROS
    if (isConnected) {
      try {
        const newMode = driveMode === "manual" ? "autonomous" : "manual";
        await rover.setDriveMode(newMode);
      } catch (error) {
        console.error("Error switching drive mode:", error);
      } finally {
        setIsSwitching(false);
      }
    } else {
      // If not connected to ROS, use simulated functionality
      const promise = () =>
        new Promise((resolve) =>
          setTimeout(() => {
            switchDriveMode();
            resolve({ name: "Switch Drive Mode" });
          }, 1000),
        );

      toast.promise(promise, {
        loading: "Switching drive mode...",
        success: `Drive mode switched to ${
          driveMode === "manual" ? "autonomous" : "manual"
        }`,
        error: "Failed to switch drive mode",
      });

      setTimeout(() => {
        setIsSwitching(false);
      }, 1000);
    }
  };

  return (
    <motion.div layout>
      <Button
        className={"overflow-hidden"}
        variant={"main"}
        disabled={isSwitching}
        onClick={handleSwitchDriveMode}
      >
        <motion.div
          className={
            "flex flex-row items-center gap-2 transition-[margin,padding]"
          }
          layout
          transition={{
            type: "spring",
            visualDuration: 0.4,
            bounce: 0.3,
          }}
          initial={{ y: 2, opacity: 0, filter: "blur(2px)" }}
          animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
          exit={{ y: 2, opacity: 0, filter: "blur(2px)" }}
          key={isSwitching ? "switching" : driveMode}
        >
          {isSwitching ? (
            <LucideLoaderCircle className={"animate-spin"} />
          ) : driveMode === "manual" ? (
            <LucideGamepad />
          ) : (
            <LucideBot />
          )}
          {isSwitching
            ? "Switching..."
            : driveMode === "manual"
              ? "Manual Mode"
              : "Autonomous Mode"}
        </motion.div>
      </Button>
    </motion.div>
  );
};

export default DrivingMode;
