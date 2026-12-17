import { io, Socket, ManagerOptions, SocketOptions } from "socket.io-client";

type SocketEntry = {
  socket: Socket;
  refCount: number;
};

const sockets = new Map<string, SocketEntry>();

/**
 * Acquires a shared, reference-counted Socket.IO connection for the given URL.
 * Always pair with `releaseSocket(url)` in a `useEffect` cleanup function.
 */
export function acquireSocket(
  url: string,
  options?: Partial<ManagerOptions & SocketOptions>
): Socket {
  const existing = sockets.get(url);
  if (existing) {
    existing.refCount += 1;
    if (!existing.socket.connected) {
      existing.socket.connect();
    }
    return existing.socket;
  }

  const socket = io(url, {
    reconnectionAttempts: 5,
    reconnectionDelay: 2000,
    ...options,
  });

  sockets.set(url, { socket, refCount: 1 });
  return socket;
}

/**
 * Releases a reference to the shared Socket.IO connection for the given URL.
 * Disconnects and removes the socket only when no consumers remain.
 */
export function releaseSocket(url: string): void {
  const entry = sockets.get(url);
  if (!entry) return;

  entry.refCount -= 1;
  if (entry.refCount <= 0) {
    entry.socket.removeAllListeners();
    entry.socket.disconnect();
    sockets.delete(url);
  }
}
