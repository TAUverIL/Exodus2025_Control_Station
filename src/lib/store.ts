import { create } from "zustand";
import { Triplet } from "@react-three/cannon";
import { DEFAULT_LAYOUT } from "@/lib/constants.ts";
import { Layout, Layouts } from "react-grid-layout";
import { last, pickBy } from "lodash";
import * as THREE from "three";
import { Vector3 } from "three";
import { v4 as uuidv4 } from "uuid";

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
    gps: [0, 1.6, 0],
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

export type TWaypoint = {
  color?: string;
  position: THREE.Vector3;
};

export interface ExtendedWaypoint extends TWaypoint {
  id: string;
  name: string;
}

export interface TPathSegment {
  id: string;
  startWaypointId: string;
  endWaypointId: string;
  color?: string;
}

export interface Path {
  id: string;
  name: string;
  color: string;
  segments: TPathSegment[];
}

interface SWaypointStore {
  waypoints: ExtendedWaypoint[];
  activeWaypointId: string | null;
  newWaypoint: {
    name: string;
    color: string;
  } | null;
  hover: Vector3 | null;
  canSetWaypoint: boolean;

  // Path management
  paths: Path[];
  activePath: Path | null;
  newPath: {
    name: string;
    color: string;
  } | null;
  pathCreationMode: boolean;
  pathWaypointSelection: {
    startWaypointId: string | null;
    endWaypointId: string | null;
  };

  // Waypoint management
  addWaypoint: (position: Vector3) => void;
  updateWaypoint: (id: string, updates: Partial<ExtendedWaypoint>) => void;
  deleteWaypoint: (id: string) => void;
  setActiveWaypointId: (id: string | null) => void;
  setNewWaypoint: (waypoint: { name: string; color: string } | null) => void;

  // Hover state
  setHover: (position: Vector3 | null) => void;

  // Waypoint placement mode
  enableSetWaypoint: () => void;
  disableSetWaypoint: () => void;

  // Path management functions
  addPath: (path: Omit<Path, "id">) => string;
  updatePath: (id: string, updates: Partial<Omit<Path, "id">>) => void;
  deletePath: (id: string) => void;
  setActivePath: (path: Path | null) => void;
  setNewPath: (path: { name: string; color: string } | null) => void;

  // Path creation mode
  enablePathCreation: () => void;
  disablePathCreation: () => void;

  // Path waypoint selection
  setPathStartWaypoint: (waypointId: string | null) => void;
  setPathEndWaypoint: (waypointId: string | null) => void;
  addPathSegment: (startId: string, endId: string, color?: string) => void;
  deletePathSegment: (pathId: string, segmentId: string) => void;
}

export const useWaypoints = create<SWaypointStore>((set) => ({
  waypoints: [],
  activeWaypointId: null,
  newWaypoint: null,
  hover: null,
  canSetWaypoint: false,

  // Path state
  paths: [],
  activePath: null,
  newPath: null,
  pathCreationMode: false,
  pathWaypointSelection: {
    startWaypointId: null,
    endWaypointId: null,
  },

  // Waypoint functions
  addWaypoint: (position: Vector3) => {
    set((state) => {
      if (!state.newWaypoint) return state;

      const newWaypoint: ExtendedWaypoint = {
        id: uuidv4(),
        name: state.newWaypoint.name,
        color: state.newWaypoint.color,
        position,
      };

      return {
        ...state,
        waypoints: [...state.waypoints, newWaypoint],
        newWaypoint: null,
        canSetWaypoint: false,
      };
    });
  },

  updateWaypoint: (id, updates) => {
    set((state) => ({
      ...state,
      waypoints: state.waypoints.map((waypoint) =>
        waypoint.id === id ? { ...waypoint, ...updates } : waypoint,
      ),
    }));
  },

  deleteWaypoint: (id) => {
    set((state) => {
      // Remove any path segments that use this waypoint
      const updatedPaths = state.paths
        .map((path) => ({
          ...path,
          segments: path.segments.filter(
            (segment) =>
              segment.startWaypointId !== id && segment.endWaypointId !== id,
          ),
        }))
        .filter((path) => path.segments.length > 0);

      return {
        ...state,
        waypoints: state.waypoints.filter((waypoint) => waypoint.id !== id),
        activeWaypointId:
          state.activeWaypointId === id ? null : state.activeWaypointId,
        paths: updatedPaths,
        pathWaypointSelection: {
          startWaypointId:
            state.pathWaypointSelection.startWaypointId === id
              ? null
              : state.pathWaypointSelection.startWaypointId,
          endWaypointId:
            state.pathWaypointSelection.endWaypointId === id
              ? null
              : state.pathWaypointSelection.endWaypointId,
        },
      };
    });
  },

  setActiveWaypointId: (id) => {
    set({ activeWaypointId: id });
  },

  setNewWaypoint: (waypoint) => {
    set({ newWaypoint: waypoint });
  },

  setHover: (hover) => set({ hover }),

  enableSetWaypoint: () => set({ canSetWaypoint: true }),
  disableSetWaypoint: () => set({ canSetWaypoint: false }),

  // Path management functions
  addPath: (path) => {
    const newId = uuidv4();
    set((state) => ({
      ...state,
      paths: [...state.paths, { ...path, id: newId }],
      newPath: null,
      pathCreationMode: false,
      pathWaypointSelection: {
        startWaypointId: null,
        endWaypointId: null,
      },
    }));
    return newId;
  },

  updatePath: (id, updates) => {
    set((state) => ({
      ...state,
      paths: state.paths.map((path) =>
        path.id === id ? { ...path, ...updates } : path,
      ),
    }));
  },

  deletePath: (id) => {
    set((state) => ({
      ...state,
      paths: state.paths.filter((path) => path.id !== id),
      activePath: state.activePath?.id === id ? null : state.activePath,
    }));
  },

  setActivePath: (path) => {
    set({ activePath: path });
  },

  setNewPath: (path) => {
    set({ newPath: path });
  },

  enablePathCreation: () =>
    set({
      pathCreationMode: true,
      canSetWaypoint: false, // Disable waypoint creation when in path creation mode
    }),

  disablePathCreation: () =>
    set({
      pathCreationMode: false,
      pathWaypointSelection: {
        startWaypointId: null,
        endWaypointId: null,
      },
    }),

  setPathStartWaypoint: (waypointId) => {
    set((state) => ({
      ...state,
      pathWaypointSelection: {
        ...state.pathWaypointSelection,
        startWaypointId: waypointId,
      },
    }));
  },

  setPathEndWaypoint: (waypointId) => {
    set((state) => ({
      ...state,
      pathWaypointSelection: {
        ...state.pathWaypointSelection,
        endWaypointId: waypointId,
      },
    }));
  },

  addPathSegment: (startId, endId, color) => {
    set((state) => {
      if (!state.activePath) return state;

      const newSegment: TPathSegment = {
        id: uuidv4(),
        startWaypointId: startId,
        endWaypointId: endId,
        color: color || state.activePath.color,
      };

      return {
        ...state,
        paths: state.paths.map((path) =>
          path.id === state.activePath?.id
            ? { ...path, segments: [...path.segments, newSegment] }
            : path,
        ),
        // We only update the endWaypointId but keep the startWaypointId
        pathWaypointSelection: {
          ...state.pathWaypointSelection,
          endWaypointId: endId,
        },
      };
    });
  },

  deletePathSegment: (pathId, segmentId) => {
    set((state) => {
      // Get the updated path with the segment removed
      const updatedPaths = state.paths.map((path) =>
        path.id === pathId
          ? {
              ...path,
              segments: path.segments.filter(
                (segment) => segment.id !== segmentId,
              ),
            }
          : path,
      );

      // Remove the path entirely if it has no segments left
      const filteredPaths = updatedPaths.filter(
        (path) => path.segments.length > 0,
      );

      return {
        ...state,
        paths: filteredPaths,
        activePath:
          state.activePath?.id === pathId &&
          filteredPaths.every((p) => p.id !== pathId)
            ? null
            : state.activePath,
      };
    });
  },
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
  openCameraIndex: string | null;
  setOpenCameraIndex: (index: string | null) => void;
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
  openCameraIndex: null,
  setOpenCameraIndex: (id) =>
    set({
      openCameraIndex: id,
    }),
}));

export interface Task {
  title: string;
  allocatedTime: number;
  elapsedTime: number;
  subTasks: SubTask[];
}

export interface SubTask {
  title: string;
  progress: number;
  isMultiStage: boolean;
  maxProgress?: number;
  numberOfStages?: number;
}

interface SMissionProgressStore {
  tasks: Task[];
  currentTaskIndex: number;
  setCurrentTaskIndex: (index: number) => void;
  displayedTaskIndex: number;
  setDisplayedTaskIndex: (index: number) => void;

  // CRUD operations for tasks
  addTask: (task: Task) => void;
  updateTask: (index: number, updatedTask: Partial<Task>) => void;
  removeTask: (index: number) => void;

  // CRUD operations for subtasks
  addSubTask: (taskIndex: number, subTask: SubTask) => void;
  updateSubTask: (
    taskIndex: number,
    subTaskIndex: number,
    updatedSubTask: Partial<SubTask>,
  ) => void;
  removeSubTask: (taskIndex: number, subTaskIndex: number) => void;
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

  // Task CRUD implementations
  addTask: (task) =>
    set((state) => ({
      tasks: [...state.tasks, task],
    })),

  updateTask: (index, updatedTask) =>
    set((state) => {
      const newTasks = [...state.tasks];
      if (index >= 0 && index < newTasks.length) {
        newTasks[index] = { ...newTasks[index], ...updatedTask };
      }
      return { tasks: newTasks };
    }),

  removeTask: (index) =>
    set((state) => {
      const newTasks = [...state.tasks];
      if (index >= 0 && index < newTasks.length) {
        newTasks.splice(index, 1);
      }
      return {
        tasks: newTasks,
        currentTaskIndex:
          state.currentTaskIndex >= newTasks.length
            ? Math.max(0, newTasks.length - 1)
            : state.currentTaskIndex,
        displayedTaskIndex:
          state.displayedTaskIndex >= newTasks.length
            ? Math.max(0, newTasks.length - 1)
            : state.displayedTaskIndex,
      };
    }),

  // SubTask CRUD implementations
  addSubTask: (taskIndex, subTask) =>
    set((state) => {
      const newTasks = [...state.tasks];
      if (taskIndex >= 0 && taskIndex < newTasks.length) {
        newTasks[taskIndex] = {
          ...newTasks[taskIndex],
          subTasks: [...newTasks[taskIndex].subTasks, subTask],
        };
      }
      return { tasks: newTasks };
    }),

  updateSubTask: (taskIndex, subTaskIndex, updatedSubTask) =>
    set((state) => {
      const newTasks = [...state.tasks];
      if (
        taskIndex >= 0 &&
        taskIndex < newTasks.length &&
        subTaskIndex >= 0 &&
        subTaskIndex < newTasks[taskIndex].subTasks.length
      ) {
        const newSubTasks = [...newTasks[taskIndex].subTasks];
        newSubTasks[subTaskIndex] = {
          ...newSubTasks[subTaskIndex],
          ...updatedSubTask,
        };
        newTasks[taskIndex] = { ...newTasks[taskIndex], subTasks: newSubTasks };
      }
      return { tasks: newTasks };
    }),

  removeSubTask: (taskIndex, subTaskIndex) =>
    set((state) => {
      const newTasks = [...state.tasks];
      if (
        taskIndex >= 0 &&
        taskIndex < newTasks.length &&
        subTaskIndex >= 0 &&
        subTaskIndex < newTasks[taskIndex].subTasks.length
      ) {
        const newSubTasks = [...newTasks[taskIndex].subTasks];
        newSubTasks.splice(subTaskIndex, 1);
        newTasks[taskIndex] = { ...newTasks[taskIndex], subTasks: newSubTasks };
      }
      return { tasks: newTasks };
    }),
}));

interface SPanelsStore {
  presets: Layouts;
  isEditable: boolean;
  setIsEditable: (isEditable: boolean) => void;
  setPresets: (presets: Layouts) => void;
  currentLayout: Layout[];
  setCurrentLayout: (layout: Layout[]) => void;
  createLayout: (id: string, layout: Layout[]) => void;
  deleteLayout: (id: string) => void;
  saveLayout: (id: string) => void;
  renameLayout: (id: string, newName: string) => void;
  getLayout: (layout: string) => Layout[];
  removeWidget: (id: string) => void;
}

export const usePanelsLayout = create<SPanelsStore>((set, get) => ({
  presets: {
    default: DEFAULT_LAYOUT,
  },
  setPresets: (presets: Layouts) => {
    set({ presets });
  },
  isEditable: false,
  setIsEditable: (isEditable: boolean) => {
    set({ isEditable });
  },
  currentLayout: DEFAULT_LAYOUT,
  setCurrentLayout: (layout: Layout[]) => {
    set({ currentLayout: layout });
  },
  addWidget: (id: string) => {
    const activeLayout = JSON.parse(localStorage.getItem("activeLayout") ?? "");
    set((state) => {
      const updated = {
        ...state.presets[activeLayout],
        [id]: DEFAULT_LAYOUT.find((item) => item.i === id) as Layout,
      };
      if (activeLayout) {
        const newLayouts = {
          ...state.presets,
          [activeLayout]: updated,
        };
        return { ...state, presets: newLayouts, currentLayout: updated };
      } else {
        return state;
      }
    });
  },
  removeWidget: (id: string) => {
    const activeLayout = JSON.parse(localStorage.getItem("activeLayout") ?? "");
    set((state) => {
      if (activeLayout) {
        const updated = state.currentLayout.filter((i) => i.i !== id);
        const newLayouts = {
          ...state.presets,
          [activeLayout]: updated,
        };
        return { ...state, presets: newLayouts, currentLayout: updated };
      } else {
        return state;
      }
    });
  },
  createLayout: (id, layout) => {
    set((state) => {
      const newLayouts = { ...state.presets, [id]: layout };
      localStorage.setItem("presets", JSON.stringify(newLayouts));
      return { ...state, presets: newLayouts, currentLayout: layout };
    });
  },

  deleteLayout: (id) => {
    set((state) => {
      const updated = Object.fromEntries(
        Object.entries(state.presets).filter((i) => i[0] !== id),
      );
      localStorage.setItem("presets", JSON.stringify(updated));
      return {
        ...state,
        presets: updated,
        currentLayout: last(Object.values(updated)),
      };
    });
  },

  saveLayout: (id: string) => {
    set((state) => {
      const newLayouts = { ...state.presets, [id]: state.currentLayout };
      localStorage.setItem("presets", JSON.stringify(newLayouts));
      return { ...state, presets: newLayouts };
    });
  },

  getLayout: (id) => {
    return get().presets[id];
  },

  renameLayout: (id: string, newName: string) => {
    set((state) => {
      const layout = state.presets[id];
      const newLayouts = pickBy(state.presets, (_, k) => k !== id);
      const withNewName = { ...newLayouts, [newName]: layout };
      localStorage.setItem("presets", JSON.stringify(withNewName));
      const activeLayout = localStorage.getItem("activeLayout");
      if (activeLayout && JSON.parse(activeLayout) === id) {
        localStorage.setItem("activeLayout", JSON.stringify(newName));
      }
      return {
        ...state,
        presets: newLayouts,
      };
    });
  },
}));
