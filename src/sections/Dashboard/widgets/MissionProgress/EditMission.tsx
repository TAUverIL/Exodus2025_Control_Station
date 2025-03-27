import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx";
import { LucidePencil, LucideRocket } from "lucide-react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";

const EditMission = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <TooltipProvider>
          <Tooltip delayDuration={200}>
            <TooltipTrigger asChild>
              <div
                className={
                  "group relative h-4 w-4 cursor-pointer *:absolute *:top-1/2 *:left-1/2 *:translate-x-[-50%] *:translate-y-[-50%] *:transform *:transition-all"
                }
              >
                <LucidePencil
                  className="scale-0 text-neutral-500 opacity-0 group-hover:scale-100 group-hover:opacity-100 group-active:scale-90"
                  size={18}
                  onClick={(e) => {
                    e.stopPropagation();
                  }}
                />
                <LucideRocket
                  className="text-red-500 group-hover:scale-0 group-hover:opacity-0"
                  size={18}
                />
              </div>
            </TooltipTrigger>
            <TooltipContent side="bottom">Edit mission progress</TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Edit Mission</DialogTitle>
          <DialogDescription>
            Edit the mission progress and tasks
          </DialogDescription>
        </DialogHeader>
        <div className="p-4">Edit mission progress</div>
      </DialogContent>
    </Dialog>
  );
};

export default EditMission;
