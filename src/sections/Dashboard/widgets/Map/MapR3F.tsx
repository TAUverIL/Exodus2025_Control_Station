import { useFrame, Vector3 } from "@react-three/fiber";
import { Triplet } from "@react-three/cannon";
import { Suspense, useRef } from "react";
import {
  Grid,
  OrbitControls,
  OrthographicCamera,
  PerspectiveCamera,
  Sky,
  Stars,
  View,
} from "@react-three/drei";
import * as THREE from "three";
import { Object3D } from "three";
import { Ground } from "@/sections/Dashboard/widgets/Map/Ground.tsx";
import { useDarkMode } from "@/lib/hooks/useDarkMode.ts";
import { Loader } from "@/sections/Dashboard/widgets/Map/Loader.tsx";
//@ts-expect-error: Cannot find module 'three/examples/jsm/loaders/GLTFLoader' for some reason
import { GLTFReferenceType } from "three/examples/jsm/loaders/GLTFLoader";
import { RoverModel } from "@/sections/Dashboard/widgets/Map/RoverModel.tsx";
import { useSpring } from "@react-spring/three";
import { useWaypoints } from "@/lib/store.ts";

type Orientation = {
  pitch: number;
  yaw: number;
  roll: number;
};

type Position = Triplet;

export type Waypoint = {
  color?: string;
  position: THREE.Vector3;
};

const Pin = ({ position: { x, y, z }, color }: Waypoint) => {
  const pinRef = useRef<Object3D>(null);

  const { springX, springY, springZ } = useSpring({
    springX: x,
    springY: y,
    springZ: z,
    config: { mass: 10, tension: 1000, friction: 40, bounce: 0 },
  });

  useFrame(() => {
    if (pinRef.current) {
      const pos = new THREE.Vector3(
        springX.get(),
        springY.get(),
        springZ.get(),
      );
      pinRef.current.position.copy(pos);
    }
  });

  return (
    <group ref={pinRef} position={[x, y, z]}>
      <mesh castShadow={true} receiveShadow={true}>
        <cylinderGeometry args={[0.2, 0.2, 16]} />
        <meshPhysicalMaterial
          reflectivity={1}
          metalness={1}
          clearcoat={1}
          color={"#fff"}
        />
      </mesh>
      <mesh castShadow={true} receiveShadow={true} position={[0, 8, 0]}>
        <sphereGeometry />
        <meshPhysicalMaterial
          reflectivity={1}
          metalness={1}
          clearcoat={1}
          // envMap={new}
          color={color ?? "#ff0000"}
        />
      </mesh>
    </group>
  );
};

const SUN_POSITION: Vector3 = [-14, 10, -10];

const Lights = () => {
  const simulateMarsLight = useDarkMode().isDarkMode;
  return (
    <>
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
        intensity={1}
      />
      <directionalLight
        color={"#fff5e6"}
        castShadow={true}
        position={SUN_POSITION}
        intensity={simulateMarsLight ? 2 : 1}
      />
    </>
  );
};

export const MapView = ({
  orientation,
  position,
}: {
  orientation: Orientation;
  position: Position;
}) => {
  const groundRef = useRef<GLTFReferenceType | null>(null);
  const roverRef = useRef<THREE.Object3D | null>(null);
  const waypoint = useWaypoints((state) => state.waypoint);
  const simulateMarsLight = useDarkMode().isDarkMode;

  return (
    <View
      index={2}
      className={"absolute top-0 left-0 h-full w-full overflow-hidden"}
    >
      <Lights />
      <OrbitControls
        makeDefault
        minPolarAngle={0}
        maxPolarAngle={Math.PI / 2.15}
        minDistance={1000}
        maxDistance={1000}
        maxZoom={50}
        minZoom={8}
        target={position}
      />
      <OrthographicCamera
        makeDefault
        position={[0, 32, 0]}
        zoom={10}
        args={[]}
      />
      <Suspense fallback={<Loader />}>
        <RoverModel
          groundRef={groundRef}
          roverRef={roverRef}
          position={position}
          mapView={true}
          {...orientation}
        />
        <Ground groundRef={groundRef} />
        <Pin {...waypoint} />
        <Grid
          infiniteGrid
          sectionColor={simulateMarsLight ? "#666" : "#555"}
          sectionSize={20}
          cellSize={4}
          fadeDistance={1200}
        />
      </Suspense>
    </View>
  );
};

export const OrientationView = ({
  orientation,
  position,
}: {
  orientation: Orientation;
  position: Position;
}) => {
  const groundRef = useRef<GLTFReferenceType | null>(null);
  const roverRef = useRef<THREE.Object3D | null>(null);
  const waypoint = useWaypoints((state) => state.waypoint);

  return (
    <View
      index={2}
      className={"absolute top-0 left-0 h-full w-full overflow-hidden"}
    >
      <Lights />
      <OrbitControls
        makeDefault
        minPolarAngle={Math.PI / 9}
        maxPolarAngle={Math.PI / 3}
        minDistance={3}
        maxDistance={6}
        target={position}
      />
      <PerspectiveCamera
        args={[]}
        makeDefault
        position={[0, 10, -10]}
        fov={90}
      />

      <Suspense fallback={<Loader />}>
        <RoverModel
          groundRef={groundRef}
          roverRef={roverRef}
          position={position}
          mapView={false}
          {...orientation}
        />
        <Ground enableClick={false} groundRef={groundRef} />
        <Pin {...waypoint} />
      </Suspense>
    </View>
  );
};
