import { PanelLayouts } from "@/lib/types.ts";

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

export const DEFAULT_LAYOUT: PanelLayouts = {
  default: {
    panels: {
      left: [
        "battery",
        "orientation",
        "sensors-info",
        "voltage-plot",
        "current-plot",
      ],
      middle: ["mission-progress", "map"],
      right: ["cameras-feed"],
    },
    sizing: {
      main: {
        expandToSizes: {},
        layout: [25.5822753907, 52.6798050491, 21.7379195602],
      },
      "left-group": {
        "battery,current-plot,orientation,sensors-info,voltage-plot": {
          expandToSizes: {},
          layout: [
            7.3625539516, 32.6374460484, 12.4865283058, 22.8918211218,
            24.6216505724,
          ],
        },
      },
      "middle-group": {
        "map,mission-progress": {
          expandToSizes: {},
          layout: [9.9166223918, 90.0833776082],
        },
      },
      "right-group": {
        "cameras-feed": {
          expandToSizes: {},
          layout: [100],
        },
      },
    },
  },
};
