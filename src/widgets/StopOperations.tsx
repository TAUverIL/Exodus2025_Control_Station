import { LucideCheck, LucideLoaderCircle, LucidePower } from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { toast } from "sonner";

const StopOperationsButton = () => {
  const [isShuttingDown, setIsShuttingDown] = useState(false);
  const [successful, setSuccessful] = useState(false);

  const attemptShutdown = () => {
    setIsShuttingDown(true);

    const promise = () =>
      new Promise((resolve) =>
        setTimeout(() => {
          setIsShuttingDown(false);
          setSuccessful(true);
          resolve({ name: "Shutdown" });
        }, 1000),
      );

    toast.promise(promise, {
      loading: "Shutting down...",
      success: "Successfully shut down the rover!",
      error: "Failed to shut down the rover!",
      duration: 2000,
    });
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
        <Button
          className={"overflow-hidden"}
          variant={"destructive"}
          disabled={isShuttingDown}
          onClick={attemptShutdown}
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
        </Button>
      </AnimatePresence>
    </motion.div>
  );
};

export default StopOperationsButton;
