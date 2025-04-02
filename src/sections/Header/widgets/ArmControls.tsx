import { Button } from "@/components/ui/button.tsx";
import { motion } from "motion/react";
import RobotArmIcon from "@/components/icons/RobotArmIcon.tsx";

const ArmControls = () => {
  return (
    <motion.div layout>
      <Button
        className={
          "transition-all @max-3xl/header:gap-0 @max-3xl/header:px-2 @max-3xl/header:text-[0px]"
        }
      >
        <RobotArmIcon />
        Arm Controls
      </Button>
    </motion.div>
  );
};

export default ArmControls;
