
'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useUser } from '@/firebase';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Header } from '@/components/layout/header';
import { ScrollReveal } from '@/components/effects/scroll-reveal';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { InspirationalQuote } from '@/components/inspirational-quote';
import { ArrowRight, Music } from 'lucide-react';
import StarfieldBackground from '@/components/effects/starfield-background';

export default function Home() {
  const { user } = useUser();
  const eleandreImage = PlaceHolderImages.find((img) => img.id === 'eleandre-portrait');
  const heroImage = PlaceHolderImages.find((img) => img.id === 'hero-celestial');

  return (
    <div className="flex min-h-screen flex-col bg-transparent">
        <Header />
        <main className="flex-1">
        <section className="relative flex h-screen w-full items-center justify-center overflow-hidden">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              data-ai-hint={heroImage.imageHint}
              priority
            />
          )}
          <StarfieldBackground />
          <div className="absolute inset-0 bg-black/60" />
          <div className="absolute inset-0 bg-gradient-to-t from-background via-transparent to-transparent" />
          <div className="relative z-10 mx-4 flex flex-col items-center text-center">
            <ScrollReveal>
                <div className="relative">
                     <Music
                        className="absolute -top-12 -left-12 w-32 h-32 text-primary/10 transform-gpu -rotate-12"
                        strokeWidth="0.5"
                    />
                    <h1 className="font-headline text-5xl font-bold tracking-tight text-white md:text-7xl lg:text-8xl animate-float">
                        Gloriae Musica
                    </h1>
              </div>
            </ScrollReveal>
            <ScrollReveal delay={200}>
              <p className="mt-6 max-w-2xl text-lg font-light text-foreground/80 md:text-xl">
                A digital archive of sacred music, bridging tradition with modern accessibility.
              </p>
            </ScrollReveal>
             <ScrollReveal delay={400}>
                <Button asChild size="lg" className="mt-8 group animate-sparkle">
                    <Link href={user ? "/dashboard" : "/login"}>
                        Explore the Archive
                        <ArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                    </Link>
                </Button>
            </ScrollReveal>
          </div>
        </section>

        <section id="about" className="py-20 sm:py-32 bg-transparent relative z-10">
          <div className="container mx-auto px-4">
            <ScrollReveal>
              <h2 className="mb-12 text-center font-headline text-4xl font-bold md:text-5xl">
                About the Project
              </h2>
            </ScrollReveal>
            <div className="mx-auto max-w-4xl">
              <ScrollReveal>
                <Card className="overflow-hidden border-primary/20 bg-card/80 backdrop-blur-sm">
                  <div className="grid md:grid-cols-3">
                    <div className="relative h-64 w-full md:h-auto">
                      {eleandreImage && (
                         <Image
                            src={eleandreImage.imageUrl}
                            alt={eleandreImage.description}
                            fill
                            className="object-cover"
                            data-ai-hint={eleandreImage.imageHint}
                          />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-card via-transparent to-transparent md:bg-gradient-to-r"></div>
                    </div>
                    <div className="p-8 md:col-span-2">
                      <h3 className="font-headline text-2xl font-bold text-primary">Sem. Eleandre John Del Rosario</h3>
                      <p className="mt-2 text-sm text-foreground/70 uppercase tracking-widest">14-year-old seminarian from Maria Assumpta Seminary</p>
                      <p className="mt-4 text-foreground/90 font-light">
                        Eleandre initiated Gloriae Musica as a digital sanctuary for sacred music. This platform is his contribution to the global church community, leveraging technology to provide accessible liturgical resources for choirs and musicians. He also authored <span className="font-semibold text-primary/90">"Kape’t Pandesal"</span>, a databank of reflections on faith, existential queries, and hope.
                      </p>
                      <blockquote className="mt-6 border-l-2 border-primary pl-4 font-body italic text-foreground/80">
                        “Music is a higher revelation than all wisdom and philosophy.”
                      </blockquote>
                    </div>
                  </div>
                </Card>
              </ScrollReveal>
            </div>
          </div>
        </section>

        <section className="py-20 sm:py-32 relative z-10">
            <div className="container mx-auto px-4">
              <ScrollReveal>
                <h2 className="mb-12 text-center font-headline text-4xl font-bold md:text-5xl">
                    Daily Reflection
                </h2>
                </ScrollReveal>
                <ScrollReveal>
                    <div className="mx-auto max-w-2xl">
                        <InspirationalQuote />
                    </div>
                </ScrollReveal>
            </div>
        </section>
      </main>
      <footer className="w-full border-t border-white/10 bg-transparent p-4 text-center text-sm text-foreground/50 relative z-10">
          <p>&copy; {new Date().getFullYear()} Gloriae Musica. All rights reserved.</p>
          <div className="absolute bottom-4 right-4">
            <Button asChild variant="link" size="sm" className="text-foreground/30 hover:text-primary">
                <Link href="/admin-login">sys-admin</Link>
            </Button>
          </div>
      </footer>
    </div>
  );
}
