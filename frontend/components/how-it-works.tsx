'use client';

import { 
  PlayIcon,
  MicrophoneIcon,
  SparklesIcon,
  DocumentTextIcon
} from '@heroicons/react/24/outline';

const steps = [
  {
    icon: PlayIcon,
    title: 'Start Your Meeting',
    description: 'Join your video call on Zoom, Teams, or Google Meet. MeetingAI automatically detects and begins recording.',
    time: '0 min'
  },
  {
    icon: MicrophoneIcon,
    title: 'Real-time Transcription',
    description: 'Our AI transcribes every word with 95%+ accuracy, identifying speakers and capturing the full conversation.',
    time: 'Live'
  },
  {
    icon: SparklesIcon,
    title: 'AI Analysis',
    description: 'Advanced AI extracts key points, action items, decisions, and generates intelligent summaries.',
    time: '2 min'
  },
  {
    icon: DocumentTextIcon,
    title: 'Get Insights',
    description: 'Receive comprehensive meeting summaries with action items, decisions, and next steps automatically organized.',
    time: 'Instant'
  }
];

export function HowItWorks() {
  return (
    <section id="how-it-works" className="py-24 bg-secondary-50">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-secondary-900 sm:text-4xl">
            How MeetingAI works
          </h2>
          <p className="mt-6 text-lg leading-8 text-secondary-600">
            From meeting to insights in just 4 simple steps
          </p>
        </div>
        
        <div className="mx-auto mt-16 max-w-2xl sm:mt-20 lg:mt-24 lg:max-w-none">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-4">
            {steps.map((step, index) => (
              <div key={step.title} className="relative">
                <div className="card p-6 text-center">
                  <div className="flex items-center justify-center w-12 h-12 bg-primary-100 rounded-lg mx-auto mb-4">
                    <step.icon className="h-6 w-6 text-primary-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-secondary-900 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-sm text-secondary-600 mb-3">
                    {step.description}
                  </p>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary-100 text-primary-800">
                    {step.time}
                  </span>
                </div>
                
                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-4 w-8 h-0.5 bg-primary-300 transform -translate-y-1/2">
                    <div className="absolute right-0 top-1/2 w-2 h-2 bg-primary-500 rounded-full transform -translate-y-1/2 translate-x-1/2"></div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
        
        {/* Process visualization */}
        <div className="mt-16">
          <div className="card p-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
              <div>
                <h3 className="text-2xl font-bold text-secondary-900 mb-4">
                  Seamless Integration
                </h3>
                <p className="text-secondary-600 mb-6">
                  MeetingAI works with your existing video conferencing tools. No new software to learn, no complex setup required.
                </p>
                <ul className="space-y-3">
                  <li className="flex items-center text-sm text-secondary-600">
                    <div className="w-2 h-2 bg-success-500 rounded-full mr-3"></div>
                    Automatic meeting detection
                  </li>
                  <li className="flex items-center text-sm text-secondary-600">
                    <div className="w-2 h-2 bg-success-500 rounded-full mr-3"></div>
                    One-click recording start
                  </li>
                  <li className="flex items-center text-sm text-secondary-600">
                    <div className="w-2 h-2 bg-success-500 rounded-full mr-3"></div>
                    Real-time transcription overlay
                  </li>
                  <li className="flex items-center text-sm text-secondary-600">
                    <div className="w-2 h-2 bg-success-500 rounded-full mr-3"></div>
                    Instant summary delivery
                  </li>
                </ul>
              </div>
              
              <div className="relative">
                <div className="bg-gradient-to-br from-primary-50 to-accent-50 rounded-lg p-6">
                  <div className="space-y-4">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-primary-500 rounded-full flex items-center justify-center">
                        <PlayIcon className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="h-2 bg-primary-200 rounded animate-pulse"></div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-accent-500 rounded-full flex items-center justify-center">
                        <MicrophoneIcon className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="h-2 bg-accent-200 rounded animate-pulse"></div>
                        <div className="h-2 bg-accent-200 rounded animate-pulse mt-1 w-3/4"></div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-success-500 rounded-full flex items-center justify-center">
                        <SparklesIcon className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="h-2 bg-success-200 rounded animate-pulse"></div>
                        <div className="h-2 bg-success-200 rounded animate-pulse mt-1 w-1/2"></div>
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-secondary-500 rounded-full flex items-center justify-center">
                        <DocumentTextIcon className="w-4 h-4 text-white" />
                      </div>
                      <div className="flex-1">
                        <div className="h-2 bg-secondary-200 rounded"></div>
                        <div className="h-2 bg-secondary-200 rounded mt-1 w-4/5"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
} 