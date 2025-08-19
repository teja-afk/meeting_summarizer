'use client';

import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Mic, 
  MicOff, 
  Square, 
  Play, 
  Pause, 
  Users, 
  MessageSquare,
  Clock,
  Settings
} from 'lucide-react';
import { io, Socket } from 'socket.io-client';

interface RealTimeMeetingProps {
  meetingId: string;
  onTranscriptUpdate?: (transcript: string) => void;
  onActionItemAdd?: (actionItem: any) => void;
}

interface Participant {
  id: string;
  name: string;
  email: string;
  joinedAt: string;
}

interface TranscriptEntry {
  id: string;
  speaker: string;
  text: string;
  timestamp: Date;
  confidence: number;
}

export default function RealTimeMeeting({ 
  meetingId, 
  onTranscriptUpdate, 
  onActionItemAdd 
}: RealTimeMeetingProps) {
  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptEntry[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [currentSpeaker, setCurrentSpeaker] = useState<string>('');
  const [meetingDuration, setMeetingDuration] = useState(0);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isConnected, setIsConnected] = useState(false);
  
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    initializeSocket();
    return () => {
      if (socket) {
        socket.disconnect();
      }
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [meetingId]);

  const initializeSocket = () => {
    const newSocket = io(`${process.env.NEXT_PUBLIC_SOCKET_URL || 'http://localhost:3001'}/realtime`, {
      auth: {
        token: localStorage.getItem('token'),
      },
    });

    newSocket.on('connect', () => {
      setIsConnected(true);
      newSocket.emit('join-meeting', { meetingId });
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    newSocket.on('transcription-update', (data) => {
      if (data.meetingId === meetingId) {
        const newEntry: TranscriptEntry = {
          id: Date.now().toString(),
          speaker: data.speaker,
          text: data.transcript,
          timestamp: new Date(),
          confidence: 0.95,
        };
        
        setTranscript(prev => [...prev, newEntry]);
        setCurrentSpeaker(data.speaker);
        
        if (onTranscriptUpdate) {
          onTranscriptUpdate(data.transcript);
        }
      }
    });

    newSocket.on('user-joined', (data) => {
      if (data.meetingId === meetingId) {
        // Handle new participant joining
        console.log('User joined:', data);
      }
    });

    newSocket.on('user-left', (data) => {
      if (data.meetingId === meetingId) {
        // Handle participant leaving
        console.log('User left:', data);
      }
    });

    setSocket(newSocket);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      audioChunksRef.current = [];

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          // Send each chunk as it arrives for low-latency streaming
          sendAudioChunk(event.data);
        }
      };

      mediaRecorder.start(500); // Collect data every 500ms
      setIsRecording(true);
      setIsTranscribing(true);

      // Start real-time transcription
      if (socket) {
        socket.emit('start-transcription', { meetingId });
      }

      // Start duration timer
      intervalRef.current = setInterval(() => {
        setMeetingDuration(prev => prev + 1);
      }, 1000);

    } catch (error) {
      console.error('Error starting recording:', error);
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
      setIsTranscribing(false);

      if (socket) {
        socket.emit('stop-transcription', { meetingId });
      }

      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
    }
  };

  const sendAudioChunk = async (audioBlob: Blob) => {
    if (socket && isTranscribing) {
      const reader = new FileReader();
      reader.onload = () => {
        const base64Audio = reader.result as string;
        socket.emit('audio-chunk', {
          meetingId,
          audioData: base64Audio.split(',')[1], // Remove data URL prefix
          timestamp: Date.now(),
        });
      };
      reader.readAsDataURL(audioBlob);
    }
  };

  const addActionItem = () => {
    const actionItem = {
      description: 'New action item from meeting',
      assignee: '',
      dueDate: null,
      priority: 'MEDIUM',
    };

    if (socket) {
      socket.emit('meeting-action', {
        meetingId,
        action: 'add-action-item',
        payload: actionItem,
      });
    }

    if (onActionItemAdd) {
      onActionItemAdd(actionItem);
    }
  };

  const formatDuration = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Meeting Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Real-Time Meeting
              </CardTitle>
              <CardDescription>
                Live transcription and real-time collaboration
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant={isConnected ? 'default' : 'secondary'}>
                {isConnected ? 'Connected' : 'Disconnected'}
              </Badge>
              <Badge variant="outline">
                {formatDuration(meetingDuration)}
              </Badge>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            {!isRecording ? (
              <Button onClick={startRecording} className="flex items-center gap-2">
                <Mic className="w-4 h-4" />
                Start Recording
              </Button>
            ) : (
              <Button onClick={stopRecording} variant="destructive" className="flex items-center gap-2">
                <Square className="w-4 h-4" />
                Stop Recording
              </Button>
            )}
            
            <Button variant="outline" onClick={addActionItem}>
              <MessageSquare className="w-4 h-4 mr-2" />
              Add Action Item
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Live Transcript */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mic className="w-5 h-5" />
            Live Transcript
            {isTranscribing && (
              <Badge className="bg-green-500 animate-pulse">
                Live
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-96 overflow-y-auto space-y-2">
            {transcript.length === 0 ? (
              <p className="text-gray-500 text-center py-8">
                {isTranscribing ? 'Listening...' : 'No transcript available'}
              </p>
            ) : (
              transcript.map((entry) => (
                <div key={entry.id} className="flex gap-3 p-2 rounded-lg hover:bg-gray-50">
                  <div className="flex-shrink-0">
                    <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                      {entry.speaker.charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-sm">{entry.speaker}</span>
                      <span className="text-xs text-gray-500">
                        {entry.timestamp.toLocaleTimeString()}
                      </span>
                    </div>
                    <p className="text-sm">{entry.text}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Participants */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5" />
            Participants ({participants.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {participants.length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                No participants yet
              </p>
            ) : (
              participants.map((participant) => (
                <div key={participant.id} className="flex items-center justify-between p-2 rounded-lg hover:bg-gray-50">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium">
                        {participant.name.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <p className="font-medium text-sm">{participant.name}</p>
                      <p className="text-xs text-gray-500">{participant.email}</p>
                    </div>
                  </div>
                  <Badge variant="outline" className="text-xs">
                    Joined {new Date(participant.joinedAt).toLocaleTimeString()}
                  </Badge>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Current Speaker */}
      {currentSpeaker && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Mic className="w-5 h-5" />
              Current Speaker
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center text-white font-medium">
                {currentSpeaker.charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="font-medium">{currentSpeaker}</p>
                <p className="text-sm text-gray-500">Speaking now</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
