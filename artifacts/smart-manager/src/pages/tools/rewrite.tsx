import { useState } from "react";
import { PenTool, ArrowRight, Sparkles, CheckCircle2 } from "lucide-react";
import { useRewritePost, type RewritePostRequestPostType } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { FacebookPreview } from "@/components/facebook-preview";
import { motion, AnimatePresence } from "framer-motion";

export default function RewriteTool() {
  const { toast } = useToast();
  const [content, setContent] = useState("");
  const [postType, setPostType] = useState<RewritePostRequestPostType>("text");

  const rewriteMutation = useRewritePost({
    mutation: {
      onError: () => toast({ title: "Failed to rewrite", variant: "destructive" })
    }
  });

  const handleRewrite = () => {
    if (!content.trim()) return;
    rewriteMutation.mutate({ data: { content, postType } });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-100 dark:bg-purple-900/50 rounded-lg text-purple-600 dark:text-purple-400">
          <PenTool className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">AI Post Rewriter</h1>
          <p className="text-slate-500">Transform weak posts into high-converting copy.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Original Input */}
        <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
          <CardHeader>
            <CardTitle className="text-lg">Original Post</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea 
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Paste your underperforming post here..."
              className="min-h-[250px] text-base resize-none"
            />
            <div className="flex gap-4 items-center justify-between">
              <select 
                className="h-10 rounded-md border border-input bg-background px-3 py-2 text-sm w-40"
                value={postType}
                onChange={(e) => setPostType(e.target.value as RewritePostRequestPostType)}
              >
                <option value="text">Text Only</option>
                <option value="story">Story</option>
                <option value="carousel">Carousel</option>
              </select>
              <Button 
                onClick={handleRewrite} 
                disabled={!content.trim() || rewriteMutation.isPending}
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                {rewriteMutation.isPending ? "Rewriting..." : "Optimize Post"}
                {!rewriteMutation.isPending && <ArrowRight className="w-4 h-4 ml-2" />}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Result Area */}
        <div className="bg-slate-50 dark:bg-slate-900/30 rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-6 flex flex-col justify-center min-h-[400px]">
          <AnimatePresence mode="wait">
            {!rewriteMutation.data && !rewriteMutation.isPending && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-center text-slate-400"
              >
                <Sparkles className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p>Your optimized post will appear here.</p>
              </motion.div>
            )}

            {rewriteMutation.isPending && (
              <motion.div 
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="text-center"
              >
                <div className="w-12 h-12 rounded-full border-4 border-purple-500 border-t-transparent animate-spin mx-auto mb-4"></div>
                <p className="text-purple-600 font-medium animate-pulse">Sprinkling magic words...</p>
              </motion.div>
            )}

            {rewriteMutation.data && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                className="space-y-6 w-full"
              >
                <FacebookPreview content={rewriteMutation.data.rewrittenContent} />
                
                <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-slate-200 dark:border-slate-800 shadow-sm">
                  <h4 className="font-semibold text-sm mb-3 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" /> What changed?
                  </h4>
                  <ul className="space-y-2">
                    {rewriteMutation.data.improvements.map((imp, i) => (
                      <li key={i} className="text-sm text-slate-600 dark:text-slate-400 flex items-start gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 shrink-0" />
                        {imp}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
