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
import { Fragment, ReactNode, useEffect, useState } from "react";
import { DragDropProvider } from "@dnd-kit/react";
import { move } from "@dnd-kit/helpers";
import { usePanels } from "@/lib/store.ts";
import { PanelLayouts } from "@/lib/types.ts";
import { useReadLocalStorage } from "usehooks-ts";
import { useLocalStorage } from "@/lib/hooks/useLocalStorage.ts";
import { DEFAULT_LAYOUT } from "@/lib/constants.ts";
import { upsertLayout } from "@/sections/Footer/utils.ts";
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
  const [localPanels, setLocalPanels] = useState(panels);

  const activeLayout = useReadLocalStorage<string>("activeLayout");
  const [layouts, setLayouts] = useLocalStorage<PanelLayouts>(
    "panelLayouts",
    DEFAULT_LAYOUT,
  );
  const localStorageLayout = useReadLocalStorage(
    "react-resizable-panels:main-group",
  );

  useEffect(() => {
    if (activeLayout && layouts) {
      setLocalPanels(JSON.parse(JSON.stringify(layouts[activeLayout].panels)));
    }
  }, [activeLayout, layouts, setLocalPanels]);

  useEffect(() => {
    if (activeLayout && localStorageLayout)
      upsertLayout(activeLayout, setLayouts);
  }, [activeLayout, setLayouts, localStorageLayout, panels]);

  return (
    <DragDropProvider
      onDragOver={(event) => {
        const moved = move(localPanels, event);
        setLocalPanels((items) => move(items, event));
        setPanels(moved);
      }}
    >
      <PanelGroup
        autoSaveId={"main-group"}
        direction={"horizontal"}
        dir={"ltr"}
        className={"flex h-full w-full flex-row gap-2 overflow-hidden p-3"}
      >
        {Object.entries(localPanels).map(([column, items], index) => (
          <Fragment key={column}>
            <SplitPanel
              panelId={column}
              components={items.map((c) => ({
                component: COMPONENTS[c],
                id: c,
              }))}
              direction={"vertical"}
            />
            {index + 1 < Object.entries(localPanels).length && (
              <ResizeHandle direction={"horizontal"} />
            )}
          </Fragment>
        ))}
      </PanelGroup>
    </DragDropProvider>
  );
};

export default Dashboard;
