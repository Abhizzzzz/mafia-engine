const { Server } = require('socket.io');
const { createServer } = require('http');
const Client = require('socket.io-client');

describe('Socket.IO', () => {
  let io, serverSocket, clientSocket, httpServer;

  beforeAll((done) => {
    httpServer = createServer();
    io = new Server(httpServer);
    
    httpServer.listen(() => {
      const port = httpServer.address().port;
      clientSocket = new Client(`http://localhost:${port}`);
      
      io.on('connection', (socket) => {
        serverSocket = socket;
      });
      
      clientSocket.on('connect', done);
    });
  });

  afterAll(() => {
    io.close();
    clientSocket.close();
    httpServer.close();
  });

  test('should communicate', (done) => {
    clientSocket.on('hello', (arg) => {
      expect(arg).toBe('world');
      done();
    });
    
    serverSocket.emit('hello', 'world');
  });

  test('should handle message event', (done) => {
    const testMessage = { text: 'Hello, Socket.IO!' };
    
    clientSocket.on('message', (data) => {
      expect(data).toEqual(testMessage);
      done();
    });
    
    serverSocket.emit('message', testMessage);
  });
});

