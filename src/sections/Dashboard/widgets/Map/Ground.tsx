import { memo, RefObject, useMemo, useRef } from "react";
import { Mesh, Raycaster, Vector2 } from "three";
import { useThree } from "@react-three/fiber";
import { Gltf } from "@react-three/drei";
import { useWaypoints } from "@/lib/store.ts";
//@ts-expect-error: Cannot find module 'three/examples/jsm/loaders/GLTFLoader' for some reason
import { GLTFReferenceType } from "three/examples/jsm/loaders/GLTFLoader";
import { ThreeEvent } from "@react-three/fiber/dist/declarations/src/core/events";
import { toast } from "sonner";

interface GroundProps {
  groundRef: RefObject<GLTFReferenceType | null>;
  enableClick?: boolean;
}
export const Ground = memo(({ groundRef, enableClick = true }: GroundProps) => {
  const { camera, size } = useThree();
  const raycaster = useMemo(() => new Raycaster(), []);
  const planeRef = useRef<Mesh>(null);

  // Get the needed state via hooks to prevent infinite rerenders
  const canSetWaypoint = useWaypoints((state) => state.canSetWaypoint);
  const pathCreationMode = useWaypoints((state) => state.pathCreationMode);
  const pathStartWaypointId = useWaypoints(
    (state) => state.pathWaypointSelection.startWaypointId,
  );
  const setHover = useWaypoints((state) => state.setHover);

  const intersect = (
    e: ThreeEvent<PointerEvent>,
    ref: RefObject<GLTFReferenceType | Mesh>,
  ) => {
    const mouse = new Vector2(
      ((e.clientX - size.left) / size.width) * 2 - 1,
      -((e.clientY - size.top) / size.height) * 2 + 1,
    );

    raycaster.setFromCamera(mouse, camera);
    if (ref.current) {
      return raycaster.intersectObject(ref.current);
    }
    return [];
  };

  const activeWaypointId = useWaypoints((state) => state.activeWaypointId);
  const waypoints = useWaypoints((state) => state.waypoints);
  const updateWaypoint = useWaypoints((state) => state.updateWaypoint);
  const disableSetWaypoint = useWaypoints((state) => state.disableSetWaypoint);
  const setActiveWaypointId = useWaypoints(
    (state) => state.setActiveWaypointId,
  );
  const addWaypoint = useWaypoints((state) => state.addWaypoint);
  const newWaypoint = useWaypoints((state) => state.newWaypoint);

  const handleClick = (e: ThreeEvent<PointerEvent>) => {
    const intersects = intersect(e, groundRef);
    if (intersects.length > 0 && e.delta < 2) {
      const point = intersects[0].point;

      // Check if we're in path creation mode first
      if (pathCreationMode) {
        // Path creation requires clicking on waypoints, so ground clicks do nothing
        return;
      }

      // We need active waypoint ID and all related methods

      // Add the new waypoint at the clicked position
      if (activeWaypointId) {
        const activeWaypoint = waypoints.find(
          (wp) => wp.id === activeWaypointId,
        );
        updateWaypoint(activeWaypointId, {
          position: point,
        });
        disableSetWaypoint();
        setHover(null);
        setActiveWaypointId(null);
        toast.success(
          () => (
            <>
              <span>
                Waypoint{" "}
                <span style={{ color: activeWaypoint?.color }}>
                  "{activeWaypoint?.name || "Unknown"}"
                </span>{" "}
                moved
              </span>
            </>
          ),
          {
            description: `New position: ${point.x.toFixed(2)}, ${point.y.toFixed(2)}, ${point.z.toFixed(2)}`,
          },
        );
        return;
      }

      addWaypoint(point);
      disableSetWaypoint();
      setHover(null);

      toast.success(
        () => (
          <>
            <span>
              Waypoint{" "}
              <span style={{ color: newWaypoint?.color }}>
                "{newWaypoint?.name || "Unknown"}"
              </span>{" "}
              set
            </span>
          </>
        ),
        {
          description: `Position: ${point.x.toFixed(2)}, ${point.y.toFixed(2)}, ${point.z.toFixed(2)}`,
        },
      );
    }
  };

  const handleHover = (e: ThreeEvent<PointerEvent>) => {
    const intersects = intersect(e, planeRef);
    if (intersects.length > 0) {
      // In waypoint creation mode, we need hover info; in path mode, it's only needed
      // if we have a starting waypoint selected so we can show the temporary line
      if (canSetWaypoint || (pathCreationMode && pathStartWaypointId)) {
        setHover(intersects[0].point);
      }
    }
  };

  return (
    <>
      <Gltf
        src={"/MarsTerrain.glb"}
        ref={groundRef}
        dispose={null}
        castShadow
        receiveShadow
        scale={2}
      />
      <mesh
        ref={planeRef}
        onClick={enableClick ? handleClick : undefined}
        onPointerMove={enableClick ? handleHover : undefined}
        position={[0, 0, 0]}
        rotation={[-Math.PI / 2, 0, 0]}
      >
        <planeGeometry args={[1000, 1000]} />
        <meshBasicMaterial visible={false} />
      </mesh>
    </>
  );
});
