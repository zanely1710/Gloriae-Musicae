
import type { Metadata } from "next";
import { Orbitron, Exo_2 } from "next/font/google";
import "./globals.css";
import { FirebaseClientProvider } from "@/firebase/client-provider";
import { Toaster } from "@/components/ui/toaster";
import StarfieldBackground from "@/components/effects/starfield-background";

const orbitron = Orbitron({
  subsets: ["latin"],
  variable: "--font-headline",
  weight: ["400", "700"],
});

const exo2 = Exo_2({
  subsets: ["latin"],
  variable: "--font-body",
  weight: ["300", "400", "500", "700"],
});

export const metadata: Metadata = {
  title: "Gloriae Musica",
  description: "Where Faith Meets Harmony. Free liturgical music sheets and reflections.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className={`${orbitron.variable} ${exo2.variable} font-body antialiased`}>
        <StarfieldBackground />
        <FirebaseClientProvider>
          {children}
          <Toaster />
        </FirebaseClientProvider>
      </body>
    </html>
  );
}
