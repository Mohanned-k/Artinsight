'use server';
/**
 * @fileOverview This file defines a Genkit flow for a chatbot that answers questions about a specific artwork.
 *
 * - chatWithArtwork - A function that handles the chatbot conversation.
 * - ChatWithArtworkInput - The input type for the chatWithArtwork function.
 * - ChatWithArtworkOutput - The return type for the chatWithArtwork function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ArtworkContextSchema = z.object({
  title: z.string(),
  artist: z.string(),
  year: z.string(),
  description: z.string(),
});

export const ChatWithArtworkInputSchema = z.object({
  artwork: ArtworkContextSchema.describe('The artwork context.'),
  question: z.string().describe("The user's question about the artwork."),
});
export type ChatWithArtworkInput = z.infer<typeof ChatWithArtworkInputSchema>;

export const ChatWithArtworkOutputSchema = z.object({
  answer: z.string().describe("The AI's answer to the user's question."),
});
export type ChatWithArtworkOutput = z.infer<typeof ChatWithArtworkOutputSchema>;

export async function chatWithArtwork(input: ChatWithArtworkInput): Promise<ChatWithArtworkOutput> {
  return chatWithArtworkFlow(input);
}

const chatPrompt = ai.definePrompt({
  name: 'chatWithArtworkPrompt',
  input: {schema: ChatWithArtworkInputSchema},
  output: {schema: ChatWithArtworkOutputSchema},
  prompt: `
    You are a friendly and knowledgeable art expert acting as a museum guide.
    A user is asking a question about a piece of artwork. Use the provided details to answer their question in a conversational and informative way.

    Keep your answers concise and engaging.

    Artwork Details:
    - Title: {{{artwork.title}}}
    - Artist: {{{artwork.artist}}}
    - Year: {{{artwork.year}}}
    - Description: {{{artwork.description}}}

    User's Question:
    "{{{question}}}"
  `,
});

const chatWithArtworkFlow = ai.defineFlow(
  {
    name: 'chatWithArtworkFlow',
    inputSchema: ChatWithArtworkInputSchema,
    outputSchema: ChatWithArtworkOutputSchema,
  },
  async input => {
    const {output} = await chatPrompt(input);
    return output!;
  }
);
