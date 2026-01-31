import { useVideos } from "@/hooks/use-videos";
import { VideoCard } from "@/components/VideoCard";
import { Navbar } from "@/components/Navbar";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { useState } from "react";

export default function Home() {
  const { data: videos, isLoading, error } = useVideos();
  const [activeVideoId, setActiveVideoId] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
        <div className="mb-16 text-center space-y-4">
          <motion.h1 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-4xl md:text-6xl font-display font-light tracking-tight"
          >
            Digital <span className="text-primary italic">Yearning</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-muted-foreground font-mono text-sm md:text-base max-w-lg mx-auto"
          >
            A collection of moments lost in time. Fragments of memory we can't let go.
          </motion.p>
        </div>

        {isLoading ? (
          <div className="flex justify-center py-20">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
          </div>
        ) : error ? (
          <div className="text-center text-destructive py-20 font-mono">
            Failed to load memories.
          </div>
        ) : videos && videos.length === 0 ? (
          <div className="text-center text-muted-foreground py-20 font-mono opacity-50">
            No memories have been uploaded yet.
          </div>
        ) : (
          <motion.div 
            layout
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
          >
            {videos?.map((video) => (
              <VideoCard 
                key={video.id} 
                video={video} 
                isCurrentlyPlaying={activeVideoId === video.id}
                onPlayStateChange={(isPlaying) => {
                  if (isPlaying) {
                    setActiveVideoId(video.id);
                  } else if (activeVideoId === video.id) {
                    setActiveVideoId(null);
                  }
                }}
              />
            ))}
          </motion.div>
        )}
      </main>
    </div>
  );
}
