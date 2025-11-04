import { PlaceHolderImages } from '@/lib/placeholder-images';
import { notFound } from 'next/navigation';
import Image from 'next/image';
import { Badge } from '@/components/ui/badge';
import ArtworkDetailClient from '@/components/ArtworkDetailClient';
import ArtworkChat from '@/components/ArtworkChat';
import type { Metadata, ResolvingMetadata } from 'next';

type Props = {
  params: { id: string };
};

export async function generateMetadata(
  { params }: Props,
  parent: ResolvingMetadata
): Promise<Metadata> {
  const artwork = PlaceHolderImages.find((art) => art.id === params.id);

  if (!artwork) {
    return {
      title: 'Artwork Not Found | ArtInsight',
    };
  }

  return {
    title: `${artwork.title} by ${artwork.artist} | ArtInsight`,
    description: artwork.description,
  };
}

export default function ArtPage({ params }: Props) {
  const artwork = PlaceHolderImages.find((art) => art.id === params.id);

  if (!artwork) {
    notFound();
  }

  return (
    <div className="container mx-auto px-4 py-8 md:px-6 md:py-12">
      <div className="grid md:grid-cols-5 gap-8 lg:gap-12">
        <div className="md:col-span-3">
          <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg shadow-lg">
            <Image
              src={artwork.imageUrl}
              alt={artwork.title}
              fill
              className="object-contain"
              data-ai-hint={artwork.imageHint}
              sizes="(max-width: 768px) 100vw, 60vw"
            />
          </div>
        </div>
        <div className="md:col-span-2 space-y-8">
          <div>
            <h1 className="font-headline text-4xl md:text-5xl font-bold tracking-tight">
              {artwork.title}
            </h1>
            <h2 className="mt-2 text-2xl text-muted-foreground">
              {artwork.artist}
            </h2>
            <div className="mt-4 flex items-center gap-2">
              <Badge variant="secondary">{artwork.year}</Badge>
            </div>
            <p className="mt-6 text-base md:text-lg leading-relaxed text-foreground/80">
              {artwork.description}
            </p>
          </div>
          <ArtworkDetailClient artwork={artwork} />
        </div>
      </div>
      <div className="mt-12 lg:mt-16">
        <ArtworkChat artwork={artwork} />
      </div>
    </div>
  );
}

export async function generateStaticParams() {
  return PlaceHolderImages.map((artwork) => ({
    id: artwork.id,
  }));
}
