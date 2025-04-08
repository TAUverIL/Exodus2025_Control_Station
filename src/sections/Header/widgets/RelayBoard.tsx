import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover.tsx";
import { Button } from "@/components/ui/button.tsx";
import { motion } from "motion/react";
import { LucideSettings2 } from "lucide-react";
import { Switch } from "@/components/ui/switch.tsx";
import { useRelayBoard } from "@/lib/store.ts";
import BooleanStatusDot from "@/components/ui/BooleanStatusDot.tsx";

const RelayBoard = () => {
  const { switches, toggleSwitch } = useRelayBoard();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <motion.div layout>
          <Button className={"transition-all"}>
            <div
              className={
                "flex flex-row items-center gap-2 transition-[margin,padding]"
              }
            >
              <LucideSettings2 />
              Relay Board
            </div>
          </Button>
        </motion.div>
      </PopoverTrigger>
      <PopoverContent className={"flex flex-col gap-4"}>
        {/*<header className={"flex flex-row items-center justify-center gap-2"}>*/}
        {/*  <LucideToggleLeft />*/}
        {/*  <h1 className={"text-lg font-bold"}>Relay Board</h1>*/}
        {/*</header>*/}
        <section className={"flex w-full flex-col gap-2"}>
          {switches.map((s, i) => (
            <span
              className={"flex w-full flex-row items-center justify-between"}
              key={i}
            >
              <label
                className={
                  "flex flex-row items-center gap-2 text-base select-none"
                }
                htmlFor={s.title}
              >
                <BooleanStatusDot
                  status={s.state}
                  colorOn={s.color ?? "#10b981"}
                />
                {s.title}
              </label>
              <Switch
                withDot={false}
                key={i}
                id={s.title}
                checked={s.state}
                onCheckedChange={() => toggleSwitch(i)}
              />
            </span>
          ))}
        </section>
      </PopoverContent>
    </Popover>
  );
};

export default RelayBoard;
