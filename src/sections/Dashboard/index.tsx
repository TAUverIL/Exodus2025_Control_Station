import Battery from "@/widgets/Battery.tsx";
import SensorsInformation from "@/widgets/SensorsInformation.tsx";
import VoltagePlot from "@/widgets/VoltagePlot.tsx";
import CurrentPlot from "@/widgets/CurrentPlot.tsx";
import CamerasFeed from "@/widgets/CamerasFeed.tsx";
import MissionProgress from "@/features/MissionProgress";
import Map from "@/features/Map";
import Orientation from "@/widgets/Orientation.tsx";
import { PanelGroup } from "react-resizable-panels";
import ResizeHandle from "@/components/ui/resize-handle.tsx";
import SplitPanel from "@/components/ui/split-panel.tsx";
import { Fragment, ReactNode, useState } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import { move } from "@dnd-kit/helpers";
// import { button, useControls } from "leva";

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
  const [panelsState, setPanelsState] = useState({
    "panel-left": [
      "battery",
      "orientation",
      "sensors-info",
      "voltage-plot",
      "current-plot",
    ],
    middle: ["mission-progress", "map"],
    "right-side": ["cameras-feed"],
  });

  return (
    <DragDropProvider
      onDragOver={(event) => {
        setPanelsState((items) => move(items, event));
      }}
    >
      <PanelGroup
        autoSaveId={"main"}
        direction={"horizontal"}
        dir={"ltr"}
        className={"flex h-full w-full flex-row gap-2 overflow-hidden p-3"}
      >
        {Object.entries(panelsState).map(([column, items], index) => (
          <Fragment key={column}>
            <SplitPanel
              panelId={column}
              components={items.map((c) => ({
                component: COMPONENTS[c],
                id: c,
              }))}
              direction={"vertical"}
            />
            {index + 1 < Object.entries(panelsState).length && (
              <ResizeHandle direction={"horizontal"} />
            )}
          </Fragment>
        ))}
      </PanelGroup>
    </DragDropProvider>
  );
};

export default Dashboard;
