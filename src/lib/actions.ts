'use server';

import { generateArtworkNarration } from '@/ai/flows/generate-artwork-narration';
import { matchArtworkAndProvideDetails } from '@/ai/flows/match-artwork-and-provide-details';
import { chatWithArtwork, type ChatWithArtworkInput } from '@/ai/flows/chat-with-artwork';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import * as fs from 'fs/promises';
import path from 'path';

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

export async function addArtwork(data: {
  title: string;
  artist: string;
  year: string;
  description: string;
  image: string; // Base64 encoded image
  generateAudio: boolean;
}) {
  try {
    const jsonPath = path.join(process.cwd(), 'src', 'lib', 'placeholder-images.json');
    const fileContent = await fs.readFile(jsonPath, 'utf-8');
    const artworksData = JSON.parse(fileContent);

    // This is a simplified approach. In a real-world scenario, you would
    // upload the image to a storage service (like Firebase Storage) and get a URL.
    // For this example, we'll use the base64 data URI directly, although this is not optimal.
    const newArtwork = {
      id: data.title.toLowerCase().replace(/\s+/g, '-'),
      title: data.title,
      artist: data.artist,
      year: data.year,
      description: data.description,
      imageUrl: data.image,
      imageHint: `${data.title.split(' ').slice(0, 2).join(' ').toLowerCase()}`, // Basic hint generation
    };

    artworksData.placeholderImages.push(newArtwork);

    await fs.writeFile(jsonPath, JSON.stringify(artworksData, null, 2));
    
    // Optionally handle audio generation
    if (data.generateAudio) {
      // In a real app, you might trigger a background job for this.
      // For now, we just log it.
      console.log(`Audio generation requested for ${data.title}`);
    }

    return { success: true, message: 'Artwork added successfully!' };
  } catch (error) {
    console.error('Error adding artwork:', error);
    const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred.';
    return { success: false, error: `Failed to add artwork. ${errorMessage}` };
  }
}