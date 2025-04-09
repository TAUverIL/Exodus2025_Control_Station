import { Path, useWaypoints } from "@/lib/store.ts";
import { ChevronDownIcon, GitBranchPlus, Spline } from "lucide-react";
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

const DEFAULT_PATH_COLOR: ColorPickerValue = {
  hex: "#0a58c9",
  rgb: { r: 10, g: 88, b: 201, a: 1 },
  hsl: { h: 0.84, s: 0.91, l: 0.41, a: 1 },
};

export const CreatePathDialog = () => {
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
