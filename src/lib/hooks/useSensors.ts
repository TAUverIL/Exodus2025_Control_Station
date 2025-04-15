import { useEffect, useState } from "react";
import { rover } from "../services/rover";
import {
  BatteryStateMessage,
  ImuMessage,
  LaserScanMessage,
} from "../types/ros";

/**
 * Hook for accessing rover sensor data
 * Provides battery, IMU and laser scan data from the rover
 */
export function useSensors() {
  const [batteryState, setBatteryState] = useState<BatteryStateMessage | null>(
    rover.getBatteryState(),
  );

  const [imuData, setImuData] = useState<ImuMessage | null>(rover.getImuData());

  const [laserScan, setLaserScan] = useState<LaserScanMessage | null>(
    rover.getLaserScan(),
  );

  // Subscribe to battery state updates
  useEffect(() => {
    const unsubscribe = rover.onBatteryUpdate((battery) => {
      setBatteryState(battery);
    });

    return unsubscribe;
  }, []);

  // Subscribe to IMU data updates
  useEffect(() => {
    const unsubscribe = rover.onImuUpdate((imu) => {
      setImuData(imu);
    });

    return unsubscribe;
  }, []);

  // Subscribe to laser scan updates
  useEffect(() => {
    const unsubscribe = rover.onLaserScanUpdate((scan) => {
      setLaserScan(scan);
    });

    return unsubscribe;
  }, []);

  // Calculate orientation in degrees from quaternion
  const getOrientation = () => {
    if (!imuData) return { roll: 0, pitch: 0, yaw: 0 };

    const { x, y, z, w } = imuData.orientation;

    // Convert quaternion to Euler angles
    const roll =
      Math.atan2(2 * (w * x + y * z), 1 - 2 * (x * x + y * y)) *
      (180 / Math.PI);
    const pitch = Math.asin(2 * (w * y - z * x)) * (180 / Math.PI);
    const yaw =
      Math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z)) *
      (180 / Math.PI);

    return { roll, pitch, yaw };
  };

  return {
    battery: batteryState,
    imu: imuData,
    laserScan,

    // Derived data
    orientation: getOrientation(),
    batteryPercentage: batteryState?.percentage ?? 0,
    batteryVoltage: batteryState?.voltage ?? 0,
    batteryCurrent: batteryState?.current ?? 0,
    isCharging: batteryState?.power_supply_status === 1, // 1 is POWER_SUPPLY_STATUS_CHARGING

    // IMU-derived data
    angularVelocity: imuData?.angular_velocity ?? { x: 0, y: 0, z: 0 },
    linearAcceleration: imuData?.linear_acceleration ?? { x: 0, y: 0, z: 0 },
  };
}
