import { Server } from 'socket.io';

let ioInstance = null;

export function initSocket(httpServer, allowedOrigins = []) {
  ioInstance = new Server(httpServer, {
    cors: {
      origin: allowedOrigins,
      methods: ['GET', 'POST'],
      credentials: true,
    },
  });

  ioInstance.on('connection', (socket) => {
    socket.on('show:join', (showId) => {
      if (!showId || typeof showId !== 'string') return;
      socket.join(`show:${showId}`);
    });

    socket.on('show:leave', (showId) => {
      if (!showId || typeof showId !== 'string') return;
      socket.leave(`show:${showId}`);
    });
  });

  return ioInstance;
}

export function emitSeatUpdate(showId, payload) {
  if (!ioInstance || !showId) return;
  ioInstance.to(`show:${String(showId)}`).emit('seats:updated', {
    showId: String(showId),
    ...payload,
  });
}
