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
      "A photo of the artwork, as a data URI that must include a MIME type and use Base64 encoding. Expected format: 'data:<mimetype>;base64,<encoded_data>'"
    ),
});
export type MatchArtworkAndProvideDetailsInput = z.infer<typeof MatchArtworkAndProvideDetailsInputSchema>;

const ArtworkDetailsSchema = z.object({
  id: z.string().describe('The ID of the artwork.'),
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

const artworkMatcherPrompt = ai.definePrompt({
    name: 'artworkMatcherPrompt',
    input: {
        schema: z.object({
            photoDataUri: z.string(),
            artworkList: z.string(),
        })
    },
    output: {
        schema: z.object({
            artworkId: z.string().describe("The ID of the artwork from the list that best matches the image. If no strong match is found, respond with 'null'.")
        })
    },
    prompt: `
        You are an art expert. Your task is to identify an artwork from an image.
        You will be given a photo of an artwork and a list of artworks from our gallery.
        Compare the photo against the list of artworks and determine which one is the best match.

        Only return the ID of the artwork from the list if you are confident in the match. If there is no clear match, return 'null'.

        Available Artworks (in JSON format):
        {{{artworkList}}}

        Image to identify:
        {{media url=photoDataUri}}
    `
});


const matchArtworkAndProvideDetailsFlow = ai.defineFlow(
  {
    name: 'matchArtworkAndProvideDetailsFlow',
    inputSchema: MatchArtworkAndProvideDetailsInputSchema,
    outputSchema: MatchArtworkAndProvideDetailsOutputSchema,
  },
  async input => {
    const artworkListStr = JSON.stringify(PlaceHolderImages.map(art => ({id: art.id, title: art.title, artist: art.artist})));
    
    const { output } = await artworkMatcherPrompt({
        photoDataUri: input.photoDataUri,
        artworkList: artworkListStr,
    });

    if (!output || !output.artworkId || output.artworkId === 'null') {
      return {
        matchFound: false,
      };
    }

    const matchedArtwork = PlaceHolderImages.find(art => art.id === output.artworkId);

    if (!matchedArtwork) {
        return { matchFound: false };
    }

    const matchFound = true;

    let audioDataUri: string | undefined = undefined;
    try {
      const narrationOutput = await generateArtworkNarration({ artworkDescription: matchedArtwork.description });
      audioDataUri = narrationOutput.audioDataUri;
    } catch (error) {
      console.error('Error generating narration:', error);
    }
    
    const artworkDetailsWithAudio = {
        ...matchedArtwork,
        audioUrl: audioDataUri,
    }

    return {
      artworkDetails: matchFound ? artworkDetailsWithAudio : undefined,
      matchFound,
    };
  }
);
