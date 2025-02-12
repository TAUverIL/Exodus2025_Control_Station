import Battery from "@/widgets/Battery.tsx";
import Orientation from "@/widgets/Orientation.tsx";
import SensorsInformation from "@/widgets/SensorsInformation.tsx";
import VoltagePlot from "@/widgets/VoltagePlot.tsx";
import CurrentPlot from "@/widgets/CurrentPlot.tsx";

const Dashboard = () => {
  return (
    <section className={"flex h-full w-full flex-row gap-2 overflow-hidden"}>
      <section
        className={
          "flex w-1/4 flex-col gap-2 overflow-hidden p-3 text-neutral-700"
        }
      >
        <Battery />
        <Orientation />
        <SensorsInformation />
        <VoltagePlot />
        <CurrentPlot />
      </section>
      <section
        className={
          "flex grow flex-col gap-3 overflow-hidden p-3 text-neutral-700"
        }
      ></section>
      <section
        className={
          "flex w-1/4 flex-col gap-3 overflow-hidden p-3 text-neutral-700"
        }
      ></section>
    </section>
  );
};

export default Dashboard;
