import { useEffect, useState } from "react";
import { rover } from "../services/rover";
import { JointStateMessage } from "../types/ros";

/**
 * Hook for controlling the rover's robotic arm
 * Provides joint state data and control functions for the arm
 */
export function useRobotArm() {
  const [jointStates, setJointStates] = useState<JointStateMessage | null>(
    rover.getJointStates(),
  );

  // Track gripper state with a boolean (true = open, false = closed)
  const [isGripperOpen, setIsGripperOpen] = useState<boolean>(false);

  // Subscribe to joint state updates
  useEffect(() => {
    const unsubscribe = rover.onJointStateUpdate((jointState) => {
      setJointStates(jointState);
    });

    return unsubscribe;
  }, []);

  // Get the current position of a joint by name
  const getJointPosition = (jointName: string): number | null => {
    if (!jointStates) return null;

    const index = jointStates.name.indexOf(jointName);
    if (index === -1) return null;

    return jointStates.position[index];
  };

  // Get all available joint names
  const getJointNames = (): string[] => {
    if (!jointStates) return [];
    return jointStates.name;
  };

  // Handle opening the gripper
  const openGripper = (force?: number) => {
    rover.controlGripper(true, force);
    setIsGripperOpen(true);
  };

  // Handle closing the gripper
  const closeGripper = (force?: number) => {
    rover.controlGripper(false, force);
    setIsGripperOpen(false);
  };

  return {
    jointStates,
    getJointPosition,
    getJointNames,
    isGripperOpen,

    // Control methods
    moveJoint: (jointName: string, position: number, speed?: number) =>
      rover.moveArmJoint(jointName, position, speed),

    openGripper,
    closeGripper,
  };
}
