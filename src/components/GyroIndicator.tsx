import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useRef } from "react";
import { useSpring, a } from "@react-spring/three";

type SphereProps = {
  pitch: number;
  yaw: number;
  roll: number;
};
function RotatingBox({ pitch, yaw, roll }: SphereProps) {
  const boxRef = useRef<THREE.Mesh>(null);
  const edgesRef = useRef<THREE.LineSegments>(null);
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
      if (edgesRef.current) {
        edgesRef.current.rotation.copy(rotation);
      }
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
    <>
      <a.mesh castShadow receiveShadow ref={boxRef}>
        <boxGeometry args={[2, 1, 3]} />
        <meshStandardMaterial color="white" />
      </a.mesh>

      {/* Black Edges */}
      <lineSegments ref={edgesRef}>
        <edgesGeometry args={[new THREE.BoxGeometry(2, 1, 3)]} />
        <lineBasicMaterial color="gray" />
      </lineSegments>

      <ArrowHelper
        direction={new THREE.Vector3(1, 0, 0)}
        color="#f43f5e"
        position={[0, 0, 0]}
        length={2.5}
        ref={arrowXRef}
      />
      <ArrowHelper
        direction={new THREE.Vector3(0, 1, 0)}
        color="#047857"
        position={[0, 0, 0]}
        length={2}
        ref={arrowYRef}
      />
      <ArrowHelper
        direction={new THREE.Vector3(0, 0, 1)}
        color="#1d4ed8"
        position={[0, 0, 0]}
        ref={arrowZRef}
      />
    </>
  );
}

type SceneProps = {
  pitch?: number;
  yaw?: number;
  roll?: number;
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

function Ground() {
  return (
    <mesh
      rotation={[-Math.PI / 2, 0, 0]}
      position={[0, -1.5, 0]}
      receiveShadow={true}
    >
      <planeGeometry args={[50, 50]} />
      <meshStandardMaterial color="gray" />
    </mesh>
  );
}

function Grid() {
  return (
    <gridHelper args={[50, 50, "black", "gray"]} position={[0, -1.49, 0]} />
  );
}

export default function GyroScene({
  pitch = 0,
  yaw = 0,
  roll = 0,
}: SceneProps) {
  return (
    <div className={"h-52 w-full overflow-hidden rounded-sm border"}>
      <Canvas shadows camera={{ position: [0, 2, 5] }}>
        <ambientLight intensity={1} />
        <directionalLight
          castShadow={true}
          position={[5, 5, 5]}
          intensity={10}
        />
        <RotatingBox pitch={pitch} yaw={yaw} roll={roll} />
        <Ground />
        <Grid />
      </Canvas>
    </div>
  );
}
