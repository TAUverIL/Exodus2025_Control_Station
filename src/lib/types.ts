import { STATUS } from "@/lib/constants.ts";
import { Triplet } from "@react-three/cannon";

export type Status = keyof typeof STATUS;

type Layout = { expandToSizes: object; layout: number[] };

export type Sizing = Record<string, Record<string, Layout> | Layout>;

export type PanelLayouts = {
  [key: string]: {
    panels: Record<string, string[]>;
    sizing: Sizing;
  };
};

export type Orientation = {
  pitch: number;
  yaw: number;
  roll: number;
};

export type Position = Triplet;
