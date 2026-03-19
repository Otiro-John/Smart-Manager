import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useAnalyzePost, useSavePostResult, type AnalyzePostRequestPostType, type PostAnalysisResult } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { FacebookPreview } from "@/components/facebook-preview";
import { RadialProgress } from "@/components/ui/radial-progress";
import { Progress } from "@/components/ui/progress";
import { Sparkles, Save, ChevronRight, BarChart3, Target, ArrowUpRight, Zap, Eye, CheckCircle2, Share2 } from "lucide-react";
import { cn, getScoreColor, getScoreBorderColor, getScoreBgColor, getScoreLabel } from "@/lib/utils";

export default function Dashboard() {
  const { toast } = useToast();
  const [content, setContent] = useState("");
  const [postType, setPostType] = useState<AnalyzePostRequestPostType>("text");
  const [hasMedia, setHasMedia] = useState(false);
  const [niche, setNiche] = useState("");
  const [activeTab, setActiveTab] = useState<"edit" | "preview">("edit");

  const analyzeMutation = useAnalyzePost({
    mutation: {
      onError: (error: any) => {
        toast({
          title: "Analysis Failed",
          description: error.message || "Failed to analyze post. Please try again.",
          variant: "destructive"
        });
      }
    }
  });

  const saveMutation = useSavePostResult({
    mutation: {
      onSuccess: () => {
        toast({ title: "Success", description: "Post saved to history!" });
      },
      onError: () => {
        toast({ title: "Error", description: "Failed to save post.", variant: "destructive" });
      }
    }
  });

  const handleAnalyze = () => {
    if (!content.trim()) {
      toast({ title: "Empty Post", description: "Please enter some content to analyze.", variant: "destructive" });
      return;
    }
    analyzeMutation.mutate({
      data: { content, postType, hasMedia, niche }
    });
  };

  const handleSave = () => {
    if (!analyzeMutation.data) return;
    saveMutation.mutate({
      data: {
        content,
        postType,
        analysisResult: analyzeMutation.data,
        title: content.slice(0, 40) + "..."
      }
    });
  };

  return (
    <div className="space-y-6 pb-20">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
        <div>
          <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Post Analyzer</h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">Predict engagement and optimize your content before publishing.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        
        {/* LEFT COLUMN: Input Form */}
        <div className="lg:col-span-5 space-y-6">
          <Card className="shadow-lg border-slate-200/60 dark:border-slate-800">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <PenToolIcon className="w-5 h-5 text-primary" />
                Draft Your Post
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="content">Content</Label>
                  <span className="text-xs text-slate-400">{content.length} chars</span>
                </div>
                <Textarea 
                  id="content"
                  placeholder="What's on your mind? Type your post here..." 
                  className="min-h-[200px] resize-y text-base"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="postType">Format</Label>
                  <select 
                    id="postType"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    value={postType}
                    onChange={(e) => setPostType(e.target.value as AnalyzePostRequestPostType)}
                  >
                    <option value="text">Text Only</option>
                    <option value="image">Text + Image</option>
                    <option value="story">Story</option>
                    <option value="carousel">Carousel</option>
                    <option value="video">Video</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="niche">Niche (Optional)</Label>
                  <Input 
                    id="niche"
                    placeholder="e.g. Fitness, SaaS..." 
                    value={niche}
                    onChange={(e) => setNiche(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                <div className="space-y-0.5">
                  <Label htmlFor="hasMedia" className="text-base cursor-pointer">Include Media?</Label>
                  <p className="text-xs text-slate-500">Does this post have an image or video attached?</p>
                </div>
                <Switch 
                  id="hasMedia" 
                  checked={hasMedia}
                  onCheckedChange={setHasMedia}
                />
              </div>

              <Button 
                onClick={handleAnalyze} 
                disabled={analyzeMutation.isPending || !content.trim()}
                className="w-full h-12 text-base font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 transition-opacity shadow-md shadow-primary/25"
              >
                {analyzeMutation.isPending ? (
                  <span className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 animate-spin" /> Analyzing...
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    <Zap className="w-5 h-5" /> Analyze Performance
                  </span>
                )}
              </Button>
            </CardContent>
          </Card>

          {/* Desktop Preview Toggle - only show if no results yet */}
          {!analyzeMutation.data && (
            <div className="hidden lg:block">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
                  <Eye className="w-4 h-4" /> Live Preview
                </h3>
              </div>
              <FacebookPreview 
                content={content} 
                hasMedia={hasMedia} 
                className="opacity-80 hover:opacity-100 transition-opacity"
              />
            </div>
          )}
        </div>

        {/* RIGHT COLUMN: Results or Preview */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {!analyzeMutation.data && !analyzeMutation.isPending ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="h-[600px] flex flex-col items-center justify-center text-center p-8 bg-slate-50/50 dark:bg-slate-900/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800"
              >
                <img 
                  src={`${import.meta.env.BASE_URL}images/empty-state.png`} 
                  alt="Waiting for analysis" 
                  className="w-48 h-48 object-contain mb-6 drop-shadow-xl"
                />
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2">Ready to predict the future?</h3>
                <p className="text-slate-500 max-w-md">
                  Write your post on the left and hit analyze. Our AI will evaluate it across 6 dimensions and predict its performance before you hit publish.
                </p>
              </motion.div>
            ) : analyzeMutation.isPending ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-[600px] flex flex-col items-center justify-center text-center p-8"
              >
                <div className="w-16 h-16 rounded-full border-4 border-primary border-t-transparent animate-spin mb-6 shadow-lg shadow-primary/20"></div>
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 animate-pulse">Analyzing neural patterns...</h3>
                <p className="text-slate-500 mt-2">Evaluating hook strength, emotional impact, and engagement potential.</p>
              </motion.div>
            ) : analyzeMutation.data ? (
              <motion.div
                key="results"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row gap-6">
                  {/* Primary Score Card */}
                  <Card className={cn(
                    "flex-1 relative overflow-hidden border-2 shadow-xl", 
                    getScoreBorderColor(analyzeMutation.data.totalScore)
                  )}>
                    <div className="absolute top-0 right-0 p-4">
                      <div className={cn(
                        "px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white",
                        getScoreBgColor(analyzeMutation.data.totalScore)
                      )}>
                        {getScoreLabel(analyzeMutation.data.totalScore)}
                      </div>
                    </div>
                    <CardContent className="p-6 flex flex-col items-center justify-center pt-8">
                      <RadialProgress 
                        value={analyzeMutation.data.totalScore} 
                        size={160} 
                        strokeWidth={14}
                        label="Overall Score"
                      />
                      <div className="mt-6 flex items-center gap-2 text-sm font-medium text-slate-500">
                        <Target className="w-4 h-4" /> Prediction: <span className="text-slate-900 dark:text-white capitalize">{analyzeMutation.data.performancePrediction}</span>
                      </div>
                    </CardContent>
                  </Card>

                  {/* Top Metrics Mini-cards */}
                  <div className="flex-1 flex flex-col gap-4">
                    <MetricCard title="Scroll-Stop %" value={analyzeMutation.data.scrollStopProbability} suffix="%" icon={<Eye className="w-4 h-4 text-indigo-500" />} />
                    <MetricCard title="Shareability" value={analyzeMutation.data.shareabilityScore} max={10} icon={<Share2 className="w-4 h-4 text-violet-500" />} />
                    <Button 
                      onClick={handleSave} 
                      disabled={saveMutation.isPending}
                      variant="outline" 
                      className="w-full mt-auto h-12 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800"
                    >
                      <Save className="w-4 h-4 mr-2" /> Save to History
                    </Button>
                  </div>
                </div>

                {/* 6 Core Dimensions */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Core Dimensions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                      <ProgressBar label="Hook Strength" value={analyzeMutation.data.hookStrength} />
                      <ProgressBar label="Emotional Impact" value={analyzeMutation.data.emotionalImpact} />
                      <ProgressBar label="Clarity" value={analyzeMutation.data.clarity} />
                      <ProgressBar label="Value Score" value={analyzeMutation.data.valueScore} />
                      <ProgressBar label="Engagement Potential" value={analyzeMutation.data.engagementPotential} />
                      <ProgressBar label="Audience Relevance" value={analyzeMutation.data.audienceRelevance} />
                    </div>
                  </CardContent>
                </Card>

                {/* Feedback */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/30 dark:bg-emerald-900/10">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                        <CheckCircle2 className="w-5 h-5" /> Strengths
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        {analyzeMutation.data.strengths.map((str, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-emerald-500 mt-0.5">•</span> {str}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="border-amber-200 dark:border-amber-900/50 bg-amber-50/30 dark:bg-amber-900/10">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-base flex items-center gap-2 text-amber-700 dark:text-amber-400">
                        <ArrowUpRight className="w-5 h-5" /> Improve This
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                        {analyzeMutation.data.suggestions.map((sug, i) => (
                          <li key={i} className="flex items-start gap-2">
                            <span className="text-amber-500 mt-0.5">•</span> {sug}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                </div>

              </motion.div>
            ) : null}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function MetricCard({ title, value, max = 100, suffix = "", icon }: { title: string, value: number, max?: number, suffix?: string, icon: React.ReactNode }) {
  const percentage = (value / max) * 100;
  return (
    <Card className="flex-1 flex flex-col justify-center">
      <CardContent className="p-4 flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-muted-foreground flex items-center gap-1.5 mb-1">
            {icon} {title}
          </p>
          <p className="text-2xl font-bold font-display">
            {value}<span className="text-sm font-normal text-muted-foreground ml-0.5">{suffix || `/ ${max}`}</span>
          </p>
        </div>
        <RadialProgress value={percentage} size={48} strokeWidth={4} showValue={false} />
      </CardContent>
    </Card>
  );
}

function ProgressBar({ label, value, max = 10 }: { label: string, value: number, max?: number }) {
  const percentage = (value / max) * 100;
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm font-medium">
        <span className="text-slate-700 dark:text-slate-300">{label}</span>
        <span className="text-slate-500">{value}/{max}</span>
      </div>
      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <motion.div 
          className={cn("h-full rounded-full", getScoreBgColor(percentage))}
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 1, ease: "easeOut", delay: 0.2 }}
        />
      </div>
    </div>
  );
}

function PenToolIcon(props: any) {
  return <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m12 19 7-7 3 3-7 7-3-3z"/><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z"/><path d="m2 2 7.586 7.586"/><circle cx="11" cy="11" r="2"/></svg>
}
