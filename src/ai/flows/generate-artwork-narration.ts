'use server';

/**
 * @fileOverview Generates audio narration for a given artwork description using a text-to-speech model.
 *
 * - generateArtworkNarration - A function that generates audio narration for the artwork.
 * - GenerateArtworkNarrationInput - The input type for the generateArtworkNarration function.
 * - GenerateArtworkNarrationOutput - The return type for the generateArtworkNarration function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import wav from 'wav';

const GenerateArtworkNarrationInputSchema = z.object({
  artworkDescription: z
    .string()
    .describe('The description of the artwork to generate narration for.'),
});
export type GenerateArtworkNarrationInput = z.infer<typeof GenerateArtworkNarrationInputSchema>;

const GenerateArtworkNarrationOutputSchema = z.object({
  audioDataUri: z
    .string()
    .describe('The audio narration for the artwork, as a data URI in WAV format.'),
});
export type GenerateArtworkNarrationOutput = z.infer<typeof GenerateArtworkNarrationOutputSchema>;

export async function generateArtworkNarration(
  input: GenerateArtworkNarrationInput
): Promise<GenerateArtworkNarrationOutput> {
  return generateArtworkNarrationFlow(input);
}

const generateArtworkNarrationFlow = ai.defineFlow(
  {
    name: 'generateArtworkNarrationFlow',
    inputSchema: GenerateArtworkNarrationInputSchema,
    outputSchema: GenerateArtworkNarrationOutputSchema,
  },
  async input => {
    const {media} = await ai.generate({
      model: 'googleai/gemini-2.5-flash-preview-tts',
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: {voiceName: 'Algenib'},
          },
        },
      },
      prompt: input.artworkDescription,
    });
    if (!media) {
      throw new Error('no media returned');
    }
    const audioBuffer = Buffer.from(
      media.url.substring(media.url.indexOf(',') + 1),
      'base64'
    );
    return {
      audioDataUri: 'data:audio/wav;base64,' + (await toWav(audioBuffer)),
    };
  }
);

async function toWav(
  pcmData: Buffer,
  channels = 1,
  rate = 24000,
  sampleWidth = 2
): Promise<string> {
  return new Promise((resolve, reject) => {
    const writer = new wav.Writer({
      channels,
      sampleRate: rate,
      bitDepth: sampleWidth * 8,
    });

    let bufs = [] as any[];
    writer.on('error', reject);
    writer.on('data', function (d) {
      bufs.push(d);
    });
    writer.on('end', function () {
      resolve(Buffer.concat(bufs).toString('base64'));
    });

    writer.write(pcmData);
    writer.end();
  });
}
