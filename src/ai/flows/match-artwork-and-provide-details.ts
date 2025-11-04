'use server';
/**
 * @fileOverview This file defines a Genkit flow to match an artwork based on a scanned image and provide its details,
 * including AI-generated audio narration.
 *
 * - matchArtworkAndProvideDetails - A function that orchestrates the process of matching an artwork and providing its details.
 * - MatchArtworkAndProvideDetailsInput - The input type for the matchArtworkAndProvideDetails function.
 * - MatchArtworkAndProvideDetailsOutput - The return type for the matchArtworkAndProvideDetails function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {generateArtworkNarration} from '@/ai/flows/generate-artwork-narration';
import { PlaceHolderImages } from '@/lib/placeholder-images';

const MatchArtworkAndProvideDetailsInputSchema = z.object({
  photoDataUri: z
    .string()
    .describe(
      "A photo of the artwork, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'."
    ),
});
export type MatchArtworkAndProvideDetailsInput = z.infer<typeof MatchArtworkAndProvideDetailsInputSchema>;

const ArtworkDetailsSchema = z.object({
  title: z.string().describe('The title of the artwork.'),
  artist: z.string().describe('The artist of the artwork.'),
  year: z.string().describe('The year the artwork was created.'),
  description: z.string().describe('A detailed description of the artwork.'),
  imageUrl: z.string().describe('URL of the artwork image.'),
  audioUrl: z.string().optional().describe('URL of the AI-generated audio narration for the artwork, if available.'),
});

const MatchArtworkAndProvideDetailsOutputSchema = z.object({
  artworkDetails: ArtworkDetailsSchema.optional().describe('The details of the matched artwork, if found.'),
  matchFound: z.boolean().describe('Whether a matching artwork was found or not.'),
});
export type MatchArtworkAndProvideDetailsOutput = z.infer<typeof MatchArtworkAndProvideDetailsOutputSchema>;

export async function matchArtworkAndProvideDetails(input: MatchArtworkAndProvideDetailsInput): Promise<MatchArtworkAndProvideDetailsOutput> {
  return matchArtworkAndProvideDetailsFlow(input);
}

const matchArtworkAndProvideDetailsFlow = ai.defineFlow(
  {
    name: 'matchArtworkAndProvideDetailsFlow',
    inputSchema: MatchArtworkAndProvideDetailsInputSchema,
    outputSchema: MatchArtworkAndProvideDetailsOutputSchema,
  },
  async input => {
    // This is a placeholder that always returns a positive match with mock data for "Mona Lisa".
    const mockArtworkDetails = PlaceHolderImages.find(art => art.id === 'mona-lisa');

    if (!mockArtworkDetails) {
        throw new Error("Mock artwork 'Mona Lisa' not found in seed data.");
    }

    const matchFound = true;

    let audioDataUri: string | undefined = undefined;
    try {
      const narrationOutput = await generateArtworkNarration({ artworkDescription: mockArtworkDetails.description });
      audioDataUri = narrationOutput.audioDataUri;
    } catch (error) {
      console.error('Error generating narration:', error);
    }
    
    const artworkDetailsWithAudio = {
        ...mockArtworkDetails,
        audioUrl: audioDataUri,
    }

    return {
      artworkDetails: matchFound ? artworkDetailsWithAudio : undefined,
      matchFound: matchFound,
    };
  }
);
