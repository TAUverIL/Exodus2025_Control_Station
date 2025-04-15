import { useCallback, useState } from "react";
import { rover } from "../services/rover";

/**
 * Hook for testing and managing the ROS connection
 * Provides connection status and methods to connect/disconnect
 */
export function useROSConnection() {
  const [isConnecting, setIsConnecting] = useState(false);
  const [connectionUrl, setConnectionUrl] = useState("ws://localhost:9090");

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
  };
}
