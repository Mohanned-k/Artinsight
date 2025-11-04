'use server';

import { generateArtworkNarration } from '@/ai/flows/generate-artwork-narration';
import { matchArtworkAndProvideDetails } from '@/ai/flows/match-artwork-and-provide-details';
import { chatWithArtwork, type ChatWithArtworkInput } from '@/ai/flows/chat-with-artwork';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export async function getNarration(description: string): Promise<{ audioDataUri?: string, error?: string }> {
  try {
    const result = await generateArtworkNarration({
      artworkDescription: description,
    });
    return { audioDataUri: result.audioDataUri };
  } catch (error) {
    console.error('Error generating narration:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { error: `Failed to generate audio narration. ${errorMessage}` };
  }
}

export async function handleScan(photoDataUri: string) {
  try {
    const result = await matchArtworkAndProvideDetails({
      photoDataUri: photoDataUri,
    });

    if (result.matchFound && result.artworkDetails) {
      const matchedArtwork = PlaceHolderImages.find(
        (art) => art.id === result.artworkDetails!.id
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


export async function getChatResponse(input: ChatWithArtworkInput): Promise<{ answer?: string, error?: string }> {
  try {
    const result = await chatWithArtwork(input);
    return { answer: result.answer };
  } catch (error) {
    console.error('Error getting chat response:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { error: `Failed to get response. ${errorMessage}` };
  }
}
