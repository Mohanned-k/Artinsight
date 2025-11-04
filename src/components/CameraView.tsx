'use client';

import { useState, useTransition, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from './ui/button';
import { Camera, Loader2, AlertTriangle, LayoutGrid, RotateCw } from 'lucide-react';
import { handleScan } from '@/lib/actions';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

export default function CameraView() {
  const [isScanning, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [hasCameraPermission, setHasCameraPermission] = useState<boolean | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const getCameraPermission = async () => {
      try {
        const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
        setHasCameraPermission(true);

        if (videoRef.current) {
          videoRef.current.srcObject = stream;
        }
      } catch (error) {
        console.error('Error accessing camera:', error);
        setHasCameraPermission(false);
      }
    };

    getCameraPermission();
    
    // Cleanup function to stop media stream
    return () => {
        if (videoRef.current && videoRef.current.srcObject) {
            const stream = videoRef.current.srcObject as MediaStream;
            stream.getTracks().forEach(track => track.stop());
        }
    }

  }, []);


  const handleScanClick = () => {
    setError(null);
    
    if (!hasCameraPermission) {
        setError("Camera permission is required to scan artwork.");
        return;
    }
    
    if (!videoRef.current) {
        setError("Camera feed is not available.");
        return;
    }

    startTransition(async () => {
      // Capture a frame from the video stream
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!canvas) {
        setError("Failed to initialize canvas for scanning.");
        return;
      }
      
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const context = canvas.getContext('2d');
      if (!context) {
        setError("Failed to get canvas context.");
        return;
      }
      context.drawImage(video, 0, 0, canvas.width, canvas.height);
      const photoDataUri = canvas.toDataURL('image/jpeg');

      const result = await handleScan(photoDataUri);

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
        <video ref={videoRef} className="w-full h-full object-cover" autoPlay muted playsInline />
        <canvas ref={canvasRef} className="hidden" />

        {hasCameraPermission === null && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/70">
                <Loader2 className="h-8 w-8 animate-spin text-white" />
                <p className="mt-4 text-white/80">Requesting camera access...</p>
            </div>
        )}

        <div className="absolute inset-4 border-2 border-dashed border-white/50 rounded-md pointer-events-none" />

        {hasCameraPermission === false && (
            <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 p-4">
                <Alert variant="destructive" className="max-w-sm">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertTitle>Camera Access Denied</AlertTitle>
                    <AlertDescription>
                        Please enable camera permissions in your browser settings to use this feature.
                    </AlertDescription>
                </Alert>
            </div>
        )}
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
            disabled={isScanning || hasCameraPermission !== true}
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
