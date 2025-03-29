import { create } from "zustand";
import { Triplet } from "@react-three/cannon";
import { DEFAULT_LAYOUT } from "@/lib/constants.ts";
import { Sizing } from "@/lib/types.ts";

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
    gps: Triplet;
    temperature: number;
    current: number;
    voltage: number;
  };
  setOrientation: (data: { pitch: number; roll: number; yaw: number }) => void;
  setVoltage: (voltage: number) => void;
  setCurrent: (current: number) => void;
  setGps: (gps: Triplet) => void;
  setAccelerometer: (accelerometer: {
    x: number;
    y: number;
    z: number;
  }) => void;
}

export const useSensorsData = create<SSensorsDataStore>((set) => ({
  sensorsData: {
    orientation: {
      pitch: 0,
      roll: 0,
      yaw: 0,
    },
    accelerometer: {
      x: 0.12,
      y: 1.41,
      z: 0.04,
    },
    gps: [0, 6, 0],
    temperature: 14.34,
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
  setGps: (gps) =>
    set((state) => ({
      sensorsData: { ...state.sensorsData, gps: gps },
    })),
  setAccelerometer: (accelerometer) =>
    set((state) => ({
      sensorsData: { ...state.sensorsData, accelerometer },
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

interface SRelayBoardStore {
  switches: {
    title: string;
    state: boolean;
    color?: string;
  }[];
  toggleSwitch: (index: number) => void;
}

export const useRelayBoard = create<SRelayBoardStore>((set) => ({
  switches: [
    { title: "Switch 1", state: false, color: "#ef4444" },
    { title: "Switch 2", state: false, color: "#3b82f6" },
    { title: "Switch 3", state: false, color: "#22c55e" },
    { title: "Switch 4", state: false, color: "#eab308" },
  ],

  toggleSwitch: (index) =>
    set((state) => {
      const switches = state.switches.map((relayBoardSwitch, i) => {
        if (i === index) {
          return { ...relayBoardSwitch, state: !relayBoardSwitch.state };
        }
        return relayBoardSwitch;
      });
      return { switches };
    }),
}));

interface SCameraFeedStore {
  cameras: {
    status: boolean;
    label: string;
    bitrate: number;
    url?: string;
  }[];
  setCameraStatus: (index: number, status: boolean) => void;
}

export const useCameraFeed = create<SCameraFeedStore>((set) => ({
  cameras: [
    {
      status: false,
      label: "Science Camera",
      bitrate: 232,
      url: "https://kan11w.media.kan.org.il/hls/live/2105694/2105694/master.m3u8",
    },
    {
      status: false,
      label: "ZED 2i 3D Camera 1",
      bitrate: 120,
      url: "https://kan23.media.kan.org.il/hls/live/2024691/2024691/master.m3u8",
    },
    {
      status: false,
      label: "ZED 2i 3D Camera 2",
      bitrate: 120,
      url: "https://makan.media.kan.org.il/hls/live/2024680/2024680/master.m3u8",
    },
    {
      status: false,
      label: "ZED 2i 3D Camera 3",
      bitrate: 120,
      url: "https://bcovlive-a.akamaihd.net/ecf224f43f3b43e69471a7b626481af0/eu-central-1/5377161796001/playlist.m3u8",
    },
    { status: false, label: "Reverse Camera", bitrate: 232 },
    { status: false, label: "Arm Control", bitrate: 120 },
  ],
  setCameraStatus: (index, status) =>
    set((state) => {
      const cameras = state.cameras.map((camera, i) => {
        if (i === index) {
          return { ...camera, status };
        }
        return camera;
      });
      return { cameras };
    }),
}));

export type Task = {
  title: string;
  allocatedTime: number;
  elapsedTime: number;
  subTasks: SubTask[];
};

export type SubTask = {
  title: string;
  progress: number;
  isMultiStage: boolean;
  numberOfStages?: number;
  maxProgress?: number;
};

interface SMissionProgressStore {
  tasks: Task[];
  currentTaskIndex: number;
  setCurrentTaskIndex: (index: number) => void;
  displayedTaskIndex: number;
  setDisplayedTaskIndex: (index: number) => void;
}

export const useMissionProgress = create<SMissionProgressStore>((set) => ({
  tasks: [
    {
      title: "Science Task",
      allocatedTime: 1000,
      elapsedTime: 0,
      subTasks: [
        {
          title: "Exploration",
          progress: 100,
          isMultiStage: false,
          maxProgress: 100,
        },
        {
          title: "Surface Sampling",
          progress: 100,
          isMultiStage: false,
          numberOfStages: 100,
        },
        {
          title: "Deep Sampling",
          progress: 100,
          isMultiStage: false,
          maxProgress: 100,
        },
        {
          title: "Astrobiology",
          progress: 100,
          isMultiStage: false,
          maxProgress: 100,
        },
      ],
    },
    {
      title: "Probing Task",
      allocatedTime: 1000,
      elapsedTime: 0,
      subTasks: [
        {
          title: "Locate first probe",
          progress: 1,
          isMultiStage: false,
          maxProgress: 1,
        },
        {
          title: "Collect 3 probes",
          progress: 2,
          isMultiStage: true,
          numberOfStages: 3,
        },
        {
          title: "Deliver probes",
          progress: 0,
          isMultiStage: false,
          maxProgress: 1,
        },
      ],
    },
  ],
  currentTaskIndex: 1,
  setCurrentTaskIndex: (index) => set({ currentTaskIndex: index }),
  displayedTaskIndex: 1,
  setDisplayedTaskIndex: (index) => set({ displayedTaskIndex: index }),
}));

interface SPanelsStore {
  panels: Record<string, string[]>;

  setPanels(panels: Record<string, string[]>): void;

  removeWidget(id: string): void;
}

interface SPanelSizingStore {
  sizing: Sizing;
  setSizing(key: string, sizing: Sizing): void;
  setSize(key: string, size: number[]): void;
}

export const usePanelSizing = create<SPanelSizingStore>((set) => ({
  sizing: DEFAULT_LAYOUT["default"]["sizing"],
  setSizing(key: string, sizing: Sizing) {
    set((state) => ({ ...state.sizing, [key]: sizing }));
  },
  setSize(key: string, size: number[]) {
    set((state) => {
      return {
        ...state.sizing,
        [key]: {
          ...state.sizing[key],
          layout: size,
        },
      };
    });
  },
}));

export const usePanels = create<SPanelsStore>((set) => ({
  panels: DEFAULT_LAYOUT["default"]["panels"],
  setPanels: (panels: Record<string, string[]>) => set({ panels }),
  removeWidget: (id: string) =>
    set((state) => {
      const panels = { ...state.panels };
      for (const panel of Object.keys(panels)) {
        panels[panel] = panels[panel].filter((i) => i !== id);
      }
      return { panels };
    }),
}));
