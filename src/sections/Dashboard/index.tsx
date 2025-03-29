import Battery from "@/sections/Dashboard/widgets/Battery.tsx";
import SensorsInformation from "@/sections/Dashboard/widgets/SensorsInformation.tsx";
import VoltagePlot from "@/sections/Dashboard/widgets/VoltagePlot.tsx";
import CurrentPlot from "@/sections/Dashboard/widgets/CurrentPlot.tsx";
import CamerasFeed from "@/sections/Dashboard/widgets/CamerasFeed/CamerasFeed.tsx";
import MissionProgress from "@/sections/Dashboard/widgets/MissionProgress";
import Map from "@/sections/Dashboard/widgets/Map";
import Orientation from "@/sections/Dashboard/widgets/Orientation.tsx";
import { PanelGroup } from "react-resizable-panels";
import ResizeHandle from "@/components/ui/resize-handle.tsx";
import SplitPanel from "@/components/ui/split-panel.tsx";
import { Fragment, ReactNode } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import { move } from "@dnd-kit/helpers";
import { usePanels, usePanelSizing } from "@/lib/store.ts";
import { usePanelSize } from "@/lib/hooks/usePanelSize.ts";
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
  const { panels, setPanels } = usePanels();
  const { setSize } = usePanelSizing();

  const ref = usePanelSize("main-group");

  return (
    <DragDropProvider
      onDragOver={(event) => {
        const moved = move(panels, event);
        // setPanels((items) => move(items, event));
        setPanels(moved);
      }}
    >
      <PanelGroup
        ref={ref}
        id={"main-group"}
        direction={"horizontal"}
        dir={"ltr"}
        onLayout={(e) => {
          setSize("main-group", e);
        }}
        className={"flex h-full w-full flex-row gap-2 overflow-hidden p-3"}
      >
        {Object.entries(panels).map(([column, items], index) => (
          <Fragment key={column}>
            <SplitPanel
              panelId={column}
              components={items.map((c) => ({
                component: COMPONENTS[c],
                id: c,
              }))}
              direction={"vertical"}
            />
            {index + 1 < Object.entries(panels).length && (
              <ResizeHandle direction={"horizontal"} />
            )}
          </Fragment>
        ))}
      </PanelGroup>
    </DragDropProvider>
  );
};

export default Dashboard;
