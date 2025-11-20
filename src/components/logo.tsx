import Link from "next/link";
import { cn } from "@/lib/utils";
import { Music4 } from "lucide-react";

export function Logo({ className }: { className?: string }) {
  return (
    <Link href="/" className={cn("group transition-transform duration-300 ease-in-out hover:scale-105", className)}>
      <div className="flex items-center">
        <div className="mr-3 grid h-10 w-10 place-items-center rounded-full border-2 border-primary/50 text-primary transition-all duration-300 group-hover:border-primary group-hover:bg-primary/10 group-hover:shadow-[0_0_15px_hsl(var(--primary))]">
            <Music4 className="h-5 w-5" />
        </div>
        <span className="font-headline text-xl font-semibold tracking-wide text-foreground transition-colors duration-300 group-hover:text-primary">
          Gloriae Musica
        </span>
      </div>
    </Link>
  );
}
