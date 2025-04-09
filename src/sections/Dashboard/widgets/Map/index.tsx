import { MapView } from "@/sections/Dashboard/widgets/Map/MapR3F.tsx";
import {
  ExtendedWaypoint,
  Path,
  useSensorsData,
  useWaypoints,
} from "@/lib/store.ts";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import {
  ChevronDownIcon,
  GitBranchPlus,
  LucideList,
  LucideMap,
  LucideMapPinCheck,
  MapPinned,
  MapPinPlus,
  Route,
  Save,
  Spline,
  Trash2,
  Undo,
  Waypoints,
} from "lucide-react";
import { ErrorBoundary } from "react-error-boundary";
import Fallback from "@/components/Fallback.tsx";
import { cn } from "@/lib/utils.ts";
import { memo, useCallback, useEffect, useState } from "react";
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";
import {
  ColorPicker,
  type ColorPickerValue,
} from "@/components/ui/color-picker";
import { isEqual } from "lodash";

const DEFAULT_COLOR: ColorPickerValue = {
  hex: "#BE123C",
  rgb: { r: 190, g: 18, b: 60, a: 1 },
  hsl: { h: 0.98, s: 0.84, l: 0.37, a: 1 },
};

const DEFAULT_PATH_COLOR: ColorPickerValue = {
  hex: "#0a58c9",
  rgb: { r: 10, g: 88, b: 201, a: 1 },
  hsl: { h: 0.84, s: 0.91, l: 0.41, a: 1 },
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
    setName("New Waypoint");
    setColor(DEFAULT_COLOR);
  };

  const handleDialogChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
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

const CreatePathDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("New Path");
  const [color, setColor] = useState<ColorPickerValue>(DEFAULT_PATH_COLOR);
  const addPath = useWaypoints((state) => state.addPath);
  const setActivePath = useWaypoints((state) => state.setActivePath);
  const enablePathCreation = useWaypoints((state) => state.enablePathCreation);
  const waypoints = useWaypoints((state) => state.waypoints);

  const handleCreate = () => {
    if (waypoints.length < 2) {
      toast.error("Need at least 2 waypoints to create a path");
      setIsOpen(false);
      return;
    }

    const newPath: Omit<Path, "id"> = {
      name,
      color: color.hex,
      segments: [],
    };

    const pathId = addPath(newPath);

    setActivePath({
      id: pathId,
      name,
      color: color.hex,
      segments: [],
    });

    enablePathCreation();

    setIsOpen(false);
    toast.success("Ready to create path", {
      description: "Click on waypoints to connect them with path segments",
    });
    setName("New Path");
    setColor(DEFAULT_PATH_COLOR);
  };

  const handleDialogChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setName("New Path");
      setColor(DEFAULT_PATH_COLOR);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogChange}>
      <TooltipProvider>
        <Tooltip delayDuration={200}>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <Button
                disabled={waypoints.length < 2}
                className="group h-6 gap-2 rounded-sm border opacity-70 transition-all hover:opacity-100 active:scale-[0.98]"
                variant="secondary"
              >
                <div className="flex flex-row items-center gap-2">
                  <span>Add Path</span>
                  <Spline className="size-3.5 transition-all group-hover:text-blue-500" />
                </div>
              </Button>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            Add a new path connecting waypoints
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Create Path</DialogTitle>
          <DialogDescription>
            Create a new path to connect waypoints with directional arrows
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
                swatches={["#4287f5", "#3ebb4e", "#fccf1c", "#be123c"]}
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
          <Button
            type="button"
            onClick={handleCreate}
            disabled={waypoints.length < 2}
          >
            <div className={"flex flex-row items-center gap-2"}>
              <GitBranchPlus />
              Create Path
            </div>
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

const PathManagerDialog = () => {
  const [isOpen, setIsOpen] = useState(false);
  const paths = useWaypoints((state) => state.paths);
  const waypoints = useWaypoints((state) => state.waypoints);
  const [editedPaths, setEditedPaths] = useState<Path[]>([]);
  const [deletedPathIds, setDeletedPathIds] = useState<string[]>([]);
  const [deletedSegmentIds, setDeletedSegmentIds] = useState<
    { pathId: string; segmentId: string }[]
  >([]);
  const [activeTab, setActiveTab] = useState<string>("0");
  const updatePath = useWaypoints((state) => state.updatePath);
  const deletePath = useWaypoints((state) => state.deletePath);
  const deletePathSegment = useWaypoints((state) => state.deletePathSegment);

  useEffect(() => {
    if (isOpen) {
      setEditedPaths([...paths]);
      setDeletedPathIds([]);
      setDeletedSegmentIds([]);
      if (paths.length > 0) {
        setActiveTab("0");
      }
    }
  }, [isOpen, paths]);

  const handleChangePath = (
    index: number,
    field: keyof Path,
    value: string,
  ) => {
    const updatedPaths = [...editedPaths];

    if (field === "name" || field === "color") {
      updatedPaths[index] = {
        ...updatedPaths[index],
        [field]: value,
      };
    }

    setEditedPaths(updatedPaths);
  };

  const handleSave = () => {
    editedPaths.forEach((path) => {
      updatePath(path.id, {
        name: path.name,
        color: path.color,
      });
    });

    deletedSegmentIds.forEach(({ pathId, segmentId }) => {
      deletePathSegment(pathId, segmentId);
    });

    deletedPathIds.forEach(deletePath);

    setIsOpen(false);
    toast.success("Paths updated successfully");
  };

  const handleMarkPathForDeletion = (id: string, index: number) => {
    setDeletedPathIds([...deletedPathIds, id]);

    const updatedPaths = editedPaths.filter((p) => p.id !== id);
    setEditedPaths(updatedPaths);

    if (updatedPaths.length === 0) {
      setActiveTab("0");
    } else if (parseInt(activeTab) === index) {
      setActiveTab("0");
    } else if (parseInt(activeTab) > index) {
      setActiveTab((parseInt(activeTab) - 1).toString());
    }
  };

  const handleMarkSegmentForDeletion = (
    pathId: string,
    segmentId: string,
    pathIndex: number,
  ) => {
    setDeletedSegmentIds([...deletedSegmentIds, { pathId, segmentId }]);

    const updatedPaths = [...editedPaths];
    updatedPaths[pathIndex] = {
      ...updatedPaths[pathIndex],
      segments: updatedPaths[pathIndex].segments.filter(
        (s) => s.id !== segmentId,
      ),
    };
    setEditedPaths(updatedPaths);
  };

  const getWaypointName = (id: string): string => {
    const waypoint = waypoints.find((w) => w.id === id);
    return waypoint ? waypoint.name : "Unknown waypoint";
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <TooltipProvider>
        <Tooltip delayDuration={200}>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <Button
                disabled={paths.length == 0}
                className="group h-6 gap-2 rounded-sm border opacity-70 transition-all hover:opacity-100 active:scale-[0.98]"
                variant="secondary"
              >
                <div className="flex flex-row items-center gap-2">
                  <span>Paths</span>
                  <Waypoints className="size-3.5 transition-all group-hover:text-blue-500" />
                </div>
              </Button>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom">Manage paths</TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Manage Paths</DialogTitle>
          <DialogDescription>
            Edit or delete paths connecting waypoints
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {editedPaths.length > 0 ? (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="border-border text-foreground mb-2 h-auto w-full flex-wrap justify-start gap-2 rounded-none border-b bg-transparent px-0 py-1">
                {editedPaths.map((path, index) => (
                  <TabsTrigger
                    className="hover:bg-accent hover:text-foreground data-[state=active]:after:bg-primary data-[state=active]:hover:bg-accent relative flex cursor-pointer flex-row items-center gap-2 after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                    value={index.toString()}
                  >
                    <div className="flex items-center gap-2">
                      <div
                        className="size-3 rounded-full border"
                        style={{ backgroundColor: path.color }}
                      />
                      {path.name}
                    </div>
                    <div
                      onClick={() => handleMarkPathForDeletion(path.id, index)}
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

              {editedPaths.map((path, index) => (
                <TabsContent
                  key={path.id}
                  value={index.toString()}
                  className="space-y-4"
                >
                  <div className="space-y-4">
                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label
                        htmlFor={`path-name-${index}`}
                        className="text-right"
                      >
                        Name
                      </Label>
                      <Input
                        id={`path-name-${index}`}
                        value={path.name}
                        onChange={(e) =>
                          handleChangePath(index, "name", e.target.value)
                        }
                        className="col-span-3"
                      />
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label
                        htmlFor={`path-color-${index}`}
                        className="text-right"
                      >
                        Color
                      </Label>
                      <div className="col-span-3 flex items-center gap-2">
                        <ColorPicker
                          value={path.color as `#${string}`}
                          swatches={[
                            "#4287f5",
                            "#3ebb4e",
                            "#fccf1c",
                            "#be123c",
                          ]}
                          hideContrastRatio
                          onValueChange={(c) => {
                            handleChangePath(index, "color", c.hex);
                          }}
                        >
                          <Button
                            variant="outline"
                            className="flex items-center gap-2 font-mono"
                          >
                            <div
                              className={"h-3 w-3 rounded-full border"}
                              style={{ backgroundColor: path.color }}
                            />
                            {path.color} <ChevronDownIcon size={16} />
                          </Button>
                        </ColorPicker>
                      </div>
                    </div>

                    <div className="grid grid-cols-4 items-center gap-4">
                      <Label className="text-right">Segments</Label>
                      <div className="col-span-3">
                        {path.segments.length > 0 ? (
                          <div className="space-y-2">
                            {path.segments.map((segment, index) => (
                              <div
                                key={segment.id}
                                className="flex items-center justify-between rounded border p-2"
                              >
                                <span
                                  className={
                                    "font-mono text-sm opacity-50 select-none"
                                  }
                                >
                                  #{index + 1}
                                </span>
                                <div className="flex items-center gap-2">
                                  <div
                                    className="h-2 w-2 rounded-full"
                                    style={{
                                      backgroundColor: path.color,
                                    }}
                                  />
                                  <span>
                                    {getWaypointName(segment.startWaypointId)}
                                  </span>
                                  <span className="opacity-50">→</span>
                                  <span>
                                    {getWaypointName(segment.endWaypointId)}
                                  </span>
                                </div>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-6 w-6 text-rose-500 hover:text-rose-600"
                                  onClick={() =>
                                    handleMarkSegmentForDeletion(
                                      path.id,
                                      segment.id,
                                      index,
                                    )
                                  }
                                >
                                  <Trash2 size={14} />
                                </Button>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="rounded-lg border py-4 text-center text-pretty text-neutral-500 select-none">
                            <p>No segments.</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            <div className="rounded-lg border py-8 text-center text-pretty text-neutral-500 select-none">
              <p>No paths.</p>
              <p>Add a path using the "Add Path" button.</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button
            disabled={isEqual(paths, editedPaths)}
            onClick={() => {
              setEditedPaths(paths);
              setDeletedPathIds([]);
              setDeletedSegmentIds([]);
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

const MapHeader = memo(() => {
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
