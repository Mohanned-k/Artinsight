'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { UploadCloud, Loader2 } from 'lucide-react';
import { addArtwork } from '@/lib/actions';
import { useState } from 'react';

const formSchema = z.object({
  title: z.string().min(2, 'Title must be at least 2 characters.'),
  artist: z.string().min(2, 'Artist name must be at least 2 characters.'),
  year: z.string().min(4, 'Year must be at least 4 characters.'),
  description: z.string().min(10, 'Description must be at least 10 characters.'),
  image: z.instanceof(FileList).refine((files) => files?.length === 1, 'Image is required.'),
  generateAudio: z.boolean().default(false),
});

export default function AdminUploadPage() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      title: '',
      artist: '',
      year: '',
      description: '',
      image: undefined,
      generateAudio: true,
    },
  });

  const fileRef = form.register("image");

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    const file = values.image[0];

    if (!file) {
        toast({ variant: 'destructive', title: 'No file selected' });
        setIsSubmitting(false);
        return;
    }

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
        const base64Image = reader.result as string;

        const result = await addArtwork({
            title: values.title,
            artist: values.artist,
            year: values.year,
            description: values.description,
            image: base64Image,
            generateAudio: values.generateAudio,
        });

        if (result.success) {
            toast({
              title: 'Artwork Submitted',
              description: `${values.title} has been added to the gallery.`,
            });
            form.reset();
        } else {
            toast({
              variant: 'destructive',
              title: 'Upload Failed',
              description: result.error,
            });
        }
        setIsSubmitting(false);
    };
    reader.onerror = () => {
        toast({ variant: 'destructive', title: 'Failed to read file' });
        setIsSubmitting(false);
    }
  }

  return (
    <div className="space-y-8">
      <h1 className="font-headline text-3xl md:text-4xl font-bold tracking-tight">
        Upload New Artwork
      </h1>
      <Card>
        <CardHeader>
          <CardTitle>Artwork Details</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="The Starry Night" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="grid md:grid-cols-2 gap-8">
                <FormField
                  control={form.control}
                  name="artist"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Artist</FormLabel>
                      <FormControl>
                        <Input placeholder="Vincent van Gogh" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="year"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Year</FormLabel>
                      <FormControl>
                        <Input placeholder="1889" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Description</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="A detailed description of the artwork..."
                        className="min-h-[120px]"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="image"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Image File</FormLabel>
                    <FormControl>
                        <div className="flex items-center justify-center w-full">
                            <label htmlFor="dropzone-file" className="flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-muted hover:bg-muted/80">
                                <div className="flex flex-col items-center justify-center pt-5 pb-6">
                                    <UploadCloud className="w-8 h-8 mb-4 text-muted-foreground" />
                                    <p className="mb-2 text-sm text-muted-foreground"><span className="font-semibold">Click to upload</span> or drag and drop</p>
                                    <p className="text-xs text-muted-foreground">PNG, JPG, or WEBP (MAX. 5MB)</p>
                                </div>
                                <Input id="dropzone-file" type="file" className="hidden" {...fileRef}
                                />
                            </label>
                        </div> 
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="generateAudio"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4 shadow-sm">
                    <FormControl>
                      <Checkbox
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                    <div className="space-y-1 leading-none">
                      <FormLabel>Generate AI Narration</FormLabel>
                      <FormDescription>
                        Automatically create and save an audio narration for this
                        artwork.
                      </FormDescription>
                    </div>
                  </FormItem>
                )}
              />
              <Button type="submit" size="lg" disabled={isSubmitting}>
                {isSubmitting ? (
                    <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                    </>
                ) : 'Submit Artwork'}
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
