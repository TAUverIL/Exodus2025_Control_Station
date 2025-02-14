import GyroScene from "@/components/GyroIndicator.tsx";
import * as THREE from "three";

const Map = () => {
  return (
    <div className={"h-full w-full"}>
      <GyroScene mapView={true} position={new THREE.Vector3(3, 3, 3)} />
    </div>
  );
};

export default Map;
