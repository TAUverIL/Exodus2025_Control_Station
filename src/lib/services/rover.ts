import { rosService } from "./ros";
import {
  ArmGripperCommandMessage,
  ArmJointCommandMessage,
  BatteryStateMessage,
  EmptyMessage,
  ImuMessage,
  JointStateMessage,
  LaserScanMessage,
  PoseMessage,
  ROS_MESSAGE_TYPES,
  ROS_SERVICE_TYPES,
  ROS_SERVICES,
  ROS_TOPICS,
  RoverStatusMessage,
  SetDriveModeRequest,
  SetDriveModeResponse,
  TwistMessage,
} from "../types/ros";
import { toast } from "sonner";
import { useSensorsData } from "@/lib/store";

/**
 * Rover class - Singleton for interacting with the TAUver rover
 * Provides methods for controlling the rover and accessing sensor data
 */
class Rover {
  private static instance: Rover;

  // Latest sensor readings
  private roverStatus: RoverStatusMessage | null = null;
  private jointStates: JointStateMessage | null = null;
  private imuData: ImuMessage | null = null;
  private batteryState: BatteryStateMessage | null = null;
  private laserScan: LaserScanMessage | null = null;
  private poseData: PoseMessage | null = null;

  // Callback storage for data updates
  private statusCallbacks: ((status: RoverStatusMessage) => void)[] = [];
  private jointStateCallbacks: ((jointState: JointStateMessage) => void)[] = [];
  private imuCallbacks: ((imu: ImuMessage) => void)[] = [];
  private batteryCallbacks: ((battery: BatteryStateMessage) => void)[] = [];
  private laserScanCallbacks: ((scan: LaserScanMessage) => void)[] = [];
  private poseCallbacks: ((pose: PoseMessage) => void)[] = [];

  private constructor() {
    // Private constructor to enforce singleton pattern
  }

  /**
   * Get the singleton instance
   */
  public static getInstance(): Rover {
    if (!Rover.instance) {
      Rover.instance = new Rover();
    }
    return Rover.instance;
  }

  /**
   * Initialize the rover connection
   */
  public async init(rosUrl?: string): Promise<boolean> {
    try {
      const connected = await rosService.init(rosUrl);

      if (connected) {
        this.subscribeToTopics();
        this.subscribeSensorsTopics();

        // Listen for reconnection events
        window.addEventListener("ros-reconnected", () => {
          console.log("ROS reconnected, resubscribing to topics and sensors");
          this.subscribeToTopics();
          this.subscribeSensorsTopics();
        });
      }

      return connected;
    } catch (error) {
      console.error("Failed to initialize rover:", error);
      return false;
    }
  }

  /**
   * Subscribe to all required ROS topics
   */
  private subscribeToTopics(): void {
    // Rover status
    rosService.subscribe<RoverStatusMessage>(
      ROS_TOPICS.ROVER_STATUS,
      ROS_MESSAGE_TYPES.ROVER_STATUS,
      (message) => {
        this.roverStatus = message;
        this.statusCallbacks.forEach((callback) => callback(message));
      },
    );

    // Joint states
    rosService.subscribe<JointStateMessage>(
      ROS_TOPICS.JOINT_STATES,
      ROS_MESSAGE_TYPES.JOINT_STATE,
      (message) => {
        this.jointStates = message;
        this.jointStateCallbacks.forEach((callback) => callback(message));
      },
    );

    // IMU data
    rosService.subscribe<ImuMessage>(
      ROS_TOPICS.IMU,
      ROS_MESSAGE_TYPES.IMU,
      (message) => {
        this.imuData = message;
        this.imuCallbacks.forEach((callback) => callback(message));
      },
    );

    // Battery state
    rosService.subscribe<BatteryStateMessage>(
      ROS_TOPICS.BATTERY_STATE,
      ROS_MESSAGE_TYPES.BATTERY_STATE,
      (message) => {
        this.batteryState = message;
        this.batteryCallbacks.forEach((callback) => callback(message));
      },
    );

    // Laser scan
    rosService.subscribe<LaserScanMessage>(
      ROS_TOPICS.LASER_SCAN,
      ROS_MESSAGE_TYPES.LASER_SCAN,
      (message) => {
        this.laserScan = message;
        this.laserScanCallbacks.forEach((callback) => callback(message));
      },
    );

    rosService.subscribe<PoseMessage>(
      ROS_TOPICS.POSE,
      ROS_MESSAGE_TYPES.POSE,
      (message) => {
        this.poseData = message;
        this.poseCallbacks.forEach((callback) => callback(message));
      },
    );
  }

  // Map to keep track of active sensor topic subscriptions
  private sensorSubscriptions: Map<string, () => void> = new Map();

  /**
   * Subscribe to sensor topics and update the sensor store
   */
  private subscribeSensorsTopics(): void {
    // Get access to the sensor store
    import("../store/sensorsData").then(({ useSensorsData }) => {
      // Clear existing sensor subscriptions first to avoid duplicates
      this.sensorSubscriptions.forEach((unsubscribe) => unsubscribe());
      this.sensorSubscriptions.clear();

      // Subscribe to changes in the sensors configuration
      useSensorsData.subscribe((state) => {
        this.updateSensorSubscriptions(state.sensors);
      });

      // Initial setup
      this.updateSensorSubscriptions(useSensorsData.getState().sensors);
    });
  }

  /**
   * Update sensor topic subscriptions based on the current configuration
   */
  private updateSensorSubscriptions(sensors: any[]): void {
    if (!sensors) return;

    // Get all topics from current sensors
    const currentTopics = new Set(sensors.map((s) => s.topic));

    // Unsubscribe from topics that are no longer in the configuration
    for (const [topic, unsubscribe] of this.sensorSubscriptions.entries()) {
      if (!currentTopics.has(topic)) {
        unsubscribe();
        this.sensorSubscriptions.delete(topic);
        console.log(`Unsubscribed from sensor topic: ${topic}`);
      }
    }

    // Subscribe to new topics
    for (const sensor of sensors) {
      if (!this.sensorSubscriptions.has(sensor.topic)) {
        this.subscribeSensorTopic(sensor);
      }
    }
  }

  /**
   * Subscribe to an individual sensor topic
   */
  private subscribeSensorTopic(sensor: any): void {
    // Determine the message type based on the topic path or pattern
    let messageType = "std_msgs/Float32"; // Default

    if (sensor.topic.includes("/temperature")) {
      messageType = "std_msgs/Float32";
    } else if (sensor.topic.includes("/accelerometer")) {
      messageType = "geometry_msgs/Vector3";
    } else if (sensor.topic.includes("/humidity")) {
      messageType = "sensor_msgs/RelativeHumidity";
    } else if (sensor.topic.includes("/pressure")) {
      messageType = "sensor_msgs/FluidPressure";
    } else if (sensor.topic.includes("/gas")) {
      messageType = "tauver_msgs/GasReadings";
    } else if (sensor.topic.includes("/radiation")) {
      messageType = "sensor_msgs/Illuminance";
    } else if (sensor.topic.includes("/magnetometer")) {
      messageType = "sensor_msgs/MagneticField";
    } else if (sensor.topic.includes("/gps")) {
      messageType = "sensor_msgs/NavSatFix";
    }

    console.log(
      `Subscribing to sensor topic: ${sensor.topic} with type: ${messageType}`,
    );

    // Subscribe to the topic
    const unsubscribe = rosService.subscribe(
      sensor.topic,
      messageType,
      (message: any) => {
        const updateSensorValue = useSensorsData.getState().updateSensorValue;

        // Extract the value from the message based on the topic type
        let value: any;

        if (messageType === "std_msgs/Float32") {
          value = message.temperature || message.data;
        } else if (messageType === "geometry_msgs/Vector3") {
          value = { x: message.x, y: message.y, z: message.z };
        } else if (messageType === "sensor_msgs/RelativeHumidity") {
          value = message.relative_humidity;
        } else if (messageType === "sensor_msgs/FluidPressure") {
          value = message.fluid_pressure;
        } else if (messageType === "tauver_msgs/GasReadings") {
          // For gas, we might want different gas types
          if (sensor.name.toLowerCase().includes("co2")) {
            value = message.co2;
          } else if (sensor.name.toLowerCase().includes("o2")) {
            value = message.o2;
          } else {
            value = message.co2; // Default to CO2
          }
        } else if (messageType === "sensor_msgs/Illuminance") {
          value = message.radiation_level || message.illuminance;
        } else if (messageType === "sensor_msgs/MagneticField") {
          value = message.magnetic_field || { x: 0, y: 0, z: 0 };
        } else if (messageType === "sensor_msgs/NavSatFix") {
          value = {
            lat: message.latitude,
            lon: message.longitude,
            alt: message.altitude,
          };
        } else {
          // For unknown types, try to extract some common fields
          value = message.data || message.value || message;
        }

        // Update the sensor value in the store
        updateSensorValue(sensor.id, value);
      },
    );

    // Store the unsubscribe function
    this.sensorSubscriptions.set(sensor.topic, unsubscribe);
  }

  /**
   * Drive the rover using velocity commands
   */
  public drive(linear: number, angular: number): void {
    const twist: TwistMessage = {
      linear: { x: linear, y: 0, z: 0 },
      angular: { x: 0, y: 0, z: angular },
    };

    rosService.publish<TwistMessage>(
      ROS_TOPICS.CMD_VEL,
      ROS_MESSAGE_TYPES.TWIST,
      twist,
    );
  }

  /**
   * Stop the rover by sending zero velocity
   */
  public stop(): void {
    this.drive(0, 0);
  }

  /**
   * Emergency stop the rover
   */
  public emergencyStop(): void {
    rosService.publish<EmptyMessage>(
      ROS_TOPICS.EMERGENCY_STOP,
      ROS_MESSAGE_TYPES.EMPTY,
      {},
    );

    toast.warning("Emergency stop activated!");
  }

  /**
   * Set the rover's drive mode
   */
  public async setDriveMode(mode: "manual" | "autonomous") {
    const serviceClient = rosService.createServiceClient<
      SetDriveModeRequest,
      SetDriveModeResponse
    >(ROS_SERVICES.SET_DRIVE_MODE, ROS_SERVICE_TYPES.SET_DRIVE_MODE);

    toast.promise(serviceClient.call({ mode }), {
      loading: `Setting drive mode to ${mode}...`,
      success: `Drive mode set to ${mode}`,
      error: `Failed to set drive mode`,
    });
  }

  /**
   * Move a robot arm joint
   */
  public moveArmJoint(
    jointName: string,
    position: number,
    speed: number = 1.0,
  ): void {
    const command: ArmJointCommandMessage = {
      joint_name: jointName,
      position,
      speed,
    };

    rosService.publish<ArmJointCommandMessage>(
      ROS_TOPICS.ARM_JOINT_COMMAND,
      ROS_MESSAGE_TYPES.ARM_JOINT_COMMAND,
      command,
    );
  }

  /**
   * Control the gripper
   */
  public controlGripper(open: boolean, force: number = 1.0): void {
    const command: ArmGripperCommandMessage = {
      open,
      force,
    };

    rosService.publish<ArmGripperCommandMessage>(
      ROS_TOPICS.ARM_GRIPPER_COMMAND,
      ROS_MESSAGE_TYPES.ARM_GRIPPER_COMMAND,
      command,
    );
  }

  /**
   * Reset the rover's odometry
   */
  public async resetOdometry(): Promise<boolean> {
    try {
      const serviceClient = rosService.createServiceClient<{}, any>(
        ROS_SERVICES.RESET_ODOMETRY,
        ROS_SERVICE_TYPES.EMPTY,
      );

      await serviceClient.call({});
      toast.success("Odometry reset");
      return true;
    } catch (error) {
      console.error("Error resetting odometry:", error);
      toast.error("Failed to reset odometry");
      return false;
    }
  }

  // Status update subscriptions

  /**
   * Subscribe to rover status updates
   */
  public onStatusUpdate(
    callback: (status: RoverStatusMessage) => void,
  ): () => void {
    this.statusCallbacks.push(callback);

    // If we already have data, call the callback immediately
    if (this.roverStatus) {
      callback(this.roverStatus);
    }

    // Return unsubscribe function
    return () => {
      this.statusCallbacks = this.statusCallbacks.filter(
        (cb) => cb !== callback,
      );
    };
  }

  /**
   * Subscribe to joint state updates
   */
  public onJointStateUpdate(
    callback: (jointState: JointStateMessage) => void,
  ): () => void {
    this.jointStateCallbacks.push(callback);

    if (this.jointStates) {
      callback(this.jointStates);
    }

    return () => {
      this.jointStateCallbacks = this.jointStateCallbacks.filter(
        (cb) => cb !== callback,
      );
    };
  }

  /**
   * Subscribe to IMU updates
   */
  public onImuUpdate(callback: (imu: ImuMessage) => void): () => void {
    this.imuCallbacks.push(callback);

    if (this.imuData) {
      callback(this.imuData);
    }

    return () => {
      this.imuCallbacks = this.imuCallbacks.filter((cb) => cb !== callback);
    };
  }

  /**
   * Subscribe to battery state updates
   */
  public onBatteryUpdate(
    callback: (battery: BatteryStateMessage) => void,
  ): () => void {
    this.batteryCallbacks.push(callback);

    if (this.batteryState) {
      callback(this.batteryState);
    }

    return () => {
      this.batteryCallbacks = this.batteryCallbacks.filter(
        (cb) => cb !== callback,
      );
    };
  }

  /**
   * Subscribe to laser scan updates
   */
  public onLaserScanUpdate(
    callback: (scan: LaserScanMessage) => void,
  ): () => void {
    this.laserScanCallbacks.push(callback);

    if (this.laserScan) {
      callback(this.laserScan);
    }

    return () => {
      this.laserScanCallbacks = this.laserScanCallbacks.filter(
        (cb) => cb !== callback,
      );
    };
  }

  // Getter methods for last known sensor values

  /**
   * Get the latest rover status
   */
  public getRoverStatus(): RoverStatusMessage | null {
    return this.roverStatus;
  }

  /**
   * Get the latest joint states
   */
  public getJointStates(): JointStateMessage | null {
    return this.jointStates;
  }

  /**
   * Get the latest IMU data
   */
  public getImuData(): ImuMessage | null {
    return this.imuData;
  }

  /**
   * Get the latest battery state
   */
  public getBatteryState(): BatteryStateMessage | null {
    return this.batteryState;
  }

  /**
   * Get the latest laser scan
   */
  public getLaserScan(): LaserScanMessage | null {
    return this.laserScan;
  }

  /**
   * Get the pose data
   */
  public getPose(): PoseMessage | null {
    return this.poseData;
  }

  /**
   * Get the connection status
   */
  public getConnectionStatus(): "connected" | "disconnected" | "error" {
    return rosService.getConnectionStatus();
  }

  /**
   * Disconnect from the rover
   */
  public disconnect(): void {
    // Clear all sensor subscriptions
    this.sensorSubscriptions.forEach((unsubscribe) => unsubscribe());
    this.sensorSubscriptions.clear();

    // Disconnect from ROS service
    rosService.disconnect();
  }
}

export const rover = Rover.getInstance();
