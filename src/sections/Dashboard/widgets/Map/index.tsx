import { MapView } from "@/sections/Dashboard/widgets/Map/MapR3F.tsx";
import { useSensorsData, useWaypoints } from "@/lib/store.ts";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { LucideMap, MapPinned, MapPinPlus } from "lucide-react";
import { ErrorBoundary } from "react-error-boundary";
import Fallback from "@/components/Fallback.tsx";
import { cn } from "@/lib/utils.ts";
import { Button } from "@/components/ui/button.tsx";
import { AnimatePresence, motion } from "motion/react";

const Map = () => {
  const {
    sensorsData: { gps, orientation },
  } = useSensorsData();

  const { canSetWaypoint, enableSetWaypoint, disableSetWaypoint } =
    useWaypoints();

  return (
    <DashboardCard
      name={"map"}
      key={"navigation"}
      className={"grow justify-start"}
      header={
        <section
          className={
            "flex max-h-6 w-full flex-row items-center justify-between"
          }
        >
          <h1 className={"flex w-fit flex-row items-center gap-2 select-none"}>
            <LucideMap className={"text-teal-700"} size={18} />
            Navigation
          </h1>
          <AnimatePresence mode={"popLayout"}>
            <section
              className={
                "flex h-full grow flex-row items-center justify-end gap-1"
              }
            >
              <Button
                className={
                  "group h-6 gap-2 rounded-sm border opacity-70 transition-all hover:opacity-100 active:scale-[0.98]"
                }
                variant={"secondary"}
                onClick={() => {
                  if (canSetWaypoint) disableSetWaypoint();
                  else enableSetWaypoint();
                }}
              >
                <motion.div
                  className={"flex flex-row items-center gap-2"}
                  layout
                  transition={{
                    type: "tween",
                    bounce: 0.3,
                  }}
                  initial={{ y: 1, opacity: 0.5 }}
                  animate={{ y: 0, opacity: 1 }}
                  exit={{ y: 1, opacity: 0.5 }}
                  key={`canSetWaypoint-${canSetWaypoint}`}
                >
                  {canSetWaypoint ? "Pick Position..." : "Set Destination"}
                  {canSetWaypoint ? (
                    <MapPinned
                      className={
                        "size-3.5 transition-all group-hover:text-rose-500"
                      }
                    />
                  ) : (
                    <MapPinPlus
                      className={
                        "size-3.5 transition-all group-hover:text-rose-500"
                      }
                    />
                  )}
                </motion.div>
              </Button>
            </section>
          </AnimatePresence>
        </section>
      }
    >
      <ErrorBoundary FallbackComponent={Fallback}>
        <div
          className={cn(
            "group relative h-full w-full cursor-move overflow-hidden border",
          )}
        >
          <MapView orientation={orientation} position={gps} />
        </div>
      </ErrorBoundary>
    </DashboardCard>
  );
};

export default Map;
