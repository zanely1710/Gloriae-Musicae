
"use client";

import { useState } from "react";
import { Bell, Check, Info } from "lucide-react";
import { useUser, useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, limit, doc, deleteDoc } from "firebase/firestore";
import type { Notification } from "@/lib/types";

import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";

export function NotificationBell() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [isOpen, setIsOpen] = useState(false);

  const notificationsQuery = useMemoFirebase(() => {
    if (!user || !firestore) return null;
    return query(
      collection(firestore, `users/${user.uid}/notifications`),
      orderBy("createdAt", "desc"),
      limit(10)
    );
  }, [user, firestore]);

  const { data: notifications, isLoading } = useCollection<Notification>(notificationsQuery);

  const handleDeleteNotification = async (notificationId: string) => {
    if (!user || !firestore) return;
    const notifRef = doc(firestore, `users/${user.uid}/notifications`, notificationId);
    await deleteDoc(notifRef);
  };
  
  const hasUnread = notifications?.some(n => !n.isRead);

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button variant="ghost" size="icon" className="relative">
          <Bell className="h-5 w-5" />
          {hasUnread && <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-primary" />}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-0" align="end">
        <div className="p-4 font-medium border-b">
          <h4>Notifications</h4>
        </div>
        <ScrollArea className="h-96">
            <div className="p-4 space-y-4">
            {isLoading ? (
                Array.from({length: 3}).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)
            ) : notifications && notifications.length > 0 ? (
                notifications.map((notif) => (
                <div key={notif.id} className="flex items-start gap-3 p-2 rounded-lg hover:bg-muted/50">
                    <div className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-primary flex-shrink-0">
                        <Info className="h-5 w-5" />
                    </div>
                    <div className="flex-1">
                        <p className="font-semibold text-sm">{notif.title}</p>
                        <p className="text-xs text-muted-foreground">{notif.message}</p>
                    </div>
                    <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleDeleteNotification(notif.id)}>
                        <Check className="h-4 w-4"/>
                    </Button>
                </div>
                ))
            ) : (
                <p className="text-center text-sm text-muted-foreground py-16">
                You have no new notifications.
                </p>
            )}
            </div>
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}
