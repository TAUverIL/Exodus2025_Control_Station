import { Canvas, useFrame, Vector3 } from "@react-three/fiber";
import { Physics, useBox, usePlane } from "@react-three/cannon";
import * as THREE from "three";
import { Suspense, useEffect, useRef, useState } from "react";
import { useSpring } from "@react-spring/three";
import {
  Gltf,
  Grid,
  Html,
  OrbitControls,
  OrthographicCamera,
  PerspectiveCamera,
  Sky,
  Stars,
  useProgress,
} from "@react-three/drei";
import { Button } from "@/components/ui/button.tsx";
import {
  LucideDice6,
  LucideLightbulb,
  LucidePause,
  LucidePlay,
} from "lucide-react";
import { useSensorsData } from "@/lib/store.ts";
import MarsTerrain from "../../public/MarsTerrain.tsx";
//@ts-ignore
import { GLTFReferenceType } from "three/examples/jsm/loaders/GLTFLoader";
import { cn } from "@/lib/utils.ts";

function Loader() {
  const { progress, loaded, total } = useProgress();
  return (
    <Html
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "column",
      }}
    >
      <span>Loading...</span>
      <span
        style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          flexDirection: "row",
          gap: "0.25rem",
          fontWeight: "bold",
        }}
      >
        <span>{progress.toFixed(2)}%</span>
        <span>
          ({loaded}/{total})
        </span>
      </span>
    </Html>
  );
}

type RoverProps = {
  pitch: number;
  yaw: number;
  roll: number;
  position: THREE.Vector3;
  mapView: boolean;
};
function RoverModel({ pitch, yaw, roll, position, mapView }: RoverProps) {
  const boxRef = useRef<GLTFReferenceType>(null);
  const edgesRef = useRef<THREE.LineSegments>(null);
  const arrowXRef = useRef<THREE.ArrowHelper>(null);
  const arrowYRef = useRef<THREE.ArrowHelper>(null);
  const arrowZRef = useRef<THREE.ArrowHelper>(null);
  const [ref] = useBox(() => ({ mass: 1, position: [0, 1.3, 0] }));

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
    <group ref={ref}>
      <Gltf
        ref={boxRef}
        castShadow
        receiveShadow
        position={position.setY(-0.45)}
        scale={[1.3, 1.3, 1.3]}
        src="Rover-transformed.glb"
      />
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
    </group>
  );
}

type Orientation = {
  pitch: number;
  yaw: number;
  roll: number;
};

type Position = THREE.Vector3;

interface SceneProps {
  mapView?: boolean;
  orientation?: Orientation;
  position?: Position;
}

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

const Ground = () => {
  const [ref] = usePlane(() => ({
    rotation: [-Math.PI / 2, 0, 0],
    position: [-15, -1, 55],
  }));
  return <MarsTerrain ref={ref} />;
};

// const Grid = () => {
//   return (
//     <group position={[0, -2, 0]}>
//
//     </group>
//   );
// };

export default function GyroScene({
  orientation = { pitch: 0, yaw: 0, roll: 0 },
  position = new THREE.Vector3(0, 0, 0),
  mapView = false,
}: SceneProps) {
  const SUN_POSITION: Vector3 = [-14, 10, -10];
  const [autoRotate, setAutoRotate] = useState(false);
  const [simulateMarsLight, setSimulateMarsLight] = useState(false);
  const { setOrientation } = useSensorsData();

  useEffect(() => {
    // randomize orientation every 5 seconds
    if (mapView) return;
    const interval = setInterval(() => {
      if (!autoRotate) {
        handleRandomizeOrientation();
      }
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const handleRandomizeOrientation = () => {
    setOrientation({
      pitch: Math.random() * (Math.random() > 0.5 ? -1 : 1) * 5,
      roll: Math.random() * (Math.random() > 0.5 ? -1 : 1) * 5,
      yaw: Math.random() * (Math.random() > 0.5 ? -1 : 1) * 5,
    });
  };

  return (
    <div
      className={cn(
        "group relative h-52 w-full cursor-move overflow-hidden rounded-sm border",
        mapView ? "h-full" : "",
      )}
    >
      <Button
        className={
          "absolute right-1 bottom-1 z-10 size-8 opacity-0 transition-all group-hover:opacity-100"
        }
        size={"icon"}
        onClick={() => {
          setAutoRotate(!autoRotate);
        }}
      >
        {!autoRotate ? <LucidePlay /> : <LucidePause />}
      </Button>
      <Button
        className={
          "absolute right-10 bottom-1 z-10 size-8 opacity-0 transition-all group-hover:opacity-100"
        }
        size={"icon"}
        onClick={handleRandomizeOrientation}
      >
        <LucideDice6 />
      </Button>
      <Button
        className={
          "absolute right-19 bottom-1 z-10 size-8 opacity-0 transition-all group-hover:opacity-100"
        }
        size={"icon"}
        onClick={() => {
          setSimulateMarsLight(!simulateMarsLight);
        }}
      >
        <LucideLightbulb />
      </Button>
      <Canvas shadows>
        <OrbitControls
          makeDefault
          minPolarAngle={mapView ? 0 : Math.PI / 6}
          maxPolarAngle={mapView ? Math.PI / 2.25 : Math.PI / 1.9}
          minDistance={mapView ? 1000 : 4}
          maxDistance={mapView ? 1000 : 5.5}
          autoRotate={autoRotate}
          maxZoom={mapView ? 50 : undefined}
          minZoom={mapView ? 4 : undefined}
        />
        <Suspense fallback={<Loader />}>
          {mapView ? (
            <OrthographicCamera
              makeDefault
              position={[0, 0, 0]}
              zoom={7}
              args={[]}
            />
          ) : (
            <PerspectiveCamera
              makeDefault
              position={[0, 3.5, -7]}
              fov={70}
              args={[]}
            />
          )}
          <Sky
            distance={450000}
            sunPosition={simulateMarsLight ? undefined : SUN_POSITION}
            inclination={0}
            azimuth={0.25}
            rayleigh={simulateMarsLight ? -1 : undefined}
          />
          {simulateMarsLight && (
            <Stars
              radius={100}
              depth={50}
              count={500}
              factor={4}
              saturation={0}
              fade
              speed={1}
            />
          )}

          <ambientLight
            color={simulateMarsLight ? "#cb3806" : "#f0f0f0"}
            intensity={1.5}
          />
          <directionalLight
            color={"#fff5e6"}
            castShadow={true}
            position={SUN_POSITION}
            intensity={simulateMarsLight ? 2 : 1}
          />
          <Physics>
            {
              <RoverModel
                position={position}
                {...orientation}
                mapView={mapView}
              />
            }
            <Ground />
          </Physics>
          {mapView && (
            <Grid
              infiniteGrid
              sectionColor={simulateMarsLight ? "#666" : "#555"}
              sectionSize={20}
              cellSize={4}
              fadeDistance={1200}
              position={[0, -2.5, 0]}
            />
          )}
        </Suspense>
        {/*<GizmoHelper alignment="bottom-left"*/}
        {/*             margin={[60, 60]}>*/}
        {/*  <GizmoViewport axisColors={['#9d4b4b', '#2f7f4f', '#3b5b9d']} labelColor="white" />*/}
        {/*</GizmoHelper>*/}
      </Canvas>
    </div>
  );
}
