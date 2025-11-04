'use client';

import { useState, useTransition, useRef, useEffect } from 'react';
import type { Artwork } from '@/lib/placeholder-images';
import { getChatResponse } from '@/lib/actions';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Loader2, Send, MessageSquare, Sparkles } from 'lucide-react';
import { ScrollArea } from './ui/scroll-area';
import { Avatar, AvatarFallback } from './ui/avatar';
import { cn } from '@/lib/utils';

interface ArtworkChatProps {
  artwork: Artwork;
}

type Message = {
  sender: 'user' | 'ai';
  text: string;
};

export default function ArtworkChat({ artwork }: ArtworkChatProps) {
  const [isPending, startTransition] = useTransition();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const scrollAreaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollAreaRef.current) {
      scrollAreaRef.current.scrollTo({ top: scrollAreaRef.current.scrollHeight });
    }
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isPending) return;

    const userMessage: Message = { sender: 'user', text: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');

    startTransition(async () => {
      const result = await getChatResponse({
        artwork: {
          title: artwork.title,
          artist: artwork.artist,
          year: artwork.year,
          description: artwork.description,
        },
        question: input,
      });

      if (result.answer) {
        const aiMessage: Message = { sender: 'ai', text: result.answer };
        setMessages(prev => [...prev, aiMessage]);
      } else {
        const errorMessage: Message = {
          sender: 'ai',
          text: result.error || "Sorry, I couldn't get a response. Please try again.",
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    });
  };

  return (
    <Card className="max-w-3xl mx-auto">
      <CardHeader className="flex flex-row items-center gap-3">
        <MessageSquare className="h-6 w-6 text-primary" />
        <CardTitle className="font-headline tracking-tight">Ask about the Artwork</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="border rounded-lg p-4 h-[400px] flex flex-col">
          <ScrollArea className="flex-grow pr-4" ref={scrollAreaRef}>
            <div className="space-y-4">
              {messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-full text-center text-muted-foreground p-8">
                  <Sparkles className="h-10 w-10 mb-4 text-primary/50" />
                  <p className="font-medium">Curious about something?</p>
                  <p className="text-sm">Ask about the artist's technique, the story behind the piece, or its historical context.</p>
                </div>
              ) : (
                messages.map((message, index) => (
                  <div
                    key={index}
                    className={cn(
                      'flex items-start gap-3',
                      message.sender === 'user' ? 'justify-end' : 'justify-start'
                    )}
                  >
                    {message.sender === 'ai' && (
                      <Avatar className="h-8 w-8 bg-primary text-primary-foreground">
                        <AvatarFallback>
                          <Sparkles className="h-4 w-4" />
                        </AvatarFallback>
                      </Avatar>
                    )}
                    <div
                      className={cn(
                        'max-w-sm rounded-lg p-3 text-sm',
                        message.sender === 'user'
                          ? 'bg-primary text-primary-foreground'
                          : 'bg-muted'
                      )}
                    >
                      {message.text}
                    </div>
                     {message.sender === 'user' && (
                      <Avatar className="h-8 w-8 bg-secondary text-secondary-foreground">
                        <AvatarFallback>
                          U
                        </AvatarFallback>
                      </Avatar>
                    )}
                  </div>
                ))
              )}
               {isPending && (
                <div className="flex items-start gap-3 justify-start">
                  <Avatar className="h-8 w-8 bg-primary text-primary-foreground">
                    <AvatarFallback>
                      <Sparkles className="h-4 w-4" />
                    </AvatarFallback>
                  </Avatar>
                  <div className="bg-muted rounded-lg p-3">
                    <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
                  </div>
                </div>
              )}
            </div>
          </ScrollArea>
          <form onSubmit={handleSendMessage} className="mt-4 flex gap-2">
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="e.g., What does this painting symbolize?"
              disabled={isPending}
            />
            <Button type="submit" disabled={isPending || !input.trim()}>
              {isPending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span className="sr-only">Send</span>
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
