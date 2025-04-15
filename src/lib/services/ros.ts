import ROSLIB from "roslib";
import { toast } from "sonner";
import { useNotifications } from "@/lib/store";

/**
 * ROS Service - Singleton service for managing ROS connections
 * Provides methods for connecting to ROS, publishing messages, and subscribing to topics
 */
class ROSService {
  private static instance: ROSService;
  private ros: ROSLIB.Ros | null = null;
  private connectionStatus: "connected" | "disconnected" | "error" =
    "disconnected";
  private subscribers: Map<string, ROSLIB.Topic> = new Map();
  private reconnectTimer: NodeJS.Timeout | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 0;

  // Configuration
  private config = {
    url: "ws://localhost:9090", // Default WebSocket URL
    reconnectInterval: 5000, // 5 seconds between reconnect attempts
  };

  private constructor() {
    // Private constructor to enforce singleton pattern
  }

  /**
   * Get the singleton instance
   */
  public static getInstance(): ROSService {
    if (!ROSService.instance) {
      ROSService.instance = new ROSService();
    }
    return ROSService.instance;
  }

  /**
   * Initialize ROS connection
   */
  public init(url?: string): Promise<boolean> {
    if (url) {
      this.config.url = url;
    }

    return this.connect();
  }

  /**
   * Set the ROS WebSocket URL
   */
  public setUrl(url: string): void {
    this.config.url = url;
  }

  /**
   * Connect to ROS
   */
  public connect(): Promise<boolean> {
    if (this.ros) {
      this.ros.close();
    }

    this.ros = new ROSLIB.Ros({
      url: this.config.url,
    });

    return new Promise((resolve) => {
      if (!this.ros) {
        this.connectionStatus = "error";
        resolve(false);
        return;
      }

      this.ros.on("connection", () => {
        console.log("Connected to ROS websocket server");
        this.connectionStatus = "connected";
        this.reconnectAttempts = 0;
        if (this.reconnectTimer) {
          clearTimeout(this.reconnectTimer);
          this.reconnectTimer = null;
        }
        toast.success("Connected to ROS");
        useNotifications
          .getState()
          .addNotification(
            "Connected to ROS server at " + this.config.url,
            "info",
          );
        resolve(true);
      });

      this.ros.on("error", (error) => {
        console.error("Error connecting to ROS websocket server:", error);
        this.connectionStatus = "error";
        this.startReconnectProcess();
        toast.error("Error connecting to ROS");
        useNotifications
          .getState()
          .addNotification(
            "Error connecting to ROS server: " + error.message,
            "critical",
          );
        resolve(false);
      });

      this.ros.on("close", () => {
        console.log("Connection to ROS websocket server closed");
        this.connectionStatus = "disconnected";
        this.startReconnectProcess();
        toast.warning("Disconnected from ROS");
        useNotifications
          .getState()
          .addNotification("Disconnected from ROS server", "warning");
        resolve(false);
      });
    });
  }

  /**
   * Start the reconnect process
   */
  private startReconnectProcess(): void {
    if (
      this.reconnectTimer ||
      this.reconnectAttempts >= this.maxReconnectAttempts
    ) {
      return;
    }

    this.reconnectTimer = setTimeout(() => {
      console.log(
        `Attempting to reconnect to ROS (${this.reconnectAttempts + 1}/${this.maxReconnectAttempts})`,
      );
      this.reconnectAttempts++;
      this.connect().then(() => {
        if (this.connectionStatus === "connected") {
          // Resubscribe to all topics
          this.resubscribeToTopics();
        }
      });
      this.reconnectTimer = null;
    }, this.config.reconnectInterval);
  }

  /**
   * Resubscribe to all topics
   */
  private resubscribeToTopics(): void {
    this.subscribers.forEach((topic, topicName) => {
      // @ts-expect-error: TypeScript doesn't know about the callbacks property
      const callbacks = topic.callbacks;
      // Create a new topic instance
      const newTopic = this.createTopic(topicName, topic.messageType);

      // Register all callbacks
      // @ts-expect-error: TypeScript doesn't know about the callbacks property
      callbacks.forEach((callback) => {
        newTopic.subscribe(callback);
      });

      // Replace the old topic in the map
      this.subscribers.set(topicName, newTopic);
    });

    // Trigger an event that the connection has been reestablished
    // This will allow other parts of the application to reinitialize their subscriptions
    console.log("Emitting reconnection event");
    const reconnectEvent = new CustomEvent("ros-reconnected");
    window.dispatchEvent(reconnectEvent);
  }

  /**
   * Disconnect from ROS
   */
  public disconnect(): void {
    if (this.ros) {
      this.ros.close();
      this.ros = null;
    }

    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    this.connectionStatus = "disconnected";
    this.subscribers.clear();
  }

  /**
   * Get the connection status
   */
  public getConnectionStatus(): "connected" | "disconnected" | "error" {
    return this.connectionStatus;
  }

  /**
   * Create a ROS topic instance
   */
  private createTopic(name: string, messageType: string): ROSLIB.Topic {
    if (!this.ros) {
      throw new Error("ROS connection not initialized");
    }

    return new ROSLIB.Topic({
      ros: this.ros,
      name,
      messageType,
    });
  }

  /**
   * Subscribe to a ROS topic
   */
  public subscribe<T>(
    topicName: string,
    messageType: string,
    callback: (message: T) => void,
  ): () => void {
    if (!this.ros) {
      throw new Error("ROS connection not initialized");
    }

    let topic: ROSLIB.Topic;

    if (this.subscribers.has(topicName)) {
      topic = this.subscribers.get(topicName)!;
    } else {
      topic = this.createTopic(topicName, messageType);
      this.subscribers.set(topicName, topic);

      // Log subscription to notifications
      useNotifications
        .getState()
        .addNotification(
          `Subscribed to topic: ${topicName} (${messageType})`,
          "info",
          topicName,
        );
    }

    // Create a wrapper callback that logs critical messages
    const wrappedCallback = (message: T) => {
      // Check if message contains error or warning keywords (simple heuristic)
      const messageStr = JSON.stringify(message);
      if (
        messageStr.toLowerCase().includes("error") ||
        messageStr.toLowerCase().includes("fail")
      ) {
        useNotifications
          .getState()
          .addNotification(
            `Critical message on ${topicName}: ${messageStr}`,
            "critical",
            topicName,
          );
        toast.error("Critical message received", {
          description: `On "${topicName}"`,
          richColors: true,
        });
      }

      // Call the original callback
      callback(message);
    };

    // @ts-expect-error: TypeScript doesn't know about the callbacks property
    topic.subscribe(wrappedCallback);

    // Return unsubscribe function
    return () => {
      // @ts-expect-error: TypeScript doesn't know about the callbacks property
      topic.unsubscribe(wrappedCallback);

      // If there are no more callbacks, remove the topic from the map and log
      // @ts-expect-error: TypeScript doesn't know about the callbacks property
      if (topic.callbacks?.length === 0) {
        this.subscribers.delete(topicName);
        useNotifications
          .getState()
          .addNotification(
            `Unsubscribed from topic: ${topicName}`,
            "info",
            topicName,
          );
      }
    };
  }

  /**
   * Publish a message to a ROS topic
   */
  public publish<T>(topicName: string, messageType: string, message: T): void {
    if (!this.ros) {
      throw new Error("ROS connection not initialized");
    }

    const topic = this.createTopic(topicName, messageType);
    const rosMessage = new ROSLIB.Message(message);

    topic.publish(rosMessage);

    // Log command messages (typically ones that control the rover)
    if (topicName.includes("cmd") || topicName.includes("command")) {
      useNotifications
        .getState()
        .addNotification(
          `Command sent to ${topicName}: ${JSON.stringify(message).substring(0, 100)}`,
          "info",
          topicName,
        );
    }
  }

  /**
   * Create a ROS service client
   */
  public createServiceClient<T, U>(
    serviceName: string,
    serviceType: string,
  ): {
    call: (request: T) => Promise<U>;
  } {
    if (!this.ros) {
      throw new Error("ROS connection not initialized");
    }

    const service = new ROSLIB.Service({
      ros: this.ros,
      name: serviceName,
      serviceType,
    });

    return {
      call: (request: T): Promise<U> => {
        return new Promise((resolve, reject) => {
          service.callService(
            new ROSLIB.ServiceRequest(request),
            (response: U) => {
              resolve(response);
            },
            (error) => {
              reject(error);
            },
          );
        });
      },
    };
  }
}

export const rosService = ROSService.getInstance();
