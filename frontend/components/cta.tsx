'use client';

import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';
import { SparklesIcon } from '@heroicons/react/24/outline';

export function CTA() {
  const { login } = useAuth();

  return (
    <section className="py-24 bg-gradient-to-br from-primary-600 to-accent-600">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-white sm:text-4xl">
            Ready to transform your meetings?
          </h2>
          <p className="mt-6 text-lg leading-8 text-primary-100">
            Join thousands of teams who have already improved their meeting productivity with MeetingAI. 
            Start your free trial today and experience the difference.
          </p>
          
          <div className="mt-10 flex items-center justify-center gap-x-6">
            <Button
              onClick={login}
              size="lg"
              className="bg-white text-primary-600 hover:bg-primary-50 group"
            >
              Start Free Trial
              <SparklesIcon className="ml-2 h-5 w-5 transition-transform group-hover:translate-x-1" />
            </Button>
            <Button
              variant="outline"
              size="lg"
              className="border-white text-white hover:bg-white hover:text-primary-600"
            >
              Watch Demo
            </Button>
          </div>
          
          <p className="mt-6 text-sm text-primary-200">
            No credit card required • 14-day free trial • Cancel anytime
          </p>
        </div>
        
        {/* Trust indicators */}
        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div className="text-center">
            <div className="text-2xl font-bold text-white">95%+</div>
            <div className="text-sm text-primary-200">Transcription Accuracy</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white">2 min</div>
            <div className="text-sm text-primary-200">Average Processing Time</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-white">SOC 2</div>
            <div className="text-sm text-primary-200">Compliance Certified</div>
          </div>
        </div>
      </div>
    </section>
  );
} 