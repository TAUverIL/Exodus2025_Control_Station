import React, { memo, useEffect, useState } from "react";
import moment from "moment";
import { useDarkMode } from "@/lib/hooks/useDarkMode.ts";
import { useComponentSize } from "react-use-size";
import { max } from "lodash";
import { ResponsiveLine } from "@nivo/line";

interface PlotProps {
  currentValue: number | null;
  borderColor?: string;
  backgroundColor?: string;
  unit: string;
  maxPoints?: number;
  refreshInterval?: number;
}

const Plot: React.FC<PlotProps> = memo(
  ({ currentValue, backgroundColor, borderColor, unit, maxPoints = 10 }) => {
    const { isDarkMode } = useDarkMode();
    const { ref: sizeRef, width, height } = useComponentSize();

    const [data, setData] = useState<{ x: Date; y: number | null }[]>([]);

    useEffect(() => {
      if (currentValue === null) return;

      const now = new Date();
      const newData = {
        x: now,
        y: currentValue,
      };

      setData((prev) => {
        return [...prev.slice(prev.length >= maxPoints ? 1 : 0), newData];
      });
    }, [currentValue, maxPoints]);

    const transformedData = [
      {
        id: unit,
        data: data.map((point) => ({ x: point.x, y: point.y })),
        color: backgroundColor,
      },
    ];

    if (data.length === 0) return null;

    return (
      <div
        ref={sizeRef}
        className={"h-full w-full overflow-hidden dark:text-neutral-300"}
      >
        {sizeRef.current && (
          <ResponsiveLine
            theme={{
              text: {
                fontFamily: "inherit",
              },
              axis: {
                ticks: {
                  text: {
                    fill: isDarkMode ? "white" : "black",
                  },
                },
              },
              grid: {
                line: {
                  stroke: isDarkMode ? "#444" : "#ccc",
                  strokeWidth: 1,
                  strokeDasharray: "2 2",
                },
              },
              crosshair: {
                line: {
                  stroke: isDarkMode ? "#ccc" : "#444",
                  strokeWidth: 2,
                },
              },
            }}
            data={transformedData}
            margin={{
              top: max([height / 30, 5]),
              right: max([width / 35, 10]),
              bottom: max([height / 5, 30]),
              left: max([width / 10, 35]),
            }}
            xScale={{ type: "time", format: "%H:%M:%S", precision: "second" }}
            yScale={{
              type: "linear",
              min: "auto",
              max: "auto",
            }}
            axisTop={null}
            axisRight={null}
            axisBottom={{
              format: "%S",
              tickPadding: 5,
              tickRotation: 0,
            }}
            axisLeft={{
              tickSize: 5,
              tickPadding: 5,
              tickRotation: 0,
              tickValues: 5,
            }}
            crosshairType={"cross"}
            isInteractive={true}
            sliceTooltip={({ slice }) => {
              return (
                <div
                  className={
                    "flex flex-col items-start justify-start rounded-md border border-neutral-300 bg-white p-2 shadow-lg dark:border-neutral-700 dark:bg-black"
                  }
                >
                  <span className={"font-mono text-sm font-bold"}>
                    {moment(slice.points[0].data.x).format("HH:mm:ss")}
                  </span>
                  {slice.points.map((point) => (
                    <div
                      key={point.id}
                      className={"flex flex-row items-center gap-2"}
                    >
                      <span
                        className={"h-2 w-2 rounded-full"}
                        style={{
                          backgroundColor: point.serieColor,
                        }}
                      />
                      <span>
                        {Number(point.data.yFormatted).toFixed(2)}
                        {unit}
                      </span>
                    </div>
                  ))}
                </div>
              );
            }}
            pointSize={8}
            pointColor={borderColor}
            pointLabel="y"
            useMesh={true}
            colors={{ datum: "color" }}
            enableSlices={"x"}
            animate={false}
            legends={[]}
          />
        )}
      </div>
    );
  },
);

export default Plot;
