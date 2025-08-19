'use client';

import { CheckIcon } from '@heroicons/react/24/outline';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/hooks/use-auth';

const tiers = [
  {
    name: 'Starter',
    price: '$15',
    period: '/user/month',
    description: 'Perfect for small teams getting started with AI-powered meetings.',
    features: [
      '10 hours of meeting transcription per month',
      'Basic AI summaries',
      'Action item extraction',
      'Email summaries',
      'Basic integrations',
      'Community support'
    ],
    cta: 'Start Free Trial',
    popular: false
  },
  {
    name: 'Professional',
    price: '$35',
    period: '/user/month',
    description: 'Advanced features for growing teams and organizations.',
    features: [
      '50 hours of meeting transcription per month',
      'Advanced AI summaries with insights',
      'Custom action item templates',
      'Meeting analytics and reports',
      'Advanced integrations (CRM, PM tools)',
      'Priority support',
      'Custom AI model training',
      'Team collaboration features'
    ],
    cta: 'Start Free Trial',
    popular: true
  },
  {
    name: 'Enterprise',
    price: '$75',
    period: '/user/month',
    description: 'Complete solution for large organizations with advanced security needs.',
    features: [
      'Unlimited meeting transcription',
      'Custom AI models and fine-tuning',
      'Advanced security and compliance',
      'SSO and enterprise authentication',
      'Dedicated customer success manager',
      'Custom integrations and API access',
      'White-label options',
      'On-premise deployment available'
    ],
    cta: 'Contact Sales',
    popular: false
  }
];

export function Pricing() {
  const { login } = useAuth();

  return (
    <section id="pricing" className="py-24 bg-white">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-secondary-900 sm:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mt-6 text-lg leading-8 text-secondary-600">
            Choose the plan that fits your team size and needs. All plans include a 14-day free trial.
          </p>
        </div>
        
        <div className="mx-auto mt-16 grid max-w-lg grid-cols-1 gap-8 lg:max-w-4xl lg:grid-cols-3">
          {tiers.map((tier) => (
            <div
              key={tier.name}
              className={`card p-8 relative ${
                tier.popular
                  ? 'ring-2 ring-primary-500 shadow-large'
                  : ''
              }`}
            >
              {tier.popular && (
                <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                  <span className="bg-primary-500 text-white px-3 py-1 rounded-full text-xs font-medium">
                    Most Popular
                  </span>
                </div>
              )}
              
              <div className="text-center">
                <h3 className="text-xl font-semibold text-secondary-900">
                  {tier.name}
                </h3>
                <div className="mt-4 flex items-baseline justify-center">
                  <span className="text-4xl font-bold tracking-tight text-secondary-900">
                    {tier.price}
                  </span>
                  <span className="text-lg text-secondary-600">
                    {tier.period}
                  </span>
                </div>
                <p className="mt-4 text-sm text-secondary-600">
                  {tier.description}
                </p>
              </div>
              
              <ul className="mt-8 space-y-4">
                {tier.features.map((feature) => (
                  <li key={feature} className="flex items-start">
                    <CheckIcon className="h-5 w-5 text-success-500 mr-3 mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-secondary-600">{feature}</span>
                  </li>
                ))}
              </ul>
              
              <div className="mt-8">
                <Button
                  onClick={login}
                  className={`w-full ${
                    tier.popular
                      ? 'bg-primary-600 hover:bg-primary-700'
                      : 'bg-secondary-100 text-secondary-900 hover:bg-secondary-200'
                  }`}
                >
                  {tier.cta}
                </Button>
              </div>
            </div>
          ))}
        </div>
        
        <div className="mt-16 text-center">
          <p className="text-sm text-secondary-600">
            Need a custom plan?{' '}
            <a href="/contact" className="text-primary-600 hover:text-primary-700 font-medium">
              Contact our sales team
            </a>
          </p>
        </div>
      </div>
    </section>
  );
} 