import { Button } from "@/components/ui/button.tsx";
import { motion } from "motion/react";
import RobotArmIcon from "@/components/icons/RobotArmIcon.tsx";

const ArmControls = () => {
  return (
    <motion.div layout>
      <Button>
        <RobotArmIcon />
        Arm Controls
      </Button>
    </motion.div>
  );
};

export default ArmControls;
