import { useRoverStatus } from "@/lib/store.ts";
import { Button } from "@/components/ui/button.tsx";
import { LucideGamepad, LucideBot } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const DrivingMode = () => {
  const {
    switchDriveMode,
    roverStatus: { driveMode },
  } = useRoverStatus();

  return (
    <motion.div layout>
      <AnimatePresence mode={"popLayout"}>
        <Button className={"overflow-hidden"} onClick={switchDriveMode}>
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
            key={driveMode}
          >
            {driveMode === "autonomous" ? (
              <LucideGamepad size={18} />
            ) : (
              <LucideBot size={18} />
            )}
            {driveMode === "manual" ? "Switch to Auto" : "Switch to Manual"}
          </motion.div>
        </Button>
      </AnimatePresence>
    </motion.div>
  );
};

export default DrivingMode;
