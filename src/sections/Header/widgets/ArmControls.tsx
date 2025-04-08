import { Button } from "@/components/ui/button.tsx";
import { motion } from "motion/react";
import RobotArmIcon from "@/components/icons/RobotArmIcon.tsx";

const ArmControls = () => {
  return (
    <motion.div layout>
      <Button className={"transition-all"}>
        <div
          className={
            "flex flex-row items-center gap-2 transition-[margin,padding]"
          }
        >
          <RobotArmIcon />
          Arm Controls
        </div>
      </Button>
    </motion.div>
  );
};

export default ArmControls;
