export enum STATUS {
  ONLINE = "online",
  ERROR = "error",
  OFFLINE = "offline",
}
export const statusMessages = {
  [STATUS.ONLINE]: "Online",
  [STATUS.ERROR]: "Error",
  [STATUS.OFFLINE]: "Offline",
};
