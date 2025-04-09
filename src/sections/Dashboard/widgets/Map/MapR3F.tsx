import { useFrame, useThree } from "@react-three/fiber";
import { Triplet } from "@react-three/cannon";
import { memo, Suspense, useEffect, useMemo, useRef, useState } from "react";
import {
  Billboard,
  CameraControls,
  Grid,
  Line,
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
import {
  ExtendedWaypoint,
  Path,
  TPathSegment,
  useWaypoints,
} from "@/lib/store.ts";
import { getContrastingColor } from "@uiw/color-convert";
import { toast } from "sonner";
import { ThreeEvent } from "@react-three/fiber/dist/declarations/src/core/events";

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
    const pathCreationMode = useWaypoints((state) => state.pathCreationMode);
    const pathWaypointSelection = useWaypoints(
      (state) => state.pathWaypointSelection,
    );
    const setPathStartWaypoint = useWaypoints(
      (state) => state.setPathStartWaypoint,
    );
    const setPathEndWaypoint = useWaypoints(
      (state) => state.setPathEndWaypoint,
    );
    const addPathSegment = useWaypoints((state) => state.addPathSegment);
    const activePath = useWaypoints((state) => state.activePath);

    const [hovered, setHovered] = useState(false);
    const [isPushedDown, setIsPushedDown] = useState(false);
    const isActive = activeWaypointId === id;
    const isPathStart = pathWaypointSelection.startWaypointId === id;
    const isInPathMode = pathCreationMode && activePath !== null;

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
      if (internalRef.current) pinRef(internalRef.current);
      return () => pinRef(null);
    }, [pinRef]);

    // Handle pin click behavior - different for path mode vs waypoint mode
    const handlePinClick = (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();

      if (pathCreationMode && activePath) {
        if (pathWaypointSelection.startWaypointId === null) {
          setPathStartWaypoint(id);
          setPathEndWaypoint(id);
        } else if (pathWaypointSelection.endWaypointId === id) {
          useWaypoints.getState().disablePathCreation();
          toast.success(`Path "${activePath.name}" created successfully`);
        } else {
          const lastWaypointId = pathWaypointSelection.endWaypointId;
          if (lastWaypointId) {
            addPathSegment(lastWaypointId, id);
            setPathEndWaypoint(id);
          }
        }
      } else {
        enableSetWaypoint();
        setActiveWaypointId(id);
      }
    };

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

    const isHighlighted = isPathStart || (isInPathMode && hovered);
    const pinColor = color ?? "#be123c";
    const highlightColor = activePath?.color || pinColor;

    const paths = useWaypoints((state) => state.paths);
    const waypointPaths = useMemo(() => {
      return paths.flatMap((path) => {
        const segments = path.segments.filter(
          (segment) =>
            segment.startWaypointId === id || segment.endWaypointId === id,
        );

        if (segments.length === 0) return [];

        const indices = segments.map((_, index) => index + 1);
        return [{ path, indices }];
      });
    }, [paths, id]);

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
            opacity={
              hovered
                ? 0.8
                : (isActive && canSetWaypoint) || isHighlighted
                  ? 0.6
                  : 1
            }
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
            opacity={
              hovered
                ? 0.8
                : (isActive && canSetWaypoint) || isHighlighted
                  ? 0.6
                  : 1
            }
            reflectivity={1}
            metalness={1}
            roughness={0}
            color={"#fff"}
          />
          <coneGeometry args={[0.15, 1, 8]} />
        </mesh>
        <mesh
          castShadow={true}
          receiveShadow={true}
          position={[0, 4, 0]}
          onClick={handlePinClick}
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
          <sphereGeometry />
          <meshPhysicalMaterial
            transparent={true}
            opacity={
              hovered
                ? 0.8
                : (isActive && canSetWaypoint) || isHighlighted
                  ? 0.6
                  : 1
            }
            reflectivity={0.8}
            metalness={0.8}
            roughness={0.2}
            clearcoat={2}
            color={isHighlighted ? highlightColor : pinColor}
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
            color={isHighlighted ? highlightColor : pinColor}
            fillOpacity={
              (isActive && canSetWaypoint) || isHighlighted ? 0.6 : 1
            }
            textAlign={"center"}
            font={"/fonts/SpaceGrotesk-Bold.ttf"}
            outlineColor={getContrastingColor(
              isHighlighted ? highlightColor : pinColor,
            )}
            outlineWidth={0.08}
            outlineOpacity={
              (isActive && canSetWaypoint) || isHighlighted ? 0.4 : 0.8
            }
          >
            {name}
            {waypointPaths.map(({ path }, pathNum) => {
              const pathName = path.name;
              const pathColor = path.color;
              const indexInPath = path.segments.findIndex(
                (s) => s.startWaypointId == id,
              );
              const index =
                (indexInPath > -1 ? indexInPath : path.segments.length) + 1;

              return (
                <Text
                  position={[0, 1.2 * (pathNum + 1), 0]}
                  key={path.id}
                  color={pathColor}
                  fontSize={0.8}
                  font={"/fonts/SpaceGrotesk-Bold.ttf"}
                  outlineColor={getContrastingColor(pathColor)}
                  outlineWidth={0.05}
                  outlineOpacity={0.8}
                >
                  {`(${pathName} #${index})`}
                </Text>
              );
            })}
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

// Path Segment component
const PathSegment = memo(
  ({
    segment,
    waypoints,
    pathIndex = 0,
  }: {
    segment: TPathSegment;
    waypoints: ExtendedWaypoint[];
    pathIndex?: number;
  }) => {
    const startWaypoint = waypoints.find(
      (w) => w.id === segment.startWaypointId,
    );
    const endWaypoint = waypoints.find((w) => w.id === segment.endWaypointId);

    if (!startWaypoint || !endWaypoint) return null;

    // Create lifted positions for the points (elevated above ground)
    const startPoint = new THREE.Vector3().copy(startWaypoint.position);
    const endPoint = new THREE.Vector3().copy(endWaypoint.position);

    // Lift the points to match the pin spheres (at y + 4)
    startPoint.y += 4;
    endPoint.y += 4;

    // Create midpoint for arcing the path
    const midPoint = new THREE.Vector3().lerpVectors(startPoint, endPoint, 0.5);
    const dist = startPoint.distanceTo(endPoint);

    // Adjust height based on segment position
    const baseHeightMultiplier = 0.2;
    const heightIncrement = 0.1;
    const heightMultiplier = baseHeightMultiplier + pathIndex * heightIncrement;

    midPoint.y += dist * heightMultiplier;

    // Create curve with control points for arc
    const curve = new THREE.QuadraticBezierCurve3(
      startPoint,
      midPoint,
      endPoint,
    );

    // Generate points along the curve
    const points = curve.getPoints(20);

    // Create arrow point (for direction indication)
    const dirVector = new THREE.Vector3()
      .subVectors(endPoint, midPoint)
      .normalize();
    const arrowBase = new THREE.Vector3().lerpVectors(midPoint, endPoint, 0.7);

    // Points for small arrow
    const arrowLength = 1;
    const arrowWidth = 0.5;

    // Create perpendicular vector for arrow wings
    const up = new THREE.Vector3(0, 1, 0);
    const perpVector = new THREE.Vector3()
      .crossVectors(dirVector, up)
      .normalize()
      .multiplyScalar(arrowWidth);

    // Points for arrow shape
    const arrowTip = new THREE.Vector3()
      .copy(arrowBase)
      .add(dirVector.clone().multiplyScalar(arrowLength));
    const arrowLeft = new THREE.Vector3().copy(arrowBase).add(perpVector);
    const arrowRight = new THREE.Vector3().copy(arrowBase).sub(perpVector);

    const color = segment.color;

    return (
      <group castShadow={true}>
        <Line points={points} color={color} lineWidth={2} dashed={false} />

        <Line
          points={[arrowTip, arrowLeft, arrowBase, arrowRight, arrowTip]}
          color={color}
          lineWidth={2}
        />
      </group>
    );
  },
);

const PathVisualization = memo(
  ({
    path,
    waypoints,
    pathIndex = 0,
  }: {
    path: Path;
    waypoints: ExtendedWaypoint[];
    pathIndex?: number;
  }) => {
    return (
      <group>
        {path.segments.map((segment) => (
          <PathSegment
            key={segment.id}
            segment={segment}
            waypoints={waypoints}
            pathIndex={pathIndex}
          />
        ))}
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
  const paths = useWaypoints((state) => state.paths);
  const pathCreationMode = useWaypoints((state) => state.pathCreationMode);
  const pathWaypointSelection = useWaypoints(
    (state) => state.pathWaypointSelection,
  );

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

  // If in path creation mode with an endpoint selected, show a temporary path line to hover position
  const tempPathLine = useMemo(() => {
    if (!pathCreationMode || !pathWaypointSelection.endWaypointId || !hover) {
      return null;
    }

    const endWaypoint = waypoints.find(
      (w) => w.id === pathWaypointSelection.endWaypointId,
    );
    if (!endWaypoint) return null;

    // Create temporary path points similar to the PathSegment component
    const startPoint = new THREE.Vector3().copy(endWaypoint.position);
    startPoint.y += 4; // Match the pin sphere height

    const endPoint = new THREE.Vector3().copy(hover);
    // endPoint.y += 4;

    const midPoint = new THREE.Vector3().lerpVectors(startPoint, endPoint, 0.5);
    const dist = startPoint.distanceTo(endPoint);
    midPoint.y += dist * 0.2;

    const curve = new THREE.QuadraticBezierCurve3(
      startPoint,
      midPoint,
      endPoint,
    );
    const points = curve.getPoints(10);

    // Get the active path color
    const activePath = useWaypoints.getState().activePath;
    const pathColor = activePath?.color || "#4287f5";

    return (
      <Line
        points={points}
        color={pathColor}
        lineWidth={2}
        dashed={true}
        dashSize={1}
        dashScale={1}
        opacity={0.5}
        transparent={true}
      />
    );
  }, [pathCreationMode, pathWaypointSelection.endWaypointId, hover, waypoints]);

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
          <Ground
            groundRef={groundRef}
            enableClick={canSetWaypoint || pathCreationMode}
          />
        </Suspense>

        <Grid
          infiniteGrid
          sectionColor={simulateMarsLight ? "#666" : "#555"}
          sectionSize={20}
          cellSize={4}
          fadeDistance={1200}
        />
        <Suspense fallback={<Loader />}>
          {/* Render all path visualizations */}
          <group>
            {paths.map((path, pathIndex) => (
              <PathVisualization
                key={path.id}
                path={path}
                waypoints={waypoints}
                pathIndex={pathIndex}
              />
            ))}
          </group>

          {/* Temporary path line when creating a new path */}
          {tempPathLine}

          {/* All waypoint pins */}
          {waypoints.map((waypoint) => (
            <Pin
              key={waypoint.id}
              {...waypoint}
              pinRef={handlePinRef(waypoint.id)}
            />
          ))}

          {/* Hover pin for waypoint creation */}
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
  const paths = useWaypoints((state) => state.paths);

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
          {/* Render all path visualizations */}
          {paths.map((path) => (
            <PathVisualization
              key={path.id}
              path={path}
              waypoints={waypoints}
            />
          ))}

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
