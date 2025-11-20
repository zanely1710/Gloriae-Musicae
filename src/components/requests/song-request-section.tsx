
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { SongRequestForm } from "./song-request-form";

export function SongRequestSection() {
  return (
    <section id="requests" className="py-16 bg-transparent relative z-10">
      <div className="container mx-auto px-4">
        <div className="mx-auto max-w-4xl text-center">
            <h2 className="font-headline text-4xl font-bold md:text-5xl">
                Contact & Requests
            </h2>
            <p className="mt-4 text-lg text-foreground/80">
              Have a suggestion, found a bug, or want to request a song?
            </p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12 max-w-6xl mx-auto">
            <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
                <CardHeader>
                    <CardTitle className="font-headline">Request a Song</CardTitle>
                    <CardDescription>Can't find a piece you're looking for? Let us know!</CardDescription>
                </CardHeader>
                <CardContent>
                    <SongRequestForm />
                </CardContent>
            </Card>
            <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
                <CardHeader>
                    <CardTitle className="font-headline">Report an Issue or Contact Us</CardTitle>
                    <CardDescription>For bug reports, suggestions, or other inquiries, please reach out via email.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-2 font-light">
                    <p>For technical issues or bug reports:</p>
                    <a href="mailto:eleandrejohn503@gmail.com" className="font-semibold text-primary hover:underline">eleandrejohn503@gmail.com</a>
                    <p className="pt-4">For other inquiries or direct contact:</p>
                    <a href="mailto:ejdelrosario.jhs@assumptaseminary.ph.education" className="font-semibold text-primary hover:underline">ejdelrosario.jhs@assumptaseminary.ph.education</a>
                </CardContent>
            </Card>
        </div>
      </div>
    </section>
  );
}

    