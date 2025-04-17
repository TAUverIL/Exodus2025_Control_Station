import { ExtendedWaypoint, useWaypoints } from "@/lib/store";
import { ChevronDownIcon, LucideList, Save, Trash2, Undo } from "lucide-react";
import { useEffect, useState } from "react";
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";
import { ColorPicker } from "@/components/ui/color-picker.tsx";
import { isEqual } from "lodash";
import { convertXYToGPS } from "@/lib/utils/math.ts";
import { COORDINATE_PRECISION } from "@/sections/Dashboard/widgets/Map/Models/Ground.tsx";

export const WaypointManagerDialog = () => {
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
      setDeletedWaypointIds([]);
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
    editedWaypoints.forEach((waypoint) => {
      updateWaypoint(waypoint.id, {
        name: waypoint.name,
        color: waypoint.color,
      });
    });

    deletedWaypointIds.forEach(deleteWaypoint);

    setIsOpen(false);
    toast.success("Waypoints updated successfully");
  };

  const handleMarkWaypointForDeletion = (id: string, index: number) => {
    setDeletedWaypointIds([...deletedWaypointIds, id]);

    const updatedWaypoints = editedWaypoints.filter((w) => w.id !== id);
    setEditedWaypoints(updatedWaypoints);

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
                disabled={waypoints.length == 0}
                className="group h-6 gap-2 rounded-sm border opacity-70 transition-all hover:opacity-100 active:scale-[0.98]"
                variant="secondary"
              >
                <div className="flex flex-row items-center gap-2">
                  <span>Waypoints</span>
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
                  <TabsTrigger
                    className="hover:bg-accent hover:text-foreground data-[state=active]:after:bg-primary data-[state=active]:hover:bg-accent relative flex cursor-pointer flex-row items-center gap-2 after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                    value={index.toString()}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="size-3 rounded-full border"
                        style={{ backgroundColor: waypoint.color }}
                      />
                      {waypoint.name}
                    </div>
                    <div
                      onClick={() =>
                        handleMarkWaypointForDeletion(waypoint.id, index)
                      }
                    >
                      <Trash2
                        className={
                          "text-rose-500 opacity-70 transition-all hover:opacity-100 active:scale-95"
                        }
                        size={14}
                      />
                    </div>
                  </TabsTrigger>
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
                        LAT:{" "}
                        {convertXYToGPS(waypoint.position).lat.toFixed(
                          COORDINATE_PRECISION,
                        )}
                        °,&nbsp; LON:{" "}
                        {convertXYToGPS(waypoint.position).lng.toFixed(
                          COORDINATE_PRECISION,
                        )}
                        °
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
          <Button
            disabled={isEqual(waypoints, editedWaypoints)}
            type="button"
            onClick={() => {
              setEditedWaypoints(waypoints);
              setDeletedWaypointIds([]);
            }}
            className="flex items-center gap-2"
          >
            <Undo size={16} />
            Undo Changes
          </Button>
          <Button onClick={handleSave} className="flex items-center gap-2">
            <Save size={16} />
            Save Changes
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
