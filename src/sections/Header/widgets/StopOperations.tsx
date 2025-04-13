import { LucideCheck, LucideLoaderCircle, LucidePower } from "lucide-react";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";
import { ButtonHoldAndRelease } from "@/components/ui/hold-and-release-button.tsx";
import { useRoverStatus } from "@/lib/store";
import { rover } from "@/lib/services/rover";

const StopOperations = () => {
  const [isShuttingDown, setIsShuttingDown] = useState(false);
  const [successful, setSuccessful] = useState(false);
  const { isConnected } = useRoverStatus();

  const attemptShutdown = () => {
    setIsShuttingDown(true);

    if (isConnected) {
      // Send emergency stop command via ROS
      rover.emergencyStop();

      // Disconnect from ROS server after emergency stop
      rover.disconnect();

      // Update UI state
      setTimeout(() => {
        setIsShuttingDown(false);
        setSuccessful(true);
      }, 1000);

      toast.warning("Emergency stop activated! Disconnected from server.");
    }
  };

  useEffect(() => {
    if (successful) {
      setTimeout(() => {
        setSuccessful(false);
      }, 2000);
    }
  }, [successful]);

  return (
    <motion.div layout>
      <AnimatePresence mode={"popLayout"}>
        <ButtonHoldAndRelease
          className={"overflow-hidden"}
          disabled={isShuttingDown || successful || !isConnected}
          handler={attemptShutdown}
          holdDuration={1000}
        >
          <motion.div
            className={
              "active:text-shadow:none flex h-full w-full flex-row items-center gap-2 transition-[margin,padding]"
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
            key={successful ? "success" : isShuttingDown ? "loading" : "idle"}
          >
            {successful ? (
              <LucideCheck />
            ) : isShuttingDown ? (
              <LucideLoaderCircle className={"animate-spin"} />
            ) : (
              <LucidePower />
            )}
            {isShuttingDown
              ? "Shutting Down..."
              : successful
                ? "Success!"
                : "Stop Operations"}
          </motion.div>
        </ButtonHoldAndRelease>
      </AnimatePresence>
    </motion.div>
  );
};

export default StopOperations;
