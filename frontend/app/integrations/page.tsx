'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { 
  Video, 
  MessageSquare, 
  Calendar, 
  Users, 
  Settings, 
  CheckCircle, 
  XCircle,
  ExternalLink 
} from 'lucide-react';

interface Integration {
  id: string;
  platform: string;
  status: 'CONNECTED' | 'DISCONNECTED' | 'ERROR' | 'PENDING';
  connectedAt: string;
  lastSyncAt?: string;
  config?: any;
}

const integrations = [
  {
    id: 'zoom',
    name: 'Zoom',
    description: 'Connect your Zoom account for automatic meeting recording and transcription',
    icon: Video,
    color: 'bg-blue-500',
    features: ['Automatic recording', 'Real-time transcription', 'Meeting summaries'],
  },
  {
    id: 'teams',
    name: 'Microsoft Teams',
    description: 'Integrate with Microsoft Teams for seamless meeting capture',
    icon: MessageSquare,
    color: 'bg-purple-500',
    features: ['Teams bot integration', 'SharePoint sync', 'Outlook integration'],
  },
  {
    id: 'google-meet',
    name: 'Google Meet',
    description: 'Connect Google Meet for automatic meeting processing',
    icon: Video,
    color: 'bg-green-500',
    features: ['Chrome extension', 'Google Calendar sync', 'Drive storage'],
  },
  {
    id: 'salesforce',
    name: 'Salesforce',
    description: 'Sync meeting insights with your Salesforce CRM',
    icon: Users,
    color: 'bg-orange-500',
    features: ['Opportunity updates', 'Contact enrichment', 'Activity logging'],
  },
  {
    id: 'asana',
    name: 'Asana',
    description: 'Create tasks from meeting action items automatically',
    icon: Calendar,
    color: 'bg-pink-500',
    features: ['Task creation', 'Project updates', 'Team collaboration'],
  },
  {
    id: 'slack',
    name: 'Slack',
    description: 'Send meeting summaries and notifications to Slack',
    icon: MessageSquare,
    color: 'bg-purple-600',
    features: ['Summary delivery', 'Channel posting', 'Team notifications'],
  },
];

export default function IntegrationsPage() {
  const [userIntegrations, setUserIntegrations] = useState<Integration[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIntegrations();
  }, []);

  const fetchIntegrations = async () => {
    try {
      const response = await fetch('/api/v1/integrations', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        setUserIntegrations(data);
      }
    } catch (error) {
      console.error('Error fetching integrations:', error);
    } finally {
      setLoading(false);
    }
  };

  const connectIntegration = async (platformId: string) => {
    try {
      const response = await fetch(`/api/v1/integrations/${platformId}/auth`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (response.ok) {
        const data = await response.json();
        window.location.href = data.authUrl;
      }
    } catch (error) {
      console.error('Error connecting integration:', error);
    }
  };

  const disconnectIntegration = async (platformId: string) => {
    try {
      const response = await fetch(`/api/v1/integrations/disconnect/${platformId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      
      if (response.ok) {
        await fetchIntegrations();
      }
    } catch (error) {
      console.error('Error disconnecting integration:', error);
    }
  };

  const getIntegrationStatus = (platformId: string) => {
    const integration = userIntegrations.find(i => i.platform === platformId);
    return integration?.status || 'DISCONNECTED';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'CONNECTED':
        return <Badge className="bg-green-500"><CheckCircle className="w-3 h-3 mr-1" />Connected</Badge>;
      case 'PENDING':
        return <Badge className="bg-yellow-500">Pending</Badge>;
      case 'ERROR':
        return <Badge className="bg-red-500"><XCircle className="w-3 h-3 mr-1" />Error</Badge>;
      default:
        return <Badge variant="secondary">Not Connected</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="h-64 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Integrations</h1>
        <p className="text-gray-600">
          Connect your favorite tools and platforms to enhance your meeting experience.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {integrations.map((integration) => {
          const status = getIntegrationStatus(integration.id);
          const isConnected = status === 'CONNECTED';
          
          return (
            <Card key={integration.id} className="relative">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className={`p-2 rounded-lg ${integration.color}`}>
                      <integration.icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{integration.name}</CardTitle>
                      {getStatusBadge(status)}
                    </div>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent>
                <CardDescription className="mb-4">
                  {integration.description}
                </CardDescription>
                
                <div className="mb-4">
                  <h4 className="font-semibold mb-2">Features:</h4>
                  <ul className="space-y-1">
                    {integration.features.map((feature, index) => (
                      <li key={index} className="flex items-center text-sm text-gray-600">
                        <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                </div>

                <Separator className="my-4" />

                <div className="flex space-x-2">
                  {isConnected ? (
                    <>
                      <Button variant="outline" className="flex-1">
                        <Settings className="w-4 h-4 mr-2" />
                        Configure
                      </Button>
                      <Button 
                        variant="destructive" 
                        onClick={() => disconnectIntegration(integration.id)}
                        className="flex-1"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Disconnect
                      </Button>
                    </>
                  ) : (
                    <Button 
                      onClick={() => connectIntegration(integration.id)}
                      className="flex-1"
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      Connect
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
