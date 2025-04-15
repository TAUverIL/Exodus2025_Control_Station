import { useCallback, useEffect, useState } from "react";
import { rover } from "../services/rover";
import {
  ConnectionHealthMessage,
  ROS_MESSAGE_TYPES,
  ROS_TOPICS,
} from "../types/ros";
import { rosService } from "../services/ros";

/**
 * Hook for testing and managing the ROS connection
 * Provides connection status and methods to connect/disconnect
 */
export function useROSConnection() {
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionUrl, setConnectionUrl] = useState("ws://localhost:9090");
  const [connectionHealth, setConnectionHealth] = useState<{
    strength: number;
    packetLoss: number;
    latency: number;
  }>({
    strength: 100,
    packetLoss: 0,
    latency: 0,
  });

  // Subscribe to connection health updates from ROS
  useEffect(() => {
    if (rover.getConnectionStatus() === "connected") {
      const unsubscribe = rosService.subscribe<ConnectionHealthMessage>(
        ROS_TOPICS.CONNECTION_HEALTH,
        ROS_MESSAGE_TYPES.CONNECTION_HEALTH,
        (message) => {
          setConnectionHealth({
            strength: message.connection_strength,
            packetLoss: message.packet_loss,
            latency: message.latency,
          });
        },
      );

      return () => {
        unsubscribe();
      };
    }
  }, [connectionUrl]);

  const testConnection = useCallback(async (url?: string) => {
    if (url) {
      setConnectionUrl(url);
    }

    setIsConnecting(true);

    try {
      const connectionUrl = url || "ws://localhost:9090";
      const isConnected = await rover.init(connectionUrl);
      setIsConnecting(false);
      return isConnected;
    } catch (error) {
      console.error("Connection test failed:", error);
      setIsConnecting(false);
      return false;
    }
  }, []);

  const disconnect = useCallback(() => {
    rover.disconnect();
  }, []);

  const reconnect = useCallback(async () => {
    rover.disconnect();
    await testConnection();
  }, [testConnection]);

  return {
    testConnection,
    disconnect,
    reconnect,
    isConnecting,
    connectionUrl,
    setConnectionUrl,
    connectionStatus: rover.getConnectionStatus(),
    connectionHealth,
  };
}
