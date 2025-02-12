import { create } from "zustand";

interface SSensorsDataStore {
  sensorsData: {
    orientation: {
      pitch: number;
      roll: number;
      yaw: number;
    };
    accelerometer: {
      x: number;
      y: number;
      z: number;
    };
    temperature: number;
    current: number;
    voltage: number;
  };
  setOrientation: (data: { pitch: number; roll: number; yaw: number }) => void;
  setVoltage: (voltage: number) => void;
  setCurrent: (current: number) => void;
}

export const useSensorsData = create<SSensorsDataStore>((set) => ({
  sensorsData: {
    orientation: {
      pitch: 0,
      roll: 0,
      yaw: 0,
    },
    accelerometer: {
      x: 0,
      y: 0,
      z: 0,
    },
    temperature: 0,
    current: 0,
    voltage: 0,
  },
  setOrientation: (data) =>
    set((state) => ({
      sensorsData: { ...state.sensorsData, orientation: data },
    })),
  setVoltage: (voltage) =>
    set((state) => ({
      sensorsData: { ...state.sensorsData, voltage: voltage },
    })),
  setCurrent: (current) =>
    set((state) => ({
      sensorsData: { ...state.sensorsData, current: current },
    })),
}));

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
    batteryLevel: 100,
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
