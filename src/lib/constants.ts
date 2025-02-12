export enum STATUS {
  ONLINE = "online",
  ERROR = "error",
  OFFLINE = "offline",
}
export const statusMessages = {
  [STATUS.ONLINE]: "All Systems Operational",
  [STATUS.ERROR]: "An Error Occurred",
  [STATUS.OFFLINE]: "Rover is Offline",
};
