'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { DropZone, ParseProgress } from '@/components/upload';
import { Card } from '@/components/ui';
import { usePdfParser } from '@/hooks';
import { useScriptStore } from '@/stores';

export default function Home() {
  const router = useRouter();
  const { status, progress, error, result, parsePdf, reset } = usePdfParser();
  const { setScript, currentScript, setLoading } = useScriptStore();

  // If there's already a script loaded, show option to continue
  const hasExistingScript = !!currentScript;

  useEffect(() => {
    if (result) {
      setScript(result);
      // Navigate to setup after a brief delay to show completion
      const timer = setTimeout(() => {
        router.push('/setup');
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [result, setScript, router]);

  const handleFileSelect = async (file: File) => {
    setLoading(true);
    await parsePdf(file);
    setLoading(false);
  };

  const isProcessing = status !== 'idle' && status !== 'error';

  return (
    <main className="min-h-screen bg-gradient-to-b from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-950">
      <div className="container mx-auto px-4 py-16 max-w-2xl">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            Line Rehearsal
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400">
            Upload your script and practice your lines with AI assistance
          </p>
        </div>

        <Card className="mb-8">
          {status === 'idle' || status === 'error' ? (
            <DropZone onFileSelect={handleFileSelect} disabled={isProcessing} />
          ) : (
            <ParseProgress
              status={status}
              progress={progress}
              error={error}
              onRetry={reset}
            />
          )}
        </Card>

        {hasExistingScript && status === 'idle' && (
          <Card variant="bordered" className="text-center">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              You have a script loaded: <strong>{currentScript.fileName}</strong>
            </p>
            <div className="flex gap-4 justify-center">
              <button
                onClick={() => router.push('/setup')}
                className="text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300 font-medium"
              >
                Continue with this script
              </button>
              <span className="text-gray-400">or</span>
              <span className="text-gray-500 dark:text-gray-400">
                upload a new one above
              </span>
            </div>
          </Card>
        )}

        <div className="mt-12 text-center text-sm text-gray-500 dark:text-gray-400">
          <p>Supports standard play script formats</p>
          <p className="mt-1">Your scripts are processed locally and never uploaded</p>
        </div>
      </div>
    </main>
  );
}
