const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const { Server } = require('socket.io');

const dev = process.env.NODE_ENV !== 'production';
const hostname = '0.0.0.0';
const port = parseInt(process.env.PORT || '3000', 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const io = new Server(httpServer, {
    path: '/socket.io',
    cors: {
      origin: '*',
      methods: ['GET', 'POST'],
    },
  });

  global.__io = io;

  io.on('connection', (socket) => {
    socket.on('join-room', (code) => {
      if (!code) return;
      const room = String(code).trim().toUpperCase();
      socket.join(room);
    });

    socket.on('leave-room', (code) => {
      if (!code) return;
      const room = String(code).trim().toUpperCase();
      socket.leave(room);
    });

    socket.on('game-updated', ({ inviteCode, game }) => {
      if (!inviteCode || !game) return;
      const room = String(inviteCode).trim().toUpperCase();
      socket.to(room).emit('game-updated', game);
    });
  });

  httpServer.listen(port, hostname, () => {
    console.log(`> Chess-3D with Socket.IO ready on http://localhost:${port}`);
  });
});
