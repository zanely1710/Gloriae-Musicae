
"use client";

import { useUser } from "@/firebase";
import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface AuthGuardProps {
  children: ReactNode;
  role?: "user" | "admin";
}

const designatedAdminEmails = [
    "eleandrejohn503@gmail.com",
    "ejdelrosario.jhs@assumptaseminary.ph.education",
].map(e => e.toLowerCase());

export default function AuthGuard({ children, role = "user" }: AuthGuardProps) {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  
  useEffect(() => {
    if (isUserLoading) {
      return;
    }

    if (!user) {
      toast({ title: "Please sign in", description: "You need to be logged in to view this page." });
      router.push(role === 'admin' ? "/admin-login" : "/login");
      return;
    }
    
    const hasAdminRole = user.email && designatedAdminEmails.includes(user.email.toLowerCase());

    if (role === "admin" && !hasAdminRole) {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "You do not have administrative privileges."
      });
      router.push("/dashboard");
      return;
    }

  }, [user, isUserLoading, role, router, toast]);

  if (isUserLoading) {
     return (
      <div className="flex h-screen w-full items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  // Initial render check
  if (!user) {
    return (
     <div className="flex h-screen w-full items-center justify-center bg-background">
       <Loader2 className="h-8 w-8 animate-spin text-primary" />
     </div>
   );
  }

  const hasAdminRoleOnRender = user.email && designatedAdminEmails.includes(user.email.toLowerCase());

  // Final role check after loading
  if (role === 'admin' && !hasAdminRoleOnRender) {
    return (
     <div className="flex h-screen w-full items-center justify-center bg-background">
       <Loader2 className="h-8 w-8 animate-spin text-primary" />
     </div>
   );
  }


  return <>{children}</>;
}
