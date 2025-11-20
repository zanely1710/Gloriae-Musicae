"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { ref, uploadBytes, getDownloadURL } from "firebase/storage";
import { collection, serverTimestamp, addDoc, query, orderBy } from "firebase/firestore";
import { useFirestore, useUser, useCollection, useMemoFirebase, errorEmitter, FirestorePermissionError } from "@/firebase";
import { getStorage } from "firebase/storage";
import { useToast } from "@/hooks/use-toast";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Loader2, UploadCloud } from "lucide-react";

const formSchema = z.object({
  title: z.string().min(1, "Title is required."),
  composer: z.string().min(1, "Composer is required."),
  category: z.string().min(1, "Category is required."),
  description: z.string(),
  file: z.instanceof(File).refine(file => file.size > 0, "A file is required."),
});

type UploadSheetFormProps = {
  onUploadSuccess: () => void;
};

export function UploadSheetForm({ onUploadSuccess }: UploadSheetFormProps) {
  const [loading, setLoading] = useState(false);
  const { user } = useUser();
  const { toast } = useToast();
  const firestore = useFirestore();
  const storage = getStorage();

  const categoriesQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "categories"), orderBy("name"));
  }, [firestore]);

  const { data: categories, isLoading: categoriesLoading } = useCollection<{name: string}>(categoriesQuery);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { title: "", composer: "", category: "", description: "" },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    if (!user || !firestore || !storage) {
      toast({ variant: "destructive", title: "Authentication Error", description: "You must be logged in to upload." });
      return;
    }
    setLoading(true);

    try {
      // 1. Upload file to Firebase Storage
      const storagePath = `music-sheets/${Date.now()}-${values.file.name}`;
      const storageRef = ref(storage, storagePath);
      const uploadResult = await uploadBytes(storageRef, values.file);
      const fileUrl = await getDownloadURL(uploadResult.ref);

      // 2. Prepare song data for Firestore
      const songData = {
        title: values.title,
        composer: values.composer,
        category: values.category,
        description: values.description,
        fileURL: fileUrl,
        thumbnailURL: fileUrl, // Using fileUrl as a placeholder for thumbnail
        storagePath,
        uploaderId: user.uid,
        authorId: user.uid, // Add authorId to support new security rules
        createdAt: serverTimestamp(),
      };

      // 3. Add song data to Firestore (non-blocking with error handling)
      const musicSheetsCollection = collection(firestore, "music_sheets");
      addDoc(musicSheetsCollection, songData)
        .then(() => {
            toast({ title: "Upload Complete", description: `Song "${values.title}" has been added.` });
            form.reset();
            const fileInput = document.querySelector('input[type="file"]') as HTMLInputElement;
            if(fileInput) fileInput.value = "";
            onUploadSuccess();
        })
        .catch(serverError => {
            const permissionError = new FirestorePermissionError({
                path: musicSheetsCollection.path,
                operation: 'create',
                requestResourceData: songData,
            });
            errorEmitter.emit('permission-error', permissionError);
        })
        .finally(() => {
            setLoading(false);
        });

    } catch (error) {
      // This will catch errors from Storage upload, etc.
      console.error("Upload error:", error);
      toast({ variant: "destructive", title: "Upload Failed", description: "Could not upload file to storage." });
      setLoading(false);
    }
  }

  return (
    <Card className="border-primary/20 bg-card/80 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="font-headline font-semibold">Upload New Song</CardTitle>
      </CardHeader>
      <CardContent>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl><Input placeholder="e.g., O Sanctissima" {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="composer"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Composer</FormLabel>
                    <FormControl><Input placeholder="e.g., Arnel DC Aquino" {...field} /></FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
            </div>
            
            <FormField
              control={form.control}
              name="category"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Category</FormLabel>
                  <Select onValueChange={field.onChange} defaultValue={field.value} disabled={categoriesLoading}>
                    <FormControl>
                      <SelectTrigger><SelectValue placeholder="Select a category" /></SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {categoriesLoading ? (
                        <SelectItem value="loading" disabled>Loading categories...</SelectItem>
                      ) : (
                        categories?.map(cat => <SelectItem key={cat.id} value={cat.name}>{cat.name}</SelectItem>)
                      )}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description (Optional)</FormLabel>
                  <FormControl><Textarea placeholder="Add any notes about the arrangement, usage, etc." {...field} /></FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="file"
              render={({ field: { onChange, value, ...fieldProps } }) => (
                <FormItem>
                  <FormLabel>Song File (PDF, PNG, JPG)</FormLabel>
                  <FormControl>
                    <Input
                      type="file"
                      accept=".pdf,.png,.jpg,.jpeg"
                      onChange={e => onChange(e.target.files?.[0])}
                      {...fieldProps}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            
            <Button type="submit" disabled={loading} className="w-full md:w-auto">
              {loading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <UploadCloud className="mr-2 h-4 w-4" />}
              Upload Song
            </Button>
          </form>
        </Form>
      </CardContent>
    </Card>
  );
}
