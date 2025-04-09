import { CubeTexture, Texture, Vector3 } from "three";
import { memo, useEffect } from "react";
import { useDarkMode } from "@/lib/hooks/useDarkMode.ts";
import { useThree } from "@react-three/fiber";
import { useEnvironment } from "@react-three/drei";

const SUN_POSITION = new Vector3(-14, 20, -10);

export const Lights = memo(
  ({ withBackground = true }: { withBackground: boolean }) => {
    const simulateMarsLight = useDarkMode().isDarkMode ?? false;
    const { scene } = useThree((state) => ({ scene: state.scene }));

    const texture = useEnvironment({
      files: ["px.jpg", "nx.jpg", "py.jpg", "ny.jpg", "pz.jpg", "nz.jpg"].map(
        (s) =>
          `textures/cube/${simulateMarsLight ? "milkyway" : "daylight"}/${s}`,
      ),
    });

    useEffect(() => {
      if (!scene) return;
      const previousTexture = scene.background;

      if (withBackground) scene.background = texture;
      scene.environment = texture;
      scene.environmentIntensity = simulateMarsLight ? 10 : 1;

      return () => {
        if (previousTexture) {
          (previousTexture as Texture | CubeTexture).dispose();
        }
      };
    }, [simulateMarsLight, texture, scene, withBackground]);

    return (
      <directionalLight
        color={"#fff"}
        intensity={1}
        castShadow={true}
        position={SUN_POSITION}
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-top={50}
        shadow-camera-bottom={-50}
        shadow-camera-left={-50}
        shadow-camera-right={50}
      />
    );
  },
);
