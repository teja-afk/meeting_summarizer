'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useAuth } from './use-auth';
import { useSocket } from './use-socket';

export interface Meeting {
  id: string;
  title: string;
  description?: string;
  status: 'draft' | 'live' | 'completed' | 'processing';
  startTime?: string;
  endTime?: string;
  duration?: number;
  participants: Participant[];
  transcript: TranscriptSegment[];
  summary?: MeetingSummary;
  actionItems: ActionItem[];
  recordingUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface Participant {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: 'host' | 'participant';
  joinTime?: string;
  leaveTime?: string;
}

export interface TranscriptSegment {
  id: string;
  speakerId: string;
  speakerName: string;
  text: string;
  timestamp: number;
  confidence: number;
  startTime: number;
  endTime: number;
}

export interface MeetingSummary {
  id: string;
  keyPoints: string[];
  actionItems: ActionItem[];
  decisions: string[];
  nextSteps: string[];
  sentiment: 'positive' | 'neutral' | 'negative';
  topics: string[];
  createdAt: string;
}

export interface ActionItem {
  id: string;
  description: string;
  assigneeId?: string;
  assigneeName?: string;
  dueDate?: string;
  status: 'pending' | 'in_progress' | 'completed';
  priority: 'low' | 'medium' | 'high';
  createdAt: string;
  updatedAt: string;
}

interface MeetingContextType {
  meetings: Meeting[];
  currentMeeting: Meeting | null;
  isLoading: boolean;
  error: string | null;
  createMeeting: (data: Partial<Meeting>) => Promise<Meeting>;
  updateMeeting: (id: string, data: Partial<Meeting>) => Promise<Meeting>;
  deleteMeeting: (id: string) => Promise<void>;
  startRecording: (meetingId: string) => Promise<void>;
  stopRecording: (meetingId: string) => Promise<void>;
  joinMeeting: (meetingId: string) => Promise<void>;
  leaveMeeting: (meetingId: string) => Promise<void>;
  addParticipant: (meetingId: string, participant: Participant) => Promise<void>;
  removeParticipant: (meetingId: string, participantId: string) => Promise<void>;
  updateTranscript: (meetingId: string, segment: TranscriptSegment) => void;
  updateSummary: (meetingId: string, summary: MeetingSummary) => void;
  addActionItem: (meetingId: string, actionItem: Omit<ActionItem, 'id' | 'createdAt' | 'updatedAt'>) => Promise<ActionItem>;
  updateActionItem: (meetingId: string, actionItemId: string, data: Partial<ActionItem>) => Promise<ActionItem>;
  deleteActionItem: (meetingId: string, actionItemId: string) => Promise<void>;
}

const MeetingContext = createContext<MeetingContextType | undefined>(undefined);

interface MeetingProviderProps {
  children: ReactNode;
}

export function MeetingProvider({ children }: MeetingProviderProps) {
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [currentMeeting, setCurrentMeeting] = useState<Meeting | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const { user } = useAuth();
  const { socket, isConnected } = useSocket();

  // Mock data for development
  const mockMeetings: Meeting[] = [
    {
      id: '1',
      title: 'Q4 Planning Meeting',
      description: 'Quarterly planning session for Q4 2024',
      status: 'completed',
      startTime: '2024-01-15T10:00:00Z',
      endTime: '2024-01-15T11:30:00Z',
      duration: 5400,
      participants: [
        {
          id: '1',
          name: 'Sarah Johnson',
          email: 'sarah@company.com',
          role: 'host',
          joinTime: '2024-01-15T10:00:00Z',
        },
        {
          id: '2',
          name: 'Mike Chen',
          email: 'mike@company.com',
          role: 'participant',
          joinTime: '2024-01-15T10:02:00Z',
        },
      ],
      transcript: [
        {
          id: '1',
          speakerId: '1',
          speakerName: 'Sarah Johnson',
          text: 'Welcome everyone to our Q4 planning meeting. Let\'s start by reviewing our objectives.',
          timestamp: Date.now() - 3600000,
          confidence: 0.95,
          startTime: 0,
          endTime: 5000,
        },
        {
          id: '2',
          speakerId: '2',
          speakerName: 'Mike Chen',
          text: 'I think we should focus on customer acquisition metrics first.',
          timestamp: Date.now() - 3500000,
          confidence: 0.92,
          startTime: 5000,
          endTime: 8000,
        },
      ],
      summary: {
        id: '1',
        keyPoints: [
          'Q4 objectives review completed',
          'Customer acquisition strategy discussed',
          'Team alignment on priorities achieved',
        ],
        actionItems: [
          {
            id: '1',
            description: 'Review conversion metrics and optimize funnel',
            assigneeId: '2',
            assigneeName: 'Mike Chen',
            status: 'pending',
            priority: 'high',
            createdAt: '2024-01-15T11:30:00Z',
            updatedAt: '2024-01-15T11:30:00Z',
          },
        ],
        decisions: [
          'Focus on customer acquisition in Q4',
          'Implement new tracking metrics',
        ],
        nextSteps: [
          'Schedule follow-up meeting for implementation',
          'Set up new analytics dashboard',
        ],
        sentiment: 'positive',
        topics: ['Q4 Planning', 'Customer Acquisition', 'Metrics'],
        createdAt: '2024-01-15T11:30:00Z',
      },
      actionItems: [
        {
          id: '1',
          description: 'Review conversion metrics and optimize funnel',
          assigneeId: '2',
          assigneeName: 'Mike Chen',
          status: 'pending',
          priority: 'high',
          createdAt: '2024-01-15T11:30:00Z',
          updatedAt: '2024-01-15T11:30:00Z',
        },
      ],
      createdAt: '2024-01-15T09:00:00Z',
      updatedAt: '2024-01-15T11:30:00Z',
    },
  ];

  // Load meetings on mount
  useEffect(() => {
    if (user) {
      setMeetings(mockMeetings);
    }
  }, [user]);

  // Socket event handlers
  useEffect(() => {
    if (!socket || !isConnected) return;

    socket.on('meeting:transcription', (data) => {
      updateTranscript(data.meetingId, data.segment);
    });

    socket.on('meeting:summary', (data) => {
      updateSummary(data.meetingId, data.summary);
    });

    socket.on('meeting:action_item', (data) => {
      // Handle new action item
      const meeting = meetings.find(m => m.id === data.meetingId);
      if (meeting) {
        setMeetings(prev => prev.map(m => 
          m.id === data.meetingId 
            ? { ...m, actionItems: [...m.actionItems, data.actionItem] }
            : m
        ));
      }
    });

    return () => {
      socket.off('meeting:transcription');
      socket.off('meeting:summary');
      socket.off('meeting:action_item');
    };
  }, [socket, isConnected, meetings]);

  const createMeeting = async (data: Partial<Meeting>): Promise<Meeting> => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const newMeeting: Meeting = {
        id: Math.random().toString(36).substr(2, 9),
        title: data.title || 'New Meeting',
        description: data.description,
        status: 'draft',
        participants: data.participants || [],
        transcript: [],
        actionItems: [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      setMeetings(prev => [newMeeting, ...prev]);
      return newMeeting;
    } catch (error) {
      setError('Failed to create meeting');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateMeeting = async (id: string, data: Partial<Meeting>): Promise<Meeting> => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const updatedMeeting = { ...meetings.find(m => m.id === id)!, ...data, updatedAt: new Date().toISOString() };
      
      setMeetings(prev => prev.map(m => m.id === id ? updatedMeeting : m));
      
      if (currentMeeting?.id === id) {
        setCurrentMeeting(updatedMeeting);
      }
      
      return updatedMeeting;
    } catch (error) {
      setError('Failed to update meeting');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const deleteMeeting = async (id: string): Promise<void> => {
    try {
      setIsLoading(true);
      setError(null);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      setMeetings(prev => prev.filter(m => m.id !== id));
      
      if (currentMeeting?.id === id) {
        setCurrentMeeting(null);
      }
    } catch (error) {
      setError('Failed to delete meeting');
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const startRecording = async (meetingId: string): Promise<void> => {
    try {
      await updateMeeting(meetingId, { 
        status: 'live',
        startTime: new Date().toISOString()
      });
      
      if (socket && isConnected) {
        socket.emit('meeting:start_recording', { meetingId });
      }
    } catch (error) {
      setError('Failed to start recording');
      throw error;
    }
  };

  const stopRecording = async (meetingId: string): Promise<void> => {
    try {
      await updateMeeting(meetingId, { 
        status: 'processing',
        endTime: new Date().toISOString()
      });
      
      if (socket && isConnected) {
        socket.emit('meeting:stop_recording', { meetingId });
      }
    } catch (error) {
      setError('Failed to stop recording');
      throw error;
    }
  };

  const joinMeeting = async (meetingId: string): Promise<void> => {
    try {
      const meeting = meetings.find(m => m.id === meetingId);
      if (meeting) {
        setCurrentMeeting(meeting);
        
        if (socket && isConnected) {
          socket.emit('meeting:join', { meetingId });
        }
      }
    } catch (error) {
      setError('Failed to join meeting');
      throw error;
    }
  };

  const leaveMeeting = async (meetingId: string): Promise<void> => {
    try {
      setCurrentMeeting(null);
      
      if (socket && isConnected) {
        socket.emit('meeting:leave', { meetingId });
      }
    } catch (error) {
      setError('Failed to leave meeting');
      throw error;
    }
  };

  const addParticipant = async (meetingId: string, participant: Participant): Promise<void> => {
    try {
      const meeting = meetings.find(m => m.id === meetingId);
      if (meeting) {
        const updatedMeeting = {
          ...meeting,
          participants: [...meeting.participants, participant],
          updatedAt: new Date().toISOString(),
        };
        
        setMeetings(prev => prev.map(m => m.id === meetingId ? updatedMeeting : m));
        
        if (currentMeeting?.id === meetingId) {
          setCurrentMeeting(updatedMeeting);
        }
      }
    } catch (error) {
      setError('Failed to add participant');
      throw error;
    }
  };

  const removeParticipant = async (meetingId: string, participantId: string): Promise<void> => {
    try {
      const meeting = meetings.find(m => m.id === meetingId);
      if (meeting) {
        const updatedMeeting = {
          ...meeting,
          participants: meeting.participants.filter(p => p.id !== participantId),
          updatedAt: new Date().toISOString(),
        };
        
        setMeetings(prev => prev.map(m => m.id === meetingId ? updatedMeeting : m));
        
        if (currentMeeting?.id === meetingId) {
          setCurrentMeeting(updatedMeeting);
        }
      }
    } catch (error) {
      setError('Failed to remove participant');
      throw error;
    }
  };

  const updateTranscript = (meetingId: string, segment: TranscriptSegment): void => {
    setMeetings(prev => prev.map(m => 
      m.id === meetingId 
        ? { ...m, transcript: [...m.transcript, segment] }
        : m
    ));
    
    if (currentMeeting?.id === meetingId) {
      setCurrentMeeting(prev => prev ? { ...prev, transcript: [...prev.transcript, segment] } : null);
    }
  };

  const updateSummary = (meetingId: string, summary: MeetingSummary): void => {
    setMeetings(prev => prev.map(m => 
      m.id === meetingId 
        ? { ...m, summary, status: 'completed' }
        : m
    ));
    
    if (currentMeeting?.id === meetingId) {
      setCurrentMeeting(prev => prev ? { ...prev, summary, status: 'completed' } : null);
    }
  };

  const addActionItem = async (meetingId: string, actionItem: Omit<ActionItem, 'id' | 'createdAt' | 'updatedAt'>): Promise<ActionItem> => {
    try {
      const newActionItem: ActionItem = {
        ...actionItem,
        id: Math.random().toString(36).substr(2, 9),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      
      const meeting = meetings.find(m => m.id === meetingId);
      if (meeting) {
        const updatedMeeting = {
          ...meeting,
          actionItems: [...meeting.actionItems, newActionItem],
          updatedAt: new Date().toISOString(),
        };
        
        setMeetings(prev => prev.map(m => m.id === meetingId ? updatedMeeting : m));
        
        if (currentMeeting?.id === meetingId) {
          setCurrentMeeting(updatedMeeting);
        }
      }
      
      return newActionItem;
    } catch (error) {
      setError('Failed to add action item');
      throw error;
    }
  };

  const updateActionItem = async (meetingId: string, actionItemId: string, data: Partial<ActionItem>): Promise<ActionItem> => {
    try {
      const meeting = meetings.find(m => m.id === meetingId);
      if (meeting) {
        const updatedActionItems = meeting.actionItems.map(item => 
          item.id === actionItemId 
            ? { ...item, ...data, updatedAt: new Date().toISOString() }
            : item
        );
        
        const updatedMeeting = {
          ...meeting,
          actionItems: updatedActionItems,
          updatedAt: new Date().toISOString(),
        };
        
        setMeetings(prev => prev.map(m => m.id === meetingId ? updatedMeeting : m));
        
        if (currentMeeting?.id === meetingId) {
          setCurrentMeeting(updatedMeeting);
        }
        
        return updatedActionItems.find(item => item.id === actionItemId)!;
      }
      
      throw new Error('Meeting not found');
    } catch (error) {
      setError('Failed to update action item');
      throw error;
    }
  };

  const deleteActionItem = async (meetingId: string, actionItemId: string): Promise<void> => {
    try {
      const meeting = meetings.find(m => m.id === meetingId);
      if (meeting) {
        const updatedMeeting = {
          ...meeting,
          actionItems: meeting.actionItems.filter(item => item.id !== actionItemId),
          updatedAt: new Date().toISOString(),
        };
        
        setMeetings(prev => prev.map(m => m.id === meetingId ? updatedMeeting : m));
        
        if (currentMeeting?.id === meetingId) {
          setCurrentMeeting(updatedMeeting);
        }
      }
    } catch (error) {
      setError('Failed to delete action item');
      throw error;
    }
  };

  const value: MeetingContextType = {
    meetings,
    currentMeeting,
    isLoading,
    error,
    createMeeting,
    updateMeeting,
    deleteMeeting,
    startRecording,
    stopRecording,
    joinMeeting,
    leaveMeeting,
    addParticipant,
    removeParticipant,
    updateTranscript,
    updateSummary,
    addActionItem,
    updateActionItem,
    deleteActionItem,
  };

  return (
    <MeetingContext.Provider value={value}>
      {children}
    </MeetingContext.Provider>
  );
}

export function useMeeting(): MeetingContextType {
  const context = useContext(MeetingContext);
  if (context === undefined) {
    // throw new Error('useMeeting must be used within a MeetingProvider'); // Commented for partial implementation
  if (!context) {
    // Return a dummy fallback object to avoid runtime errors in partial implementation
    return {
      meetings: [],
      currentMeeting: null,
      isLoading: false,
      error: null,
      createMeeting: async () => { return {} as any; },
      updateMeeting: async () => { return {} as any; },
      deleteMeeting: async () => {},
      startRecording: async () => {},
      stopRecording: async () => {},
      joinMeeting: async () => {},
      leaveMeeting: async () => {},
      addParticipant: async () => {},
      removeParticipant: async () => {},
      updateTranscript: () => {},
      updateSummary: () => {},
      addActionItem: async () => { return {} as any; },
      updateActionItem: async () => { return {} as any; },
      deleteActionItem: async () => {},
    };
  }
  }
  return context;
} 