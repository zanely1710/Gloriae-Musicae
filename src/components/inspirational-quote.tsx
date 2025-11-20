"use client";

import { useEffect, useState } from 'react';
import { generateInspirationalQuote, type InspirationalQuoteOutput } from '@/ai/flows/generate-inspirational-quote';
import { Skeleton } from '@/components/ui/skeleton';
import { ScrollReveal } from './effects/scroll-reveal';

export function InspirationalQuote() {
  const [data, setData] = useState<InspirationalQuoteOutput | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchQuote = async () => {
      try {
        setLoading(true);
        const result = await generateInspirationalQuote();
        setData(result);
      } catch (error) {
        console.error("Failed to generate quote:", error);
        setData({ quote: "Music is the language of the spirit. It opens the secret of life bringing peace, abolishing strife." });
      } finally {
        setLoading(false);
      }
    };

    fetchQuote();
  }, []);

  return (
    <ScrollReveal className="flex justify-center">
        {loading ? (
            <div className="space-y-2 w-full max-w-xl">
                <Skeleton className="h-6 w-full" />
                <Skeleton className="h-6 w-3/4" />
            </div>
        ) : (
            <blockquote className="max-w-xl text-center font-serif text-lg italic text-foreground/80 transition-opacity duration-500 md:text-xl">
                “{data?.quote}”
            </blockquote>
        )}
    </ScrollReveal>
  );
}
