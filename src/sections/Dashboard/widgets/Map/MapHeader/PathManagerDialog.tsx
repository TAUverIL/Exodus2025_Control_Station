import { Path, useWaypoints } from "@/lib/store.ts";
import { ChevronDownIcon, Save, Trash2, Undo, Waypoints } from "lucide-react";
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

export const PathManagerDialog = () => {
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
                                className="flex items-center gap-2 rounded border p-2"
                              >
                                <span
                                  className={
                                    "font-mono text-sm opacity-50 select-none"
                                  }
                                >
                                  #{index + 1}
                                </span>
                                <div className="flex grow items-center gap-2 text-sm">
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
