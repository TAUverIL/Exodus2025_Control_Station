import { useEffect, useState } from "react";
import { rover } from "../services/rover";
import { RoverStatusMessage } from "../types/ros";

/**
 * Hook for accessing rover status data and control functions
 * Provides the current rover status and methods to control the rover
 */
export function useRover() {
  const [isConnected, setIsConnected] = useState<boolean>(
    rover.getConnectionStatus() === "connected",
  );

  const [roverStatus, setRoverStatus] = useState<RoverStatusMessage | null>(
    rover.getRoverStatus(),
  );

  // Set up connection status polling
  useEffect(() => {
    const checkConnection = () => {
      const status = rover.getConnectionStatus();
      setIsConnected(status === "connected");
    };

    // Check connection status every 2 seconds
    const interval = setInterval(checkConnection, 2000);

    // Initial check
    checkConnection();

    return () => {
      clearInterval(interval);
    };
  }, []);

  // Subscribe to rover status updates
  useEffect(() => {
    const unsubscribe = rover.onStatusUpdate((status) => {
      setRoverStatus(status);
    });

    return unsubscribe;
  }, []);

  return {
    isConnected,
    status: roverStatus,

    // Connection methods
    connect: (url?: string) => rover.init(url),
    disconnect: () => rover.disconnect(),

    // Control methods
    drive: (linear: number, angular: number) => rover.drive(linear, angular),
    stop: () => rover.stop(),
    emergencyStop: () => rover.emergencyStop(),
    setDriveMode: (mode: "manual" | "autonomous") => rover.setDriveMode(mode),
    resetOdometry: () => rover.resetOdometry(),
  };
}
