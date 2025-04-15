import { create } from "zustand";
import { IconName } from "lucide-react/dynamic";

export interface SensorConfig {
  id: string;
  name: string;
  topic: string;
  icon?: IconName;
  value: number | string | { [key: string]: number };
  unit?: string;
  format?: string;
}

interface SSensorsDataStore {
  // Legacy data structure (for backwards compatibility)
  sensorsData: {
    orientation: {
      pitch: number;
      roll: number;
      yaw: number;
    };
    accelerometer: {
      x: number;
      y: number;
      z: number;
    };
    gps: [number, number, number];
    temperature: number;
    current: number;
    voltage: number;
  };
  // New configurable sensors
  sensors: SensorConfig[];

  // Legacy setters
  setOrientation: (data: { pitch: number; roll: number; yaw: number }) => void;
  setVoltage: (voltage: number) => void;
  setCurrent: (current: number) => void;
  setGps: (gps: [number, number, number]) => void;
  setAccelerometer: (accelerometer: {
    x: number;
    y: number;
    z: number;
  }) => void;

  // New methods for configurable sensors
  addSensor: (sensor: Omit<SensorConfig, "id">) => string;
  updateSensor: (id: string, sensor: Partial<Omit<SensorConfig, "id">>) => void;
  removeSensor: (id: string) => void;
  updateSensorValue: (id: string, value: SensorConfig["value"]) => void;
  setSensors: (sensors: SensorConfig[]) => void;
}

export const useSensorsData = create<SSensorsDataStore>((set) => ({
  sensorsData: {
    orientation: {
      pitch: 0,
      roll: 0,
      yaw: 0,
    },
    accelerometer: {
      x: 0.12,
      y: 1.41,
      z: 0.04,
    },
    gps: [0, 1.6, 0],
    temperature: 14.34,
    current: 0,
    voltage: 0,
  },
  // Initialize with default sensors based on ROS topics
  sensors: [
    {
      id: "temperature",
      name: "Temperature",
      topic: "/rover/sensors/temperature",
      value: 20,
      unit: "°C",
      icon: "thermometer",
    },
    {
      id: "accelerometer",
      name: "Accelerometer",
      topic: "/rover/sensors/accelerometer",
      value: { x: 0.0, y: 0.0, z: 9.8 },
      icon: "gauge-circle",
    },
    {
      id: "humidity",
      name: "Humidity",
      topic: "/rover/sensors/humidity",
      value: 25,
      unit: "%",
      icon: "droplets",
    },
    {
      id: "pressure",
      name: "Pressure",
      topic: "/rover/sensors/pressure",
      value: 975,
      unit: "hPa",
      icon: "cloud",
    },
    {
      id: "co2",
      name: "CO₂",
      topic: "/rover/sensors/gas",
      value: 450,
      unit: "ppm",
      icon: "wind",
    },
  ],

  // Legacy setters
  setOrientation: (data) =>
    set((state) => ({
      sensorsData: { ...state.sensorsData, orientation: data },
    })),
  setVoltage: (voltage) =>
    set((state) => ({
      sensorsData: { ...state.sensorsData, voltage: voltage },
    })),
  setCurrent: (current) =>
    set((state) => ({
      sensorsData: { ...state.sensorsData, current: current },
    })),
  setGps: (gps) =>
    set((state) => ({
      sensorsData: { ...state.sensorsData, gps: gps },
    })),
  setAccelerometer: (accelerometer) =>
    set((state) => ({
      sensorsData: { ...state.sensorsData, accelerometer },
    })),

  // New methods for configurable sensors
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
