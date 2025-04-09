import { useWaypoints } from "@/lib/store.ts";
import { ChevronDownIcon, LucideMapPinCheck, MapPinPlus } from "lucide-react";
import { useState } from "react";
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
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";
import {
  ColorPicker,
  type ColorPickerValue,
} from "@/components/ui/color-picker.tsx";

const DEFAULT_COLOR: ColorPickerValue = {
  hex: "#BE123C",
  rgb: { r: 190, g: 18, b: 60, a: 1 },
  hsl: { h: 0.98, s: 0.84, l: 0.37, a: 1 },
};

export const CreateWaypointDialog = () => {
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
