import { useQuery } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { Navbar } from "@/components/Navbar";
import { motion } from "framer-motion";
import { Loader2, Info } from "lucide-react";

export default function About() {
  const { data: settings, isLoading } = useQuery({
    queryKey: [api.settings.get.path],
    queryFn: async () => {
      const res = await fetch(api.settings.get.path);
      return res.json();
    }
  });

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <div className="flex items-center justify-center h-screen">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background overflow-x-hidden">
      <Navbar />
      
      <main className="pt-32 pb-20 px-6 max-w-2xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-12"
        >
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-primary">
              <Info className="w-5 h-5" />
              <span className="text-xs uppercase tracking-[0.3em] font-mono font-bold">Metadata</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-display leading-tight">
              {settings?.aboutTitle || "About Heartbroken"}
            </h1>
          </div>

          <div className="space-y-6">
            <div className="h-px bg-white/10 w-24" />
            <p className="text-muted-foreground font-mono text-sm md:text-base leading-relaxed whitespace-pre-wrap italic">
              {settings?.aboutContent}
            </p>
          </div>

          <div className="pt-8 border-t border-white/5 space-y-4">
            <p className="text-[10px] text-muted-foreground/30 font-mono uppercase tracking-widest">
              Digital Artifact v1.0 // Ephemeral Storage Enabled
            </p>
          </div>
        </motion.div>
      </main>
    </div>
  );
}
