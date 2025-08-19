'use client';

import { StarIcon } from '@heroicons/react/24/solid';

const testimonials = [
  {
    content: "MeetingAI has transformed how we run our weekly team meetings. The automatic action item extraction saves us hours of follow-up work.",
    author: {
      name: "Sarah Johnson",
      role: "Product Manager",
      company: "TechCorp",
      avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face"
    },
    rating: 5
  },
  {
    content: "The real-time transcription is incredibly accurate, and the AI summaries capture all the key points we might have missed. Game changer for our sales team.",
    author: {
      name: "Mike Chen",
      role: "Sales Director",
      company: "GrowthCo",
      avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face"
    },
    rating: 5
  },
  {
    content: "As an executive assistant, MeetingAI has been a lifesaver. I can focus on the meeting content rather than frantic note-taking.",
    author: {
      name: "Emma Rodriguez",
      role: "Executive Assistant",
      company: "Fortune 500",
      avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&h=150&fit=crop&crop=face"
    },
    rating: 5
  },
  {
    content: "The integration with our CRM is seamless. Action items automatically sync to our project management tools. Highly recommend!",
    author: {
      name: "David Kim",
      role: "Operations Manager",
      company: "StartupXYZ",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face"
    },
    rating: 5
  },
  {
    content: "Our meeting effectiveness has improved dramatically. The analytics help us identify which meetings are productive and which need restructuring.",
    author: {
      name: "Lisa Thompson",
      role: "HR Director",
      company: "InnovateCorp",
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&h=150&fit=crop&crop=face"
    },
    rating: 5
  },
  {
    content: "The custom AI training for our industry terminology has made the transcriptions incredibly accurate. Worth every penny.",
    author: {
      name: "James Wilson",
      role: "CTO",
      company: "FinTech Solutions",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&h=150&fit=crop&crop=face"
    },
    rating: 5
  }
];

export function Testimonials() {
  return (
    <section className="py-24 bg-secondary-50">
      <div className="mx-auto max-w-7xl px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight text-secondary-900 sm:text-4xl">
            Loved by teams worldwide
          </h2>
          <p className="mt-6 text-lg leading-8 text-secondary-600">
            See what our customers say about MeetingAI
          </p>
        </div>
        
        <div className="mx-auto mt-16 grid max-w-2xl grid-cols-1 gap-8 sm:mt-20 lg:mx-0 lg:max-w-none lg:grid-cols-3">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="card p-6">
              <div className="flex items-center mb-4">
                {[...Array(testimonial.rating)].map((_, i) => (
                  <StarIcon key={i} className="h-5 w-5 text-warning-400" />
                ))}
              </div>
              
              <blockquote className="text-secondary-600 mb-6">
                "{testimonial.content}"
              </blockquote>
              
              <div className="flex items-center">
                <img
                  className="h-10 w-10 rounded-full"
                  src={testimonial.author.avatar}
                  alt={testimonial.author.name}
                />
                <div className="ml-3">
                  <div className="text-sm font-medium text-secondary-900">
                    {testimonial.author.name}
                  </div>
                  <div className="text-sm text-secondary-600">
                    {testimonial.author.role} at {testimonial.author.company}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
        
        {/* Stats */}
        <div className="mt-16 grid grid-cols-1 gap-8 sm:grid-cols-3">
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600">95%</div>
            <div className="text-sm text-secondary-600">Transcription Accuracy</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600">2 min</div>
            <div className="text-sm text-secondary-600">Average Processing Time</div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-primary-600">50+</div>
            <div className="text-sm text-secondary-600">Enterprise Customers</div>
          </div>
        </div>
      </div>
    </section>
  );
} 