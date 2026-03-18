import { useState } from "react";
import { Wand2, Copy, Check } from "lucide-react";
import { useGenerateHook, type GenerateHookRequestPostType } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { motion, AnimatePresence } from "framer-motion";

export default function HooksTool() {
  const { toast } = useToast();
  const [topic, setTopic] = useState("");
  const [niche, setNiche] = useState("");
  const [postType, setPostType] = useState<GenerateHookRequestPostType>("text");
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const hookMutation = useGenerateHook();

  const handleGenerate = () => {
    if (!topic.trim()) return;
    hookMutation.mutate({ data: { topic, niche, postType } });
  };

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast({ title: "Copied to clipboard!" });
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-100 dark:bg-blue-900/50 rounded-lg text-blue-600 dark:text-blue-400">
          <Wand2 className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Scroll-Stopping Hooks</h1>
          <p className="text-slate-500">Generate 5 viral hook variations for your next post.</p>
        </div>
      </div>

      <Card className="shadow-md border-slate-200/60 dark:border-slate-800">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
            <div className="space-y-2 md:col-span-2">
              <Label>What is the post about?</Label>
              <Input 
                value={topic} 
                onChange={(e) => setTopic(e.target.value)} 
                placeholder="e.g. 3 ways to scale a SaaS business without paid ads"
                className="h-12 text-base"
              />
            </div>
            <div className="space-y-2">
              <Label>Target Niche</Label>
              <Input 
                value={niche} 
                onChange={(e) => setNiche(e.target.value)} 
                placeholder="e.g. B2B Founders"
                className="h-12"
              />
            </div>
          </div>
          <div className="mt-6 flex justify-end">
            <Button 
              onClick={handleGenerate} 
              disabled={!topic.trim() || hookMutation.isPending}
              className="h-12 px-8 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {hookMutation.isPending ? "Brainstorming..." : "Generate Hooks"}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="space-y-4">
        <AnimatePresence>
          {hookMutation.data?.hooks.map((hook, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
            >
              <Card className="hover:border-blue-300 dark:hover:border-blue-700 transition-colors group">
                <CardContent className="p-5 flex items-start justify-between gap-4">
                  <p className="text-lg font-medium text-slate-800 dark:text-slate-200 leading-snug">
                    {hook}
                  </p>
                  <Button 
                    variant="secondary" 
                    size="icon"
                    onClick={() => handleCopy(hook, i)}
                    className={copiedIndex === i ? "bg-emerald-100 text-emerald-600 hover:bg-emerald-100" : "opacity-0 group-hover:opacity-100 transition-opacity"}
                  >
                    {copiedIndex === i ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
