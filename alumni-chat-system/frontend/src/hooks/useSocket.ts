import { Socket } from "socket.io-client";
import { useSocketContext } from "../context/SocketContext";


export const useSocket = (): Socket => {
  const socket = useSocketContext();
  if (!socket) {
    throw new Error("Socket is not initialized. Please wrap your component with SocketProvider.");
  }
  return socket;
};
