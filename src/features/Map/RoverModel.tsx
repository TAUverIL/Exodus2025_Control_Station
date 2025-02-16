import { useEffect, useRef } from "react";
//@ts-expect-error: Cannot find module 'three/examples/jsm/controls/OrbitControls' for some reason
import { GLTFReferenceType } from "three/examples/jsm/loaders/GLTFLoader";
import * as THREE from "three";
import { Triplet, useBox } from "@react-three/cannon";
import { useSpring } from "@react-spring/three";
import { useFrame } from "@react-three/fiber";
import { Gltf } from "@react-three/drei";

type RoverProps = {
  pitch: number;
  yaw: number;
  roll: number;
  position: Triplet;
  mapView: boolean;
  setRoverRef: (ref: THREE.Object3D | null) => void;
};

function ArrowHelper({
  direction,
  color,
  position,
  ref,
  length = 3,
}: {
  direction: THREE.Vector3;
  color: string;
  position: [number, number, number];
  ref: React.RefObject<THREE.ArrowHelper | null>;
  length?: number;
}) {
  const arrowHelperObject = new THREE.ArrowHelper(
    direction,
    new THREE.Vector3(...position),
    length,
    color,
    0.5,
    0.5,
  );

  return <primitive object={arrowHelperObject} ref={ref} />;
}

export function RoverModel({
  pitch,
  yaw,
  roll,
  position,
  mapView,
  setRoverRef,
}: RoverProps) {
  const boxRef = useRef<GLTFReferenceType>(null);
  const arrowXRef = useRef<THREE.ArrowHelper>(null);
  const arrowYRef = useRef<THREE.ArrowHelper>(null);
  const arrowZRef = useRef<THREE.ArrowHelper>(null);

  const { springPitch, springYaw, springRoll } = useSpring({
    springPitch: pitch,
    springYaw: yaw,
    springRoll: roll,
    config: { mass: 1, tension: 200, friction: 40 },
  });

  useFrame(() => {
    if (boxRef.current) {
      const rotation = new THREE.Euler(
        THREE.MathUtils.degToRad(springPitch.get()),
        THREE.MathUtils.degToRad(springYaw.get()),
        THREE.MathUtils.degToRad(springRoll.get()),
      );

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

  const [ref, api] = useBox<GLTFReferenceType>(() => ({
    mass: 1,
    position,
    args: [3, 0.01, 4],
    type: "Dynamic",
  }));

  useEffect(() => {
    api.rotation.set(
      THREE.MathUtils.degToRad(pitch),
      0,
      THREE.MathUtils.degToRad(roll),
    );
    api.position.set(...position);
  }, [position, api]);

  useEffect(() => {
    if (ref && ref.current) setRoverRef(ref.current);
  }, [ref, setRoverRef]);

  return (
    <group castShadow={true} receiveShadow={true} ref={ref} position={position}>
      <Gltf
        castShadow
        receiveShadow
        scale={[1.3, 1.3, 1.3]}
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
}
