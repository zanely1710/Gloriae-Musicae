
"use client";

import { collection, query, orderBy } from "firebase/firestore";
import { useFirestore, useCollection, useMemoFirebase } from "@/firebase";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Loader2, Eye } from "lucide-react";
import { User } from "@/lib/types";

type UserManagementTableProps = {
  onUserChange?: () => void;
};

export function UserManagementTable({ onUserChange }: UserManagementTableProps) {
  const firestore = useFirestore();

  const usersQuery = useMemoFirebase(() => {
    if (!firestore) return null;
    return query(collection(firestore, "users"), orderBy("createdAt", "desc"));
  }, [firestore]);

  const { data: users, isLoading } = useCollection<User>(usersQuery);

  const formatExactDate = (timestamp: any) => {
    if (!timestamp) return "N/A";
    return timestamp.toDate().toLocaleDateString();
  }

  if (isLoading) {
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
            <TableHead>Name</TableHead>
            <TableHead>Email</TableHead>
            <TableHead>Account Created</TableHead>
            <TableHead className="text-right">View</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {users && users.length > 0 ? (
            users.map((user) => (
              <TableRow key={user.id} className="border-primary/10">
                <TableCell className="font-medium">{user.displayName}</TableCell>
                <TableCell>{user.email}</TableCell>
                <TableCell>{formatExactDate(user.createdAt)}</TableCell>
                <TableCell className="text-right">
                    <Dialog>
                        <DialogTrigger asChild>
                            <Button variant="ghost" size="icon">
                                <Eye className="h-4 w-4 text-primary/80" />
                            </Button>
                        </DialogTrigger>
                        <DialogContent>
                            <DialogHeader>
                                <DialogTitle>User Credentials</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4 py-4">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Display Name</p>
                                    <p className="text-lg font-semibold">{user.displayName}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Email Address</p>
                                    <p className="text-lg font-semibold">{user.email}</p>
                                </div>
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Password</p>
                                    <p className="text-lg font-semibold text-destructive">****************</p>
                                    <p className="text-xs text-muted-foreground mt-1">For security reasons, passwords are encrypted and cannot be viewed.</p>
                                </div>
                            </div>
                        </DialogContent>
                    </Dialog>
                </TableCell>
              </TableRow>
            ))
          ) : (
            <TableRow>
              <TableCell colSpan={4} className="h-24 text-center text-muted-foreground">
                No users found.
              </TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
    </Card>
  );
}

    