import { Suspense, useRef } from "react";
import { OrbitControls, PerspectiveCamera, View } from "@react-three/drei";
import * as THREE from "three";
import { Object3D } from "three";
import { Ground } from "@/sections/Dashboard/widgets/Map/Models/Ground.tsx";
import { Loader } from "@/sections/Dashboard/widgets/Map/Loader.tsx";
//@ts-expect-error: Cannot find module 'three/examples/jsm/loaders/GLTFLoader' for some reason
import { GLTFReferenceType } from "three/examples/jsm/loaders/GLTFLoader";
import { RoverModel } from "@/sections/Dashboard/widgets/Map/Models/RoverModel.tsx";
import { useWaypoints } from "@/lib/store";
import { Pin } from "@/sections/Dashboard/widgets/Map/Waypoints/Pin.tsx";
import { PathVisualization } from "@/sections/Dashboard/widgets/Map/Waypoints/Path.tsx";
import { Lights } from "@/components/3D/Lights.tsx";
import { Orientation, Position } from "@/lib/types.ts";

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
        {position && (
          <Suspense fallback={<Loader />}>
            <RoverModel
              groundRef={groundRef}
              roverRef={roverRef}
              position={position}
              mapView={false}
              {...orientation}
            />
          </Suspense>
        )}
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
