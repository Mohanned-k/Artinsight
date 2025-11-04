'use client';

import { useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from './ui/button';
import { Camera, Loader2, AlertTriangle, LayoutGrid, RotateCw } from 'lucide-react';
import { handleScan } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export default function CameraView() {
  const [isScanning, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const { toast } = useToast();

  const handleScanClick = () => {
    setError(null);
    startTransition(async () => {
      // In a real app, this would get data from a camera stream.
      // Here, we just pass a dummy value because the backend is mocked.
      const result = await handleScan('dummy-data-uri');

      if (result.success && result.artworkId) {
        toast({
          title: 'Match Found!',
          description: 'Redirecting to artwork details...',
        });
        router.push(`/art/${result.artworkId}`);
      } else {
        setError(result.message || 'An unknown error occurred.');
      }
    });
  };

  return (
    <div className="flex-grow flex flex-col items-center justify-center bg-black text-white p-4">
      <div className="relative w-full max-w-2xl aspect-[9/16] md:aspect-video bg-gray-900 rounded-lg overflow-hidden shadow-2xl flex items-center justify-center">
        {/* Placeholder for camera feed */}
        <div className="absolute inset-0">
             <Image 
                src={PlaceHolderImages[1].imageUrl} 
                alt="Camera feed placeholder" 
                fill 
                className="object-cover opacity-30" 
                data-ai-hint={PlaceHolderImages[1].imageHint}
             />
        </div>
        <div className="absolute inset-0 bg-black/40" />

        <div className="absolute inset-4 border-2 border-dashed border-white/50 rounded-md" />

        <div className="z-10 text-center">
            <Camera className="mx-auto h-16 w-16 text-white/70 mb-4" />
            <h2 className="text-xl font-bold">Point your camera at a painting</h2>
            <p className="text-sm text-white/70">Ensure the artwork is well-lit and centered.</p>
        </div>
      </div>

      <div className="mt-8 w-full max-w-md text-center">
        {error && !isScanning ? (
          <div className="bg-destructive/20 border border-destructive text-destructive-foreground p-4 rounded-md mb-6">
            <div className="flex items-center justify-center gap-3">
              <AlertTriangle className="h-6 w-6" />
              <p className="font-semibold">{error}</p>
            </div>
            <div className="mt-4 flex justify-center gap-4">
              <Button onClick={handleScanClick} variant="secondary">
                <RotateCw className="mr-2 h-4 w-4" />
                Retry Scan
              </Button>
              <Button asChild>
                <Link href="/browse">
                  <LayoutGrid className="mr-2 h-4 w-4" />
                  Browse Gallery
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <Button
            onClick={handleScanClick}
            disabled={isScanning}
            size="lg"
            className="w-full h-16 text-xl font-bold"
          >
            {isScanning ? (
              <>
                <Loader2 className="mr-3 h-6 w-6 animate-spin" />
                Scanning...
              </>
            ) : (
              <>
                <Camera className="mr-3 h-6 w-6" />
                Scan Artwork
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
