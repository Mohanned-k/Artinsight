import { Palette } from "lucide-react";

export default function Footer() {
    const currentYear = new Date().getFullYear();
    return (
        <footer className="border-t border-border/40">
            <div className="container flex items-center justify-between py-6">
                <div className="flex items-center gap-2">
                    <Palette className="h-5 w-5 text-muted-foreground" />
                    <p className="text-sm text-muted-foreground">
                        ArtInsight &copy; {currentYear}
                    </p>
                </div>
                <p className="text-sm text-muted-foreground">
                    Discover art in a new light.
                </p>
            </div>
        </footer>
    );
}
