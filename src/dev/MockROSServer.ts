import { WebSocket, WebSocketServer } from "ws";
import {
  AnyMessage,
  ArmGripperCommandMessage,
  ArmJointCommandMessage,
  Message,
  ROS_TOPICS,
  TwistMessage,
} from "../lib/types/ros";

/**
 * Mock WebSocket server that simulates ROS bridge server
 * Used for development and testing without an actual ROS system
 */
export class MockROSServer {
  private wss: WebSocketServer;
  private clients: Set<WebSocket> = new Set();
  private publishIntervals: Map<string, NodeJS.Timeout> = new Map();
  private port: number;

  // Track the current gripper state
  private gripperState: boolean = false; // false = closed, true = open

  // Track the drive mode state
  private driveMode: string = "manual"; // 'manual' or 'autonomous'

  // Track connection health metrics
  private connectionStrength: number = 100; // percentage value
  private packetLoss: number = 0; // percentage value
  private latency: number = 20; // ms

  constructor(port: number = 9090) {
    this.port = port;
    this.wss = new WebSocketServer({ port });

    this.setupServer();
    this.startMockPublishers();

    console.log(`[MockROSServer] Server started on port ${port}`);
  }

  private setupServer() {
    this.wss.on("connection", (ws) => {
      console.log("[MockROSServer] Client connected");
      this.clients.add(ws);

      // Handle initial connection message
      ws.on("message", (message) => {
        try {
          const parsedMessage = JSON.parse(message.toString());
          this.handleIncomingMessage(ws, parsedMessage);
        } catch (error) {
          console.error("[MockROSServer] Error parsing message:", error);
        }
      });

      // Handle client disconnect
      ws.on("close", () => {
        console.log("[MockROSServer] Client disconnected");
        this.clients.delete(ws);
      });

      // Send initial connection success to client
      ws.send(JSON.stringify({ op: "set_level", level: "info" }));
    });

    this.wss.on("error", (error) => {
      console.error("[MockROSServer] Server error:", error);
    });
  }

  private handleIncomingMessage(ws: WebSocket, message: Message) {
    const { op } = message;

    switch (op) {
      case "advertise":
        console.log(
          `[MockROSServer] Client advertised topic: ${message.topic}`,
        );
        ws.send(
          JSON.stringify({
            op: "status",
            id: message.id,
            status: { level: "info", msg: "Advertising topic" },
          }),
        );
        break;

      case "subscribe":
        console.log(
          `[MockROSServer] Client subscribed to topic: ${message.topic}`,
        );
        ws.send(
          JSON.stringify({
            op: "status",
            id: message.id,
            status: { level: "info", msg: "Subscribed to topic" },
          }),
        );
        break;

      case "publish":
        console.log(
          `[MockROSServer] Client published to topic: ${message.topic}`,
        );
        this.handlePublishedMessage(message as AnyMessage);
        break;

      case "call_service":
        console.log(
          `[MockROSServer] Client called service: ${message.service}`,
        );
        this.handleServiceCall(ws, message);
        break;

      default:
        console.log(`[MockROSServer] Received unhandled operation: ${op}`);
    }
  }

  private handlePublishedMessage(message: AnyMessage) {
    // Handle specific command topics
    switch (message.topic) {
      case ROS_TOPICS.CMD_VEL: {
        const { linear, angular } = message.msg as TwistMessage;
        console.log(
          `[MockROSServer] Rover drive command - Linear: ${linear.x}, Angular: ${angular.z}`,
        );
        break;
      }

      case ROS_TOPICS.ARM_JOINT_COMMAND: {
        const { joint_name, position, speed } =
          message.msg as ArmJointCommandMessage;
        console.log(
          `[MockROSServer] Arm joint command - Joint: ${joint_name}, Position: ${position}, Speed: ${speed}`,
        );
        break;
      }

      case ROS_TOPICS.ARM_GRIPPER_COMMAND: {
        const { open, force } = message.msg as ArmGripperCommandMessage;
        this.gripperState = open; // Update gripper state based on command
        console.log(
          `[MockROSServer] Gripper command - Open: ${open}, Force: ${force}`,
        );
        break;
      }

      case ROS_TOPICS.EMERGENCY_STOP:
        console.log(`[MockROSServer] EMERGENCY STOP ACTIVATED`);
        break;
    }
  }

  private handleServiceCall(ws: WebSocket, message: Message) {
    // Mock service responses
    const { service, id } = message;

    switch (service) {
      case "/rover/set_drive_mode":
        {
          const mode = message.args.mode;
          this.driveMode = mode; // Update drive mode based on client command
          console.log(`[MockROSServer] Set drive mode to: ${mode}`);

          // Send response
          ws.send(
            JSON.stringify({
              op: "service_response",
              service,
              id,
              result: true,
              values: {
                success: true,
                message: `Drive mode set to ${mode}`,
              },
            }),
          );
        }
        break;

      case "/rover/reset_odometry":
        console.log(`[MockROSServer] Reset odometry requested`);

        // Send response
        ws.send(
          JSON.stringify({
            op: "service_response",
            service,
            id,
            result: true,
            values: {
              success: true,
              message: "Odometry reset successfully",
            },
          }),
        );
        break;

      default:
        console.log(`[MockROSServer] Unknown service: ${service}`);

        ws.send(
          JSON.stringify({
            op: "service_response",
            service,
            id,
            result: false,
            values: {
              success: false,
              message: "Unknown service",
            },
          }),
        );
    }
  }

  private simulateConnectionQuality() {
    // Simulates variable connection quality
    // Randomizes connection metrics to provide realistic simulation

    // Randomly vary connection strength (60-100%)
    this.connectionStrength = Math.max(
      60,
      100 - Math.floor(Math.random() * 40),
    );

    // Packet loss correlates inversely with connection strength (0-30%)
    this.packetLoss = Math.min(
      30,
      Math.max(
        0,
        Math.floor((100 - this.connectionStrength) * 0.7 + Math.random() * 5),
      ),
    );

    // Latency inversely correlates with connection strength (20-300ms)
    this.latency = Math.floor(
      20 + (100 - this.connectionStrength) * 3 + Math.random() * 30,
    );
  }

  private startMockPublishers() {
    // Simulate connection quality variations every 2-5 seconds
    setInterval(
      () => this.simulateConnectionQuality(),
      2000 + Math.random() * 3000,
    );

    // Send connection health data
    this.createMockPublisher(
      ROS_TOPICS.CONNECTION_HEALTH,
      () => ({
        header: this.createHeader(),
        connection_strength: this.connectionStrength,
        packet_loss: this.packetLoss,
        latency: this.latency,
      }),
      500,
    );

    // Send fake rover status data periodically
    this.createMockPublisher(ROS_TOPICS.ROVER_STATUS, () => ({
      battery_level: 82,
      is_charging: false,
      drive_mode: this.driveMode, // Use the tracked drive mode state
      arm_attached: true,
      temperature: 25 + Math.round(Math.random() * 10),
      cpu_usage: 20 + Math.round(Math.random() * 30),
      memory_usage: 40 + Math.round(Math.random() * 20),
      disk_usage: 50 + Math.round(Math.random() * 10),
    }));

    // Send fake battery data
    this.createMockPublisher(ROS_TOPICS.BATTERY_STATE, () => ({
      header: this.createHeader(),
      voltage: 4.5 + Math.random(),
      current: 2 + Math.random() * 3,
      charge: 5.2,
      capacity: 10.4,
      design_capacity: 12.0,
      percentage: 0.82,
      power_supply_status: 1,
      power_supply_health: 1,
      power_supply_technology: 2,
      present: true,
      cell_voltage: [3.8, 3.9, 3.85, 3.75],
      cell_temperature: [25, 26, 25, 26],
      location: "main_battery",
      serial_number: "TAU0001",
    }));

    // Send fake IMU data
    this.createMockPublisher(ROS_TOPICS.IMU, () => ({
      header: this.createHeader(),
      orientation: {
        x: Math.sin(Date.now() / 10000) * 0.1,
        y: Math.cos(Date.now() / 8000) * 0.1,
        z: Math.sin(Date.now() / 6000) * 0.05,
        w: 0.98,
      },
      orientation_covariance: new Array(9).fill(0),
      angular_velocity: {
        x: (Math.random() - 0.5) * 0.1,
        y: (Math.random() - 0.5) * 0.1,
        z: (Math.random() - 0.5) * 0.1,
      },
      angular_velocity_covariance: new Array(9).fill(0),
      linear_acceleration: {
        x: (Math.random() - 0.5) * 0.5,
        y: (Math.random() - 0.5) * 0.5,
        z: 9.8 + (Math.random() - 0.5) * 0.2,
      },
      linear_acceleration_covariance: new Array(9).fill(0),
    }));

    // Send fake joint state data
    this.createMockPublisher(ROS_TOPICS.JOINT_STATES, () => {
      // Get current gripper position from the boolean state
      // For joint positions, we're using a value of 0.8 for open, 0.1 for closed
      const gripperPosition = this.gripperState ? 0.8 : 0.1;

      return {
        header: this.createHeader(),
        name: ["shoulder_pan", "shoulder_lift", "elbow", "wrist", "gripper"],
        position: [
          Math.sin(Date.now() / 5000) * 0.5,
          Math.cos(Date.now() / 7000) * 0.5,
          Math.sin(Date.now() / 9000) * 0.5,
          Math.cos(Date.now() / 11000) * 0.5,
          gripperPosition, // Use our tracked boolean state
        ],
        velocity: [0, 0, 0, 0, 0],
        effort: [0, 0, 0, 0, 0],
      };
    });

    // Send fake laser scan data
    this.createMockPublisher(ROS_TOPICS.LASER_SCAN, () => {
      const ranges = [];
      for (let i = 0; i < 360; i++) {
        // Create some random obstacles
        const base = 5 + Math.random() * 2;
        // Add some "obstacles" at certain angles
        const obstacle =
          (i > 50 && i < 70) || (i > 180 && i < 200) ? 1 + Math.random() : base;
        ranges.push(obstacle);
      }

      return {
        header: this.createHeader(),
        angle_min: 0,
        angle_max: Math.PI * 2,
        angle_increment: (Math.PI * 2) / 360,
        time_increment: 0.1,
        scan_time: 0.1,
        range_min: 0.1,
        range_max: 10.0,
        ranges,
        intensities: new Array(360).fill(100),
      };
    });

    // Send fake temperature data
    this.createMockPublisher(
      ROS_TOPICS.TEMPERATURE,
      () => {
        // Occasionally generate error messages (2% chance)
        if (Math.random() < 0.02) {
          return {
            header: this.createHeader(),
            temperature: -999, // Error value
            variance: 0.1,
            error: "Temperature sensor reading error",
            status: "fail",
          };
        }

        return {
          header: this.createHeader(),
          temperature: 20 + Math.random() * 15, // 20-35°C
          variance: 0.1,
        };
      },
      2000,
    );

    // Send fake accelerometer data
    this.createMockPublisher(
      ROS_TOPICS.ACCELEROMETER,
      () => ({
        header: this.createHeader(),
        x: (Math.random() - 0.5) * 2,
        y: (Math.random() - 0.5) * 2,
        z: 9.8 + (Math.random() - 0.5),
      }),
      500,
    );

    // Send fake humidity data
    this.createMockPublisher(
      ROS_TOPICS.HUMIDITY,
      () => ({
        header: this.createHeader(),
        relative_humidity: 20 + Math.random() * 20, // 20-40%
        variance: 0.5,
      }),
      3000,
    );

    // Send fake pressure data
    this.createMockPublisher(
      ROS_TOPICS.PRESSURE,
      () => ({
        header: this.createHeader(),
        fluid_pressure: 950 + Math.random() * 50, // 950-1000 hPa
        variance: 1.0,
      }),
      3000,
    );

    // Send fake magnetometer data
    this.createMockPublisher(
      ROS_TOPICS.MAGNETOMETER,
      () => ({
        header: this.createHeader(),
        magnetic_field: {
          x: (Math.random() - 0.5) * 100,
          y: (Math.random() - 0.5) * 100,
          z: (Math.random() - 0.5) * 100,
        },
        magnetic_field_covariance: new Array(9).fill(0),
      }),
      1000,
    );

    // Send fake GPS data
    this.createMockPublisher(
      ROS_TOPICS.GPS,
      () => ({
        header: this.createHeader(),
        latitude: 50.066225 + (Math.random() - 0.5) * 0.00001,
        longitude: 19.913316 + (Math.random() - 0.5) * 0.000005,
        altitude: -2.5 + Math.random(),
        position_covariance: new Array(9).fill(0),
        position_covariance_type: 0,
      }),
      5000,
    );

    // Send fake gas sensor data
    this.createMockPublisher(
      ROS_TOPICS.GAS,
      () => ({
        header: this.createHeader(),
        co2: 400 + Math.random() * 100, // 400-500 ppm
        o2: 20 + Math.random(), // 20-21%
        ch4: 1 + Math.random() * 0.5, // 1-1.5 ppm
        h2s: 0.1 + Math.random() * 0.2, // 0.1-0.3 ppm
      }),
      5000,
    );
  }

  private createMockPublisher(
    topic: string,
    dataGenerator: () => unknown,
    interval: number = 1000,
  ) {
    const intervalId = setInterval(() => {
      if (this.clients.size === 0) return;

      const data = dataGenerator();
      const message = {
        op: "publish",
        topic,
        msg: data,
      };

      // Send to all connected clients
      this.clients.forEach((client) => {
        if (client.readyState === 1) {
          // OPEN
          client.send(JSON.stringify(message));
        }
      });
    }, interval);

    this.publishIntervals.set(topic, intervalId);
  }

  private createHeader() {
    return {
      seq: Math.floor(Math.random() * 1000),
      stamp: {
        secs: Math.floor(Date.now() / 1000),
        nsecs: (Date.now() % 1000) * 1000000,
      },
      frame_id: "base_link",
    };
  }

  public stop() {
    // Clear all publisher intervals
    this.publishIntervals.forEach((interval) => clearInterval(interval));
    this.publishIntervals.clear();

    // Close server
    this.wss.close();
    console.log(`[MockROSServer] Server stopped on port ${this.port}`);
  }
}

// Start the server when this file is executed directly (ES module version)
// This replaces the CommonJS require.main === module check
const isMainModule = import.meta.url === `file://${process.argv[1]}`;
if (isMainModule) {
  const mockServer = new MockROSServer();
  process.on("SIGINT", () => {
    mockServer.stop();
    process.exit();
  });
}

export default MockROSServer;
