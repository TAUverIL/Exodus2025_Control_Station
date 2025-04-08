import { memo, RefObject, useEffect, useRef, useState } from "react";
//@ts-expect-error: Cannot find module 'three/examples/jsm/controls/OrbitControls' for some reason
import { GLTFReferenceType } from "three/examples/jsm/loaders/GLTFLoader";
import * as THREE from "three";
import { Object3D, Object3DEventMap, Vector3 } from "three";
import { Triplet } from "@react-three/cannon";
import { useSpring } from "@react-spring/three";
import { useFrame, useThree } from "@react-three/fiber";
import { Gltf } from "@react-three/drei";
import { useWaypoints } from "@/lib/store.ts";

interface RoverProps {
  pitch: number;
  yaw: number;
  roll: number;
  position: Triplet;
  mapView: boolean;
  roverRef: RefObject<Object3D<Object3DEventMap> | null>;
  groundRef: RefObject<Object3D<Object3DEventMap> | null>;
}

interface ArrowHelperProps {
  direction: THREE.Vector3;
  color: string;
  position: [number, number, number];
  ref: RefObject<THREE.ArrowHelper | null>;
  length?: number;
}

const ArrowHelper = memo(
  ({ direction, color, position, ref, length = 3 }: ArrowHelperProps) => {
    const arrowHelperObject = new THREE.ArrowHelper(
      direction,
      new THREE.Vector3(...position),
      length,
      color,
      0.5,
      0.5,
    );

    return <primitive object={arrowHelperObject} ref={ref} />;
  },
);

export const RoverModel = memo(
  ({
    pitch,
    yaw,
    roll,
    position,
    mapView,
    roverRef,
    groundRef,
  }: RoverProps) => {
    const boxRef = useRef<GLTFReferenceType>(null);
    const arrowXRef = useRef<THREE.ArrowHelper>(null);
    const arrowYRef = useRef<THREE.ArrowHelper>(null);
    const arrowZRef = useRef<THREE.ArrowHelper>(null);

    const { raycaster } = useThree();

    const [roverMapPosition, setRoverMapPosition] = useState(position);

    const waypoint = useWaypoints.getState().waypoint.position;

    const { springPitch, springYaw, springRoll, springX, springY, springZ } =
      useSpring({
        springPitch: pitch,
        springYaw: yaw,
        springRoll: roll,
        springX: roverMapPosition[0],
        springY: roverMapPosition[1],
        springZ: roverMapPosition[2],
        config: { mass: 1, tension: 200, friction: 40 },
      });

    useEffect(() => {
      if (groundRef.current) {
        raycaster.set(
          new Vector3(position[0], 10, position[2]),
          new Vector3(0, -1, 0),
        );

        const intersects = raycaster.intersectObject(groundRef.current);
        if (intersects.length > 0) {
          setRoverMapPosition([
            position[0],
            intersects[0].point.y,
            position[2],
          ]);
        }
      } else {
        setRoverMapPosition(position);
      }
    }, [groundRef, position, waypoint, raycaster]);

    useFrame(() => {
      if (boxRef.current) {
        const rotation = new THREE.Euler(
          THREE.MathUtils.degToRad(springPitch.get()),
          THREE.MathUtils.degToRad(springYaw.get()),
          THREE.MathUtils.degToRad(springRoll.get()),
        );

        const position = new THREE.Vector3(
          springX.get(),
          springY.get(),
          springZ.get(),
        );

        boxRef.current.position.copy(position);
        boxRef.current.rotation.copy(rotation);
      }

      if (arrowXRef.current && arrowYRef.current && arrowZRef.current) {
        const rotationMatrix = new THREE.Matrix4();
        rotationMatrix.makeRotationFromEuler(
          new THREE.Euler(
            THREE.MathUtils.degToRad(springPitch.get()),
            THREE.MathUtils.degToRad(springYaw.get()),
            THREE.MathUtils.degToRad(springRoll.get()),
          ),
        );

        arrowXRef.current.setDirection(
          new THREE.Vector3(1, 0, 0).applyMatrix4(rotationMatrix).normalize(),
        );
        arrowYRef.current.setDirection(
          new THREE.Vector3(0, 1, 0).applyMatrix4(rotationMatrix).normalize(),
        );
        arrowZRef.current.setDirection(
          new THREE.Vector3(0, 0, 1).applyMatrix4(rotationMatrix).normalize(),
        );
      }
    });

    return (
      <group castShadow={true} receiveShadow={true} ref={roverRef}>
        <Gltf
          position={roverMapPosition}
          castShadow
          receiveShadow
          src="/Rover.glb"
          ref={boxRef}
        >
          {!mapView && (
            <group>
              <ArrowHelper
                direction={new THREE.Vector3(1, 0, 0)}
                color="#f43f5e"
                position={[0, 0.7, 0]}
                length={2.5}
                ref={arrowXRef}
              />
              <ArrowHelper
                direction={new THREE.Vector3(0, 1, 0)}
                color="#047857"
                position={[0, 0.7, 0]}
                length={2}
                ref={arrowYRef}
              />
              <ArrowHelper
                direction={new THREE.Vector3(0, 0, 1)}
                color="#1d4ed8"
                position={[0, 0.7, 0]}
                ref={arrowZRef}
              />
            </group>
          )}
        </Gltf>
      </group>
    );
  },
);
