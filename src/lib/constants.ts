import { Layout } from "react-grid-layout";

export enum STATUS {
  ONLINE = "online",
  ERROR = "error",
  OFFLINE = "offline",
}

export const statusMessages = {
  [STATUS.ONLINE]: "All Systems Operational",
  [STATUS.ERROR]: "An Error Occurred",
  [STATUS.OFFLINE]: "Rover is Offline",
};

export const DEFAULT_LAYOUT: Layout[] = [
  {
    w: 1,
    h: 2,
    x: 0,
    y: 0,
    i: "battery",
    moved: false,
    static: false,
  },
  {
    w: 1,
    h: 5,
    x: 0,
    y: 2,
    i: "orientation",
    moved: false,
    static: false,
  },
  {
    w: 1,
    h: 2,
    x: 0,
    y: 13,
    i: "sensors-info",
    moved: false,
    static: false,
  },
  {
    w: 1,
    h: 3,
    x: 0,
    y: 7,
    i: "voltage-plot",
    moved: false,
    static: false,
  },
  {
    w: 1,
    h: 3,
    x: 0,
    y: 10,
    i: "current-plot",
    moved: false,
    static: false,
  },
  {
    w: 1,
    h: 15,
    x: 3,
    y: 0,
    i: "cameras-feed",
    moved: false,
    static: false,
  },
  {
    w: 2,
    h: 2,
    x: 1,
    y: 0,
    i: "mission-progress",
    moved: false,
    static: false,
  },
  {
    w: 2,
    h: 13,
    x: 1,
    y: 2,
    i: "map",
    moved: false,
    static: false,
  },
];
