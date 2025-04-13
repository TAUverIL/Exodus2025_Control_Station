import { create } from "zustand";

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
