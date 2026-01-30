import { useConfessions, useCreateConfession } from "@/hooks/use-confessions";
import { ConfessionCard } from "@/components/ConfessionCard";
import { Navbar } from "@/components/Navbar";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Send } from "lucide-react";

const formSchema = z.object({
  content: z.string().min(1, "The void needs your words").max(500, "Too many words for a broken heart"),
});

export default function Confess() {
  const { data: confessions, isLoading } = useConfessions();
  const { mutate: createConfession, isPending } = useCreateConfession();
  const { toast } = useToast();
  
  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: { content: "" },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    createConfession(data, {
      onSuccess: () => {
        form.reset();
        toast({
          title: "Released",
          description: "Your confession has been cast into the void.",
        });
      },
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Failed",
          description: err.message,
        });
      },
    });
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="pt-32 pb-20 px-6 max-w-4xl mx-auto">
        <div className="grid md:grid-cols-[1fr_1.5fr] gap-12 lg:gap-20">
          {/* Submission Area - Sticky on Desktop */}
          <div className="md:sticky md:top-32 h-fit space-y-8">
            <div className="space-y-4">
              <h2 className="text-3xl font-display">Speak into the Void</h2>
              <p className="text-muted-foreground text-sm font-mono leading-relaxed">
                Anonymous. Ephemeral. Let it go so you can move forward.
              </p>
            </div>

            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
              <div className="relative">
                <textarea
                  {...form.register("content")}
                  placeholder="I still check your profile every day..."
                  className="w-full min-h-[200px] bg-card/50 border border-white/10 rounded-lg p-4 text-foreground placeholder:text-muted-foreground/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all resize-none font-mono text-sm"
                  maxLength={500}
                />
                <div className="absolute bottom-4 right-4 text-xs text-muted-foreground/30 font-mono">
                  {form.watch("content").length}/500
                </div>
              </div>
              
              {form.formState.errors.content && (
                <p className="text-destructive text-xs font-mono">{form.formState.errors.content.message}</p>
              )}

              <button
                type="submit"
                disabled={isPending}
                className="w-full py-3 bg-white/5 hover:bg-white/10 border border-white/10 rounded-lg text-sm uppercase tracking-widest font-bold transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed group"
              >
                {isPending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <>
                    Confess <Send className="w-3 h-3 group-hover:translate-x-1 transition-transform" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* Feed Area */}
          <div className="space-y-8">
            <div className="flex items-center gap-4">
              <div className="h-px bg-white/10 flex-1" />
              <span className="text-xs uppercase tracking-widest text-muted-foreground font-mono">Recent Whispers</span>
              <div className="h-px bg-white/10 flex-1" />
            </div>

            {isLoading ? (
              <div className="flex justify-center py-20">
                <Loader2 className="w-6 h-6 text-muted-foreground animate-spin" />
              </div>
            ) : (
              <div className="space-y-6">
                <AnimatePresence mode="popLayout">
                  {confessions?.map((confession) => (
                    <ConfessionCard key={confession.id} confession={confession} />
                  ))}
                  {confessions?.length === 0 && (
                    <motion.div 
                      initial={{ opacity: 0 }} 
                      animate={{ opacity: 1 }}
                      className="text-center py-20 text-muted-foreground/30 font-mono italic"
                    >
                      Silence echoes here.
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
