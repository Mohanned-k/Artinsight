'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import {
  BarChart,
  UploadCloud,
  Palette,
  Settings,
} from 'lucide-react';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '../ui/tooltip';

const navItems = [
  { href: '/admin', label: 'Dashboard', icon: BarChart },
  { href: '/admin/upload', label: 'Upload Artwork', icon: UploadCloud },
];

export default function AdminSidebar() {
  const pathname = usePathname();

  return (
    <TooltipProvider>
      <aside className="w-16 md:w-64 bg-background border-r flex flex-col">
        <div className="h-16 border-b flex items-center justify-center md:justify-start md:px-6">
          <Link href="/admin" className="flex items-center gap-2">
            <Palette className="h-6 w-6 text-primary" />
            <span className="hidden md:inline font-headline text-xl font-bold">Admin</span>
          </Link>
        </div>
        <nav className="flex-1 flex flex-col items-center md:items-stretch gap-2 px-2 py-4">
          {navItems.map((item) => {
            const isActive = pathname === item.href;
            return (
              <Tooltip key={item.href} delayDuration={0}>
                <TooltipTrigger asChild>
                  <Link
                    href={item.href}
                    className={cn(
                      'flex items-center justify-center md:justify-start gap-3 rounded-lg px-3 py-2 text-muted-foreground transition-all hover:text-primary hover:bg-muted',
                      isActive && 'bg-primary/10 text-primary',
                      'h-12 w-12 md:h-auto md:w-auto'
                    )}
                  >
                    <item.icon className="h-5 w-5" />
                    <span className="hidden md:inline font-medium">{item.label}</span>
                  </Link>
                </TooltipTrigger>
                <TooltipContent side="right" className="md:hidden">
                    {item.label}
                </TooltipContent>
              </Tooltip>
            );
          })}
        </nav>
      </aside>
    </TooltipProvider>
  );
}
