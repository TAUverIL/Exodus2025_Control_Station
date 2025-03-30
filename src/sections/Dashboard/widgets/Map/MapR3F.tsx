import { Canvas, Vector3 } from "@react-three/fiber";
import { Physics, Triplet } from "@react-three/cannon";
import { memo, useState } from "react";
import {
  Grid,
  OrbitControls,
  OrthographicCamera,
  PerspectiveCamera,
  Sky,
  Stars,
} from "@react-three/drei";
import { Button } from "@/components/ui/button.tsx";
import { LucideDice6, LucidePause, LucidePlay } from "lucide-react";
import { useSensorsData } from "@/lib/store.ts";
import * as THREE from "three";

import { cn } from "@/lib/utils.ts";
import { RoverModel } from "@/sections/Dashboard/widgets/Map/RoverModel.tsx";
import { Ground } from "@/sections/Dashboard/widgets/Map/Ground.tsx";
import { useDebounce } from "@/hooks/useDebounce.ts";
import { useDarkMode } from "@/lib/hooks/useDarkMode.ts";

type Orientation = {
  pitch: number;
  yaw: number;
  roll: number;
};

type Position = Triplet;

export type Waypoint = {
  color?: string;
  position: Triplet;
};

interface SceneProps {
  mapView?: boolean;
  orientation?: Orientation;
  waypoints?: Waypoint[];
  position: Position;
  darkMode?: boolean;
}

const Pin = ({ position, color }: Waypoint) => {
  return (
    <mesh
      castShadow={true}
      receiveShadow={true}
      position={[position[0], position[1] + 5, position[2]]}
    >
      <cylinderGeometry args={[0.2, 0.2, 16]} />
      <meshStandardMaterial color={"#fff"} />
      <mesh position={[0, 8, 0]}>
        <sphereGeometry args={[1]} />
        <meshStandardMaterial color={color ?? "#ff0000"} />
      </mesh>
    </mesh>
  );
};

const MapR3F = memo(
  ({
    orientation = { pitch: 0, yaw: 0, roll: 0 },
    mapView = false,
    waypoints = [],
    position,
  }: SceneProps) => {
    const SUN_POSITION: Vector3 = [-14, 10, -10];
    const [autoRotate, setAutoRotate] = useState(false);
    const simulateMarsLight = useDarkMode().isDarkMode;
    const { setOrientation } = useSensorsData();
    const [_, setRoverRef] = useState<THREE.Object3D | null>(null);

    const handleRandomizeOrientation = () => {
      setOrientation({
        pitch: Math.random() * (Math.random() > 0.5 ? -1 : 1) * 5,
        roll: Math.random() * (Math.random() > 0.5 ? -1 : 1) * 5,
        yaw: Math.random() * (Math.random() > 0.5 ? -1 : 1) * 5,
      });
    };

    const debouncedPosition = useDebounce(position, 150); // Adjust the delay as needed

    return (
      <div
        className={cn(
          "group relative h-full w-full cursor-move overflow-hidden rounded-sm border",
        )}
      >
        <Button
          className={
            "absolute right-1 bottom-1 z-10 size-8 opacity-0 transition-all group-hover:opacity-100"
          }
          size={"icon"}
          onClick={() => {
            setAutoRotate(!autoRotate);
          }}
        >
          {!autoRotate ? <LucidePlay /> : <LucidePause />}
        </Button>
        <Button
          className={
            "absolute right-10 bottom-1 z-10 size-8 opacity-0 transition-all group-hover:opacity-100"
          }
          size={"icon"}
          onClick={handleRandomizeOrientation}
        >
          <LucideDice6 />
        </Button>
        <Canvas gl={{ preserveDrawingBuffer: true }} shadows>
          <OrbitControls
            makeDefault
            minPolarAngle={mapView ? 0 : Math.PI / 6}
            maxPolarAngle={mapView ? Math.PI / 2.25 : Math.PI / 1.9}
            minDistance={mapView ? 1000 : 4}
            maxDistance={mapView ? 1000 : 5.5}
            autoRotate={autoRotate}
            maxZoom={mapView ? 50 : undefined}
            minZoom={mapView ? 4 : undefined}
            target={debouncedPosition}
          />
          {mapView ? (
            <OrthographicCamera
              makeDefault
              position={[0, 32, 0]}
              zoom={5}
              args={[]}
            />
          ) : (
            <PerspectiveCamera
              args={[]}
              makeDefault
              position={[0, 10, -10]}
              fov={70}
            />
          )}
          {/*<Suspense fallback={<Loader />}>*/}
          <Sky
            distance={450000}
            sunPosition={simulateMarsLight ? undefined : SUN_POSITION}
            inclination={0}
            azimuth={0.25}
            rayleigh={simulateMarsLight ? -1 : undefined}
          />
          {simulateMarsLight && (
            <Stars
              radius={100}
              depth={50}
              count={500}
              factor={4}
              saturation={0}
              fade
              speed={1}
            />
          )}
          <ambientLight
            color={simulateMarsLight ? "#cb3806" : "#f0f0f0"}
            intensity={1.5}
          />
          <directionalLight
            color={"#fff5e6"}
            castShadow={true}
            position={SUN_POSITION}
            intensity={simulateMarsLight ? 2 : 1}
          />
          <Physics gravity={[0, -10, 0]}>
            <RoverModel
              setRoverRef={setRoverRef}
              position={debouncedPosition}
              mapView={mapView}
              {...orientation}
            />
            <Ground />
          </Physics>
          {mapView &&
            waypoints.map((waypoint, index) => (
              <Pin key={index} {...waypoint} />
            ))}
          {mapView && (
            <Grid
              infiniteGrid
              sectionColor={simulateMarsLight ? "#666" : "#555"}
              sectionSize={20}
              cellSize={4}
              fadeDistance={1200}
            />
          )}
          {/*</Suspense>*/}
        </Canvas>
      </div>
    );
  },
);

export default MapR3F;
