import StatusIndicator from "@/components/ui/status-indicator.tsx";
import { DEFAULT_LAYOUT, STATUS } from "@/lib/constants.ts";
import Time from "@/components/ui/time.tsx";
import { useRoverStatus } from "@/lib/store.ts";
import { useLocalStorage } from "@/lib/hooks/useLocalStorage.ts";
import { PanelLayouts } from "@/lib/types.ts";
import { Button } from "@/components/ui/button.tsx";
import { cn } from "@/lib/utils.ts";
import { Input } from "@/components/ui/input.tsx";
import { Plus, Save, Trash } from "lucide-react";
import { useState } from "react";
import { upsertLayout } from "@/sections/Footer/utils.ts";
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
  ContextMenuTrigger,
} from "@/components/ui/context-menu.tsx";

const Layout = ({
  name,
  isActive,
  activate,
  deleteLayout,
}: {
  name: string;
  isActive: boolean;
  activate: (layoutName: string) => void;
  deleteLayout: (layoutName: string) => void;
}) => {
  return (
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
        <ContextMenuItem
          onClick={() => deleteLayout(name)}
          className={"flex flex-row items-center gap-2"}
        >
          <Trash className={"size-4 text-rose-600 dark:text-rose-500"} />
          Delete Layout
        </ContextMenuItem>
      </ContextMenuContent>
    </ContextMenu>
  );
};

const Footer = () => {
  const {
    roverStatus: { driveMode },
  } = useRoverStatus();

  const [newLayoutName, setNewLayoutName] = useState("");

  const [activeLayout, setActiveLayout] = useLocalStorage(
    "activeLayout",
    "default",
  );

  const [layouts, setLayouts] = useLocalStorage<PanelLayouts>(
    "panelLayouts",
    DEFAULT_LAYOUT,
  );

  const activateLayout = (layoutName: string) => {
    setActiveLayout(layoutName);
  };

  const deleteLayout = (layoutName: string) => {
    const filtered = Object.fromEntries(
      Object.entries(JSON.parse(JSON.stringify(layouts))).filter(
        (l) => l[0] !== layoutName,
      ),
    );
    const remaining = Object.keys(filtered);
    if (remaining.length > 0) {
      setActiveLayout(remaining[remaining.length - 1]);
      setLayouts(JSON.parse(JSON.stringify(filtered)));
    }
  };

  const handleCreateLayout = () => {
    upsertLayout(newLayoutName, setLayouts);
    activateLayout(newLayoutName);
    setNewLayoutName("");
  };

  return (
    <footer
      className={
        "flex h-8 w-full flex-row items-center justify-between border-t border-neutral-300 bg-gradient-to-t from-neutral-300 to-neutral-300/50 px-3 font-mono text-neutral-800 dark:border-neutral-700/50 dark:from-neutral-800/50 dark:to-neutral-800/20 dark:text-neutral-200"
      }
    >
      <section className={"flex grow flex-row items-center gap-2"}>
        <StatusIndicator status={STATUS.ONLINE} />
        <span className={"text-xs text-zinc-500 select-none"}>|</span>
        <span
          className={"text-sm text-zinc-600 select-none dark:text-zinc-400"}
        >
          Drive Mode:{" "}
          <span className={"text-zinc-800 dark:text-zinc-200"}>
            {driveMode.toLocaleUpperCase()}
          </span>
        </span>
      </section>
      <section className={"flex flex-row items-center"}>
        <section dir={"rtl"} className={"flex flex-row items-center"}>
          {Object.keys(layouts).map((layout) => (
            <Layout
              key={layout}
              name={layout}
              isActive={activeLayout === layout}
              activate={activateLayout}
              deleteLayout={deleteLayout}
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
        <span className={"mr-2 text-xs text-zinc-500 select-none"}>|</span>
        <Time />
      </section>
    </footer>
  );
};

export default Footer;
