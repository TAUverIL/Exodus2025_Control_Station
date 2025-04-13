import { create } from "zustand";
import { rover } from "../services/rover";

interface SRoverStatusStore {
  roverStatus: {
    batteryLevel: number;
    isCharging: boolean;
    driveMode: "manual" | "autonomous";
    armAttached?: boolean;
    temperature?: number;
    cpuUsage?: number;
    memoryUsage?: number;
    diskUsage?: number;
  };
  setBatteryLevel: (level: number) => void;
  switchDriveMode: () => void;
  setRoverStatus: (status: Partial<SRoverStatusStore["roverStatus"]>) => void;
  isConnected: boolean;
  setIsConnected: (isConnected: boolean) => void;
}

export const useRoverStatus = create<SRoverStatusStore>((set) => ({
  roverStatus: {
    batteryLevel: 87,
    isCharging: false,
    driveMode: "manual",
  },
  isConnected: false,

  setBatteryLevel: (level) =>
    set((state) => ({
      roverStatus: { ...state.roverStatus, batteryLevel: level },
    })),

  switchDriveMode: () =>
    set((state) => {
      const newDriveMode =
        state.roverStatus.driveMode === "manual" ? "autonomous" : "manual";

      // Send command to ROS if connected
      if (state.isConnected) {
        rover.setDriveMode(newDriveMode).catch((error) => {
          console.error("Failed to switch drive mode via ROS:", error);
        });
      }

      return {
        roverStatus: {
          ...state.roverStatus,
          driveMode: newDriveMode,
        },
      };
    }),

  setRoverStatus: (status) =>
    set((state) => ({
      roverStatus: { ...state.roverStatus, ...status },
    })),

  setIsConnected: (isConnected) => set(() => ({ isConnected })),
}));

// Initialize ROS listener to update store when connected
// This is outside the store to only set up listeners once
let initialized = false;

export function initializeRoverStatusListeners() {
  if (initialized) return;

  rover.onStatusUpdate((status) => {
    useRoverStatus.setState((state) => ({
      isConnected: true,
      roverStatus: {
        ...state.roverStatus,
        batteryLevel: status.battery_level,
        isCharging: status.is_charging,
        driveMode: status.drive_mode as "manual" | "autonomous",
        armAttached: status.arm_attached,
        temperature: status.temperature,
        cpuUsage: status.cpu_usage,
        memoryUsage: status.memory_usage,
        diskUsage: status.disk_usage,
      },
    }));
  });

  rover.onBatteryUpdate((battery) => {
    useRoverStatus.setState((state) => ({
      roverStatus: {
        ...state.roverStatus,
        batteryLevel: battery.percentage * 100,
        isCharging: battery.power_supply_status === 1, // 1 is POWER_SUPPLY_STATUS_CHARGING
      },
    }));
  });

  initialized = true;
}
