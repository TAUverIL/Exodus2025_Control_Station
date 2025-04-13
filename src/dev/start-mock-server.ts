#!/usr/bin/env node
import { MockROSServer } from "./MockROSServer";

// Parse command line arguments
const args = process.argv.slice(2);
const port = args.find((arg) => !arg.startsWith("--"))
  ? parseInt(args.find((arg) => !arg.startsWith("--")) || "9090", 10)
  : 9090;

console.log("Starting TAUver Mock ROS Bridge Server");
console.log("-------------------------------------------------");
console.log(`Port: ${port}`);
console.log("-------------------------------------------------");
console.log("Press Ctrl+C to stop the server");

// Start the server
const server = new MockROSServer(port);

// Handle graceful shutdown
process.on("SIGINT", () => {
  console.log("\nShutting down server...");
  server.stop();
  process.exit(0);
});

// Keep process alive
process.stdin.resume();
