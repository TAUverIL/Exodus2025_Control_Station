import { useFrame } from "@react-three/fiber";
import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Billboard, Text } from "@react-three/drei";
import * as THREE from "three";
import { Object3D } from "three";
import { useSpring } from "@react-spring/three";
import { ExtendedWaypoint, useNotifications, useWaypoints } from "@/lib/store";
import { getContrastingColor } from "@uiw/color-convert";
import { toast } from "sonner";
import { ThreeEvent } from "@react-three/fiber/dist/declarations/src/core/events";

export const Pin = memo(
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
          useNotifications
            .getState()
            .addNotification(`Created path "${activePath.name}"`, "user");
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
export const HoverPin = memo(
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
