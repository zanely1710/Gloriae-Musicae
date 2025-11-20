
"use client";

import { useMemo } from "react";
import { collection, deleteDoc, doc, query, orderBy } from "firebase/firestore";
import { deleteObject, ref } from "firebase/storage";
import { useFirestore, useCollection, useMemoFirebase, errorEmitter, FirestorePermissionError } from "@/firebase";
import { getStorage } from "firebase/storage";
import type { Song } from "@/lib/types";
import { useToast } from "@/hooks/use-toast";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Loader2, Trash2 } from "lucide-react";
import { EditSongDialog } from "./edit-song-dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Card } from "../ui/card";

type SongTableProps = {
  key: number;
  onSongChange: () => void;
};

export function SongTable({ onSongChange }: SongTableProps) {
  const { toast } = useToast();
  const firestore = useFirestore();
  const storage = getStorage();

  const songsQuery = useMemoFirebase(() => {
      if (!firestore) return null;
      return query(collection(firestore, "music_sheets"), orderBy("createdAt", "desc"));
  }, [firestore]);

  const { data: songs, isLoading: loading } = useCollection<Song>(songsQuery);

  const handleDelete = async (song: Song) => {
    if (!firestore || !storage) return;
    
    // Delete from Firestore
    const docRef = doc(firestore, "music_sheets", song.id);
    deleteDoc(docRef)
        .then(() => {
            // Delete from Storage only after Firestore doc is confirmed deleted.
            if (song.storagePath) {
                const fileRef = ref(storage, song.storagePath);
                deleteObject(fileRef).catch(storageError => {
                    // This error is less critical but should be logged.
                    // The main record is gone, but the file is orphaned.
                    console.error("Failed to delete file from storage:", storageError);
                    toast({ variant: "destructive", title: "Storage Cleanup Failed", description: "Could not delete the file from storage. It may need to be removed manually." });
                });
            }
            toast({ title: "Song Deleted", description: `"${song.title}" has been deleted.` });
            onSongChange();
        })
        .catch(serverError => {
            const permissionError = new FirestorePermissionError({
                path: docRef.path,
                operation: 'delete',
            });
            errorEmitter.emit('permission-error', permissionError);
        });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center p-8">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
      <Table>
        <TableHeader>
          <TableRow className="border-primary/20">
            <TableHead>Title</TableHead>
            <TableHead>Composer</TableHead>
            <TableHead>Category</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {songs && songs.length > 0 ? (
            songs.map((song) => (
              <TableRow key={song.id} className="border-primary/10">
                <TableCell className="font-medium">{song.title}</TableCell>
                <TableCell>{song.composer}</TableCell>
                <TableCell>{song.category}</TableCell>
                <TableCell className="text-right space-x-2">
                  <EditSongDialog song={song} onSongEdited={onSongChange} />
                  
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon">
                        <Trash2 className="h-4 w-4 text-destructive/80" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the song
                          "{song.title}" from the servers.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(song)} className="bg-destructive hover:bg-destructive/90">
                            Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                No songs found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}

    