import { ThreeEvent, useThree } from "@react-three/fiber";
import { RefObject, startTransition } from "react";
// @ts-expect-error: Cannot find module 'three/examples/jsm/loaders/GLTFLoader' for some reason
import { GLTFReferenceType } from "three/examples/jsm/loaders/GLTFLoader";
import { useWaypoints } from "@/lib/store.ts";
import { Gltf } from "@react-three/drei";
import { Raycaster, Vector2 } from "three";

interface GroundProps {
  groundRef: RefObject<GLTFReferenceType | null>;
  enableClick?: boolean;
}

export function Ground({ groundRef, enableClick = true }: GroundProps) {
  const { camera, size } = useThree();

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    const mouse = new Vector2(
      ((e.clientX - size.left) / size.width) * 2 - 1,
      -((e.clientY - size.top) / size.height) * 2 + 1,
    );

    const raycaster = new Raycaster();
    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObject(groundRef.current, true);
    if (intersects.length > 0 && e.delta < 2) {
      startTransition(() => {
        useWaypoints.getState().setWaypoint(intersects[0].point);
        useWaypoints.getState().disableSetWaypoint();
        useWaypoints.getState().setHover(null);
      });
    }
  };

  const handleHover = (e: ThreeEvent<MouseEvent>) => {
    const mouse = new Vector2(
      ((e.clientX - size.left) / size.width) * 2 - 1,
      -((e.clientY - size.top) / size.height) * 2 + 1,
    );

    const raycaster = new Raycaster();
    raycaster.setFromCamera(mouse, camera);

    const intersects = raycaster.intersectObject(groundRef.current, true);
    if (intersects.length > 0) {
      startTransition(() =>
        useWaypoints.getState().setHover(intersects[0].point),
      );
    }
  };

  return (
    <Gltf
      src={"/MarsTerrain.glb"}
      ref={groundRef}
      dispose={null}
      castShadow={true}
      receiveShadow={true}
      scale={2}
      onClick={enableClick ? handleClick : undefined}
      onPointerMove={enableClick ? handleHover : undefined}
    />
  );
}
