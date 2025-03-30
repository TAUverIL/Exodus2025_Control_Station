// import { Panel, PanelGroup, PanelGroupProps } from "react-resizable-panels";
// import ResizeHandle from "@/components/ui/resize-handle.tsx";
// import { useComponentSize } from "react-use-size";
// import { useSortable } from "@dnd-kit/react/sortable";
//
// import { useDroppable } from "@dnd-kit/react";
// import { Fragment, ReactNode, useEffect, useState } from "react";
// import { CollisionPriority } from "@dnd-kit/abstract";
// import { ErrorBoundary } from "react-error-boundary";
// import Fallback from "@/components/Fallback.tsx";
// // import { usePanelSize } from "@/lib/hooks/usePanelSize.ts";
// // import { usePanelSizing } from "@/lib/store.ts";
//
// interface SplitPanelProps {
//   panelId: string;
//   components: {
//     id: string;
//     component: ReactNode;
//   }[];
//   direction: PanelGroupProps["direction"];
// }
//
// const pixelsToPercentage = (size: number, maxSize: number) =>
//   (size / maxSize) * 100;
//
// const PanelFragment = ({
//   index,
//   items,
//   c: { component, id },
//   height,
//   direction,
//   panelId,
// }: {
//   index: number;
//   items: { id: string; component: ReactNode }[];
//   c: { id: string; component: ReactNode };
//   height: number;
//   direction: PanelGroupProps["direction"];
//   panelId: string;
// }) => {
//   const [handleRef, setHandleRef] = useState<HTMLElement | null>(null);
//
//   useEffect(() => {
//     const headerElement = document
//       .getElementById(id + "-header")
//       ?.querySelector("h1");
//     if (headerElement) {
//       setHandleRef(headerElement);
//     }
//     return () => setHandleRef(null);
//   }, [id]);
//
//   const { ref } = useSortable({
//     id,
//     index,
//     handle: handleRef,
//     type: "item",
//     accept: "item",
//     group: panelId,
//   });
//
//   return (
//     <Fragment>
//       <Panel
//         id={id}
//         order={index}
//         collapsible
//         style={{ overflow: "hidden", minWidth: 0, position: "relative" }}
//         minSize={pixelsToPercentage(43, height)}
//         collapsedSize={pixelsToPercentage(43, height)}
//       >
//         <div ref={ref} key={id} className={"h-full"}>
//           <ErrorBoundary FallbackComponent={Fallback}>
//             {component}
//           </ErrorBoundary>
//         </div>
//       </Panel>
//       {index + 1 < items.length && <ResizeHandle direction={direction} />}
//     </Fragment>
//   );
// };
//
// const SplitPanel = ({ components, direction, panelId }: SplitPanelProps) => {
//   const { ref: sizeRef, height } = useComponentSize();
//
//   const { ref } = useDroppable({
//     id: panelId,
//     type: "column",
//     accept: "item",
//     collisionPriority: CollisionPriority.Low,
//   });
//   const { setSize } = usePanelSizing();
//
//   const panelRef = usePanelSize(panelId + "-group");
//
//   return (
//     <Panel
//       key={panelId}
//       className={
//         "max-h-full flex-col gap-2 overflow-hidden text-neutral-700 dark:text-neutral-300"
//       }
//       minSize={20}
//       collapsible
//       collapsedSize={0}
//     >
//       <div ref={sizeRef} className={"h-full max-h-full w-full overflow-hidden"}>
//         {sizeRef.current && (
//           <div ref={ref} className={"h-full max-h-full w-full"}>
//             <PanelGroup
//               id={panelId + "-group"}
//               ref={panelRef}
//               onLayout={(e) => setSize(panelId + "-group", e)}
//               direction={direction}
//               className={
//                 "flex h-full max-h-full w-full flex-row gap-2 overflow-hidden"
//               }
//             >
//               {components.map((c, index) => (
//                 <PanelFragment
//                   key={c.id}
//                   index={index}
//                   items={components}
//                   c={c}
//                   height={height}
//                   direction={direction}
//                   panelId={panelId}
//                 />
//               ))}
//             </PanelGroup>
//           </div>
//         )}
//       </div>
//     </Panel>
//   );
// };
//
// export default SplitPanel;
