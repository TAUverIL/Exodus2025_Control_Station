import { useMemo, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx";
import { Button } from "@/components/ui/button.tsx";
import { Input } from "@/components/ui/input.tsx";
import { Label } from "@/components/ui/label.tsx";
import { Icon, IconPicker } from "@/components/ui/icon-picker.tsx";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs.tsx";
import { SensorConfig, useSensorsData } from "@/lib/store";
import { toast } from "sonner";
import {
  LucideAsterisk,
  LucidePencil,
  Plus,
  Save,
  Trash2,
  Undo,
} from "lucide-react";
import { isEqual, omit } from "lodash";

const EditSensorsDialog = () => {
  const { sensors, setSensors } = useSensorsData();
  const [isOpen, setIsOpen] = useState(false);
  const [editedSensors, setEditedSensors] = useState<SensorConfig[]>([]);
  const [deletedSensorIds, setDeletedSensorIds] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<string>("0");

  const handleDialogOpen = (open: boolean) => {
    if (open) {
      // Make sure sensors is an array before spreading it
      setEditedSensors(Array.isArray(sensors) ? [...sensors] : []);
      setDeletedSensorIds([]);
      if (Array.isArray(sensors) && sensors.length > 0) {
        setActiveTab("0");
      }
    }
    setIsOpen(open);
  };

  const handleSensorChange = (
    index: number,
    field: keyof SensorConfig,
    value: any,
  ) => {
    const updatedSensors = [...editedSensors];
    updatedSensors[index] = {
      ...updatedSensors[index],
      [field]: value,
    };
    setEditedSensors(updatedSensors);
  };

  const handleAddNewSensor = () => {
    // Create a new sensor with default values
    const newSensor: Omit<SensorConfig, "id" | "value"> & {
      id: string;
      value: any;
    } = {
      id: `new-${Date.now()}`,
      name: `Sensor ${editedSensors.length + 1}`,
      topic: `/rover/sensor/${editedSensors.length + 1}`,
      value: 0,
      unit: "",
    };

    const updatedSensors = [...editedSensors, newSensor];
    setEditedSensors(updatedSensors);
    setActiveTab((updatedSensors.length - 1).toString());
  };

  const handleRemoveSensor = (id: string, index: number) => {
    setDeletedSensorIds([...deletedSensorIds, id]);

    const updatedSensors = editedSensors.filter((s) => s.id !== id);
    setEditedSensors(updatedSensors);

    if (updatedSensors.length === 0) {
      setActiveTab("0");
    } else if (parseInt(activeTab) === index) {
      setActiveTab("0");
    } else if (parseInt(activeTab) > index) {
      setActiveTab((parseInt(activeTab) - 1).toString());
    }
  };

  const handleSave = () => {
    // Filter out the deleted sensors and update the store
    const updatedSensors = editedSensors.filter(
      (sensor) => !deletedSensorIds.includes(sensor.id),
    );

    setSensors(updatedSensors);
    setIsOpen(false);
    toast.success("Sensors updated successfully");
  };

  const handleReset = () => {
    // Make sure sensors is an array before spreading it
    setEditedSensors(Array.isArray(sensors) ? [...sensors] : []);
    setDeletedSensorIds([]);
  };

  const canSave = () => {
    // Check if all sensors have required fields
    return editedSensors.every((sensor) => sensor.name && sensor.topic);
  };

  const findInvalidSensors = () => {
    const invalidSensors = editedSensors.filter(
      (sensor) => !sensor.name || !sensor.topic,
    );
    if (invalidSensors.length > 0) {
      return invalidSensors.map((sensor) => ({
        id: sensor.id,
        icon: sensor.icon,
        missing: !sensor.name ? "name" : !sensor.topic ? "topic" : null,
      }));
    }
    return null;
  };

  const isUnchanged = useMemo(() => {
    return isEqual(
      sensors.map((s) => omit(s, "value")),
      editedSensors.map((s) => omit(s, "value")),
    );
  }, [sensors, editedSensors]);

  return (
    <Dialog open={isOpen} onOpenChange={handleDialogOpen}>
      <TooltipProvider>
        <Tooltip delayDuration={200}>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <LucidePencil
                className="hover:text-primary cursor-pointer text-neutral-500 transition-all active:scale-90"
                size={18}
                onClick={(e) => {
                  e.stopPropagation();
                }}
              />
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom">
            Edit sensors configuration
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Manage Sensors</DialogTitle>
          <DialogDescription>
            Configure sensors, ROS topics, and visualization options
          </DialogDescription>
        </DialogHeader>

        <div className="py-4">
          {editedSensors.length > 0 ? (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="border-border text-foreground mb-2 h-auto w-full flex-wrap justify-start gap-2 rounded-none border-b bg-transparent px-0 py-1">
                {editedSensors.map((sensor, index) => (
                  <TabsTrigger
                    key={sensor.id}
                    className="hover:bg-accent hover:text-foreground data-[state=active]:after:bg-primary data-[state=active]:hover:bg-accent relative flex cursor-pointer flex-row items-center gap-2 after:absolute after:inset-x-0 after:bottom-0 after:-mb-1 after:h-0.5 data-[state=active]:bg-transparent data-[state=active]:shadow-none"
                    value={index.toString()}
                  >
                    <div className="flex items-center gap-2">
                      {sensor.icon && <Icon name={sensor.icon} size={14} />}
                      {sensor.name || "Unnamed Sensor"}
                    </div>
                    <div onClick={() => handleRemoveSensor(sensor.id, index)}>
                      <Trash2
                        className="text-rose-500 opacity-70 transition-all hover:opacity-100 active:scale-95"
                        size={14}
                      />
                    </div>
                  </TabsTrigger>
                ))}

                <TooltipProvider>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        className="size-8 cursor-pointer"
                        variant="ghost"
                        size="icon"
                        onClick={handleAddNewSensor}
                      >
                        <Plus size={16} className="size-4" />
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>Add new sensor</TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              </TabsList>

              {editedSensors.map((sensor, index) => (
                <TabsContent
                  key={sensor.id}
                  value={index.toString()}
                  className="space-y-4"
                >
                  <div className="space-y-4">
                    <div className="flex items-center gap-4">
                      <Label
                        htmlFor={`sensor-name-${index}`}
                        className="flex w-1/4 flex-row gap-0 text-right"
                      >
                        Name
                        <LucideAsterisk
                          size={10}
                          className={"mb-2 h-2 text-rose-500"}
                        />
                      </Label>
                      <Input
                        id={`sensor-name-${index}`}
                        value={sensor.name}
                        onChange={(e) =>
                          handleSensorChange(index, "name", e.target.value)
                        }
                        className="w-3/4"
                      />
                    </div>

                    <div className="flex items-center gap-4">
                      <Label
                        htmlFor={`sensor-topic-${index}`}
                        className="flex w-1/4 flex-row gap-0 text-right"
                      >
                        ROS Topic
                        <LucideAsterisk
                          size={10}
                          className={"mb-2 h-2 text-rose-500"}
                        />
                      </Label>
                      <Input
                        id={`sensor-topic-${index}`}
                        value={sensor.topic}
                        onChange={(e) =>
                          handleSensorChange(index, "topic", e.target.value)
                        }
                        className="w-3/4"
                        placeholder="/rover/sensor/topic"
                      />
                    </div>

                    <div className="flex items-center gap-4">
                      <Label
                        htmlFor={`sensor-unit-${index}`}
                        className="w-1/4 text-right"
                      >
                        Unit
                      </Label>
                      <Input
                        id={`sensor-unit-${index}`}
                        value={sensor.unit || ""}
                        onChange={(e) =>
                          handleSensorChange(index, "unit", e.target.value)
                        }
                        className="w-3/4"
                        placeholder="°C, V, rpm, etc."
                      />
                    </div>

                    <div className="flex items-center gap-4">
                      <Label className="w-1/4 text-right">Icon</Label>
                      <div className="w-3/4">
                        <IconPicker
                          value={sensor.icon}
                          onValueChange={(icon) =>
                            handleSensorChange(index, "icon", icon)
                          }
                          triggerPlaceholder="Select sensor icon..."
                        />
                      </div>
                    </div>
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          ) : (
            <div className="rounded-lg border py-8 text-center text-pretty text-neutral-500 select-none">
              <p>No sensors configured.</p>
              <p>Click the "+" button to add the first sensor.</p>

              <div className="mt-4 flex justify-center">
                <Button
                  onClick={handleAddNewSensor}
                  className="flex items-center gap-2"
                >
                  <Plus size={16} />
                  Add Sensor
                </Button>
              </div>
            </div>
          )}
        </div>

        <DialogFooter>
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Button
                    disabled={isUnchanged}
                    type="button"
                    onClick={handleReset}
                    className="flex items-center gap-2"
                  >
                    <Undo size={16} />
                    Undo Changes
                  </Button>
                </div>
              </TooltipTrigger>
              {isUnchanged && (
                <TooltipContent>No changes to undo</TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>

          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <div>
                  <Button
                    variant={"default"}
                    onClick={handleSave}
                    className="flex items-center gap-2"
                    disabled={!canSave()}
                  >
                    <Save size={16} />
                    Save Changes
                  </Button>
                </div>
              </TooltipTrigger>
              {!canSave() && (
                <TooltipContent className="flex flex-col gap-1 pr-2 pl-1">
                  {(() => {
                    const invalid = findInvalidSensors();
                    if (invalid) {
                      return (
                        <ul className="flex list-inside list-disc flex-col gap-1">
                          {invalid.map((sensor) => (
                            <li
                              className="flex min-w-fit flex-row items-center gap-1"
                              key={sensor.id}
                            >
                              <span className="flex flex-row items-center gap-1 rounded bg-neutral-700 px-1 font-mono dark:bg-neutral-200">
                                {sensor.icon && (
                                  <Icon name={sensor.icon} size={12} />
                                )}{" "}
                                {sensor.id}
                              </span>{" "}
                              is missing a {sensor.missing}
                            </li>
                          ))}
                        </ul>
                      );
                    }
                    return <li>All sensors must have a name and topic</li>;
                  })()}
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default EditSensorsDialog;
