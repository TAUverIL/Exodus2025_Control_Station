import { useState } from "react";
import { useRoverStatus, useSensorsData } from "@/lib/store";
import DashboardCard from "@/components/ui/dashboard-card.tsx";
import { Icon } from "@/components/ui/icon-picker.tsx";
import { LucideInfo, Search, X } from "lucide-react";
import EditSensorsDialog from "./SensorsInformation/EditSensorsDialog";
import { isObject } from "lodash";
import { Input } from "@/components/ui/input";
import { AnimatePresence, motion } from "motion/react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils.ts";
import Plot from "@/components/ui/plot.tsx";
import { IconName } from "lucide-react/dynamic";
import { useDarkMode } from "@/lib/hooks/useDarkMode.ts";

const renderSensorValue = (value: object | number | string, unit?: string) => {
  if (isObject(value)) {
    return (
      <div className="flex flex-row gap-2 text-xs">
        {Object.entries(value).map(([key, val], index) => (
          <span key={key}>
            <span className={"opacity-60"}>{key.toUpperCase()}: </span>
            {typeof val === "number" ? val.toFixed(2) : val}
            <span className={"opacity-60"}>
              {index === Object.keys(value).length - 1 ? "" : ","}
            </span>
          </span>
        ))}
      </div>
    );
  } else if (typeof value === "number") {
    // Handle simple numeric values
    return (
      <span className="text-xs">
        {value.toFixed(2)}
        {unit || ""}
      </span>
    );
  } else {
    // Handle string or other types
    return (
      <span className="text-xs">
        {value}
        {unit || ""}
      </span>
    );
  }
};

const Sensor = ({
  sensor,
  isConnected,
}: {
  sensor: {
    id: string;
    name: string;
    value: object | number | string;
    unit?: string;
    icon?: IconName;
  };
  isConnected: boolean;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const { isDarkMode } = useDarkMode();

  return (
    <section
      key={sensor.id}
      className={
        "flex w-full flex-row flex-wrap items-center justify-between gap-2"
      }
    >
      <h2
        onClick={() => {
          if (isConnected) setIsOpen((prev) => !prev);
        }}
        className={cn(
          "ml-[1px] flex flex-row items-center gap-2 text-sm transition select-none",
          typeof sensor.value === "number" &&
            isConnected &&
            "cursor-pointer hover:font-bold active:font-medium",
        )}
      >
        {sensor.icon && <Icon name={sensor.icon} size={14} />}
        {sensor.name}
      </h2>
      <div className={"flex flex-col gap-1 font-mono"}>
        {isConnected ? (
          renderSensorValue(sensor.value, sensor.unit)
        ) : (
          <span className="text-xs">{"N/A"}</span>
        )}
      </div>
      {typeof sensor.value === "number" && (
        <div className={cn("h-32 max-h-32 w-full", !isOpen && "hidden")}>
          <Plot
            key={sensor.id}
            unit={sensor.unit ?? ""}
            currentValue={sensor.value}
            backgroundColor={!isDarkMode ? "#00000050" : "#ffffff50"}
            borderColor={!isDarkMode ? "#00000080" : "#ffffff80"}
          />
        </div>
      )}
    </section>
  );
};

const SensorsInformation = () => {
  const sensors = useSensorsData((state) => state.sensors) || [];
  const { isConnected } = useRoverStatus();
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const filteredSensors = searchQuery
    ? sensors.filter((sensor) =>
        sensor.name.toLowerCase().includes(searchQuery.toLowerCase()),
      )
    : sensors;

  return (
    <DashboardCard
      name={"sensors-info"}
      className={"group"}
      header={
        <header
          className={
            "flex w-full flex-row items-center justify-between gap-2 select-none"
          }
        >
          <section className={"flex w-full flex-row items-center gap-2"}>
            <LucideInfo size={16} className={"text-purple-500"} />
            <h1>Sensors Data</h1>
          </section>
          <div
            className={cn(
              "flex items-center gap-2 opacity-0 transition-all group-hover:opacity-100",
              searchOpen && "opacity-100",
            )}
          >
            <AnimatePresence initial={false} mode="wait">
              {searchOpen ? (
                <motion.div
                  key="search-input"
                  initial={{ width: 0, opacity: 0 }}
                  animate={{ width: "auto", opacity: 1 }}
                  exit={{ width: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex items-center"
                >
                  <Input
                    type="text"
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="h-6 w-32 rounded-none border-0 border-b px-1 text-xs shadow-none transition placeholder:text-neutral-500 focus-visible:border-neutral-400 focus-visible:ring-0 focus-visible:ring-offset-0 focus-visible:outline-0 dark:focus-visible:border-neutral-600"
                    autoFocus
                  />
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <X
                          onClick={() => {
                            setSearchQuery("");
                            setSearchOpen(false);
                          }}
                          size={16}
                          className="text-muted-foreground ml-1"
                        />
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        Close search
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </motion.div>
              ) : (
                <motion.div
                  key="search-button"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Search
                          onClick={() => setSearchOpen(true)}
                          size={18}
                          className="hover:text-primary cursor-pointer text-neutral-500 transition-all active:scale-90"
                        />
                      </TooltipTrigger>
                      <TooltipContent side="bottom">
                        Search sensors
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </motion.div>
              )}
            </AnimatePresence>
            <EditSensorsDialog />
          </div>
        </header>
      }
    >
      <div
        className={
          "no-scrollbar flex h-full w-full flex-col gap-2 overflow-y-auto"
        }
      >
        <AnimatePresence mode={"popLayout"}>
          {filteredSensors && filteredSensors.length > 0 ? (
            filteredSensors.map((sensor) => (
              <Sensor
                key={sensor.id}
                sensor={sensor}
                isConnected={isConnected}
              />
            ))
          ) : (
            <div className="py-4 text-center text-neutral-500 select-none">
              {searchQuery ? (
                <p>No sensors match your search</p>
              ) : (
                <p>No sensors configured</p>
              )}
            </div>
          )}
        </AnimatePresence>
      </div>
    </DashboardCard>
  );
};

export default SensorsInformation;
