import { memo, RefObject, useMemo, useRef } from "react";
import { Mesh, Raycaster, Vector2 } from "three";
import { useThree } from "@react-three/fiber";
import { Gltf } from "@react-three/drei";
import { useNotifications, useWaypoints } from "@/lib/store";
//@ts-expect-error: Cannot find module 'three/examples/jsm/loaders/GLTFLoader' for some reason
import { GLTFReferenceType } from "three/examples/jsm/loaders/GLTFLoader";
import { ThreeEvent } from "@react-three/fiber/dist/declarations/src/core/events";
import { toast } from "sonner";
import { convertXYToGPS } from "@/lib/utils/math.ts";

interface GroundProps {
  groundRef: RefObject<GLTFReferenceType | null>;
  enableClick?: boolean;
}

export const COORDINATE_PRECISION = 9;

export const Ground = memo(({ groundRef, enableClick = true }: GroundProps) => {
  const { camera, size } = useThree();
  const raycaster = useMemo(() => new Raycaster(), []);
  const planeRef = useRef<Mesh>(null);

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
      const clickedPoint = intersects[0].point;
      const point = convertXYToGPS(clickedPoint);

      if (pathCreationMode) return;

      if (activeWaypointId) {
        const activeWaypoint = waypoints.find(
          (wp) => wp.id === activeWaypointId,
        );
        updateWaypoint(activeWaypointId, {
          position: clickedPoint,
        });
        disableSetWaypoint();
        setHover(null);
        setActiveWaypointId(null);
        useNotifications
          .getState()
          .addNotification(
            `Moved waypoint "${activeWaypoint?.name || "Unknown"}"`,
            "user",
          );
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
            description: `New position: ${point.lat.toFixed(COORDINATE_PRECISION)}°, ${point.lng.toFixed(COORDINATE_PRECISION)}°`,
          },
        );
        return;
      }

      addWaypoint(clickedPoint);
      disableSetWaypoint();
      setHover(null);

      useNotifications
        .getState()
        .addNotification(
          `Set waypoint "${newWaypoint?.name || "Unknown"}"`,
          "user",
        );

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
          description: `Position: ${point.lat.toFixed(COORDINATE_PRECISION)}°, ${point.lng.toFixed(COORDINATE_PRECISION)}°`,
        },
      );
    }
  };

  const handleHover = (e: ThreeEvent<PointerEvent>) => {
    const intersects = intersect(e, planeRef);
    if (intersects.length > 0) {
      if (canSetWaypoint || (pathCreationMode && pathStartWaypointId)) {
        setHover(intersects[0].point);
      }
    }
  };

  return (
    <>
      <Gltf
        src={"/models/terrain/MarsTerrain.glb"}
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
