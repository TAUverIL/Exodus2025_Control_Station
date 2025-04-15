import StatusIndicator from "@/components/ui/status-indicator.tsx";
import { STATUS } from "@/lib/constants.ts";
import Time from "@/components/ui/time.tsx";
import { usePanelsLayout, useRoverStatus } from "@/lib/store";
import { useLocalStorage } from "@/lib/hooks/useLocalStorage.ts";
import { Button } from "@/components/ui/button.tsx";
import { cn } from "@/lib/utils.ts";
import { Input } from "@/components/ui/input.tsx";
import { Pencil, Plus, Save, Tag, Trash } from "lucide-react";
import { memo, useEffect, useState } from "react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover.tsx";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip.tsx";
import {
  ContextMenu,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuTrigger,
} from "@/components/ui/context-menu.tsx";
import { toast } from "sonner";
import { useReadLocalStorage } from "usehooks-ts";
import { Layouts } from "react-grid-layout";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog.tsx";
import { useROSConnection } from "@/lib/hooks/useROSConnection";
import { NotificationCenter } from "@/components/ui/notification-center.tsx";

const Layout = memo(
  ({
    name,
    isActive,
    activate,
    deleteLayout,
    saveLayout,
  }: {
    name: string;
    isActive: boolean;
    activate: (layoutName: string) => void;
    deleteLayout: (layoutName: string) => void;
    saveLayout: (layoutName: string) => void;
  }) => {
    const isEditable = usePanelsLayout((state) => state.isEditable);
    const [newName, setNewName] = useState(name);

    const handleRenameLayout = () => {
      usePanelsLayout.getState().renameLayout(name, newName);
      toast.success(`RenameLayout "${name}" to "${newName}"`);
    };

    return (
      <Dialog>
        <ContextMenu>
          <ContextMenuTrigger asChild>
            <Button
              className={cn(
                "cursor-pointer rounded-none px-2 opacity-60 transition-all active:bg-black active:text-white active:no-underline active:opacity-100 dark:active:bg-white dark:active:text-black",
                isActive && "opacity-100",
              )}
              variant={"ghost"}
              onClick={() => activate(name)}
            >
              {name}
            </Button>
          </ContextMenuTrigger>
          <ContextMenuContent>
            <DialogTrigger asChild>
              <ContextMenuItem className={"flex flex-row gap-2.5"}>
                <Tag className={"size-4 opacity-60"} />
                Rename
              </ContextMenuItem>
            </DialogTrigger>
            <ContextMenuItem
              onClick={(e) => {
                e.preventDefault();
                if (isEditable) {
                  saveLayout(name);
                  toast.success(`Saved Layout "${name}"`, {
                    duration: 1000,
                    position: "bottom-center",
                  });
                  setTimeout(
                    () => usePanelsLayout.getState().setIsEditable(false),
                    100,
                  );
                } else {
                  activate(name);
                  setTimeout(
                    () => usePanelsLayout.getState().setIsEditable(true),
                    100,
                  );
                }
              }}
              className={"flex flex-row items-center gap-2.5"}
            >
              {isEditable ? (
                <Save className={"size-4 opacity-60"} />
              ) : (
                <Pencil className={"size-4 opacity-60"} />
              )}
              {isEditable ? "Save Layout" : "Edit Layout"}
            </ContextMenuItem>
            <ContextMenuSeparator />
            <ContextMenuItem
              onClick={() => deleteLayout(name)}
              className={"flex flex-row items-center gap-2.5"}
            >
              <Trash className={"size-4 text-rose-600 dark:text-rose-500"} />
              Delete Layout
            </ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
        <DialogContent>
          <DialogTitle>Change layout name...</DialogTitle>
          <Input
            placeholder={"New layout name..."}
            value={newName}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                handleRenameLayout();
              }
            }}
            onChange={(e) => setNewName(e.target.value)}
          />
          <DialogFooter>
            <Button onClick={handleRenameLayout} variant={"default"}>
              <Save />
              Update Name
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    );
  },
);

const Footer = memo(() => {
  const {
    roverStatus: { driveMode },
  } = useRoverStatus();

  const { connectionStatus, connectionHealth } = useROSConnection();

  const [newLayoutName, setNewLayoutName] = useState("");

  const [activeLayout, setActiveLayout] = useLocalStorage(
    "activeLayout",
    "default",
  );

  const storagePresets = useReadLocalStorage<Layouts>("presets");

  const {
    presets,
    setPresets,
    createLayout,
    currentLayout,
    deleteLayout,
    setCurrentLayout,
    getLayout,
    saveLayout,
  } = usePanelsLayout();

  useEffect(() => {
    if (storagePresets) setPresets(storagePresets);
  }, [setPresets, storagePresets]);

  const activateLayout = (layoutName: string) => {
    setActiveLayout(layoutName);
    setCurrentLayout(getLayout(layoutName));
  };

  const handleCreateLayout = () => {
    createLayout(newLayoutName, currentLayout);
    setActiveLayout(newLayoutName);
    setNewLayoutName("");
  };

  const status = {
    connected: STATUS.ONLINE,
    disconnected: STATUS.OFFLINE,
    error: STATUS.ERROR,
  }[connectionStatus];

  return (
    <footer
      className={
        "flex h-8 w-full flex-row items-center justify-between border-t border-neutral-300 bg-gradient-to-t from-neutral-300 to-neutral-300/50 px-3 font-mono text-neutral-800 dark:border-neutral-700/50 dark:from-neutral-800/50 dark:to-neutral-800/20 dark:text-neutral-200"
      }
    >
      <section className={"flex grow flex-row items-center gap-2 truncate"}>
        <NotificationCenter />
        <span className={"text-xs text-neutral-500 select-none"}>|</span>
        <StatusIndicator status={status} connectionHealth={connectionHealth} />
        <span className={"text-xs text-neutral-500 select-none"}>|</span>
        <span
          className={
            "truncate text-sm text-neutral-600 select-none dark:text-neutral-400"
          }
        >
          Drive Mode:{" "}
          <span className={"text-neutral-800 dark:text-neutral-200"}>
            {driveMode.toLocaleUpperCase()}
          </span>
        </span>
      </section>
      <section className={"flex flex-row items-center"}>
        <section dir={"rtl"} className={"flex flex-row items-center"}>
          {presets &&
            Object.keys(presets).map((layout) => (
              <Layout
                key={layout}
                name={layout}
                isActive={activeLayout === layout}
                activate={activateLayout}
                deleteLayout={deleteLayout}
                saveLayout={saveLayout}
              />
            ))}

          <Popover>
            <PopoverTrigger asChild>
              <Button variant={"ghost"} className={"rounded-none"}>
                <Plus className={"size-3"} />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              className={
                "bg-background flex w-fit flex-row items-center gap-2 rounded-2xl p-2"
              }
            >
              <section className={"flex flex-row items-center gap-4"}>
                <Input
                  placeholder={"Layout Name"}
                  className={
                    "h-8 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-1"
                  }
                  id={"layoutName"}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      e.stopPropagation();
                      handleCreateLayout();
                    }
                  }}
                  value={newLayoutName}
                  onChange={(e) => setNewLayoutName(e.target.value)}
                />
              </section>
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    size={"icon"}
                    variant={"outline"}
                    onClick={handleCreateLayout}
                    className={"flex h-8 w-8 flex-row items-center gap-2"}
                  >
                    <Save />
                  </Button>
                </TooltipTrigger>
                <TooltipContent>Save Layout</TooltipContent>
              </Tooltip>
            </PopoverContent>
          </Popover>
        </section>
        <span className={"mr-2 text-xs text-neutral-500 select-none"}>|</span>
        <Time />
      </section>
    </footer>
  );
});

export default Footer;
