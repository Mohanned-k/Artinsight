'use client';

import { useState, useTransition } from 'react';
import type { Artwork } from '@/lib/placeholder-images';
import { getNarration } from '@/lib/actions';
import { Button } from './ui/button';
import { Loader2, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import AudioPlayer from './AudioPlayer';

interface ArtworkDetailClientProps {
  artwork: Artwork;
}

export default function ArtworkDetailClient({
  artwork,
}: ArtworkDetailClientProps) {
  const [isPending, startTransition] = useTransition();
  const [audioDataUri, setAudioDataUri] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleListen = () => {
    setError(null);
    startTransition(async () => {
        try {
            const result = await getNarration(artwork.description);
            if (result.error) {
              setError(result.error);
              toast({
                variant: 'destructive',
                title: 'Audio Generation Failed',
                description: result.error,
              });
            } else if(result.audioDataUri) {
              setAudioDataUri(result.audioDataUri);
            } else {
                setError('Received an empty response from the server.');
                toast({
                    variant: 'destructive',
                    title: 'Audio Generation Failed',
                    description: 'Received an empty response from the server.',
                });
            }
        } catch (e: any) {
            const errorMessage = e.message || 'An unexpected error occurred.';
            setError(errorMessage);
            toast({
              variant: 'destructive',
              title: 'Audio Generation Failed',
              description: errorMessage,
            });
        }
    });
  };

  return (
    <div className="flex flex-col gap-4 p-6 border rounded-lg bg-card/50">
      <h3 className="font-headline text-xl font-semibold">AI Narration</h3>

      {audioDataUri && <AudioPlayer audioDataUri={audioDataUri} />}

      {!audioDataUri && (
        <Button onClick={handleListen} disabled={isPending} size="lg">
          {isPending ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Generating...
            </>
          ) : (
            'Listen to Narration'
          )}
        </Button>
      )}

      {error && !isPending && (
        <div className="flex items-center gap-2 text-destructive">
          <AlertCircle className="h-4 w-4" />
          <p className="text-sm">{error}</p>
        </div>
      )}
    </div>
  );
}
