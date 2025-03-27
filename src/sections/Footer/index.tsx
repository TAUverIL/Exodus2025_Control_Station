import StatusIndicator from "@/components/ui/status-indicator.tsx";
import { DEFAULT_LAYOUT, STATUS } from "@/lib/constants.ts";
import Time from "@/components/ui/time.tsx";
import { useRoverStatus } from "@/lib/store.ts";
import { useLocalStorage } from "@/lib/hooks/useLocalStorage.ts";
import { PanelLayouts } from "@/lib/types.ts";
import { Button } from "@/components/ui/button.tsx";
import { cn } from "@/lib/utils.ts";
import { Popover, PopoverTrigger } from "@/components/ui/popover.tsx";
import { PopoverContent } from "@radix-ui/react-popover";
import { Input } from "@/components/ui/input.tsx";
import { LucidePlusCircle } from "lucide-react";
import { useState } from "react";
import { upsertLayout } from "@/sections/Footer/utils.ts";

const Layout = ({
  name,
  isActive,
  activate,
}: {
  name: string;
  isActive: boolean;
  activate: (layoutName: string) => void;
}) => {
  return (
    <Button
      className={cn(
        "h-fit rounded-none px-1 py-0 opacity-60 transition-all hover:opacity-100 active:bg-black active:text-white active:no-underline dark:active:bg-white dark:active:text-black",
        isActive && "underline",
      )}
      variant={"link"}
      onClick={() => activate(name)}
    >
      {name}
    </Button>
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
      <section className={"flex flex-row items-center gap-2"}>
        <section dir={"rtl"} className={"flex flex-row items-center gap-2"}>
          {Object.keys(layouts).map((layout) => (
            <Layout
              name={layout}
              isActive={activeLayout === layout}
              activate={activateLayout}
            />
          ))}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant={"link"}>+</Button>
            </PopoverTrigger>
            <PopoverContent className={"flex flex-col items-center gap-2"}>
              <Input
                value={newLayoutName}
                onChange={(e) => setNewLayoutName(e.target.value)}
              />
              <Button
                onClick={() => {
                  upsertLayout(newLayoutName, setLayouts);
                }}
                className={"flex flex-row items-center gap-2"}
              >
                <LucidePlusCircle />
                New Layout
              </Button>
            </PopoverContent>
          </Popover>
        </section>
        <span className={"text-xs text-zinc-500 select-none"}>|</span>
        <Time />
      </section>
    </footer>
  );
};

export default Footer;
