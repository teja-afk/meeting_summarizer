'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { 
  MicrophoneIcon,
  SparklesIcon,
  ClockIcon,
  ChartBarIcon,
  CheckCircleIcon,
  PlayIcon
} from '@heroicons/react/24/outline';

const features = [
  {
    icon: MicrophoneIcon,
    title: 'Real-time Transcription',
    description: 'Live transcription with 95%+ accuracy and speaker identification'
  },
  {
    icon: SparklesIcon,
    title: 'AI-Powered Summaries',
    description: 'Intelligent meeting summaries with action items and key insights'
  },
  {
    icon: ClockIcon,
    title: 'Instant Processing',
    description: 'Get meeting insights within 2 minutes of meeting end'
  },
  {
    icon: ChartBarIcon,
    title: 'Meeting Analytics',
    description: 'Track meeting effectiveness and team communication patterns'
  }
];

export function Hero() {
  const { login } = useAuth();
  const [isVideoPlaying, setIsVideoPlaying] = useState(false);

  return (
    <div className="relative isolate overflow-hidden bg-white">
      <div className="mx-auto max-w-7xl px-6 pb-24 pt-10 sm:pb-32 lg:flex lg:px-8 lg:py-40">
        <div className="mx-auto max-w-2xl flex-shrink-0 lg:mx-0 lg:max-w-xl lg:pt-8">
          <div className="mt-24 sm:mt-32 lg:mt-16">
            <a href="#" className="inline-flex space-x-6">
              <span className="rounded-full bg-primary-500/10 px-3 py-1 text-sm font-semibold leading-6 text-primary-600 ring-1 ring-inset ring-primary-500/20">
                What's new
              </span>
              <span className="inline-flex items-center space-x-2 text-sm font-medium leading-6 text-secondary-600">
                <span>Just shipped v1.0</span>
                <span className="text-secondary-400">→</span>
              </span>
            </a>
          </div>
          <h1 className="mt-10 text-4xl font-bold tracking-tight text-secondary-900 sm:text-6xl">
            Transform Your{' '}
            <span className="text-gradient">Meetings</span>{' '}
            with AI
          </h1>
          <p className="mt-6 text-lg leading-8 text-secondary-600">
            Eliminate meeting inefficiencies with AI-powered real-time transcription and intelligent summarization. 
            Focus on execution, not note-taking.
          </p>
          <div className="mt-10 flex items-center gap-x-6">
            <Button size="lg" onClick={login} className="group">
              Start Free Trial
              <SparklesIcon className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button variant="outline" size="lg" onClick={() => setIsVideoPlaying(true)}>
              <PlayIcon className="mr-2 h-5 w-5" />
              Watch Demo
            </Button>
          </div>
          
          {/* Trust indicators */}
          <div className="mt-10 flex items-center space-x-8 text-sm text-secondary-600">
            <div className="flex items-center space-x-2">
              <CheckCircleIcon className="h-5 w-5 text-success-500" />
              <span>95%+ accuracy</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircleIcon className="h-5 w-5 text-success-500" />
              <span>SOC 2 compliant</span>
            </div>
            <div className="flex items-center space-x-2">
              <CheckCircleIcon className="h-5 w-5 text-success-500" />
              <span>2-min processing</span>
            </div>
          </div>
        </div>
        
        <div className="mx-auto mt-16 flex max-w-2xl sm:mt-24 lg:ml-10 lg:mr-0 lg:mt-0 lg:max-w-none lg:flex-none xl:ml-32">
          <div className="max-w-3xl flex-none sm:max-w-5xl lg:max-w-none">
            <div className="relative">
              {/* Mock dashboard preview */}
              <div className="card p-6 shadow-large">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-error-500 rounded-full animate-pulse"></div>
                    <span className="text-sm font-medium text-secondary-700">Live Meeting</span>
                  </div>
                  <span className="text-xs text-secondary-500">Q4 Planning</span>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-primary-700">S</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-secondary-900">
                        <span className="font-medium">Sarah:</span> Let's review the Q4 objectives and make sure we're aligned on our key priorities.
                      </p>
                      <p className="text-xs text-secondary-500 mt-1">2:34 PM</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-accent-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-accent-700">M</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-secondary-900">
                        <span className="font-medium">Mike:</span> I think we should focus on the customer acquisition metrics first.
                      </p>
                      <p className="text-xs text-secondary-500 mt-1">2:35 PM</p>
                    </div>
                  </div>
                  
                  <div className="flex items-start space-x-3">
                    <div className="w-8 h-8 bg-success-100 rounded-full flex items-center justify-center">
                      <span className="text-sm font-medium text-success-700">J</span>
                    </div>
                    <div className="flex-1">
                      <p className="text-sm text-secondary-900">
                        <span className="font-medium">John:</span> Agreed. We need to track conversion rates and optimize our funnel.
                      </p>
                      <p className="text-xs text-secondary-500 mt-1">2:36 PM</p>
                    </div>
                  </div>
                </div>
                
                {/* AI Summary Preview */}
                <div className="mt-4 p-3 bg-primary-50 rounded-lg">
                  <div className="flex items-center space-x-2 mb-2">
                    <SparklesIcon className="h-4 w-4 text-primary-600" />
                    <span className="text-xs font-medium text-primary-700">AI Summary</span>
                  </div>
                  <div className="text-xs text-secondary-700 space-y-1">
                    <p>• Discussion focused on Q4 planning and customer acquisition</p>
                    <p>• Action item: Review conversion metrics and funnel optimization</p>
                    <p>• Next meeting: Follow up on implementation timeline</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
      
      {/* Feature highlights */}
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl lg:max-w-none">
          <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature) => (
              <div key={feature.title} className="text-center">
                <div className="flex items-center justify-center w-12 h-12 bg-primary-100 rounded-lg mx-auto mb-4">
                  <feature.icon className="h-6 w-6 text-primary-600" />
                </div>
                <h3 className="text-sm font-semibold text-secondary-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-xs text-secondary-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
      
      {/* Video modal */}
      {isVideoPlaying && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
          <div className="relative w-full max-w-4xl mx-4">
            <button
              onClick={() => setIsVideoPlaying(false)}
              className="absolute -top-10 right-0 text-white hover:text-gray-300"
            >
              <span className="sr-only">Close</span>
              ×
            </button>
            <div className="bg-white rounded-lg p-4">
              <div className="aspect-video bg-secondary-100 rounded-lg flex items-center justify-center">
                <p className="text-secondary-600">Demo video would play here</p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
} 