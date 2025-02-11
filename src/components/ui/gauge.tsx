import { GaugeComponent, GaugeType } from "react-gauge-component";
import { ClassNameValue } from "tailwind-merge";

interface GaugeProps {
  value: number;
  min?: number;
  max?: number;
  colors?: string[];
  className?: ClassNameValue | undefined;
  type?: GaugeType;
  order?: "asc" | "desc";
}

const Gauge = ({
  value,
  min,
  max,
  colors,
  className,
  type,
  order = "asc",
}: GaugeProps) => {
  const colorArray = colors ?? ["#10b981", "#f59e0b", "#f43f5e"];
  return (
    <GaugeComponent
      minValue={min ?? 0}
      maxValue={max ?? 100}
      className={className as string | undefined}
      arc={{
        colorArray: order == "asc" ? colorArray?.reverse() : colorArray,
        width: 0.3,
        padding: 0.04,
        cornerRadius: 4,
      }}
      value={value}
      pointer={{
        type: "needle",
        elastic: true,
        animationDelay: 0,
        width: 25,
        length: 0.85,
        color: "#333",
        animationDuration: 1200,
      }}
      labels={{
        valueLabel: {
          style: {
            textShadow: "",
            fill: "rgb(100 100 100)",
          },
        },
      }}
      type={type ?? "radial"}
    />
  );
};

export { Gauge };
