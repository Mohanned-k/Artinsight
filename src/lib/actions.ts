// @ts-nocheck
'use server';

import { generateArtworkNarration } from '@/ai/flows/generate-artwork-narration';
import { matchArtworkAndProvideDetails } from '@/ai/flows/match-artwork-and-provide-details';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { redirect } from 'next/navigation';

export async function getNarration(description: string) {
  try {
    const result = await generateArtworkNarration({
      artworkDescription: description,
    });
    return { audioDataUri: result.audioDataUri };
  } catch (error) {
    console.error('Error generating narration:', error);
    return { error: 'Failed to generate audio narration.' };
  }
}

export async function handleScan(photoDataUri: string) {
  try {
    // In a real app, photoDataUri would be from the camera.
    // Here we simulate it. The AI flow is also mocked.
    const result = await matchArtworkAndProvideDetails({
      photoDataUri: 'data:image/jpeg;base64,dummy', // The backend is mocked, so the data URI content doesn't matter
    });

    if (result.matchFound && result.artworkDetails) {
      // The mock flow always returns 'Mona Lisa'. Find its ID.
      const matchedArtwork = PlaceHolderImages.find(
        (art) => art.title === result.artworkDetails.title
      );
      if (matchedArtwork) {
        return { success: true, artworkId: matchedArtwork.id };
      }
    }
    return { success: false, message: 'No match found for the artwork.' };
  } catch (error) {
    console.error('Scan failed:', error);
    return { success: false, message: 'An unexpected error occurred during the scan.' };
  }
}
