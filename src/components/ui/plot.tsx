import {
  CategoryScale,
  Chart as ChartJS,
  LinearScale,
  LineElement,
  PointElement,
  Title,
  Tooltip,
} from "chart.js";
import StreamingPlugin from "@robloche/chartjs-plugin-streaming";
import ZoomPlugin from "chartjs-plugin-zoom";
import "chartjs-adapter-luxon";
import { Line } from "react-chartjs-2";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  StreamingPlugin,
  ZoomPlugin,
);

ChartJS.defaults.font.family = "Space Mono";

interface PlotProps {
  data: { x: number; y: number }[];
  onRefresh: () => void;
  pause: boolean;
  borderColor: string;
  backgroundColor: string;
}

export default function Plot({
  data,
  onRefresh,
  pause,
  borderColor,
  backgroundColor,
}: PlotProps) {
  const options = {
    responsive: true,
    maintainAspectRatio: false,
    legend: {
      display: false,
    },
    scales: {
      x: {
        type: "realtime",
      },
    },
    plugins: {
      streaming: {
        duration: 20000,
        delay: 2000,
        refresh: 1000,
        pause,
        onRefresh,
      },
      zoom: {
        pan: {
          enabled: true,
          mode: "x",
        },
        limits: {
          x: {
            minDelay: 0,
            maxDelay: 4000,
            minDuration: 1000,
            maxDuration: 20000,
          },
        },
      },
    },
  };

  const datasets = {
    datasets: [
      {
        backgroundColor,
        borderColor,
        tension: 0.4,
        data,
      },
    ],
  };

  return (
    <Line
      //@ts-ignore
      options={options}
      data={datasets}
    />
  );
}
