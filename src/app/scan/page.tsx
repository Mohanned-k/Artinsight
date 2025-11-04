import CameraView from '@/components/CameraView';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Scan Artwork | ArtInsight',
  description: 'Use your camera to identify a painting.',
};

export default function ScanPage() {
  return (
    <div className="w-full h-full flex-grow flex flex-col">
      <CameraView />
    </div>
  );
}
