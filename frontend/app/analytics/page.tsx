'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area
} from 'recharts';
import { 
  Calendar, 
  Clock, 
  Users, 
  Target, 
  TrendingUp, 
  TrendingDown,
  Activity,
  CheckCircle,
  AlertCircle,
  MessageSquare,
  FileText,
  Zap,
  BarChart3,
  Download,
  Filter,
  RefreshCw
} from 'lucide-react';

// Enhanced mock data for comprehensive analytics
const mockAnalytics = {
  overview: {
    totalMeetings: 142,
    totalHours: 287.5,
    averageDuration: 45,
    actionItemsCreated: 324,
    actionItemsCompleted: 189,
    participantsTotal: 45,
    meetingEfficiency: 8.2,
    teamEngagement: 7.8,
    recentMeetings: 28,
    completedMeetings: 118,
    completionRate: 83.1
  },
  speakingTime: [
    { name: 'John Doe', time: 45, percentage: 32, meetings: 15 },
    { name: 'Jane Smith', time: 38, percentage: 27, meetings: 12 },
    { name: 'Mike Johnson', time: 25, percentage: 18, meetings: 8 },
    { name: 'Sarah Williams', time: 32, percentage: 23, meetings: 10 }
  ],
  meetingTrends: [
    { month: 'Jan', meetings: 12, hours: 24, efficiency: 7.5, actionItems: 28 },
    { month: 'Feb', meetings: 18, hours: 36, efficiency: 7.8, actionItems: 42 },
    { month: 'Mar', meetings: 22, hours: 44, efficiency: 8.1, actionItems: 54 },
    { month: 'Apr', meetings: 28, hours: 56, efficiency: 8.3, actionItems: 67 },
    { month: 'May', meetings: 32, hours: 64, efficiency: 8.5, actionItems: 78 },
    { month: 'Jun', meetings: 30, hours: 60, efficiency: 8.2, actionItems: 72 }
  ],
  meetingTypes: [
    { name: 'Team Sync', value: 35, color: '#8884d8' },
    { name: 'Client Calls', value: 25, color: '#82ca9d' },
    { name: 'Planning', value: 20, color: '#ffc658' },
    { name: 'Reviews', value: 15, color: '#ff7300' },
    { name: 'Training', value: 5, color: '#00ff88' }
  ],
  weeklyActivity: [
    { day: 'Mon', meetings: 8, duration: 360, participants: 12 },
    { day: 'Tue', meetings: 6, duration: 270, participants: 9 },
    { day: 'Wed', meetings: 10, duration: 450, participants: 15 },
    { day: 'Thu', meetings: 7, duration: 315, participants: 11 },
    { day: 'Fri', meetings: 5, duration: 225, participants: 8 },
    { day: 'Sat', meetings: 1, duration: 45, participants: 3 },
    { day: 'Sun', meetings: 0, duration: 0, participants: 0 }
  ],
  sentiment: [
    { period: 'Week 1', positive: 75, neutral: 20, negative: 5 },
    { period: 'Week 2', positive: 78, neutral: 18, negative: 4 },
    { period: 'Week 3', positive: 72, neutral: 23, negative: 5 },
    { period: 'Week 4', positive: 80, neutral: 15, negative: 5 }
  ],
  topTopics: [
    { topic: 'Product Development', mentions: 45, trend: 'up' },
    { topic: 'Marketing Strategy', mentions: 38, trend: 'up' },
    { topic: 'Customer Feedback', mentions: 32, trend: 'down' },
    { topic: 'Team Planning', mentions: 28, trend: 'stable' },
    { topic: 'Budget Review', mentions: 22, trend: 'up' }
  ],
  actionItems: {
    total: 324,
    completed: 189,
    pending: 135,
    completionRate: 58.3
  },
  productivity: {
    averageMeetingDuration: 45,
    meetingEffectiveness: 82,
    averageActionItemsPerMeeting: 2.3
  },
  recentMeetings: [
    {
      id: '1',
      title: 'Weekly Team Sync',
      duration: 2700000, // 45 minutes in ms
      actionItemsCount: 3,
      participantsCount: 8,
      status: 'COMPLETED',
      createdAt: '2024-01-15T10:00:00Z'
    },
    {
      id: '2',
      title: 'Product Planning Session',
      duration: 3600000, // 60 minutes in ms
      actionItemsCount: 5,
      participantsCount: 6,
      status: 'COMPLETED',
      createdAt: '2024-01-14T14:00:00Z'
    },
    {
      id: '3',
      title: 'Client Review Meeting',
      duration: 1800000, // 30 minutes in ms
      actionItemsCount: 2,
      participantsCount: 4,
      status: 'COMPLETED',
      createdAt: '2024-01-13T16:00:00Z'
    }
  ]
};

interface DashboardAnalytics {
  overview: {
    totalMeetings: number;
    recentMeetings: number;
    completedMeetings: number;
    completionRate: number;
    totalHours: number;
    averageDuration: number;
    actionItemsCreated: number;
    actionItemsCompleted: number;
    participantsTotal: number;
    meetingEfficiency: number;
    teamEngagement: number;
  };
  actionItems: {
    total: number;
    completed: number;
    pending: number;
    completionRate: number;
  };
  productivity: {
    averageMeetingDuration: number;
    meetingEffectiveness: number;
    averageActionItemsPerMeeting: number;
  };
}

const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884D8'];

export default function AnalyticsPage() {
  const [loading, setLoading] = useState(false);
  const [timeRange, setTimeRange] = useState('30d');
  const [analyticsView, setAnalyticsView] = useState('overview');
  
  // Using mock data for now - replace with actual API calls
  const dashboardData: DashboardAnalytics = mockAnalytics;
  const meetingData = { meetings: mockAnalytics.recentMeetings };

  const fetchAnalytics = async () => {
    try {
      setLoading(true);
      // TODO: Implement actual API calls
      await new Promise(resolve => setTimeout(resolve, 1000));
    } catch (error) {
      console.error('Error fetching analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAnalytics();
  }, [timeRange]);

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'COMPLETED':
        return 'bg-green-500';
      case 'IN_PROGRESS':
        return 'bg-blue-500';
      case 'SCHEDULED':
        return 'bg-yellow-500';
      default:
        return 'bg-gray-500';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-green-500" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-red-500" />;
      default:
        return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/4 mb-8"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="h-96 bg-gray-200 rounded"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Analytics Dashboard</h1>
          <p className="text-gray-600">
            Track your meeting productivity and team performance with AI-powered insights
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" onClick={fetchAnalytics}>
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline">
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          {['7d', '30d', '90d'].map((range) => (
            <Button
              key={range}
              variant={timeRange === range ? 'default' : 'outline'}
              onClick={() => setTimeRange(range)}
            >
              {range}
            </Button>
          ))}
        </div>
      </div>

      {/* View Selector */}
      <div className="flex space-x-2 mb-6">
        {[
          { id: 'overview', label: 'Overview', icon: BarChart3 },
          { id: 'meetings', label: 'Meetings', icon: Calendar },
          { id: 'team', label: 'Team', icon: Users },
          { id: 'trends', label: 'Trends', icon: TrendingUp }
        ].map((view) => (
          <Button
            key={view.id}
            variant={analyticsView === view.id ? 'default' : 'outline'}
            onClick={() => setAnalyticsView(view.id)}
            className="flex items-center gap-2"
          >
            <view.icon className="w-4 h-4" />
            {view.label}
          </Button>
        ))}
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Meetings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.overview.totalMeetings}</div>
            <p className="text-xs text-muted-foreground">
              +{dashboardData.overview.recentMeetings} in last {timeRange}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Meeting Hours</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.overview.totalHours}h</div>
            <p className="text-xs text-muted-foreground">
              Avg: {dashboardData.overview.averageDuration}min per meeting
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Action Items</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.actionItems.total}</div>
            <p className="text-xs text-muted-foreground">
              {dashboardData.actionItems.completionRate.toFixed(1)}% completion rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Efficiency Score</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{dashboardData.overview.meetingEfficiency}/10</div>
            <p className="text-xs text-muted-foreground">
              Team engagement: {dashboardData.overview.teamEngagement}/10
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Analytics Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Meeting Trends */}
        <Card>
          <CardHeader>
            <CardTitle>Meeting Trends</CardTitle>
            <CardDescription>Meeting volume and efficiency over time</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={mockAnalytics.meetingTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="meetings" stackId="1" stroke="#8884d8" fill="#8884d8" />
                <Area type="monotone" dataKey="efficiency" stackId="2" stroke="#82ca9d" fill="#82ca9d" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Speaking Time Distribution */}
        <Card>
          <CardHeader>
            <CardTitle>Speaking Time Distribution</CardTitle>
            <CardDescription>Team participation in meetings</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={mockAnalytics.speakingTime}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="percentage" fill="#8884d8" />
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Meeting Types */}
        <Card>
          <CardHeader>
            <CardTitle>Meeting Types</CardTitle>
            <CardDescription>Distribution of meeting categories</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={mockAnalytics.meetingTypes}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) =>`${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {mockAnalytics.meetingTypes.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Weekly Activity */}
        <Card>
          <CardHeader>
            <CardTitle>Weekly Activity</CardTitle>
            <CardDescription>Meeting activity by day of week</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={mockAnalytics.weeklyActivity}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="meetings" stroke="#8884d8" strokeWidth={2} />
                <Line type="monotone" dataKey="participants" stroke="#82ca9d" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      </div>

      {/* Additional Insights */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Top Topics */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="w-5 h-5" />
              Top Discussion Topics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {mockAnalytics.topTopics.map((topic, index) => (
                <div key={index} className="flex items-center justify-between">
                  <div className="flex-1">
                    <p className="font-medium text-sm">{topic.topic}</p>
                    <p className="text-xs text-gray-500">{topic.mentions} mentions</p>
                  </div>
                  {getTrendIcon(topic.trend)}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Sentiment Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Meeting Sentiment
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={200}>
              <AreaChart data={mockAnalytics.sentiment}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="period" />
                <YAxis />
                <Tooltip />
                <Area type="monotone" dataKey="positive" stackId="1" stroke="#00C49F" fill="#00C49F" />
                <Area type="monotone" dataKey="neutral" stackId="1" stroke="#FFBB28" fill="#FFBB28" />
                <Area type="monotone" dataKey="negative" stackId="1" stroke="#FF8042" fill="#FF8042" />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Action Items Summary */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              Action Items
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Completed</span>
                <Badge className="bg-green-500">{dashboardData.actionItems.completed}</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Pending</span>
                <Badge className="bg-yellow-500">{dashboardData.actionItems.pending}</Badge>
              </div>
              <div className="pt-2 border-t">
                <div className="flex justify-between items-center">
                  <span className="font-medium">Completion Rate</span>
                  <span className="font-bold text-lg">{dashboardData.actionItems.completionRate}%</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Meetings Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Recent Meetings
          </CardTitle>
          <CardDescription>Your latest meeting activity with AI insights</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-2">Meeting</th>
                  <th className="text-left py-2">Duration</th>
                  <th className="text-left py-2">Participants</th>
                  <th className="text-left py-2">Action Items</th>
                  <th className="text-left py-2">Status</th>
                  <th className="text-left py-2">Date</th>
                </tr>
              </thead>
              <tbody>
                {meetingData.meetings.map((meeting) => (
                  <tr key={meeting.id} className="border-b hover:bg-gray-50">
                    <td className="py-3 font-medium">{meeting.title}</td>
                    <td className="py-3">
                      {meeting.duration ? formatDuration(meeting.duration / 60000) : 'N/A'}
                    </td>
                    <td className="py-3">{meeting.participantsCount}</td>
                    <td className="py-3">
                      <Badge variant="outline">{meeting.actionItemsCount}</Badge>
                    </td>
                    <td className="py-3">
                      <Badge className={getStatusColor(meeting.status)}>
                        {meeting.status}
                      </Badge>
                    </td>
                    <td className="py-3">
                      {new Date(meeting.createdAt).toLocaleDateString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}