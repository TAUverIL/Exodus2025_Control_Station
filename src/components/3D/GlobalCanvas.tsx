import { AdaptiveEvents, Preload, View } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";

export const GlobalCanvas = () => {
  return (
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
  );
};
