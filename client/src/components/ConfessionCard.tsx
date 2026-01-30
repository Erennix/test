import { type Confession } from "@shared/schema";
import { motion } from "framer-motion";
import { Trash2, Quote } from "lucide-react";

interface ConfessionCardProps {
  confession: Confession;
  onDelete?: (id: string) => void;
  isAdmin?: boolean;
}

export function ConfessionCard({ confession, onDelete, isAdmin }: ConfessionCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      layout
      className="relative p-8 bg-card rounded-sm border-l-2 border-primary/20 hover:border-primary/60 transition-colors duration-500 group"
    >
      <Quote className="absolute top-4 right-4 w-8 h-8 text-primary/10 rotate-12" />
      
      <p className="font-mono text-sm md:text-base leading-relaxed text-muted-foreground whitespace-pre-wrap font-light">
        "{confession.content}"
      </p>
      
      <div className="mt-6 flex justify-between items-center border-t border-white/5 pt-4">
        <span className="text-xs text-muted-foreground/50 uppercase tracking-widest font-bold">Anonymous</span>
        <span className="text-xs text-muted-foreground/50 font-mono">
          {new Date(confession.createdAt).toLocaleDateString()}
        </span>
      </div>

      {isAdmin && onDelete && (
        <button
          onClick={() => onDelete(confession.id)}
          className="absolute -right-2 -top-2 p-2 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      )}
    </motion.div>
  );
}
