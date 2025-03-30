// import { useEffect, useRef } from "react";
// import { ImperativePanelGroupHandle } from "react-resizable-panels";
// import { useReadLocalStorage } from "usehooks-ts";
// import { PanelLayouts } from "@/lib/types.ts";
// import { isArray } from "lodash";
//
// const usePanelSize = (panelId: string) => {
//   const ref = useRef<ImperativePanelGroupHandle>(null);
//   const panel = ref.current;
//   const activeLayout = useReadLocalStorage<string>("activeLayout");
//   const layouts = useReadLocalStorage<PanelLayouts>("panelLayouts");
//   const { setSizing } = usePanelSizing();
//
//   useEffect(() => {
//     if (panel && activeLayout && layouts && panelId) {
//       const layout = layouts[activeLayout].sizing;
//       if (panel && isArray(layout)) panel.setLayout(layout);
//       // setSizing(panelId, layout);
//     }
//   }, [panel, layouts, activeLayout, panelId, setSizing]);
//
//   // useEffect(() => {
//   //   if (panel && isArray(sizing)) panel.setLayout(sizing);
//   // }, [sizing, panel]);
//
//   return ref;
// };
//
// export { usePanelSize };
