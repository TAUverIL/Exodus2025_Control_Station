import { create } from "zustand";
import { DEFAULT_LAYOUT } from "@/lib/constants.ts";
import { Layout, Layouts } from "react-grid-layout";
import { last, pickBy } from "lodash";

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
