import data from './placeholder-images.json';

export type Artwork = {
  id: string;
  title: string;
  artist: string;
  year: string;
  description: string;
  imageUrl: string;
  imageHint: string;
};

export const PlaceHolderImages: Artwork[] = data.placeholderImages;
