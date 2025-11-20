
"use client";

import { useState } from "react";
import { SongTable } from "@/components/admin/song-table";
import { UploadSheetForm } from "@/components/admin/upload-sheet-form";
import { CategoryManager } from "@/components/admin/category-manager";
import { SongRequestTable } from "@/components/admin/song-request-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollReveal } from "@/components/effects/scroll-reveal";
import { Header } from "../layout/header";
import { Music, Upload, ListMusic, UserPlus } from "lucide-react";

export default function AdminDashboard() {
  const [key, setKey] = useState(Date.now()); // Used to force re-render of tables
  const [categoryKey, setCategoryKey] = useState(Date.now()); // Used to re-render forms when categories change

  const onDataChange = () => {
    // This function is called after a song is added, edited, or deleted
    // to trigger a re-fetch in the tables.
    setKey(Date.now());
  };

  const onCategoryChange = () => {
    onDataChange();
    setCategoryKey(Date.now());
  };

  return (
    <div className="flex min-h-screen flex-col bg-background/80 backdrop-blur-sm">
        <Header />
        <main className="flex-1 relative z-10">
            <div className="container mx-auto px-4 py-8">
                <div className="flex justify-between items-center mb-8">
                    <ScrollReveal>
                        <h1 className="font-headline text-4xl font-bold">Admin Dashboard</h1>
                    </ScrollReveal>
                </div>
                <ScrollReveal delay={200}>
                    <Tabs defaultValue="manage-songs">
                    <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 md:w-auto bg-card/80 backdrop-blur-sm border border-primary/20">
                        <TabsTrigger value="manage-songs"><Music className="mr-2"/>Manage Songs</TabsTrigger>
                        <TabsTrigger value="upload"><Upload className="mr-2"/>Upload New Song</TabsTrigger>
                        <TabsTrigger value="manage-categories"><ListMusic className="mr-2"/>Manage Categories</TabsTrigger>
                        <TabsTrigger value="song-requests"><UserPlus className="mr-2"/>Song Requests</TabsTrigger>
                    </TabsList>
                    <TabsContent value="manage-songs">
                        <SongTable key={key} onSongChange={onDataChange} />
                    </TabsContent>
                    <TabsContent value="upload">
                        <UploadSheetForm key={categoryKey} onUploadSuccess={onDataChange} />
                    </TabsContent>
                    <TabsContent value="manage-categories">
                        <CategoryManager onCategoryChange={onCategoryChange} />
                    </TabsContent>
                    <TabsContent value="song-requests">
                        <SongRequestTable key={key} />
                    </TabsContent>
                    </Tabs>
                </ScrollReveal>
            </div>
        </main>
    </div>
  );
}

    