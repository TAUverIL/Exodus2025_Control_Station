import { Button } from "@/components/ui/button.tsx";
import { motion } from "motion/react";
import RobotArmIcon from "@/components/icons/RobotArmIcon.tsx";
import { useRobotArm } from "@/lib/hooks/useRobotArm";
import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useRoverStatus } from "@/lib/store";
import { Slider } from "@/components/ui/slider";
import { Grab, Hand, WifiOff } from "lucide-react";

const ArmControls = () => {
  const {
    moveJoint,
    openGripper,
    closeGripper,
    getJointNames,
    getJointPosition,
    isGripperOpen,
  } = useRobotArm();

  const { isConnected } = useRoverStatus();
  const [dialogOpen, setDialogOpen] = useState(false);

  const [jointPositions, setJointPositions] = useState<Record<string, number>>(
    {},
  );
  const jointNames = getJointNames();

  const handleJointSliderChange = (jointName: string, value: number[]) => {
    setJointPositions((prev) => ({
      ...prev,
      [jointName]: value[0],
    }));
    if (isConnected) {
      moveJoint(jointName, value[0]);
    }
  };

  const handleGripperAction = (open: boolean) => {
    if (isConnected) {
      open ? openGripper() : closeGripper();
    }
  };

  return (
    <motion.div layout>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button className="transition-all">
            <div className="flex flex-row items-center gap-2 transition-[margin,padding]">
              <RobotArmIcon />
              Arm Controls
            </div>
          </Button>
        </DialogTrigger>
        <DialogContent className="min-w-fit">
          <DialogHeader>
            <DialogTitle>Robot Arm Controls</DialogTitle>
            <DialogDescription>
              {isConnected
                ? "Adjust the position of each joint using the sliders below."
                : "Connect to ROS to control the robot arm."}
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col gap-4 py-4">
            {isConnected ? (
              <>
                {jointNames.length > 0 ? (
                  jointNames.map((jointName) => (
                    <div
                      key={jointName}
                      className="flex flex-row items-center gap-4"
                    >
                      <label className="w-28 text-right font-medium">
                        {jointName}
                      </label>
                      <div className="flex-1">
                        <Slider
                          defaultValue={[getJointPosition(jointName) || 0]}
                          max={180}
                          step={1}
                          onValueChange={(value) =>
                            handleJointSliderChange(jointName, value)
                          }
                        />
                      </div>
                      <span className="text-muted-foreground w-10 text-center">
                        {Math.round(
                          jointPositions[jointName] ||
                            getJointPosition(jointName) ||
                            0,
                        )}
                        °
                      </span>
                    </div>
                  ))
                ) : (
                  <div className="text-muted-foreground py-4 text-center">
                    No joint data available from the rover.
                  </div>
                )}
                <div className="mt-4 flex justify-between gap-4">
                  <Button
                    className="flex-1"
                    onClick={() => handleGripperAction(true)}
                    disabled={isGripperOpen || !isConnected}
                    title={
                      isGripperOpen ? "Gripper is already open" : "Open gripper"
                    }
                  >
                    <Hand />
                    Open Gripper
                  </Button>
                  <Button
                    className="flex-1"
                    onClick={() => handleGripperAction(false)}
                    disabled={!isGripperOpen || !isConnected}
                    title={
                      !isGripperOpen
                        ? "Gripper is already closed"
                        : "Close gripper"
                    }
                  >
                    <Grab />
                    Close Gripper
                  </Button>
                </div>
              </>
            ) : (
              <div className="flex flex-col items-center justify-center gap-4 p-6 text-center">
                <WifiOff className="text-muted-foreground mb-2 h-10 w-10" />
                <section>
                  <p className="text-muted-foreground">
                    ROS connection required to control the arm.
                  </p>
                  <p className="text-muted-foreground mt-2 text-sm">
                    Connect to ROS using the connection button in the header.
                  </p>
                </section>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

export default ArmControls;
