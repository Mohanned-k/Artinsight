import Link from 'next/link';
import { Button } from './ui/button';
import { Camera, Home, LayoutGrid, Palette, Shield } from 'lucide-react';
import {
    Sheet,
    SheetContent,
    SheetTrigger,
  } from "@/components/ui/sheet"

export default function Header() {
  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-16 max-w-screen-2xl items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Palette className="h-6 w-6 text-primary" />
          <span className="font-headline text-xl font-bold">ArtInsight</span>
        </Link>
        <nav className="hidden md:flex items-center space-x-2">
          <Button variant="ghost" asChild>
            <Link href="/">
              <Home className="h-4 w-4 mr-2" />
              Home
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/scan">
              <Camera className="h-4 w-4 mr-2" />
              Scan
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/browse">
              <LayoutGrid className="h-4 w-4 mr-2" />
              Browse
            </Link>
          </Button>
          <Button variant="ghost" asChild>
            <Link href="/admin/login">
              <Shield className="h-4 w-4 mr-2" />
              Admin
            </Link>
          </Button>
        </nav>
        <div className="md:hidden">
            <Sheet>
                <SheetTrigger asChild>
                    <Button size="icon" variant="outline">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5"><line x1="4" x2="20" y1="12" y2="12"></line><line x1="4" x2="20" y1="6" y2="6"></line><line x1="4" x2="20" y1="18" y2="18"></line></svg>
                        <span className="sr-only">Toggle Menu</span>
                    </Button>
                </SheetTrigger>
                <SheetContent side="right">
                    <nav className="grid gap-4 text-lg font-medium mt-8">
                        <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
                            <Home className="h-5 w-5" />
                            Home
                        </Link>
                        <Link href="/scan" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
                            <Camera className="h-5 w-5" />
                            Scan
                        </Link>
                        <Link href="/browse" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
                           <LayoutGrid className="h-5 w-5" />
                           Browse
                        </Link>
                        <Link href="/admin/login" className="flex items-center gap-2 text-muted-foreground hover:text-foreground">
                           <Shield className="h-5 w-5" />
                           Admin
                        </Link>
                    </nav>
                </SheetContent>
            </Sheet>
        </div>
      </div>
    </header>
  );
}
