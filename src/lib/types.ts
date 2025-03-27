import { STATUS } from "@/lib/constants.ts";

export type Status = keyof typeof STATUS;

type Layout = { expandToSizes: object; layout: number[] };

export type Sizing = Record<string, Record<string, Layout> | Layout>;

export type PanelLayouts = {
  [key: string]: {
    panels: Record<string, string[]>;
    sizing: Sizing;
  };
};
