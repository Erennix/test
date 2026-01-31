import { type Confession } from "@shared/schema";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Quote, MessageCircle, Send, X } from "lucide-react";
import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

interface ConfessionCardProps {
  confession: Confession;
  onDelete?: (id: string) => void;
  isAdmin?: boolean;
}

export function ConfessionCard({ confession, onDelete, isAdmin }: ConfessionCardProps) {
  const [isReplyOpen, setIsReplyOpen] = useState(false);
  const [replyContent, setReplyContent] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { mutate: submitReply, isPending } = useMutation({
    mutationFn: async () => {
      const res = await fetch(`/api/confessions/${confession.id}/replies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: replyContent }),
      });
      if (!res.ok) throw new Error("Failed to reply");
      return res.json();
    },
    onSuccess: () => {
      setReplyContent("");
      setIsReplyOpen(false);
      queryClient.invalidateQueries({ queryKey: [api.confessions.list.path] });
      toast({ title: "Reply Sent", description: "Your words have been added." });
    }
  });

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      layout
      className="relative bg-card rounded-sm border-l-2 border-primary/20 hover:border-primary/60 transition-colors duration-500 group overflow-hidden"
    >
      <div className="p-8 pb-4">
        <Quote className="absolute top-4 right-4 w-8 h-8 text-primary/10 rotate-12" />
        
        <p className="font-mono text-sm md:text-base leading-relaxed text-muted-foreground whitespace-pre-wrap font-light">
          "{confession.content}"
        </p>
        
        <div className="mt-6 flex justify-between items-center border-t border-white/5 pt-4">
          <div className="flex items-center gap-4">
            <span className="text-xs text-muted-foreground/50 uppercase tracking-widest font-bold">Anonymous</span>
            <button 
              onClick={() => setIsReplyOpen(!isReplyOpen)}
              className="text-xs text-primary/60 hover:text-primary transition-colors flex items-center gap-1 font-mono"
            >
              <MessageCircle className="w-3 h-3" /> {confession.replies?.length || 0} REPLIES
            </button>
          </div>
          <span className="text-xs text-muted-foreground/50 font-mono">
            {new Date(confession.createdAt).toLocaleDateString()}
          </span>
        </div>
      </div>

      <AnimatePresence>
        {(isReplyOpen || (confession.replies && confession.replies.length > 0)) && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="bg-black/20 border-t border-white/5"
          >
            <div className="p-6 space-y-4">
              {confession.replies?.map((reply) => (
                <div key={reply.id} className="pl-4 border-l border-primary/10 space-y-1">
                  <p className="text-sm text-muted-foreground/80 font-mono">
                    {reply.content}
                  </p>
                  <span className="text-[10px] text-muted-foreground/30 font-mono uppercase">
                    {new Date(reply.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}

              <div className="pt-2">
                <div className="relative">
                  <textarea
                    value={replyContent}
                    onChange={(e) => setReplyContent(e.target.value)}
                    placeholder="Reply to this soul..."
                    className="w-full bg-black/40 border border-white/5 rounded p-3 text-xs font-mono focus:outline-none focus:border-primary/30 min-h-[60px] resize-none"
                    maxLength={300}
                  />
                  <button
                    onClick={() => submitReply()}
                    disabled={!replyContent.trim() || isPending}
                    className="absolute bottom-3 right-3 p-2 bg-primary/20 hover:bg-primary/40 text-primary rounded-md transition-all disabled:opacity-30"
                  >
                    <Send className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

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
