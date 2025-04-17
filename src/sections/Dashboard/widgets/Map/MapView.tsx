import { Suspense, useMemo, useRef } from "react";
import {
  Grid,
  Line,
  OrbitControls,
  OrthographicCamera,
  View,
} from "@react-three/drei";
import * as THREE from "three";
import { Object3D } from "three";
import { Ground } from "@/sections/Dashboard/widgets/Map/Models/Ground.tsx";
import { useDarkMode } from "@/lib/hooks/useDarkMode.ts";
import { Loader } from "@/sections/Dashboard/widgets/Map/Loader.tsx";
//@ts-expect-error: Cannot find module 'three/examples/jsm/loaders/GLTFLoader' for some reason
import { GLTFReferenceType } from "three/examples/jsm/loaders/GLTFLoader";
import { RoverModel } from "@/sections/Dashboard/widgets/Map/Models/RoverModel.tsx";
import { useWaypoints } from "@/lib/store";
import {
  HoverPin,
  Pin,
} from "@/sections/Dashboard/widgets/Map/Waypoints/Pin.tsx";
import { PathVisualization } from "@/sections/Dashboard/widgets/Map/Waypoints/Path.tsx";
import { Lights } from "@/components/3D/Lights.tsx";
import { Orientation, Position } from "@/lib/types.ts";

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

  const tempPathLine = useMemo(() => {
    if (!pathCreationMode || !pathWaypointSelection.endWaypointId || !hover) {
      return null;
    }

    const endWaypoint = waypoints.find(
      (w) => w.id === pathWaypointSelection.endWaypointId,
    );
    if (!endWaypoint) return null;

    const startPoint = new THREE.Vector3().copy(endWaypoint.position);
    startPoint.y += 4;

    const endPoint = new THREE.Vector3().copy(hover);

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
          maxPolarAngle={Math.PI / 2.1}
          minDistance={1000}
          maxDistance={1000}
          maxZoom={50}
          minZoom={8}
          enableDamping={true}
          dampingFactor={0.5}
          // target={position}
        />
        <OrthographicCamera
          makeDefault
          position={[0, 32, 0]}
          zoom={10}
          args={[]}
        />

        {position && (
          <Suspense fallback={<Loader />}>
            <RoverModel
              groundRef={groundRef}
              roverRef={roverRef}
              position={position}
              mapView={true}
              {...orientation}
            />
          </Suspense>
        )}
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
