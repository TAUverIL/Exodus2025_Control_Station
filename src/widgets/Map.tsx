import GyroScene from "@/components/GyroIndicator.tsx";

const Map = () => {
  return (
    <div className={"h-full w-full"}>
      <GyroScene mapView={true} />
    </div>
  );
};

export default Map;
