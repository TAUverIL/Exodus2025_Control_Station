import { useFrame, useThree } from "@react-three/fiber";
import { Triplet } from "@react-three/cannon";
import { memo, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  Billboard,
  CameraControls,
  Grid,
  OrbitControls,
  OrthographicCamera,
  PerspectiveCamera,
  Text,
  useEnvironment,
  View,
} from "@react-three/drei";
import * as THREE from "three";
import { CubeTexture, Object3D, Texture, Vector3 } from "three";
import { Ground } from "@/sections/Dashboard/widgets/Map/Ground.tsx";
import { useDarkMode } from "@/lib/hooks/useDarkMode.ts";
import { Loader } from "@/sections/Dashboard/widgets/Map/Loader.tsx";
//@ts-expect-error: Cannot find module 'three/examples/jsm/loaders/GLTFLoader' for some reason
import { GLTFReferenceType } from "three/examples/jsm/loaders/GLTFLoader";
import { RoverModel } from "@/sections/Dashboard/widgets/Map/RoverModel.tsx";
import { useSpring } from "@react-spring/three";
import { ExtendedWaypoint, useWaypoints } from "@/lib/store.ts";
import { getContrastingColor } from "@uiw/color-convert";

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
    id,
    position: { x, y, z },
    color,
    name,
    pinRef,
  }: ExtendedWaypoint & { pinRef: (instance: Object3D | null) => void }) => {
    const internalRef = useRef<Object3D | null>(null);
    const canSetWaypoint = useWaypoints((state) => state.canSetWaypoint);
    const enableSetWaypoint = useWaypoints((state) => state.enableSetWaypoint);
    const activeWaypointId = useWaypoints((state) => state.activeWaypointId);
    const setActiveWaypointId = useWaypoints(
      (state) => state.setActiveWaypointId,
    );
    const [hovered, setHovered] = useState(false);
    const [isPushedDown, setIsPushedDown] = useState(false);
    const isActive = activeWaypointId === id;

    const portal = useRef<HTMLElement>(null);
    useEffect(() => {
      const portalElement = document.getElementById("root");
      if (portalElement) {
        portal.current = portalElement;
      }
    }, []);

    useEffect(() => {
      setIsPushedDown(false);
    }, [canSetWaypoint]);

    // Set up ref forwarding
    useEffect(() => {
      if (internalRef.current) {
        pinRef(internalRef.current);
      }

      return () => pinRef(null);
    }, [pinRef]);

    const { springY, springLift, springPushDown } = useSpring({
      springY: y,
      springLift: canSetWaypoint && isActive ? 5 : 0,
      springPushDown: isPushedDown ? -0.5 : 0,
      config: { mass: 1, tension: 1000, friction: 40, bounce: 0 },
    });

    useFrame(() => {
      if (internalRef.current) {
        const pos = new THREE.Vector3(
          x,
          springY.get() + springLift.get() + springPushDown.get(),
          z,
        );
        internalRef.current.position.copy(pos);
      }
    });

    return (
      <group
        ref={internalRef}
        castShadow={true}
        receiveShadow={true}
        onClick={(e) => {
          e.stopPropagation();
          enableSetWaypoint();
          setActiveWaypointId(id);
        }}
        onPointerEnter={() => setHovered(true)}
        onPointerLeave={() => {
          setHovered(false);
          setIsPushedDown(false);
        }}
        onPointerDown={() => {
          setIsPushedDown(true);
        }}
        onPointerUp={() => {
          setIsPushedDown(false);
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
            opacity={hovered ? 0.8 : isActive && canSetWaypoint ? 0.6 : 1}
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
            opacity={hovered ? 0.8 : isActive && canSetWaypoint ? 0.6 : 1}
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
            opacity={hovered ? 0.8 : isActive && canSetWaypoint ? 0.6 : 1}
            reflectivity={0.8}
            metalness={0.8}
            roughness={0.2}
            clearcoat={2}
            color={color ?? "#be123c"}
          />
        </mesh>

        <Billboard
          position={[0, 6, 0]}
          follow={true}
          lockX={false}
          lockY={false}
          lockZ={false}
        >
          <Text
            color={color ?? "#be123c"}
            fillOpacity={isActive && canSetWaypoint ? 0.6 : 1}
            font={"/fonts/SpaceGrotesk-Bold.ttf"}
            outlineColor={getContrastingColor(color ?? "#be123c")}
            outlineWidth={0.08}
            outlineOpacity={isActive && canSetWaypoint ? 0.4 : 0.8}
          >
            {name}
          </Text>
        </Billboard>
      </group>
    );
  },
);

// Temporary Pin for hover state
const HoverPin = memo(
  ({
    position,
    pinRef,
  }: {
    position: THREE.Vector3;
    pinRef: (instance: Object3D | null) => void;
  }) => {
    const internalRef = useRef<Object3D | null>(null);
    const { x, y, z } = position;

    useEffect(() => {
      if (internalRef.current) {
        pinRef(internalRef.current);
      }

      return () => {
        pinRef(null);
      };
    }, [pinRef]);

    useFrame(() => {
      if (internalRef.current) {
        internalRef.current.position.set(x, y + 5, z);
      }
    });

    const activeWaypointId = useWaypoints((state) => state.activeWaypointId);
    const waypoints = useWaypoints((state) => state.waypoints);
    const activeWaypoint = useMemo(
      () => waypoints.find((wp) => wp.id === activeWaypointId),
      [activeWaypointId, waypoints],
    );

    return (
      <group ref={internalRef} castShadow={true} receiveShadow={true}>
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
            reflectivity={0.8}
            metalness={0.8}
            roughness={0.2}
            clearcoat={2}
            color={
              activeWaypoint?.color ??
              useWaypoints.getState().newWaypoint?.color ??
              "#be123c"
            }
          />
        </mesh>
        <Billboard
          position={[0, 6, 0]}
          follow={true}
          lockX={false}
          lockY={false}
          lockZ={false}
        >
          <Text
            color={activeWaypoint?.color}
            font={"/fonts/SpaceGrotesk-Bold.ttf"}
            outlineColor={getContrastingColor(
              activeWaypoint?.color ?? "#be123c",
            )}
            outlineWidth={0.08}
            outlineOpacity={0.8}
          >
            {activeWaypoint?.name}
          </Text>
        </Billboard>
      </group>
    );
  },
);

const SUN_POSITION = new Vector3(-14, 20, -10);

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
  const hoverPinRef = useRef<THREE.Object3D | null>(null);
  const pinRefs = useRef<Map<string, Object3D | null>>(new Map());

  const canSetWaypoint = useWaypoints((state) => state.canSetWaypoint);
  const waypoints = useWaypoints((state) => state.waypoints);
  const hover = useWaypoints((state) => state.hover);

  const handlePinRef = (id: string) => (ref: Object3D | null) => {
    if (ref) {
      pinRefs.current.set(id, ref);
    } else {
      pinRefs.current.delete(id);
    }
  };

  const handleHoverPinRef = (ref: Object3D | null) => {
    hoverPinRef.current = ref;
  };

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

        <Grid
          infiniteGrid
          sectionColor={simulateMarsLight ? "#666" : "#555"}
          sectionSize={20}
          cellSize={4}
          fadeDistance={1200}
        />
        <Suspense fallback={<Loader />}>
          {waypoints.map((waypoint) => (
            <Pin
              key={waypoint.id}
              {...waypoint}
              pinRef={handlePinRef(waypoint.id)}
            />
          ))}

          {canSetWaypoint && hover && (
            <HoverPin position={hover} pinRef={handleHoverPinRef} />
          )}
        </Suspense>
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
  const pinRefs = useRef<Map<string, Object3D | null>>(new Map());
  const waypoints = useWaypoints((state) => state.waypoints);

  const handlePinRef = (id: string) => (ref: Object3D | null) => {
    if (ref) {
      pinRefs.current.set(id, ref);
    } else {
      pinRefs.current.delete(id);
    }
  };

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
          {waypoints.map((waypoint) => (
            <Pin
              key={waypoint.id}
              {...waypoint}
              pinRef={handlePinRef(waypoint.id)}
            />
          ))}
        </Suspense>
      </Suspense>
    </View>
  );
};
