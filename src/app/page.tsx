
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ThemeToggle } from '@/components/theme-toggle';
import { Archive, FilePlus, List, Image } from 'lucide-react';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen">
      <header className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between py-4">
          <div />
          <ThemeToggle />
        </div>
      </header>
      <main className="flex-grow flex items-center justify-center">
        <div className="text-center p-4">
          <h1 className="font-headline text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight text-foreground mb-8">
            Bills & Delivery Challans
          </h1>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button asChild size="lg" className="font-headline w-full sm:w-auto">
              <Link href="/data-entry">
                <FilePlus className="mr-2 h-5 w-5" />
                Data Entry
              </Link>
            </Button>
            <Button asChild size="lg" className="font-headline w-full sm:w-auto">
              <Link href="/saved-files">
                <Archive className="mr-2 h-5 w-5" />
                Saved Files
              </Link>
            </Button>
            <Button asChild size="lg" className="font-headline w-full sm:w-auto">
              <Link href="/product-list">
                <List className="mr-2 h-5 w-5" />
                Product List
              </Link>
            </Button>
            <Button asChild size="lg" className="font-headline w-full sm:w-auto">
              <Link href="/page-bg">
                <Image className="mr-2 h-5 w-5" />
                Page BG
              </Link>
            </Button>
          </div>
        </div>
      </main>
      <footer className="py-4 text-center text-sm text-muted-foreground">
        <p>Created by Musadique Ali</p>
      </footer>
    </div>
  );
}
