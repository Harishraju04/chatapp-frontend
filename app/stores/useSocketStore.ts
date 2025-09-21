import { create } from "zustand";

type SocketState = {
  socket: WebSocket | null;
  setSocket: (socket: WebSocket) => void;
};

export const useSocketStore = create<SocketState>((set) => ({
  socket: null,
  setSocket: (socket) => set({ socket }),
}));
