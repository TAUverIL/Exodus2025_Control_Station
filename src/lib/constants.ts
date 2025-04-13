import { Layout } from "react-grid-layout";

export enum STATUS {
  ONLINE = "online",
  ERROR = "error",
  OFFLINE = "offline",
  LIVE = "live",
}

export const statusMessages: Record<STATUS, string> = {
  [STATUS.ONLINE]: "All Systems Operational",
  [STATUS.ERROR]: "An Error Occurred",
  [STATUS.OFFLINE]: "Rover is Offline",
  [STATUS.LIVE]: "Live Feed",
};

export const DEFAULT_LAYOUT: Layout[] = [
  {
    w: 1,
    h: 7,
    x: 0,
    y: 0,
    i: "battery",
    moved: false,
    static: false,
  },
  {
    w: 1,
    h: 23,
    x: 0,
    y: 7,
    i: "orientation",
    moved: false,
    static: false,
  },
  {
    w: 1,
    h: 10.837837837837839,
    x: 0,
    y: 67,
    i: "sensors-info",
    moved: false,
    static: false,
  },
  {
    w: 1,
    h: 18,
    x: 0,
    y: 49,
    i: "voltage-plot",
    moved: false,
    static: false,
  },
  {
    w: 1,
    h: 19,
    x: 0,
    y: 30,
    i: "current-plot",
    moved: false,
    static: false,
  },
  {
    w: 1,
    h: 77.83783783783784,
    x: 3,
    y: 0,
    i: "cameras-feed",
    moved: false,
    static: false,
  },
  {
    w: 2,
    h: 12,
    x: 1,
    y: 0,
    i: "mission-progress",
    moved: false,
    static: false,
  },
  {
    w: 2,
    h: 65.83783783783784,
    x: 1,
    y: 12,
    i: "map",
    moved: false,
    static: false,
  },
];
