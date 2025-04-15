// Common ROS standard message types used in the rover
export interface TwistMessage {
  linear: {
    x: number;
    y: number;
    z: number;
  };
  angular: {
    x: number;
    y: number;
    z: number;
  };
}

export interface JointStateMessage {
  header: {
    seq: number;
    stamp: {
      secs: number;
      nsecs: number;
    };
    frame_id: string;
  };
  name: string[];
  position: number[];
  velocity: number[];
  effort: number[];
}

export interface ImuMessage {
  header: {
    seq: number;
    stamp: {
      secs: number;
      nsecs: number;
    };
    frame_id: string;
  };
  orientation: {
    x: number;
    y: number;
    z: number;
    w: number;
  };
  orientation_covariance: number[];
  angular_velocity: {
    x: number;
    y: number;
    z: number;
  };
  angular_velocity_covariance: number[];
  linear_acceleration: {
    x: number;
    y: number;
    z: number;
  };
  linear_acceleration_covariance: number[];
}

export interface BatteryStateMessage {
  header: {
    seq: number;
    stamp: {
      secs: number;
      nsecs: number;
    };
    frame_id: string;
  };
  voltage: number;
  current: number;
  charge: number;
  capacity: number;
  design_capacity: number;
  percentage: number;
  power_supply_status: number;
  power_supply_health: number;
  power_supply_technology: number;
  present: boolean;
  cell_voltage: number[];
  cell_temperature: number[];
  location: string;
  serial_number: string;
}

export interface PoseMessage {
  position: {
    x: number;
    y: number;
    z: number;
  };
  orientation: {
    x: number;
    y: number;
    z: number;
    w: number;
  };
}

export interface PointMessage {
  x: number;
  y: number;
  z: number;
}

export interface LaserScanMessage {
  header: {
    seq: number;
    stamp: {
      secs: number;
      nsecs: number;
    };
    frame_id: string;
  };
  angle_min: number;
  angle_max: number;
  angle_increment: number;
  time_increment: number;
  scan_time: number;
  range_min: number;
  range_max: number;
  ranges: number[];
  intensities: number[];
}

export type EmptyMessage = object;

export interface BoolMessage {
  data: boolean;
}

// Custom message types for the rover
export interface RoverStatusMessage {
  battery_level: number;
  is_charging: boolean;
  drive_mode: string;
  arm_attached: boolean;
  temperature: number;
  cpu_usage: number;
  memory_usage: number;
  disk_usage: number;
}

export interface ConnectionHealthMessage {
  header: {
    seq: number;
    stamp: {
      secs: number;
      nsecs: number;
    };
    frame_id: string;
  };
  connection_strength: number; // Percentage (0-100)
  packet_loss: number; // Percentage (0-100)
  latency: number; // milliseconds
}

export interface ArmJointCommandMessage {
  joint_name: string;
  position: number;
  speed: number;
}

export interface ArmGripperCommandMessage {
  open: boolean;
  force: number;
}

// ROS service types
export interface EmptyServiceResponse {
  success: boolean;
  message: string;
}

export interface SetDriveModeRequest {
  mode: string; // "manual" or "autonomous"
}

export interface SetDriveModeResponse {
  success: boolean;
  message: string;
}

export interface Message {
  op: string;
  service: string;
  id: string;
  topic: string;
  type: string;
  args: {
    [key: string]: any;
  };
  msg: {
    [key: string]: any;
  };
}

export type AnyMessage = {
  topic: ROS_TOPICS;
  msg:
    | TwistMessage
    | JointStateMessage
    | ImuMessage
    | BatteryStateMessage
    | PoseMessage
    | PointMessage
    | LaserScanMessage
    | EmptyMessage
    | BoolMessage
    | RoverStatusMessage
    | ArmJointCommandMessage
    | ArmGripperCommandMessage
    | ConnectionHealthMessage;
};

// Message type strings (used when creating topic subscribers/publishers)
export const ROS_MESSAGE_TYPES = {
  TWIST: "geometry_msgs/Twist",
  JOINT_STATE: "sensor_msgs/JointState",
  IMU: "sensor_msgs/Imu",
  BATTERY_STATE: "sensor_msgs/BatteryState",
  POSE: "geometry_msgs/Pose",
  POINT: "geometry_msgs/Point",
  LASER_SCAN: "sensor_msgs/LaserScan",
  EMPTY: "std_msgs/Empty",
  BOOL: "std_msgs/Bool",
  ROVER_STATUS: "tauver_msgs/RoverStatus",
  ARM_JOINT_COMMAND: "tauver_msgs/ArmJointCommand",
  ARM_GRIPPER_COMMAND: "tauver_msgs/ArmGripperCommand",
  CONNECTION_HEALTH: "tauver_msgs/ConnectionHealth",
};

// ROS service type strings
export const ROS_SERVICE_TYPES = {
  EMPTY: "std_srvs/Empty",
  SET_DRIVE_MODE: "tauver_srvs/SetDriveMode",
};

// ROS topic names
export enum ROS_TOPICS {
  // Subscriptions (incoming data from rover)
  ROVER_STATUS = "/rover/status",
  JOINT_STATES = "/rover/joint_states",
  IMU = "/rover/imu",
  BATTERY_STATE = "/rover/battery",
  LASER_SCAN = "/rover/scan",
  POSE = "/rover/pose",
  CONNECTION_HEALTH = "/rover/connection_health",

  // Sensor topics
  TEMPERATURE = "/rover/sensors/temperature",
  ACCELEROMETER = "/rover/sensors/accelerometer",
  HUMIDITY = "/rover/sensors/humidity",
  PRESSURE = "/rover/sensors/pressure",
  MAGNETOMETER = "/rover/sensors/magnetometer",
  GPS = "/rover/sensors/gps",
  GAS = "/rover/sensors/gas",

  // Publications (outgoing commands to rover)
  CMD_VEL = "/rover/cmd_vel",
  ARM_JOINT_COMMAND = "/rover/arm/joint_command",
  ARM_GRIPPER_COMMAND = "/rover/arm/gripper_command",
  EMERGENCY_STOP = "/rover/emergency_stop",
}

// ROS service names
export const ROS_SERVICES = {
  SET_DRIVE_MODE: "/rover/set_drive_mode",
  RESET_ODOMETRY: "/rover/reset_odometry",
};
