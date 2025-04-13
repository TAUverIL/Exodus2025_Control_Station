import { create } from "zustand";

interface SRoverStatusStore {
  roverStatus: {
    batteryLevel: number;
    isCharging: boolean;
    driveMode: "manual" | "autonomous";
  };
  setBatteryLevel: (level: number) => void;
  switchDriveMode: () => void;
}

export const useRoverStatus = create<SRoverStatusStore>((set) => ({
  roverStatus: {
    batteryLevel: 87,
    isCharging: false,
    driveMode: "manual",
  },
  setBatteryLevel: (level) =>
    set((state) => ({
      roverStatus: { ...state.roverStatus, batteryLevel: level },
    })),
  switchDriveMode: () =>
    set((state) => ({
      roverStatus: {
        ...state.roverStatus,
        driveMode:
          state.roverStatus.driveMode === "manual" ? "autonomous" : "manual",
      },
    })),
}));
