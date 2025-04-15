import { create } from "zustand";
import { IconName } from "lucide-react/dynamic";
import { ROS_TOPICS } from "@/lib/types/ros.ts";

export interface SensorConfig {
  id: string;
  name: string;
  topic: string;
  icon?: IconName;
  value: number | string | object;
  unit?: string;
  format?: string;
}

interface SSensorsDataStore {
  sensors: SensorConfig[];
  addSensor: (sensor: Omit<SensorConfig, "id">) => string;
  updateSensor: (id: string, sensor: Partial<Omit<SensorConfig, "id">>) => void;
  removeSensor: (id: string) => void;
  updateSensorValue: (id: string, value: SensorConfig["value"]) => void;
  setSensors: (sensors: SensorConfig[]) => void;
}

export const useSensorsData = create<SSensorsDataStore>((set) => ({
  sensors: [
    {
      id: "temperature",
      name: "Temperature",
      topic: ROS_TOPICS.TEMPERATURE,
      value: 20,
      unit: "°C",
      icon: "thermometer",
    },
    {
      id: "accelerometer",
      name: "Accelerometer",
      topic: ROS_TOPICS.ACCELEROMETER,
      value: { x: 0.0, y: 0.0, z: 9.8 },
      icon: "gauge-circle",
    },
    {
      id: "gps",
      name: "GPS",
      topic: ROS_TOPICS.GPS,
      value: {},
      icon: "map-pin",
    },
    {
      id: "humidity",
      name: "Humidity",
      topic: ROS_TOPICS.HUMIDITY,
      value: 25,
      unit: "%",
      icon: "droplets",
    },
    {
      id: "pressure",
      name: "Pressure",
      topic: ROS_TOPICS.PRESSURE,
      value: 975,
      unit: "hPa",
      icon: "cloud",
    },
    {
      id: "co2",
      name: "CO₂",
      topic: ROS_TOPICS.GAS,
      value: 450,
      unit: "ppm",
      icon: "wind",
    },
  ],

  addSensor: (sensor) => {
    const id = Date.now().toString();
    set((state) => ({
      sensors: [...state.sensors, { ...sensor, id }],
    }));
    return id;
  },

  updateSensor: (id, sensor) => {
    set((state) => ({
      sensors: state.sensors.map((s) =>
        s.id === id ? { ...s, ...sensor } : s,
      ),
    }));
  },

  removeSensor: (id) => {
    set((state) => ({
      sensors: state.sensors.filter((s) => s.id !== id),
    }));
  },

  updateSensorValue: (id, value) => {
    set((state) => ({
      sensors: state.sensors.map((s) => (s.id === id ? { ...s, value } : s)),
    }));
  },

  setSensors: (sensors) => {
    set({ sensors });
  },
}));
