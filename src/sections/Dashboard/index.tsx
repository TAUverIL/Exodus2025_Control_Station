import { ReactNode } from "react";
import ResponsiveGridLayout from "react-grid-layout";
import Battery from "@/sections/Dashboard/widgets/Battery.tsx";
import SensorsInformation from "@/sections/Dashboard/widgets/SensorsInformation.tsx";
import VoltagePlot from "@/sections/Dashboard/widgets/VoltagePlot.tsx";
import CurrentPlot from "@/sections/Dashboard/widgets/CurrentPlot.tsx";
import CamerasFeed from "@/sections/Dashboard/widgets/CamerasFeed/CamerasFeed.tsx";
import MissionProgress from "@/sections/Dashboard/widgets/MissionProgress";
import Map from "@/sections/Dashboard/widgets/Map";
import Orientation from "@/sections/Dashboard/widgets/Orientation.tsx";
import { useComponentSize } from "react-use-size";
import { usePanelsLayout } from "@/lib/store.ts";
import { useReadLocalStorage } from "usehooks-ts";
import { cn } from "@/lib/utils.ts";
import "react-grid-layout/css/styles.css";
import "@/index.css";
// import * as ROSLIB from "roslib";

const COMPONENTS: Record<string, ReactNode> = {
  battery: <Battery />,
  orientation: <Orientation />,
  "sensors-info": <SensorsInformation />,
  "voltage-plot": <VoltagePlot />,
  "current-plot": <CurrentPlot />,
  "cameras-feed": <CamerasFeed />,
  "mission-progress": <MissionProgress />,
  map: <Map />,
};

const Dashboard = () => {
  const { ref: sizeRef, width, height } = useComponentSize();
  const activeLayout = useReadLocalStorage<string>("activeLayout");
  const { setCurrentLayout, isEditable, presets } = usePanelsLayout();
  const MAX_ROWS = height / 11.1;

  // useEffect(() => {
  //   const ros = new ROSLIB.Ros({});
  //   console.log(ros);
  //   ros.on("connection", function () {
  //     console.log("Connected to websocket server.");
  //   });
  //   return () => {
  //     ros.off("connection", function () {});
  //   };
  // }, []);

  return (
    <div ref={sizeRef} className={"h-full max-h-full w-full overflow-hidden"}>
      {activeLayout && presets[activeLayout] && sizeRef.current && (
        <ResponsiveGridLayout
          className={cn(
            "h-full max-h-full w-full overflow-hidden",
            isEditable && "select-none",
          )}
          layout={presets[activeLayout]}
          isResizable={isEditable}
          isDraggable={isEditable}
          cols={4}
          rowHeight={1}
          width={width}
          onLayoutChange={(l) => {
            if (l.every((i) => i.y + i.h <= MAX_ROWS)) setCurrentLayout(l);
          }}
          maxRows={MAX_ROWS}
          resizeHandles={["w", "e", "n", "s", "se", "sw", "ne", "nw"]}
          draggableHandle={".drag-handle h1"}
          autoSize={true}
        >
          {presets[activeLayout].map(({ i }) => {
            const Component = COMPONENTS[i];
            return (
              <div className={"overflow-hidden"} key={i}>
                {Component}
              </div>
            );
          })}
        </ResponsiveGridLayout>
      )}
    </div>
  );
};

export default Dashboard;
