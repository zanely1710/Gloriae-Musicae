"use client";

import { useState, useMemo, useEffect } from "react";
import { collection, query, orderBy } from "firebase/firestore";
import { useCollection, useFirestore, useMemoFirebase } from "@/firebase";
import type { Song } from "@/lib/types";
import { MusicCard, MusicCardSkeleton } from "@/components/music/music-card";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Search } from "lucide-react";

export function MusicLibrary() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const firestore = useFirestore();

  const songsQuery = useMemoFirebase(() => {
    return query(collection(firestore, "music_sheets"), orderBy("createdAt", "desc"));
  }, [firestore]);

  const { data: songs, isLoading: loading } = useCollection<Song>(songsQuery);

  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "categories"), orderBy("name"));
  }, [firestore]);

  const { data: categoriesData, isLoading: categoriesLoading } = useCollection<{name: string}>(categoriesQuery);

  const categories = useMemo(() => {
    const allCategories = categoriesData?.map(c => c.name) ?? [];
    return ["All", ...allCategories];
  }, [categoriesData]);

  const filteredSongs = useMemo(() => {
    if (!songs) return [];
    
    // Split search term into individual letters for "search by letters"
    const searchChars = searchTerm.toLowerCase().split('');

    return songs.filter(song => {
      const matchesCategory = selectedCategory === "All" || song.category === selectedCategory;

      const titleLower = song.title.toLowerCase();
      const composerLower = song.composer.toLowerCase();
      const searchTermLower = searchTerm.toLowerCase();

      // Check for full word/phrase match in title or composer
      const matchesSearchTerm = titleLower.includes(searchTermLower) || composerLower.includes(searchTermLower);

      // Check if all characters in the search term appear in order in the title
      let charIndex = -1;
      const matchesTitleByLetters = searchChars.every(char => {
          charIndex = titleLower.indexOf(char, charIndex + 1);
          return charIndex !== -1;
      });

      return matchesCategory && (matchesSearchTerm || matchesTitleByLetters);
    });
  }, [songs, searchTerm, selectedCategory]);

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            placeholder="Search by title or composer..."
            className="pl-10"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        <Select value={selectedCategory} onValueChange={setSelectedCategory} disabled={categoriesLoading}>
          <SelectTrigger className="w-full md:w-[180px]">
            <SelectValue placeholder="Category" />
          </SelectTrigger>
          <SelectContent>
            {categoriesLoading ? (
                 <SelectItem value="loading" disabled>Loading...</SelectItem>
            ) : (
                categories.map(category => (
                <SelectItem key={category} value={category}>{category}</SelectItem>
                ))
            )}
          </SelectContent>
        </Select>
      </div>
      
      {loading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => <MusicCardSkeleton key={i} />)}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredSongs.map(song => (
            <MusicCard key={song.id} song={song} />
          ))}
        </div>
      )}
      {!loading && filteredSongs.length === 0 && (
        <div className="col-span-full mt-16 text-center text-muted-foreground">
            <h3 className="text-xl font-semibold">No Music Found</h3>
            <p>Try adjusting your search or filter.</p>
        </div>
      )}
    </div>
  );
}
