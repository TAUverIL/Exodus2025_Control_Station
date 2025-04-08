import { cn } from "@/lib/utils.ts";
import TestConnectionButton from "@/sections/Header/widgets/TestConnection.tsx";
import StopOperations from "@/sections/Header/widgets/StopOperations.tsx";
import { LucideRadioTower } from "lucide-react";
import { AnimatePresence, LayoutGroup } from "motion/react";
import ArmControls from "@/sections/Header/widgets/ArmControls.tsx";
import DrivingMode from "@/sections/Header/widgets/DrivingMode.tsx";
import RelayBoard from "@/sections/Header/widgets/RelayBoard.tsx";
import { useDarkMode } from "@/lib/hooks/useDarkMode";
import { memo, useEffect } from "react";

const Header = memo(() => {
  const { toggle, isDarkMode } = useDarkMode();
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  return (
    <header
      className={cn(
        "@container/header flex w-full flex-row items-center justify-between p-2",
        "border-b border-neutral-300/40 bg-neutral-100 dark:border-transparent dark:bg-transparent",
      )}
    >
      <section>
        <h1
          className={
            "mx-1 flex flex-row items-center gap-2.5 font-bold text-blue-800 transition select-none @max-5xl/header:text-[0px] dark:text-white"
          }
        >
          <LucideRadioTower
            className={"cursor-pointer transition active:scale-90"}
            onClick={toggle}
            size={18}
          />
          TAUver Mission Control
        </h1>
      </section>
      <section className={"flex flex-row-reverse gap-2"}>
        <AnimatePresence mode={"popLayout"}>
          <LayoutGroup>
            <StopOperations />
            <TestConnectionButton />
            <DrivingMode />
            <ArmControls />
            <RelayBoard />
          </LayoutGroup>
        </AnimatePresence>
      </section>
    </header>
  );
});

export default Header;
