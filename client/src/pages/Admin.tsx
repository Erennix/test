import { useUser, useLogin, useLogout } from "@/hooks/use-auth";
import { useVideos, useUploadVideo, useDeleteVideo } from "@/hooks/use-videos";
import { useConfessions, useDeleteConfession } from "@/hooks/use-confessions";
import { Navbar } from "@/components/Navbar";
import { VideoCard } from "@/components/VideoCard";
import { ConfessionCard } from "@/components/ConfessionCard";
import { useToast } from "@/hooks/use-toast";
import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2, Upload, Lock, LogOut, Clock } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@shared/routes";

// Login Form Component
function LoginForm() {
  const { mutate: login, isPending } = useLogin();
  const { toast } = useToast();
  const [password, setPassword] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    login(password, {
      onError: (err) => {
        toast({
          variant: "destructive",
          title: "Access Denied",
          description: err.message,
        });
      },
    });
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center">
      <div className="w-full max-w-md p-8 border border-white/10 rounded-2xl bg-card/50 backdrop-blur-sm shadow-2xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 bg-white/5 rounded-full flex items-center justify-center mx-auto mb-4">
            <Lock className="w-5 h-5 text-muted-foreground" />
          </div>
          <h2 className="text-xl font-display tracking-wide">Restricted Area</h2>
          <p className="text-muted-foreground text-sm font-mono mt-2">Enter admin credentials</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full px-4 py-3 bg-black/50 border border-white/10 rounded-lg focus:outline-none focus:border-primary/50 text-center tracking-widest font-mono"
            placeholder="••••••••"
            autoFocus
          />
          <button
            type="submit"
            disabled={isPending}
            className="w-full py-3 bg-white text-black font-bold rounded-lg hover:bg-white/90 transition-colors disabled:opacity-50"
          >
            {isPending ? "Authenticating..." : "Enter"}
          </button>
        </form>
      </div>
    </div>
  );
}

// Upload Video Form
function UploadSection() {
  const { mutate: upload, isPending } = useUploadVideo();
  const { toast } = useToast();
  const { register, handleSubmit, reset } = useForm<{ title: string; file: FileList }>();

  const onSubmit = (data: { title: string; file: FileList }) => {
    if (data.file.length === 0) return;
    
    const formData = new FormData();
    formData.append("title", data.title);
    formData.append("file", data.file[0]);

    upload(formData, {
      onSuccess: () => {
        reset();
        toast({ title: "Success", description: "Video uploaded successfully" });
      },
      onError: (err) => {
        toast({ variant: "destructive", title: "Error", description: err.message });
      }
    });
  };

  return (
    <div className="p-6 border border-white/5 rounded-xl bg-card/30 mb-8">
      <h3 className="text-lg font-display mb-6 flex items-center gap-2">
        <Upload className="w-4 h-4" /> Upload New Memory
      </h3>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <div className="grid md:grid-cols-2 gap-4">
          <input
            {...register("title", { required: true })}
            placeholder="Memory Title"
            className="bg-black/20 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-white/30"
          />
          <input
            type="file"
            accept="video/mp4"
            {...register("file", { required: true })}
            className="file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-white/10 file:text-white hover:file:bg-white/20 text-sm text-muted-foreground"
          />
        </div>
        <button
          disabled={isPending}
          className="px-6 py-2 bg-primary text-white text-sm font-bold rounded-lg hover:bg-primary/80 transition-colors disabled:opacity-50 ml-auto block"
        >
          {isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : "Upload"}
        </button>
      </form>
    </div>
  );
}

function SettingsSection() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { data: settings, isLoading } = useQuery({
    queryKey: [api.settings.get.path],
    queryFn: async () => {
      const res = await fetch(api.settings.get.path);
      return res.json();
    }
  });

  const { mutate: updateSettings, isPending } = useMutation({
    mutationFn: async (values: { confessionExpiryHours: number; replyExpiryHours: number }) => {
      const res = await fetch(api.settings.update.path, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(values),
      });
      if (!res.ok) throw new Error("Failed to update settings");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.settings.get.path] });
      toast({ title: "Success", description: "Expiry settings updated" });
    }
  });

  const [confessionHours, setConfessionHours] = useState<number>(24);
  const [replyHours, setReplyHours] = useState<number>(12);
  const [aboutTitle, setAboutTitle] = useState("");
  const [aboutContent, setAboutContent] = useState("");

  useEffect(() => {
    if (settings) {
      setConfessionHours(settings.confessionExpiryHours);
      setReplyHours(settings.replyExpiryHours);
      setAboutTitle(settings.aboutTitle);
      setAboutContent(settings.aboutContent);
    }
  }, [settings]);

  if (isLoading) return <Loader2 className="animate-spin" />;

  return (
    <div className="p-6 border border-white/5 rounded-xl bg-card/30 mb-8 space-y-8">
      <h3 className="text-lg font-display mb-6 flex items-center gap-2">
        <Clock className="w-4 h-4" /> Global Settings
      </h3>
      
      <div className="grid md:grid-cols-2 gap-8 border-b border-white/5 pb-8">
        <div className="space-y-2">
          <label className="text-xs text-muted-foreground font-mono uppercase tracking-widest block">Confession Duration (Hours)</label>
          <input
            type="number"
            value={confessionHours}
            onChange={(e) => setConfessionHours(parseInt(e.target.value) || 0)}
            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-white/30 font-mono"
          />
        </div>

        <div className="space-y-2">
          <label className="text-xs text-muted-foreground font-mono uppercase tracking-widest block">Reply Duration (Hours)</label>
          <input
            type="number"
            value={replyHours}
            onChange={(e) => setReplyHours(parseInt(e.target.value) || 0)}
            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-white/30 font-mono"
          />
        </div>
      </div>

      <div className="space-y-6">
        <h4 className="text-xs text-muted-foreground font-mono uppercase tracking-[0.2em]">About Page Content</h4>
        
        <div className="space-y-2">
          <label className="text-[10px] text-muted-foreground/50 font-mono uppercase block">Title</label>
          <input
            value={aboutTitle}
            onChange={(e) => setAboutTitle(e.target.value)}
            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-white/30 font-mono"
            placeholder="About Heartbroken"
          />
        </div>

        <div className="space-y-2">
          <label className="text-[10px] text-muted-foreground/50 font-mono uppercase block">Body Content</label>
          <textarea
            value={aboutContent}
            onChange={(e) => setAboutContent(e.target.value)}
            className="w-full bg-black/20 border border-white/10 rounded-lg px-4 py-2 focus:outline-none focus:border-white/30 font-mono min-h-[150px] resize-none"
            placeholder="Write the sanctuary's story..."
          />
        </div>
      </div>

      <button
        onClick={() => updateSettings({ 
          confessionExpiryHours: confessionHours, 
          replyExpiryHours: replyHours,
          aboutTitle,
          aboutContent
        })}
        disabled={isPending}
        className="px-8 py-3 bg-white text-black text-xs font-bold uppercase tracking-widest rounded-lg hover:bg-white/90 transition-all disabled:opacity-50 block ml-auto"
      >
        {isPending ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : "Sync Global Settings"}
      </button>
    </div>
  );
}

// Main Admin Dashboard
export default function Admin() {
  const { data: user, isLoading: userLoading } = useUser();
  const { mutate: logout } = useLogout();
  const { data: videos } = useVideos();
  const { mutate: deleteVideo } = useDeleteVideo();
  const { data: confessions } = useConfessions();
  const { mutate: deleteConfession } = useDeleteConfession();

  if (userLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  
  if (!user?.isAdmin) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="pt-20 px-6">
          <LoginForm />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="pt-32 pb-20 px-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-display">Control Panel</h1>
          <button onClick={() => logout()} className="flex items-center gap-2 text-sm font-mono text-muted-foreground hover:text-white transition-colors">
            <LogOut className="w-4 h-4" /> Sign Out
          </button>
        </div>

        <Tabs defaultValue="videos" className="w-full">
          <TabsList className="bg-white/5 border border-white/10 mb-8">
            <TabsTrigger value="videos" className="data-[state=active]:bg-white/10">Videos & Uploads</TabsTrigger>
            <TabsTrigger value="confessions" className="data-[state=active]:bg-white/10">Confessions</TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-white/10">Settings</TabsTrigger>
          </TabsList>

          <TabsContent value="videos">
            <UploadSection />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              <AnimatePresence>
                {videos?.map(video => (
                  <VideoCard 
                    key={video.id} 
                    video={video} 
                    isAdmin={true}
                    onDelete={(id) => deleteVideo(id)} 
                  />
                ))}
              </AnimatePresence>
            </div>
          </TabsContent>

          <TabsContent value="confessions">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <AnimatePresence>
                {confessions?.map(confession => (
                  <ConfessionCard 
                    key={confession.id} 
                    confession={confession} 
                    isAdmin={true}
                    onDelete={(id) => deleteConfession(id)} 
                  />
                ))}
              </AnimatePresence>
            </div>
          </TabsContent>

          <TabsContent value="settings">
            <SettingsSection />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}
