'use client';

import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { io, Socket } from 'socket.io-client';
import { useAuth } from './use-auth';

interface SocketContextType {
  socket: Socket | null;
  isConnected: boolean;
  connect: () => void;
  disconnect: () => void;
}

const SocketContext = createContext<SocketContextType | undefined>(undefined);

interface SocketProviderProps {
  children: ReactNode;
}

export function SocketProvider({ children }: SocketProviderProps) {
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  const { user, isAuthenticated } = useAuth();

  const connect = () => {
    if (socket?.connected) return;

    const newSocket = io(process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001', {
      auth: {
        token: user?.id, // In a real app, this would be a JWT token
      },
      transports: ['websocket', 'polling'],
      autoConnect: false,
    });

    newSocket.on('connect', () => {
      console.log('Socket connected');
      setIsConnected(true);
    });

    newSocket.on('disconnect', () => {
      console.log('Socket disconnected');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (error) => {
      console.error('Socket connection error:', error);
      setIsConnected(false);
    });

    newSocket.on('meeting:transcription', (data) => {
      console.log('Received transcription:', data);
      // Handle real-time transcription updates
    });

    newSocket.on('meeting:summary', (data) => {
      console.log('Received summary:', data);
      // Handle meeting summary updates
    });

    newSocket.on('meeting:action_items', (data) => {
      console.log('Received action items:', data);
      // Handle action item updates
    });

    newSocket.on('meeting:status', (data) => {
      console.log('Meeting status update:', data);
      // Handle meeting status changes
    });

    setSocket(newSocket);
    newSocket.connect();
  };

  const disconnect = () => {
    if (socket) {
      socket.disconnect();
      setSocket(null);
      setIsConnected(false);
    }
  };

  // Connect when user is authenticated
  useEffect(() => {
    if (isAuthenticated && user) {
      connect();
    } else {
      disconnect();
    }

    return () => {
      disconnect();
    };
  }, [isAuthenticated, user]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      disconnect();
    };
  }, []);

  const value: SocketContextType = {
    socket,
    isConnected,
    connect,
    disconnect,
  };

  return (
    <SocketContext.Provider value={value}>
      {children}
    </SocketContext.Provider>
  );
}

export function useSocket(): SocketContextType {
  const context = useContext(SocketContext);
  if (context === undefined) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context;
}

// Hook for joining a meeting room
export function useMeetingRoom(meetingId: string) {
  const { socket, isConnected } = useSocket();

  const joinRoom = () => {
    if (socket && isConnected) {
      socket.emit('meeting:join', { meetingId });
    }
  };

  const leaveRoom = () => {
    if (socket && isConnected) {
      socket.emit('meeting:leave', { meetingId });
    }
  };

  const sendTranscription = (text: string, speakerId?: string) => {
    if (socket && isConnected) {
      socket.emit('meeting:transcription', {
        meetingId,
        text,
        speakerId,
        timestamp: Date.now(),
      });
    }
  };

  const requestSummary = () => {
    if (socket && isConnected) {
      socket.emit('meeting:request_summary', { meetingId });
    }
  };

  return {
    joinRoom,
    leaveRoom,
    sendTranscription,
    requestSummary,
    isConnected,
  };
} 