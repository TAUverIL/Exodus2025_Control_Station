import { useWaypoints } from "@/lib/store.ts";
import { MapPinned, Route } from "lucide-react";
import { memo, useCallback, useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button.tsx";
import { PathManagerDialog } from "@/sections/Dashboard/widgets/Map/MapHeader/PathManagerDialog.tsx";
import { CreatePathDialog } from "@/sections/Dashboard/widgets/Map/MapHeader/CreatePathDialog.tsx";
import { WaypointManagerDialog } from "@/sections/Dashboard/widgets/Map/MapHeader/WaypointManagerDialog.tsx";
import { CreateWaypointDialog } from "@/sections/Dashboard/widgets/Map/MapHeader/CreateWaypointDialog.tsx";

export const MapHeader = memo(() => {
  const canSetWaypoint = useWaypoints((state) => state.canSetWaypoint);
  const disableSetWaypoint = useWaypoints((state) => state.disableSetWaypoint);
  const setActiveWaypointId = useWaypoints(
    (state) => state.setActiveWaypointId,
  );
  const setHover = useWaypoints((state) => state.setHover);

  const pathCreationMode = useWaypoints((state) => state.pathCreationMode);
  const disablePathCreation = useWaypoints(
    (state) => state.disablePathCreation,
  );
  const setActivePath = useWaypoints((state) => state.setActivePath);
  const pathWaypointSelection = useWaypoints(
    (state) => state.pathWaypointSelection,
  );
  const setPathStartWaypoint = useWaypoints(
    (state) => state.setPathStartWaypoint,
  );

  const handleCancel = useCallback(() => {
    if (canSetWaypoint) {
      disableSetWaypoint();
      setActiveWaypointId(null);
      setHover(null);
    } else if (pathCreationMode) {
      disablePathCreation();
      setActivePath(null);
      setPathStartWaypoint(null);
    }
  }, [
    canSetWaypoint,
    disablePathCreation,
    disableSetWaypoint,
    pathCreationMode,
    setActivePath,
    setActiveWaypointId,
    setHover,
    setPathStartWaypoint,
  ]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        handleCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [
    disableSetWaypoint,
    setActiveWaypointId,
    setHover,
    disablePathCreation,
    setActivePath,
    setPathStartWaypoint,
    handleCancel,
  ]);

  return (
    <AnimatePresence mode={"popLayout"}>
      <section className="flex h-full grow flex-row items-center justify-end gap-1">
        {/* Show cancel button in either waypoint or path mode */}
        {(canSetWaypoint || pathCreationMode) && (
          <Button
            className="group h-6 gap-2 rounded-sm border opacity-70 transition-all hover:opacity-100 active:scale-[0.98]"
            variant="secondary"
            onClick={handleCancel}
          >
            <motion.div
              className="flex flex-row items-center gap-2"
              layout="position"
              transition={{
                type: "tween",
                bounce: 0.3,
              }}
              initial={{ y: 1, opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 1, opacity: 0.5 }}
            >
              <span>Cancel</span>
              {canSetWaypoint ? (
                <MapPinned className="size-3.5 transition-all group-hover:text-rose-500" />
              ) : (
                <Route className="size-3.5 transition-all group-hover:text-rose-500" />
              )}
            </motion.div>
          </Button>
        )}

        {/* Path creation status - show when a path start waypoint is selected */}
        {pathCreationMode && pathWaypointSelection.startWaypointId && (
          <Button
            className="group h-6 gap-2 rounded-sm border border-blue-600 bg-blue-100 text-blue-700 opacity-80 transition-all dark:bg-blue-950 dark:text-blue-300"
            variant="outline"
            onClick={() => setPathStartWaypoint(null)}
          >
            <motion.div
              className="flex flex-row items-center gap-2"
              layout="position"
              transition={{
                type: "tween",
                bounce: 0.3,
              }}
              initial={{ y: 1, opacity: 0.5 }}
              animate={{ y: 0, opacity: 1 }}
              exit={{ y: 1, opacity: 0.5 }}
            >
              <span>Select destination...</span>
              <Route className="size-3.5" />
            </motion.div>
          </Button>
        )}

        <PathManagerDialog />
        <CreatePathDialog />
        <div className={"px-1 text-xs opacity-20 select-none"}> | </div>
        <WaypointManagerDialog />
        <CreateWaypointDialog />
      </section>
    </AnimatePresence>
  );
});
