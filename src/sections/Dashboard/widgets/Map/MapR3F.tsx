import { useFrame, useThree, Vector3 } from "@react-three/fiber";
import { Triplet } from "@react-three/cannon";
import { memo, RefObject, Suspense, useEffect, useRef, useState } from "react";
import {
  CameraControls,
  Grid,
  OrbitControls,
  OrthographicCamera,
  PerspectiveCamera,
  useEnvironment,
  View,
} from "@react-three/drei";
import * as THREE from "three";
import { CubeTexture, Object3D, Texture } from "three";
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

const Pin = memo(
  ({
    position: { x, y, z },
    color,
    pinRef,
  }: Waypoint & { pinRef: RefObject<Object3D | null> }) => {
    const canSetWaypoint = useWaypoints((state) => state.canSetWaypoint);
    const enableSetWaypoint = useWaypoints((state) => state.enableSetWaypoint);
    const [hovered, setHovered] = useState(false);
    const [isPushedDown, setIsPushedDown] = useState(false);

    useEffect(() => {
      setIsPushedDown(false);
    }, [canSetWaypoint]);

    const { springX, springY, springZ, springLift, springPushDown } = useSpring(
      {
        springX: x,
        springY: y,
        springZ: z,
        springLift: canSetWaypoint ? 5 : 0,
        springPushDown: isPushedDown ? -0.5 : 0,
        config: { mass: 1, tension: 1000, friction: 40, bounce: 0 },
      },
    );

    useFrame(() => {
      if (pinRef.current) {
        const pos = new THREE.Vector3(
          springX.get(),
          springY.get() + springLift.get() + springPushDown.get(),
          springZ.get(),
        );
        pinRef.current.position.copy(pos);
      }
    });

    return (
      <group
        ref={pinRef}
        castShadow={true}
        receiveShadow={true}
        onClick={(e) => {
          e.stopPropagation();
          enableSetWaypoint();
        }}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => {
          setHovered(false);
          setIsPushedDown(false);
        }}
        onPointerDown={() => {
          setIsPushedDown(true);
        }}
      >
        <mesh castShadow={true} receiveShadow={true}>
          <cylinderGeometry args={[0.15, 0.15, 8]} />
          <meshPhysicalMaterial
            metalness={1}
            roughness={0}
            clearcoat={1}
            clearcoatRoughness={0}
            color="#fff"
            reflectivity={1}
            transparent={true}
            opacity={hovered ? 0.8 : canSetWaypoint ? 0.6 : 1}
          />
        </mesh>
        <mesh
          castShadow={true}
          receiveShadow={true}
          rotation={[Math.PI, 0, 0]}
          position={[0, -4.5, 0]}
        >
          <meshPhysicalMaterial
            transparent={true}
            opacity={hovered ? 0.8 : canSetWaypoint ? 0.6 : 1}
            reflectivity={1}
            metalness={1}
            roughness={0}
            color={"#fff"}
          />
          <coneGeometry args={[0.15, 1, 8]} />
        </mesh>
        <mesh castShadow={true} receiveShadow={true} position={[0, 4, 0]}>
          <sphereGeometry />
          <meshPhysicalMaterial
            transparent={true}
            opacity={hovered ? 0.8 : canSetWaypoint ? 0.6 : 1}
            reflectivity={0.8}
            metalness={0.8}
            roughness={0.2}
            clearcoat={2}
            color={color ?? "#be123c"}
          />
        </mesh>
      </group>
    );
  },
);

const SUN_POSITION: Vector3 = [-14, 20, -10];

const Lights = memo(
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
      />
    );
  },
);

export const MapView = ({
  orientation,
  position,
}: {
  orientation: Orientation;
  position: Position;
}) => {
  const groundRef = useRef<GLTFReferenceType | null>(null);
  const roverRef = useRef<THREE.Object3D | null>(null);
  const simulateMarsLight = useDarkMode().isDarkMode;
  const pinRef = useRef<THREE.Object3D | null>(null);
  const { canSetWaypoint, waypoint, hover } = useWaypoints();

  return (
    <View
      index={2}
      className={"absolute top-0 left-0 h-full w-full overflow-hidden"}
    >
      <Suspense fallback={<Loader />}>
        <Lights withBackground={false} />
        <OrbitControls
          makeDefault
          minPolarAngle={0}
          maxPolarAngle={Math.PI / 2}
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
        </Suspense>
        <Suspense fallback={<Loader />}>
          <Ground groundRef={groundRef} enableClick={canSetWaypoint} />
        </Suspense>
        <Suspense fallback={<Loader />}>
          <Pin
            pinRef={pinRef}
            position={hover ?? waypoint.position}
            color={waypoint.color}
          />
        </Suspense>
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
  const pinRef = useRef<THREE.Object3D | null>(null);

  return (
    <View
      index={2}
      className={"absolute top-0 left-0 h-full w-full overflow-hidden"}
    >
      <Suspense fallback={<Loader />}>
        <Lights withBackground={true} />
        <CameraControls />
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
        </Suspense>
        <Suspense fallback={<Loader />}>
          <Ground enableClick={false} groundRef={groundRef} />
        </Suspense>
        <Suspense fallback={<Loader />}>
          <Pin pinRef={pinRef} {...waypoint} />
        </Suspense>
      </Suspense>
    </View>
  );
};
