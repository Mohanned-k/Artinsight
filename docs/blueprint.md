# **App Name**: ArtInsight

## Core Features:

- Anonymous Authentication: Enable anonymous user authentication using Firebase Auth for visitor-side access without requiring personal information.
- Artwork Scanning: Capture painting images via device camera; send them to a Firebase Cloud Function for analysis and matching.
- AI-Powered Artwork Recognition: Create embeddings from the uploaded image via Vertex AI, match these embeddings with those stored in Firestore, and provide options like retrying or QR code fallback if a match isn't immediately found.
- Artwork Details Display: Present artwork details (title, artist, year, description, image, and AI-generated audio narration) upon successful match from Firestore.
- Gallery Browsing: Implement a gallery view for users to browse available artworks within the app.
- Usage Analytics Tracking: Anonymously log events (painting scans, view time, session ID) using Firestore to track user engagement without collecting PII.
- Admin Dashboard with Analytics: Enable authorized admin users to add artworks, auto-generate TTS audio, and view visitor analytics (most scanned artworks, number of scans, dwell time) via charts and data visualization tools.

## Style Guidelines:

- Primary color: Deep indigo (#3F51B5), inspired by the color often found in paintings and artworks; suggests trust and sophistication.
- Background color: Very light desaturated indigo (#F0F2F9).
- Accent color: Violet (#9C27B0), a brighter, complementary shade of indigo to highlight key UI elements.
- Body text: 'PT Sans', a clear sans-serif for easy readability; Headline: 'Playfair', a modern sans-serif with high contrast lines for an elegant feel. Pair with 'PT Sans' for longer body text.
- Use a set of consistent, minimalist icons throughout the app to represent actions, categories, and information, maintaining a clean and intuitive interface.
- Maintain a clean and modern layout, ensuring that the artwork takes center stage, and information is presented clearly and concisely.
- Subtle transitions and animations to provide feedback and guide the user through the scanning process and artwork information, creating a smooth user experience.