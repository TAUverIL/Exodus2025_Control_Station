import Footer from "@/sections/Footer";
import { Button } from "@/components/ui/button.tsx";
import {
  LucideBatteryFull,
  LucideBatteryLow,
  LucideBatteryMedium,
  LucideDice6,
  LucidePower,
  LucideRadioTower,
  LucideRotate3d,
} from "lucide-react";
import { cn } from "@/lib/utils.ts";
import TestConnectionButton from "@/features/TestConnection.tsx";
import GyroIndicator from "@/components/GyroIndicator.tsx";
import { useState } from "react";

const MOCK_DATA = {
  batteryLevel: 92,
  orientation: {
    pitch: 0,
    roll: 5,
    yaw: 0,
  },
};

function App() {
  const [orientation, setOrientation] = useState({
    pitch: 0,
    roll: 0,
    yaw: 0,
  });

  const handleRandomizeOrientation = () => {
    setOrientation({
      pitch: Math.random() * 360,
      roll: Math.random() * 360,
      yaw: Math.random() * 360,
    });
  };

  return (
    <main
      className={
        "flex h-[100vh] w-[100vw] flex-col items-center justify-center bg-zinc-50"
      }
    >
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
          <Button variant={"destructive"}>
            <LucidePower />
            Stop Operations
          </Button>
          <TestConnectionButton />
          <Button>
            <LucideRotate3d />
            Arm Controls
          </Button>
          <Button onClick={handleRandomizeOrientation}>
            <LucideDice6 />
            Randomize Orientation
          </Button>
        </section>
      </header>
      <section className={"flex h-full w-full flex-row gap-2"}>
        <section
          className={
            "flex w-1/4 flex-col gap-2 overflow-hidden p-3 text-neutral-700"
          }
        >
          {/*<div*/}
          {/*    className={"bg-gradient-to-t h-fit w-fit from-white/80 to-white flex flex-col items-center justify-center gap-2 border border-neutral-200 rounded-lg size-52 opacity-90 hover:opacity-100 transition-all"}>*/}
          {/*  <Gauge value={50}/>*/}
          {/*  <h2 className={"text-center font-bold h-10 flex flex-row gap-2 items-center"}>*/}
          {/*    <LucideBatteryFull/> Battery Level*/}
          {/*  </h2>*/}
          {/*</div>*/}
          <div
            className={
              "flex w-full flex-col items-center justify-center gap-2 rounded-lg border border-neutral-200 bg-gradient-to-t from-white/80 to-white px-3 py-2 opacity-90 transition-all hover:opacity-100"
            }
          >
            <span
              className={"flex w-full flex-row items-center gap-3 text-center"}
            >
              {MOCK_DATA["batteryLevel"] > 66 ? (
                <LucideBatteryFull size={18} className={"text-emerald-600"} />
              ) : MOCK_DATA["batteryLevel"] > 33 ? (
                <LucideBatteryMedium size={18} className={"text-amber-500"} />
              ) : (
                <LucideBatteryLow size={18} className={"text-rose-600"} />
              )}
              <span>
                Battery Level:{" "}
                <span className={"font-mono font-bold"}>
                  {MOCK_DATA["batteryLevel"]}%
                </span>
              </span>
            </span>
          </div>
          <div
            className={
              "flex w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-lg border border-neutral-200 bg-gradient-to-t from-white/80 to-white p-2 opacity-90 transition-all hover:opacity-100"
            }
          >
            <section className={"flex w-full flex-row items-center gap-2"}>
              <h2 className={"flex w-full flex-row items-center gap-2"}>
                <LucideRotate3d size={18} className={"text-blue-600"} />
                Orientation
              </h2>
              <span className={"w-full text-right font-mono text-sm"}>
                P{orientation.pitch.toFixed(0)}°, R{orientation.roll.toFixed(0)}
                °, Y{orientation.yaw.toFixed(0)}°
              </span>
            </section>
            <GyroIndicator {...orientation} />
          </div>
        </section>
        <section
          className={
            "flex grow flex-col gap-3 overflow-hidden p-3 text-neutral-700"
          }
        ></section>
        <section
          className={
            "flex w-1/4 flex-col gap-3 overflow-hidden p-3 text-neutral-700"
          }
        ></section>
      </section>
      <Footer />
    </main>
  );
}

export default App;
