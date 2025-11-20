
import AuthGuard from "@/components/auth/auth-guard";
import { MusicLibrary } from "@/components/music/music-library";
import { Header } from "@/components/layout/header";
import { SongRequestSection } from "@/components/requests/song-request-section";
import { Separator } from "@/components/ui/separator";

export default function DashboardPage() {
  return (
    <AuthGuard role="user">
        <div className="flex min-h-screen flex-col bg-background/80 backdrop-blur-sm">
            <Header />
            <main className="flex-1">
                <MusicLibrary />
                <Separator className="my-12" />
                <SongRequestSection />
            </main>
        </div>
    </AuthGuard>
  );
}
