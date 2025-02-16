import GyroScene from "@/features/Map";
import { useSensorsData } from "@/lib/store.ts";

const Map = () => {
  const {
    sensorsData: { gps },
  } = useSensorsData();

  return (
    <div className={"h-full w-full"}>
      <GyroScene mapView={true} position={gps} />
    </div>
  );
};

export default Map;
