'use client';

import { useParams } from 'next/navigation';
import RealTimeMeeting from '@/components/real-time-meeting';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';

export default function MeetingPage() {
  const params = useParams();
  const meetingId = (params?.id as string) || 'demo';

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-5xl mx-auto px-4 py-8">
        <RealTimeMeeting meetingId={meetingId} />
      </main>
      <Footer />
    </div>
  );
}


