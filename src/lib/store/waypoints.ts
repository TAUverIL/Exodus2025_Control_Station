import { create } from "zustand";
import * as THREE from "three";
import { Vector3 } from "three";
import { v4 as uuidv4 } from "uuid";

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
