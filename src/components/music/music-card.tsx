
"use client";

import Image from "next/image";
import type { Song } from "@/lib/types";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Download, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import { Badge } from "../ui/badge";
import { differenceInDays } from "date-fns";

const musicThumbnail = PlaceHolderImages.find(p => p.id === 'music-thumbnail');

export function MusicCard({ song }: { song: Song }) {

  const isNew = song.createdAt && differenceInDays(new Date(), song.createdAt.toDate()) <= 7;

  return (
    <Card className="group flex flex-col overflow-hidden border-border transition-all duration-300 hover:border-primary hover:shadow-[0_0_20px_hsl(var(--primary))] hover:-translate-y-1 bg-card/80 backdrop-blur-sm">
      <CardHeader className="p-0">
        <div className="relative aspect-video w-full overflow-hidden">
          <Image 
            src={musicThumbnail?.imageUrl ?? "https://picsum.photos/seed/gloria3/300/200"}
            alt={song.title}
            fill
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            data-ai-hint={musicThumbnail?.imageHint ?? "music sheet"}
          />
           <div className="absolute inset-0 bg-gradient-to-t from-card via-card/50 to-transparent"></div>
           {isNew && (
             <Badge variant="default" className="absolute top-2 right-2">
                <Clock className="mr-1 h-3 w-3" />
                New
             </Badge>
           )}
        </div>
      </CardHeader>
      <CardContent className="flex-1 p-4 -mt-12 z-10">
        <Badge variant="outline" className="mb-2 border-primary/50 bg-background/80 text-primary">{song.category}</Badge>
        <CardTitle className="text-lg leading-tight truncate font-headline">{song.title}</CardTitle>
        <p className="text-sm text-muted-foreground mt-1 truncate">{song.composer}</p>
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Button asChild className="w-full">
          <a href={song.fileURL} target="_blank" rel="noopener noreferrer" download>
            <Download className="mr-2 h-4 w-4" />
            Download
          </a>
        </Button>
      </CardFooter>
    </Card>
  );
}

export function MusicCardSkeleton() {
  return (
    <Card className="flex flex-col overflow-hidden bg-card/80 backdrop-blur-sm">
        <Skeleton className="aspect-video w-full" />
      <CardContent className="flex-1 p-4">
        <Skeleton className="h-5 w-1/3 mb-2" />
        <Skeleton className="h-6 w-full mb-1" />
        <Skeleton className="h-5 w-2/3" />
      </CardContent>
      <CardFooter className="p-4 pt-0">
        <Skeleton className="h-10 w-full" />
      </CardFooter>
    </Card>
  );
}

    