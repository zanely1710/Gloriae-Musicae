
'use client';

import AuthGuard from "@/components/auth/auth-guard";
import { UserManagementTable } from "@/components/admin/user-management-table";
import { Header } from "@/components/layout/header";
import { ScrollReveal } from "@/components/effects/scroll-reveal";
import { useState } from "react";
import StarfieldBackground from "@/components/effects/starfield-background";

export default function AdminUsersPage() {
    const [key, setKey] = useState(Date.now());

    const onDataChange = () => {
        setKey(Date.now());
    };

    return (
        <AuthGuard role="admin">
            <StarfieldBackground />
            <div className="flex min-h-screen flex-col bg-background/80 backdrop-blur-sm">
                <Header />
                <main className="flex-1 relative z-10">
                    <div className="container mx-auto px-4 py-8">
                        <ScrollReveal>
                            <h1 className="font-headline text-4xl font-bold mb-8">User Management</h1>
                        </ScrollReveal>
                         <ScrollReveal delay={200}>
                            <UserManagementTable key={key} onUserChange={onDataChange} />
                        </ScrollReveal>
                    </div>
                </main>
            </div>
        </AuthGuard>
    );
}

    