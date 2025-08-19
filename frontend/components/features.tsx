'use client';

import { 
  MicrophoneIcon,
  SparklesIcon,
  ClockIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  CpuChipIcon,
  CloudArrowUpIcon,
  UsersIcon
} from '@heroicons/react/24/outline';

const features = [
  {
    icon: MicrophoneIcon,
    title: 'Real-time Transcription',
    description: 'Live transcription with 95%+ accuracy and speaker identification. Never miss a word from your meetings.',
    highlights: ['Speaker diarization', 'Multi-language support', 'Noise reduction', 'Confidence scoring']
  },
  {
    icon: SparklesIcon,
    title: 'AI-Powered Summaries',
    description: 'Intelligent meeting summaries with action items, key decisions, and next steps automatically extracted.',
    highlights: ['Action item extraction', 'Decision tracking', 'Sentiment analysis', 'Topic identification']
  },
  {
    icon: ClockIcon,
    title: 'Instant Processing',
    description: 'Get meeting insights within 2 minutes of meeting end. No more waiting for manual summaries.',
    highlights: ['2-minute processing', 'Real-time updates', 'Background processing', 'Instant notifications']
  },
  {
    icon: ChartBarIcon,
    title: 'Meeting Analytics',
    description: 'Track meeting effectiveness, speaking time distribution, and team communication patterns.',
    highlights: ['Speaking time analysis', 'Meeting effectiveness scores', 'Team insights', 'Performance metrics']
  },
  {
    icon: ShieldCheckIcon,
    title: 'Enterprise Security',
    description: 'SOC 2 Type II compliant with end-to-end encryption and granular access controls.',
    highlights: ['SOC 2 compliance', 'End-to-end encryption', 'Role-based access', 'Audit logging']
  },
  {
    icon: CpuChipIcon,
    title: 'Custom AI Models',
    description: 'Train custom AI models for your industry terminology and specific business needs.',
    highlights: ['Industry-specific models', 'Custom terminology', 'Fine-tuned accuracy', 'Domain expertise']
  },
  {
    icon: CloudArrowUpIcon,
    title: 'Multi-Platform Integration',
    description: 'Seamlessly integrate with Zoom, Microsoft Teams, Google Meet, and other video platforms.',
    highlights: ['Zoom integration', 'Teams integration', 'Google Meet support', 'API access']
  },
  {
    icon: UsersIcon,
    title: 'Team Collaboration',
    description: 'Share meeting insights, assign action items, and collaborate with your entire team.',
    highlights: ['Team sharing', 'Action item tracking', 'Comment system', 'Real-time collaboration']
  }
];

export function Features() {
  return (
    <section id="features" className="py-24 bg-white">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-secondary-900 sm:text-4xl">
            Everything you need for intelligent meetings
          </h2>
          <p className="mt-6 text-lg leading-8 text-secondary-600">
            Transform your meetings from time-consuming note-taking sessions into productive, actionable discussions.
          </p>
        </div>
        
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <dl className="grid max-w-xl grid-cols-1 gap-x-8 gap-y-16 lg:max-w-none lg:grid-cols-2">
            {features.map((feature) => (
              <div key={feature.title} className="flex flex-col">
                <dt className="flex items-center gap-x-3 text-base font-semibold leading-7 text-secondary-900">
                  <div className="flex items-center justify-center w-10 h-10 bg-primary-100 rounded-lg">
                    <feature.icon className="h-6 w-6 text-primary-600" />
                  </div>
                  {feature.title}
                </dt>
                <dd className="mt-4 flex flex-auto flex-col text-base leading-7 text-secondary-600">
                  <p className="flex-auto">{feature.description}</p>
                  <ul className="mt-4 space-y-2">
                    {feature.highlights.map((highlight) => (
                      <li key={highlight} className="flex items-center text-sm text-secondary-500">
                        <div className="w-1.5 h-1.5 bg-primary-500 rounded-full mr-2"></div>
                        {highlight}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
            ))}
          </dl>
        </div>
        
        {/* Feature comparison */}
        <div className="mt-24">
          <div className="mx-auto max-w-2xl text-center">
            <h3 className="text-2xl font-bold tracking-tight text-secondary-900">
              Why choose MeetingAI?
            </h3>
            <p className="mt-4 text-lg text-secondary-600">
              See how we compare to other meeting tools
            </p>
          </div>
          
          <div className="mt-12 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-3">
            <div className="card p-6">
              <h4 className="text-lg font-semibold text-secondary-900 mb-4">Traditional Note-taking</h4>
              <ul className="space-y-3 text-sm text-secondary-600">
                <li className="flex items-center">
                  <span className="text-error-500 mr-2">✗</span>
                  Manual note-taking
                </li>
                <li className="flex items-center">
                  <span className="text-error-500 mr-2">✗</span>
                  Missed information
                </li>
                <li className="flex items-center">
                  <span className="text-error-500 mr-2">✗</span>
                  No action item tracking
                </li>
                <li className="flex items-center">
                  <span className="text-error-500 mr-2">✗</span>
                  Time-consuming follow-up
                </li>
              </ul>
            </div>
            
            <div className="card p-6 border-primary-200 bg-primary-50">
              <h4 className="text-lg font-semibold text-secondary-900 mb-4">MeetingAI</h4>
              <ul className="space-y-3 text-sm text-secondary-600">
                <li className="flex items-center">
                  <span className="text-success-500 mr-2">✓</span>
                  Real-time transcription
                </li>
                <li className="flex items-center">
                  <span className="text-success-500 mr-2">✓</span>
                  AI-powered summaries
                </li>
                <li className="flex items-center">
                  <span className="text-success-500 mr-2">✓</span>
                  Automatic action items
                </li>
                <li className="flex items-center">
                  <span className="text-success-500 mr-2">✓</span>
                  Instant insights
                </li>
              </ul>
            </div>
            
            <div className="card p-6">
              <h4 className="text-lg font-semibold text-secondary-900 mb-4">Other AI Tools</h4>
              <ul className="space-y-3 text-sm text-secondary-600">
                <li className="flex items-center">
                  <span className="text-warning-500 mr-2">~</span>
                  Basic transcription
                </li>
                <li className="flex items-center">
                  <span className="text-warning-500 mr-2">~</span>
                  Limited AI insights
                </li>
                <li className="flex items-center">
                  <span className="text-error-500 mr-2">✗</span>
                  No enterprise features
                </li>
                <li className="flex items-center">
                  <span className="text-error-500 mr-2">✗</span>
                  Platform lock-in
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
} 