import { DEFAULT_LAYOUT } from "@/lib/constants.ts";
import { PanelLayouts, Sizing } from "@/lib/types.ts";
import { Dispatch, SetStateAction } from "react";
import { usePanels } from "@/lib/store.ts";

export const getLayoutStateFromLocalStorage = () => {
  const mapping = new Map<string, string>();
  Object.keys(Object.values(DEFAULT_LAYOUT)[0].sizing).forEach((key) => {
    const data = localStorage.getItem(`react-resizable-panels:${key}-group`);
    if (data) {
      mapping.set(key, JSON.parse(data));
    }
  });
  return Object.fromEntries(mapping) as unknown as Sizing;
};

export const upsertLayout = (
  layoutName: string,
  setLayouts: Dispatch<SetStateAction<PanelLayouts>>,
) => {
  const localStorageLayout = getLayoutStateFromLocalStorage();
  setLayouts((layouts) => ({
    ...layouts,
    [layoutName]: {
      panels: usePanels.getState().panels,
      sizing: localStorageLayout,
    },
  }));
};
