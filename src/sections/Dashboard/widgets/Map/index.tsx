import { MapView } from "@/sections/Dashboard/widgets/Map/MapR3F.tsx";
import { ExtendedWaypoint, useSensorsData, useWaypoints } from "@/lib/store.ts";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import {
  ChevronDownIcon,
  LucideList,
  LucideMap,
  LucideMapPinCheck,
  MapPinned,
  MapPinPlus,
  Save,
  Trash2,
} from "lucide-react";
import { ErrorBoundary } from "react-error-boundary";
import Fallback from "@/components/Fallback.tsx";
import { cn } from "@/lib/utils.ts";
import { memo, useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Button } from "@/components/ui/button.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import { toast } from "sonner";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs.tsx";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuTrigger,
} from "@/components/ui/context-menu.tsx";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";
import {
  ColorPicker,
  type ColorPickerValue,
} from "@/components/ui/color-picker";

const DEFAULT_COLOR: ColorPickerValue = {
  hex: "#BE123C",
  rgb: { r: 190, g: 18, b: 60, a: 1 },
  hsl: { h: 0.98, s: 0.84, l: 0.37, a: 1 },
};

const CreateWaypointDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("New Waypoint");
  const [color, setColor] = useState<ColorPickerValue>(DEFAULT_COLOR);
  const setNewWaypoint = useWaypoints((state) => state.setNewWaypoint);
  const enableSetWaypoint = useWaypoints((state) => state.enableSetWaypoint);

  const handleCreate = () => {
    setNewWaypoint({ name, color: color.hex });
    enableSetWaypoint();
    setIsOpen(false);
    toast.success("Ready to place waypoint", {
      description: "Click on the map to place the waypoint",
    });
  };

  const handleDialogChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      // Reset form when dialog is closed
      setName("New Waypoint");
      setColor(DEFAULT_COLOR);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogChange}>
      <TooltipProvider>
        <Tooltip delayDuration={200}>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <Button
                className="group h-6 gap-2 rounded-sm border opacity-70 transition-all hover:opacity-100 active:scale-[0.98]"
                variant="secondary"
              >
                <div className="flex flex-row items-center gap-2">
                  <span>Add Waypoint</span>
                  <MapPinPlus className="size-3.5 transition-all group-hover:text-rose-500" />
                </div>
              </Button>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom">Add a new waypoint</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Add Waypoint</DialogTitle>
          <DialogDescription>
            Create a new waypoint to place on the map
          </DialogDescription>
        </DialogHeader>

        <div className="grid gap-4 py-4">
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="name" className="text-right">
              Name
            </Label>
            <Input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="col-span-3"
            />
          </div>
          <div className="grid grid-cols-4 items-center gap-4">
            <Label htmlFor="color" className="text-right">
              Color
            </Label>
            <div className="col-span-3 flex items-center gap-2">
              <ColorPicker
                value={color.hex as `#${string}`}
                swatches={["#ff6600", "#2e54ff", "#3ebb4e", "#fccf1c"]}
                hideContrastRatio
                onValueChange={setColor}
              >
                <Button
                  variant="outline"
                  className="flex items-center gap-2 font-mono"
                >
                  <div
                    className={"h-3 w-3 rounded-full border"}
                    style={{ backgroundColor: color.hex }}
                  />
                  {color.hex} <ChevronDownIcon size={16} />
                </Button>
              </ColorPicker>
            </div>
          </div>
        </div>

        <DialogFooter>
          <Button type="button" onClick={handleCreate}>
            <div className={"flex flex-row items-center gap-2"}>
              <LucideMapPinCheck />
              Create Waypoint
            </div>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Waypoint manager dialog
// Waypoint manager dialog
const WaypointManagerDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const waypoints = useWaypoints((state) => state.waypoints);
  const [editedWaypoints, setEditedWaypoints] = useState<ExtendedWaypoint[]>(
    [],
  );
  const [deletedWaypointIds, setDeletedWaypointIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<string>("0");
  const updateWaypoint = useWaypoints((state) => state.updateWaypoint);
  const deleteWaypoint = useWaypoints((state) => state.deleteWaypoint);

  useEffect(() => {
    if (isOpen) {
      setEditedWaypoints([...waypoints]);
      setDeletedWaypointIds([]); // Reset deleted waypoints when opening dialog
      if (waypoints.length > 0) {
        setActiveTab("0");
      }
    }
  }, [isOpen, waypoints]);

  const handleChangeWaypoint = (
    index: number,
    field: keyof ExtendedWaypoint,
    value: string,
  ) => {
    const updatedWaypoints = [...editedWaypoints];

    if (field === "name" || field === "color") {
      updatedWaypoints[index] = {
        ...updatedWaypoints[index],
        [field]: value,
      };
    }

    setEditedWaypoints(updatedWaypoints);
  };

  const handleSave = () => {
    // First update all waypoints that weren't deleted
    editedWaypoints.forEach((waypoint) => {
      updateWaypoint(waypoint.id, {
        name: waypoint.name,
        color: waypoint.color,
      });
    });

    // Then delete waypoints that were marked for deletion
    deletedWaypointIds.forEach((id) => {
      deleteWaypoint(id);
    });

    setIsOpen(false);
    toast.success("Waypoints updated successfully");
  };

  const handleMarkWaypointForDeletion = (id: string, index: number) => {
    // Instead of immediately deleting, just mark it for deletion
    setDeletedWaypointIds([...deletedWaypointIds, id]);

    // Update local state to remove from UI
    const updatedWaypoints = editedWaypoints.filter((w) => w.id !== id);
    setEditedWaypoints(updatedWaypoints);

    // Adjust active tab if needed
    if (updatedWaypoints.length === 0) {
      setActiveTab("0");
    } else if (parseInt(activeTab) === index) {
      setActiveTab("0");
    } else if (parseInt(activeTab) > index) {
      setActiveTab((parseInt(activeTab) - 1).toString());
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <TooltipProvider>
        <Tooltip delayDuration={200}>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <Button
                className="group h-6 gap-2 rounded-sm border opacity-70 transition-all hover:opacity-100 active:scale-[0.98]"
                variant="secondary"
              >
                <div className="flex flex-row items-center gap-2">
                  <span>Manage</span>
                  <LucideList className="size-3.5 transition-all group-hover:text-blue-500" />
                </div>
              </Button>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom">Manage waypoints</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Manage Waypoints</DialogTitle>
          <DialogDescription>
            Edit or delete waypoints on the map
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {editedWaypoints.length > 0 ? (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="border-border text-foreground mb-2 h-auto w-full flex-wrap justify-start gap-2 rounded-none border-b bg-transparent px-0 py-1">
                {editedWaypoints.map((waypoint, index) => (
                  <ContextMenu key={waypoint.id}>
                    <ContextMenuTrigger>
                      <TabsTrigger
                        className="hover:bg-accent hover:text-foreground data-[state=active]:after:bg-primary data-[state=active]:hover:bg-accent relative cursor-pointer after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                        value={index.toString()}
                      >
                        <div className="flex items-center gap-2">
                          <div
                            className="size-3 rounded-full border"
                            style={{ backgroundColor: waypoint.color }}
                          />
                          {waypoint.name}
                        </div>
                      </TabsTrigger>
                    </ContextMenuTrigger>
                    <ContextMenuContent>
                      <ContextMenuItem
                        className="flex flex-row gap-2"
                        onClick={() =>
                          handleMarkWaypointForDeletion(waypoint.id, index)
                        }
                      >
                        <Trash2 className="text-rose-500" size={16} />
                        Delete Waypoint
                      </ContextMenuItem>
                    </ContextMenuContent>
                  </ContextMenu>
                ))}
              </TabsList>

              {editedWaypoints.map((waypoint, index) => (
                <TabsContent
                  key={waypoint.id}
                  value={index.toString()}
                  className="space-y-4"
                >
                  <div className="space-y-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label
                        htmlFor={`waypoint-name-${index}`}
                        className="text-right"
                      >
                        Name
                      </Label>
                      <Input
                        id={`waypoint-name-${index}`}
                        value={waypoint.name}
                        onChange={(e) =>
                          handleChangeWaypoint(index, "name", e.target.value)
                        }
                        className="col-span-3"
                      />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label
                        htmlFor={`waypoint-color-${index}`}
                        className="text-right"
                      >
                        Color
                      </Label>
                      <div className="col-span-3 flex items-center gap-2">
                        <ColorPicker
                          value={waypoint.color as `#${string}`}
                          swatches={[
                            "#ff6600",
                            "#2e54ff",
                            "#3ebb4e",
                            "#fccf1c",
                          ]}
                          hideContrastRatio
                          onValueChange={(c) => {
                            handleChangeWaypoint(index, "color", c.hex);
                          }}
                        >
                          <Button
                            variant="outline"
                            className="flex items-center gap-2 font-mono"
                          >
                            <div
                              className={"h-3 w-3 rounded-full border"}
                              style={{ backgroundColor: waypoint.color }}
                            />
                            {waypoint.color} <ChevronDownIcon size={16} />
                          </Button>
                        </ColorPicker>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-7">
                      <Label className="text-right">Position</Label>
                      <div className="col-span-3 flex gap-2 font-mono text-sm opacity-70">
                        X: {waypoint.position.x.toFixed(2)},&nbsp; Y:{" "}
                        {waypoint.position.y.toFixed(2)},&nbsp; Z:{" "}
                        {waypoint.position.z.toFixed(2)}
                      </div>
                    </div>
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            <div className="rounded-lg border py-8 text-center text-pretty text-neutral-500 select-none">
              <p>No waypoints.</p>
              <p>Add a waypoint using the "Add Waypoint" button.</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button onClick={handleSave} className="flex items-center gap-2">
            <Save size={16} />
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const MapHeader = memo(() => {
  const canSetWaypoint = useWaypoints((state) => state.canSetWaypoint);
  const disableSetWaypoint = useWaypoints((state) => state.disableSetWaypoint);
  const setActiveWaypointId = useWaypoints(
    (state) => state.setActiveWaypointId,
  );
  const setHover = useWaypoints((state) => state.setHover);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        disableSetWaypoint();
        setActiveWaypointId(null);
        setHover(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [disableSetWaypoint, setActiveWaypointId, setHover]);

  return (
    <AnimatePresence mode={"popLayout"}>
      <section className="flex h-full grow flex-row items-center justify-end gap-1">
        {canSetWaypoint && (
          <Button
            className="group h-6 gap-2 rounded-sm border opacity-70 transition-all hover:opacity-100 active:scale-[0.98]"
            variant="secondary"
            onClick={() => disableSetWaypoint()}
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
              <MapPinned className="size-3.5 transition-all group-hover:text-rose-500" />
            </motion.div>
          </Button>
        )}

        {/* Add new waypoint dialog */}
        <CreateWaypointDialog />

        {/* Waypoint manager dialog */}
        <WaypointManagerDialog />
      </section>
    </AnimatePresence>
  );
});

const Map = memo(() => {
  const gps = useSensorsData((state) => state.sensorsData.gps);
  const orientation = useSensorsData((state) => state.sensorsData.orientation);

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
          <MapHeader />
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
});

export default Map;
