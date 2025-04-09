import Footer from "@/sections/Footer";
import Header from "@/sections/Header";
import Dashboard from "@/sections/Dashboard";
import { Toaster } from "@/components/ui/sonner";
import { StarsBackground } from "@/components/ui/stars-background.tsx";
import { useDarkMode } from "@/lib/hooks/useDarkMode.ts";
import { Canvas } from "@react-three/fiber";
import { AdaptiveEvents, Preload, View } from "@react-three/drei";

function App() {
  const { isDarkMode } = useDarkMode();
  return (
    <main
      className={
        "flex h-[100vh] w-[100vw] flex-col items-center justify-center overflow-hidden bg-neutral-50 selection:bg-blue-500/30 dark:bg-neutral-950"
      }
    >
      {isDarkMode && (
        <div className={"pointer-events-none"}>
          <StarsBackground
            starDensity={0.0003}
            minTwinkleSpeed={2}
            maxTwinkleSpeed={2}
          />
        </div>
      )}
      <Header />
      <Dashboard />
      <Footer />
      <Toaster offset={{ bottom: 40, right: 8 }} />
      <Canvas
        shadows
        style={{
          position: "fixed",
          top: 0,
          bottom: 0,
          left: 0,
          right: 0,
          overflow: "hidden",
        }}
        eventSource={document.getElementById("root")!}
      >
        <View.Port />
        <Preload all />
        <AdaptiveEvents />
      </Canvas>
    </main>
  );
}

export default App;
