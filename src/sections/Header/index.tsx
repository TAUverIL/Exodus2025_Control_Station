import { cn } from "@/lib/utils.ts";
import { LucideRadioTower } from "lucide-react";
import TestConnectionButton from "@/widgets/TestConnection.tsx";
import StopOperations from "@/widgets/StopOperations.tsx";
import { AnimatePresence, LayoutGroup } from "motion/react";
import ArmControls from "@/widgets/ArmControls.tsx";
import DrivingMode from "@/widgets/DrivingMode.tsx";
import RelayBoard from "@/widgets/RelayBoard.tsx";

const Header = () => {
  return (
    <header
      className={cn(
        "flex w-full flex-row items-center justify-between p-2",
        "border border-b border-neutral-300/40 bg-neutral-100",
      )}
    >
      <section>
        <h1
          className={
            "mx-1 flex flex-row items-center gap-2.5 font-bold text-blue-800 select-none"
          }
        >
          <LucideRadioTower size={18} />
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
};

export default Header;
