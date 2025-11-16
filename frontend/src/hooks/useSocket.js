import { useEffect, useRef, useState } from 'react';
import io from 'socket.io-client';

export const useSocket = (boardId) => {
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const socketRef = useRef(null);

  useEffect(() => {
    if (!boardId) return;

    // Create socket connection
    socketRef.current = io('http://localhost:5000', {
      transports: ['websocket', 'polling'], // Fallback transport
      reconnection: true,
      reconnectionAttempts: 5,
      reconnectionDelay: 1000,
      timeout: 20000
    });

    const socketInstance = socketRef.current;

    socketInstance.on('connect', () => {
      console.log('✅ Connected to WebSocket server');
      setIsConnected(true);
      socketInstance.emit('join-board', boardId);
    });

    socketInstance.on('disconnect', (reason) => {
      console.log('❌ Disconnected from WebSocket server:', reason);
      setIsConnected(false);
    });

    socketInstance.on('reconnect', (attempt) => {
      console.log(`🔄 Reconnected after ${attempt} attempts`);
      setIsConnected(true);
      socketInstance.emit('join-board', boardId);
    });

    socketInstance.on('reconnect_error', (error) => {
      console.log('❌ Reconnection error:', error);
    });

    socketInstance.on('reconnect_failed', () => {
      console.log('💥 Failed to reconnect');
    });

    setSocket(socketInstance);

    // Cleanup function
    return () => {
      if (socketInstance) {
        console.log('🧹 Cleaning up socket connection');
        socketInstance.disconnect();
      }
    };
  }, [boardId]);

  return { socket, isConnected };
};