'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Header } from '@/components/header';
import { Footer } from '@/components/footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function UploadPage() {
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [objectUrl, setObjectUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [currentTime, setCurrentTime] = useState(0);

  const handleUpload = async () => {
    if (!file) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const form = new FormData();
      form.append('file', file);
      form.append('use_openai', 'false');
      form.append('meeting_title', file.name);
      const resp = await fetch(`${process.env.NEXT_PUBLIC_AI_URL || 'http://localhost:8000'}/api/v1/transcription/transcribe-and-summarize`, {
        method: 'POST',
        body: form,
      });
      if (!resp.ok) throw new Error(await resp.text());
      const data = await resp.json();
      setResult(data);
    } catch (e: any) {
      setError(e.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (file) {
      const url = URL.createObjectURL(file);
      setObjectUrl(url);
      return () => URL.revokeObjectURL(url);
    } else {
      setObjectUrl(null);
    }
  }, [file]);

  useEffect(() => {
    const el = (videoRef.current || audioRef.current) as HTMLMediaElement | null;
    if (!el) return;
    const onTime = () => setCurrentTime(el.currentTime || 0);
    el.addEventListener('timeupdate', onTime);
    return () => el.removeEventListener('timeupdate', onTime);
  }, [objectUrl]);

  // Build word-level timings per segment (evenly distributed as an approximation)
  const wordTimings = useMemo(() => {
    const segments: Array<{ start: number; end: number; text: string }>
      = result?.transcription?.segments || [];
    const speakerMap: Record<string, string> = result?.speakers || {};
    return segments.map((seg: any, idx: number) => {
      const start = Number(seg.start) || 0;
      const end = Number(seg.end) || start + Math.max((seg.text || '').split(/\s+/).length * 0.3, 1);
      const rawWords = (seg.text || '').trim().split(/\s+/).filter(Boolean);
      const dur = Math.max(end - start, 0.001);
      const step = dur / Math.max(rawWords.length, 1);
      const words = rawWords.map((w: string, i: number) => ({
        word: w,
        t: start + i * step,
        tEnd: start + (i + 1) * step,
      }));
      const assigned = seg.speaker ? (speakerMap[seg.speaker] || seg.speaker) : (idx % 2 === 0 ? 'Speaker 1' : 'Speaker 2');
      return { start, end, words, speaker: assigned };
    });
  }, [result]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <main className="max-w-3xl mx-auto px-4 py-10 space-y-6">
        <Card>
          <CardHeader>
            <CardTitle>Upload Meeting Recording</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <input
                type="file"
                accept="audio/*,video/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
              />
              <Button onClick={handleUpload} disabled={!file || loading}>
                {loading ? 'Processing…' : 'Transcribe & Summarize'}
              </Button>
              {error && <p className="text-red-600 text-sm">{error}</p>}
            </div>
          </CardContent>
        </Card>

        {(objectUrl || result) && (
          <Card>
            <CardHeader>
              <CardTitle>Results</CardTitle>
            </CardHeader>
            <CardContent>
              {/* Media player */}
              {objectUrl && file?.type?.startsWith('video/') && (
                <video
                  ref={videoRef}
                  src={objectUrl}
                  controls
                  className="w-full rounded mb-4"
                />
              )}
              {objectUrl && file?.type?.startsWith('audio/') && (
                <audio
                  ref={audioRef}
                  src={objectUrl}
                  controls
                  className="w-full mb-4"
                />
              )}

              {/* Transcript with speakers and word-level highlighting */}
              {wordTimings?.length > 0 ? (
                <div className="space-y-3 antialiased">
                  {wordTimings.map((seg: any, i: number) => (
                    <div key={i} className="text-sm leading-7">
                      <span className="font-semibold mr-2 text-gray-800">
                        {seg.speaker}:
                      </span>
                      {seg.words.map((w: any, j: number) => {
                        const isActive = currentTime >= w.t && currentTime < w.tEnd;
                        return (
                          <span
                            key={j}
                            className={isActive ? 'antialiased' : 'antialiased'}
                            onClick={() => {
                              const el = (videoRef.current || audioRef.current) as HTMLMediaElement | null;
                              if (el) {
                                el.currentTime = w.t;
                                el.play().catch(() => {});
                              }
                            }}
                            style={{
                              cursor: 'pointer',
                              backgroundColor: isActive ? 'rgba(250, 204, 21, 0.45)' : 'transparent',
                              borderRadius: isActive ? '3px' : undefined,
                              WebkitFontSmoothing: 'antialiased',
                              MozOsxFontSmoothing: 'grayscale',
                              transition: 'background-color 120ms ease-in-out',
                            }}
                          >
                            {w.word}
                            {j < seg.words.length - 1 ? ' ' : ''}
                          </span>
                        );
                      })}
                      {/* Segment timestamp */}
                      <span className="ml-2 text-xs text-gray-500 align-middle">
                        [{Math.floor(seg.start)}s - {Math.ceil(seg.end)}s]
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <pre className="whitespace-pre-wrap text-sm bg-gray-100 p-3 rounded">{JSON.stringify(result, null, 2)}</pre>
              )}
            </CardContent>
          </Card>
        )}
      </main>
      <Footer />
    </div>
  );
}


