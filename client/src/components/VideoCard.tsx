import { type Video } from "@shared/schema";
import { motion } from "framer-motion";
import { Trash2 } from "lucide-react";
import { useRef, useState, useEffect } from "react";

interface VideoCardProps {
  video: Video;
  onDelete?: (id: string) => void;
  isAdmin?: boolean;
  isCurrentlyPlaying?: boolean;
  onPlayStateChange?: (isPlaying: boolean) => void;
}

export function VideoCard({ video, onDelete, isAdmin, isCurrentlyPlaying, onPlayStateChange }: VideoCardProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isHovered, setIsHovered] = useState(false);
  const isVideo = video.filename.toLowerCase().endsWith(".mp4");

  useEffect(() => {
    if (!isCurrentlyPlaying && videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
    }
  }, [isCurrentlyPlaying]);

  const handleMouseEnter = () => {
    setIsHovered(true);
    if (isVideo && videoRef.current) {
      onPlayStateChange?.(true);
      videoRef.current.play().catch(() => {});
    }
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    if (isVideo && videoRef.current) {
      videoRef.current.pause();
      videoRef.current.currentTime = 0;
      onPlayStateChange?.(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.95 }}
      layout
      className="relative group bg-card rounded-xl overflow-hidden shadow-lg border border-border/50 hover:border-primary/30 transition-all duration-500 cursor-pointer"
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className="aspect-video bg-black relative">
        {isVideo ? (
          <video
            ref={videoRef}
            src={`/uploads/${video.filename}`}
            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700"
            loop
            playsInline
            muted
          />
        ) : (
          <img
            src={`/uploads/${video.filename}`}
            alt={video.title}
            className="w-full h-full object-cover opacity-80 group-hover:opacity-100 transition-opacity duration-700"
          />
        )}
        
        {/* Scanline overlay for aesthetic */}
        <div className="absolute inset-0 bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] z-10 pointer-events-none bg-[length:100%_2px,3px_100%] pointer-events-none" />

        <div className={`absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-transparent transition-opacity duration-500 flex flex-col justify-end p-6 z-20 ${isHovered ? 'opacity-100' : 'opacity-0'}`}>
          <h3 className="text-lg font-display tracking-wide text-white drop-shadow-md">{video.title}</h3>
          <p className="text-xs text-muted-foreground mt-1 font-mono">
            {new Date(video.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' })}
          </p>
        </div>
      </div>

      {isAdmin && onDelete && (
        <button
          onClick={(e) => {
            e.stopPropagation();
            onDelete(video.id);
          }}
          className="absolute top-4 right-4 z-30 p-2 bg-black/50 hover:bg-destructive/80 text-white rounded-full opacity-0 group-hover:opacity-100 transition-all duration-300 backdrop-blur-sm"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
}
