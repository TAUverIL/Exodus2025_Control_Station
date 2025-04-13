import {
  LucideLoaderCircle,
  LucidePlug,
  LucideUnplug,
  LucideWifi,
  LucideX,
} from "lucide-react";
import { Button } from "@/components/ui/button.tsx";
import { useEffect, useState } from "react";
import { motion } from "motion/react";
import { toast } from "sonner";
import { useROSConnection } from "@/lib/hooks/useROSConnection";
import {
  initializeRoverStatusListeners,
  useRoverStatus,
} from "@/lib/store/roverStatus";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { StatusDot } from "@/components/ui/status-dot.tsx";
import { STATUS } from "@/lib/constants.ts";
import { useRover } from "@/lib/hooks/useRover.ts";

const TestConnectionButton = () => {
  const {
    testConnection,
    disconnect,
    isConnecting,
    connectionUrl,
    connectionStatus,
    setConnectionUrl,
  } = useROSConnection();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [localUrl, setLocalUrl] = useState(connectionUrl);
  const { isConnected } = useRover();
  const { setIsConnected } = useRoverStatus();

  // Initialize listeners for ROS data
  useEffect(() => {
    initializeRoverStatusListeners();
  }, []);

  useEffect(() => {
    // Set the local URL to the current connection URL
    setConnectionUrl(localUrl);
  }, [localUrl, setConnectionUrl]);

  // Update connected state in rover status store
  useEffect(() => {
    setIsConnected(connectionStatus === "connected");
  }, [connectionStatus, setIsConnected]);

  const handleTestConnection = async () => {
    await testConnection();
  };

  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setLocalUrl(e.target.value);
  };

  const isError = connectionStatus === "error";
  const localIsConnected = isConnected || connectionStatus === "connected";

  return (
    <motion.div layout>
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogTrigger asChild>
          <Button
            className={"overflow-hidden"}
            variant={isError ? "destructive" : "main"}
            disabled={isConnecting}
          >
            <motion.div
              className={
                "flex flex-row items-center gap-2 transition-[margin,padding]"
              }
              layout
              transition={{
                type: "spring",
                visualDuration: 0.4,
                bounce: 0.3,
              }}
              initial={{ y: 2, opacity: 0, filter: "blur(2px)" }}
              animate={{ y: 0, opacity: 1, filter: "blur(0px)" }}
              exit={{ y: 2, opacity: 0, filter: "blur(2px)" }}
              key={
                localIsConnected
                  ? "connected"
                  : isConnecting
                    ? "loading"
                    : isError
                      ? "error"
                      : "disconnected"
              }
            >
              {localIsConnected ? (
                <StatusDot status={STATUS.ONLINE} className={"scale-75"} />
              ) : isConnecting ? (
                <LucideLoaderCircle className={"animate-spin"} />
              ) : isError ? (
                <LucideX />
              ) : (
                <LucideWifi />
              )}
              {isConnecting
                ? "Connecting..."
                : localIsConnected
                  ? "Connected"
                  : isError
                    ? "Connection Error"
                    : "Connect"}
            </motion.div>
          </Button>
        </DialogTrigger>

        <DialogContent>
          <DialogHeader>
            <DialogTitle>Connect to ROS</DialogTitle>
            <DialogDescription>
              Enter the WebSocket URL for the ROS bridge server.
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-3 items-center gap-4">
              <Input
                id="ros-url"
                value={localUrl}
                onChange={handleUrlChange}
                placeholder="ws://localhost:9090"
                className="col-span-3"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button
                onClick={() => handleTestConnection()}
                disabled={isConnecting}
              >
                {isConnecting ? (
                  <>
                    <LucideLoaderCircle className="mr-2 h-4 w-4 animate-spin" />
                    Connecting...
                  </>
                ) : (
                  <>
                    <LucidePlug />
                    {isConnected ? "Reconnect" : "Connect"}
                  </>
                )}
              </Button>
              {connectionStatus === "connected" && (
                <Button
                  variant="destructive"
                  onClick={() => {
                    disconnect();
                    setDialogOpen(false);
                    toast.success("Disconnected from ROS server");
                  }}
                >
                  <LucideUnplug />
                  Disconnect
                </Button>
              )}
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </motion.div>
  );
};

export default TestConnectionButton;
