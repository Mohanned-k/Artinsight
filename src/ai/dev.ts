import { config } from 'dotenv';
config();

import '@/ai/flows/generate-artwork-narration.ts';
import '@/ai/flows/match-artwork-and-provide-details.ts';
import '@/ai/flows/chat-with-artwork.ts';
