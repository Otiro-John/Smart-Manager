import { useState, useRef, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  useAnalyzePost,
  useSavePostResult,
  type AnalyzePostRequestPostType,
  type PostAnalysisResult,
  type AudienceTierSimulation,
} from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { FacebookPreview } from "@/components/facebook-preview";
import { RadialProgress } from "@/components/ui/radial-progress";
import {
  Sparkles, Save, Target, ArrowUpRight, Zap, Eye,
  CheckCircle2, Share2, Users, Lightbulb, Dna, TrendingUp,
  MessageCircle, Heart, BarChart3, ChevronDown, ChevronUp,
  ImagePlus, X, Link,
} from "lucide-react";
import { cn, getScoreBorderColor, getScoreBgColor, getScoreLabel } from "@/lib/utils";

// ─── Tier colours ─────────────────────────────────────────────────────────────
const TIER_COLORS: Record<string, string> = {
  Beginner:     "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300",
  Growing:      "bg-blue-50  dark:bg-blue-900/30 text-blue-700 dark:text-blue-300",
  Intermediate: "bg-violet-50 dark:bg-violet-900/30 text-violet-700 dark:text-violet-300",
  Established:  "bg-amber-50 dark:bg-amber-900/30 text-amber-700 dark:text-amber-300",
  Pro:          "bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300",
};
const TIER_BAR_COLORS: Record<string, string> = {
  Beginner:     "bg-slate-400",
  Growing:      "bg-blue-500",
  Intermediate: "bg-violet-500",
  Established:  "bg-amber-500",
  Pro:          "bg-emerald-500",
};

function fmt(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return String(n);
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function ProgressBar({ label, value, max = 10 }: { label: string; value: number; max?: number }) {
  const pct = Math.min(100, (value / max) * 100);
  const color = pct >= 75 ? "bg-emerald-500" : pct >= 50 ? "bg-blue-500" : pct >= 35 ? "bg-amber-500" : "bg-red-400";
  return (
    <div className="space-y-1.5">
      <div className="flex justify-between text-sm font-medium">
        <span className="text-slate-700 dark:text-slate-300">{label}</span>
        <span className="text-slate-500">{typeof value === "number" ? value.toFixed(1) : value}/{max}</span>
      </div>
      <div className="h-2 w-full bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
        <motion.div
          className={cn("h-full rounded-full", color)}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.9, ease: "easeOut", delay: 0.1 }}
        />
      </div>
    </div>
  );
}

function MetricPill({ label, value, suffix = "", icon }: { label: string; value: number; suffix?: string; icon: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between px-4 py-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800">
      <div className="flex items-center gap-2 text-sm text-muted-foreground">{icon}{label}</div>
      <span className="text-base font-bold text-slate-800 dark:text-slate-100">{value}{suffix}</span>
    </div>
  );
}

function AudienceSimulationTable({ data }: { data: AudienceTierSimulation[] }) {
  const maxReach = Math.max(...data.map((d) => d.estimatedReach));
  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Users className="w-4 h-4 text-violet-500" />
          Audience Tier Simulation — Beginner → Pro
        </CardTitle>
        <p className="text-xs text-muted-foreground mt-0.5">
          Estimated post performance across 5 page maturity levels based on your score
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {data.map((tier) => (
          <div key={tier.tier} className={cn("rounded-xl p-3 border border-transparent", TIER_COLORS[tier.tier])}>
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-sm">{tier.tier}</span>
                <span className="text-xs opacity-70">{fmt(tier.followers)} followers</span>
              </div>
              <span className="text-xs font-medium opacity-80">{tier.reachPercentage}% reach</span>
            </div>
            {/* Reach bar */}
            <div className="h-1.5 w-full bg-black/10 dark:bg-white/10 rounded-full mb-3">
              <motion.div
                className={cn("h-full rounded-full", TIER_BAR_COLORS[tier.tier])}
                initial={{ width: 0 }}
                animate={{ width: `${(tier.estimatedReach / maxReach) * 100}%` }}
                transition={{ duration: 0.8, ease: "easeOut" }}
              />
            </div>
            <div className="grid grid-cols-4 gap-2 text-center">
              {[
                { label: "Reach", value: fmt(tier.estimatedReach) },
                { label: "Likes", value: fmt(tier.estimatedLikes) },
                { label: "Comments", value: fmt(tier.estimatedComments) },
                { label: "Shares", value: fmt(tier.estimatedShares) },
              ].map(({ label, value }) => (
                <div key={label}>
                  <div className="text-[11px] opacity-60">{label}</div>
                  <div className="text-sm font-bold">{value}</div>
                </div>
              ))}
            </div>
            <div className="mt-2 text-center text-xs opacity-60">
              {tier.estimatedEngagementRate}% engagement rate
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}

function InsightsPanel({ insights }: { insights: string[] }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? insights : insights.slice(0, 3);
  return (
    <Card className="border-blue-200 dark:border-blue-900/50">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2 text-blue-700 dark:text-blue-400">
          <Lightbulb className="w-4 h-4" /> Deep Insights
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {visible.map((insight, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.08 }}
            className="flex gap-3 text-sm text-slate-700 dark:text-slate-300 leading-relaxed"
          >
            <span className="mt-1 flex-shrink-0 w-5 h-5 rounded-full bg-blue-100 dark:bg-blue-900/50 text-blue-600 dark:text-blue-400 flex items-center justify-center text-[11px] font-bold">{i + 1}</span>
            <p>{insight}</p>
          </motion.div>
        ))}
        {insights.length > 3 && (
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1 text-xs text-blue-600 dark:text-blue-400 hover:underline mt-1"
          >
            {expanded ? <><ChevronUp className="w-3 h-3" /> Show less</> : <><ChevronDown className="w-3 h-3" /> Show {insights.length - 3} more insights</>}
          </button>
        )}
      </CardContent>
    </Card>
  );
}

function PostDNACard({ dna }: { dna: PostAnalysisResult["postDNA"] }) {
  if (!dna) return null;
  const fields = [
    { label: "Content Type", value: dna.contentType, icon: <BarChart3 className="w-3.5 h-3.5" /> },
    { label: "Primary Emotion", value: dna.primaryEmotion, icon: <Heart className="w-3.5 h-3.5" /> },
    { label: "Content Style", value: dna.contentStyle, icon: <Dna className="w-3.5 h-3.5" /> },
    { label: "Tone", value: dna.toneLabel, icon: <MessageCircle className="w-3.5 h-3.5" /> },
  ];
  return (
    <Card className="border-violet-200 dark:border-violet-900/50 bg-violet-50/30 dark:bg-violet-900/10">
      <CardHeader className="pb-2">
        <CardTitle className="text-base flex items-center gap-2 text-violet-700 dark:text-violet-400">
          <Dna className="w-4 h-4" /> Post DNA
          <span className="text-xs font-normal text-muted-foreground ml-auto">Content fingerprint</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {fields.map(({ label, value, icon }) => (
            <div key={label} className="space-y-1">
              <div className="flex items-center gap-1 text-[11px] text-muted-foreground uppercase tracking-wider">{icon}{label}</div>
              <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">{value}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// ─── Main Dashboard ───────────────────────────────────────────────────────────

export default function Dashboard() {
  const { toast } = useToast();
  const [content, setContent] = useState("");
  const [postType, setPostType] = useState<AnalyzePostRequestPostType>("text");
  const [hasMedia, setHasMedia] = useState(false);
  const [niche, setNiche] = useState("");

  // Image upload state (used when postType === "image")
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>("");
  const [imageUrlInput, setImageUrlInput] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageFile = useCallback((file: File) => {
    if (!file.type.startsWith("image/")) {
      toast({ title: "Invalid file", description: "Please upload an image file.", variant: "destructive" });
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      setImagePreviewUrl(e.target?.result as string);
      setImageUrlInput("");
    };
    reader.readAsDataURL(file);
  }, [toast]);

  const handleImageUrlApply = () => {
    if (!imageUrlInput.trim()) return;
    setImagePreviewUrl(imageUrlInput.trim());
  };

  const clearImage = () => {
    setImagePreviewUrl("");
    setImageUrlInput("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handlePostTypeChange = (newType: AnalyzePostRequestPostType) => {
    setPostType(newType);
    if (newType !== "image") clearImage();
    if (newType === "image" || newType === "carousel" || newType === "video") {
      setHasMedia(true);
    }
  };

  const analyzeMutation = useAnalyzePost({
    mutation: {
      onError: (error: any) => {
        toast({
          title: "Analysis Failed",
          description: error.message || "Failed to analyze post. Please try again.",
          variant: "destructive",
        });
      },
    },
  });

  const saveMutation = useSavePostResult({
    mutation: {
      onSuccess: () => toast({ title: "Saved!", description: "Post saved to history." }),
      onError: () => toast({ title: "Error", description: "Failed to save post.", variant: "destructive" }),
    },
  });

  const handleAnalyze = () => {
    if (!content.trim()) {
      toast({ title: "Empty Post", description: "Please enter some content to analyze.", variant: "destructive" });
      return;
    }
    analyzeMutation.mutate({ data: { content, postType, hasMedia, niche: niche || undefined } });
  };

  const handleSave = () => {
    if (!analyzeMutation.data) return;
    saveMutation.mutate({
      data: { content, postType, analysisResult: analyzeMutation.data, title: content.slice(0, 50) + "…" },
    });
  };

  const data = analyzeMutation.data;

  return (
    <div className="space-y-6 pb-24">
      <div>
        <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-slate-900 dark:text-white">Post Analyzer</h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Predict engagement across every audience tier before you publish.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* ── LEFT: Input ────────────────────────────────────────────────── */}
        <div className="lg:col-span-5 space-y-5">
          <Card className="shadow-lg">
            <CardHeader className="pb-4">
              <CardTitle className="text-lg flex items-center gap-2">
                <PenIcon className="w-5 h-5 text-primary" /> Draft Your Post
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <Label htmlFor="content">Content</Label>
                  <span className="text-xs text-slate-400">{content.length} chars · {content.trim().split(/\s+/).filter(Boolean).length} words</span>
                </div>
                <Textarea
                  id="content"
                  placeholder="Type or paste your post here…"
                  className="min-h-[200px] resize-y text-base"
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="postType">Format</Label>
                  <select
                    id="postType"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    value={postType}
                    onChange={(e) => handlePostTypeChange(e.target.value as AnalyzePostRequestPostType)}
                  >
                    <option value="text">Text Only</option>
                    <option value="image">Text + Image</option>
                    <option value="story">Story</option>
                    <option value="carousel">Carousel</option>
                    <option value="video">Video</option>
                  </select>
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="niche">Your Niche</Label>
                  <Input id="niche" placeholder="e.g. faith, fitness, business" value={niche} onChange={(e) => setNiche(e.target.value)} />
                </div>
              </div>

              {/* Image upload zone — only for Text + Image */}
              <AnimatePresence>
                {postType === "image" && (
                  <motion.div
                    key="image-upload"
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    exit={{ opacity: 0, height: 0 }}
                    className="overflow-hidden"
                  >
                    <div className="space-y-2">
                      <Label className="flex items-center gap-1.5">
                        <ImagePlus className="w-4 h-4 text-primary" /> Post Image
                      </Label>

                      {imagePreviewUrl ? (
                        /* Image preview */
                        <div className="relative rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700">
                          <img src={imagePreviewUrl} alt="Post image" className="w-full max-h-56 object-cover" />
                          <button
                            onClick={clearImage}
                            className="absolute top-2 right-2 bg-black/60 hover:bg-black/80 text-white rounded-full p-1.5 transition-colors"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      ) : (
                        /* Drop zone */
                        <div
                          onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                          onDragLeave={() => setIsDragging(false)}
                          onDrop={(e) => {
                            e.preventDefault();
                            setIsDragging(false);
                            const file = e.dataTransfer.files?.[0];
                            if (file) handleImageFile(file);
                          }}
                          onClick={() => fileInputRef.current?.click()}
                          className={cn(
                            "border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors",
                            isDragging
                              ? "border-primary bg-primary/5"
                              : "border-slate-200 dark:border-slate-700 hover:border-primary/50 hover:bg-slate-50 dark:hover:bg-slate-800/40"
                          )}
                        >
                          <ImagePlus className="w-8 h-8 mx-auto mb-2 text-slate-400" />
                          <p className="text-sm font-medium text-slate-600 dark:text-slate-300">
                            Drop image here or <span className="text-primary underline">browse</span>
                          </p>
                          <p className="text-xs text-slate-400 mt-1">JPG, PNG, GIF, WebP</p>
                          <input
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            className="hidden"
                            onChange={(e) => {
                              const file = e.target.files?.[0];
                              if (file) handleImageFile(file);
                            }}
                          />
                        </div>
                      )}

                      {/* URL input as alternative */}
                      {!imagePreviewUrl && (
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <Link className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
                            <Input
                              placeholder="…or paste an image URL"
                              className="pl-8 text-sm"
                              value={imageUrlInput}
                              onChange={(e) => setImageUrlInput(e.target.value)}
                              onKeyDown={(e) => e.key === "Enter" && handleImageUrlApply()}
                            />
                          </div>
                          <Button size="sm" variant="outline" onClick={handleImageUrlApply} disabled={!imageUrlInput.trim()}>
                            Use URL
                          </Button>
                        </div>
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* "Include Media?" toggle — hidden for image/carousel/video (auto-set) */}
              {postType === "text" || postType === "story" ? (
                <div className="flex items-center justify-between p-3 rounded-lg border border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50">
                  <div>
                    <Label htmlFor="hasMedia" className="text-base cursor-pointer">Include Media?</Label>
                    <p className="text-xs text-slate-500">Does this post have an image or video?</p>
                  </div>
                  <Switch id="hasMedia" checked={hasMedia} onCheckedChange={setHasMedia} />
                </div>
              ) : null}

              <Button
                onClick={handleAnalyze}
                disabled={analyzeMutation.isPending || !content.trim()}
                className="w-full h-12 text-base font-semibold bg-gradient-to-r from-primary to-accent hover:opacity-90 shadow-md shadow-primary/20"
              >
                {analyzeMutation.isPending ? (
                  <span className="flex items-center gap-2"><Sparkles className="w-5 h-5 animate-spin" /> Analyzing…</span>
                ) : (
                  <span className="flex items-center gap-2"><Zap className="w-5 h-5" /> Analyze Performance</span>
                )}
              </Button>
            </CardContent>
          </Card>

          {!data && (
            <div>
              <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-3 flex items-center gap-2">
                <Eye className="w-4 h-4" /> Live Preview
              </p>
              <FacebookPreview content={content} hasMedia={hasMedia} imageSrc={imagePreviewUrl || undefined} />
            </div>
          )}
        </div>

        {/* ── RIGHT: Results ─────────────────────────────────────────────── */}
        <div className="lg:col-span-7">
          <AnimatePresence mode="wait">
            {/* Empty state */}
            {!data && !analyzeMutation.isPending && (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="h-[500px] flex flex-col items-center justify-center text-center p-8 bg-slate-50/50 dark:bg-slate-900/20 rounded-2xl border border-dashed border-slate-200 dark:border-slate-800"
              >
                <img src={`${import.meta.env.BASE_URL}images/empty-state.png`} alt="" className="w-44 h-44 object-contain mb-6 drop-shadow-xl" />
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 mb-2">Ready to predict the future?</h3>
                <p className="text-slate-500 max-w-md text-sm">
                  Write your post, choose your format, and hit Analyze. You'll get a score, deep insights, and simulated performance for beginner through pro pages.
                </p>
              </motion.div>
            )}

            {/* Loading */}
            {analyzeMutation.isPending && (
              <motion.div
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="h-[400px] flex flex-col items-center justify-center text-center"
              >
                <div className="w-16 h-16 rounded-full border-4 border-primary border-t-transparent animate-spin mb-6 shadow-lg shadow-primary/20" />
                <h3 className="text-xl font-bold text-slate-800 dark:text-slate-200 animate-pulse">Analyzing your post…</h3>
                <p className="text-slate-500 mt-2 text-sm">Scoring 6 dimensions, reading DNA, simulating 5 audience tiers.</p>
              </motion.div>
            )}

            {/* Results */}
            {data && (
              <motion.div key="results" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="space-y-5">

                {/* Score + prediction header */}
                <div className="flex flex-col sm:flex-row gap-5">
                  <Card className={cn("flex-1 relative overflow-hidden border-2 shadow-xl", getScoreBorderColor(data.totalScore))}>
                    <div className="absolute top-3 right-3">
                      <span className={cn("px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider text-white", getScoreBgColor(data.totalScore))}>
                        {getScoreLabel(data.totalScore)}
                      </span>
                    </div>
                    <CardContent className="p-5 flex flex-col items-center justify-center pt-8">
                      <RadialProgress value={data.totalScore} size={150} strokeWidth={13} label="Overall Score" />
                      <div className="mt-4 flex items-center gap-2 text-sm font-medium text-slate-500">
                        <Target className="w-4 h-4" />
                        Prediction: <span className="text-slate-900 dark:text-white capitalize font-semibold">{data.performancePrediction === "viral" ? "🔥 High Viral Potential" : data.performancePrediction === "strong" ? "💪 Strong Performance" : data.performancePrediction === "average" ? "📊 Average" : "⚠️ Weak Post"}</span>
                      </div>
                    </CardContent>
                  </Card>

                  <div className="flex-1 flex flex-col gap-3">
                    <MetricPill label="Scroll-Stop %" value={data.scrollStopProbability} suffix="%" icon={<Eye className="w-4 h-4 text-indigo-500" />} />
                    <MetricPill label="Shareability" value={Number(data.shareabilityScore.toFixed(1))} suffix="/10" icon={<Share2 className="w-4 h-4 text-violet-500" />} />
                    <MetricPill label="Spiritual Impact" value={data.spiritualImpactScore} suffix="%" icon={<TrendingUp className="w-4 h-4 text-emerald-500" />} />
                    <Button onClick={handleSave} disabled={saveMutation.isPending} variant="outline" className="w-full h-11 mt-auto">
                      <Save className="w-4 h-4 mr-2" /> Save to History
                    </Button>
                  </div>
                </div>

                {/* Post DNA */}
                {data.postDNA && <PostDNACard dna={data.postDNA} />}

                {/* 6 Core Dimensions */}
                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-base">Core Dimensions</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5">
                      <ProgressBar label="Hook Strength" value={data.hookStrength} />
                      <ProgressBar label="Emotional Impact" value={data.emotionalImpact} />
                      <ProgressBar label="Clarity" value={data.clarity} />
                      <ProgressBar label="Value Score" value={data.valueScore} />
                      <ProgressBar label="Engagement Potential" value={data.engagementPotential} />
                      <ProgressBar label="Audience Relevance" value={data.audienceRelevance} />
                    </div>
                  </CardContent>
                </Card>

                {/* Strengths + Suggestions */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {data.strengths.length > 0 && (
                    <Card className="border-emerald-200 dark:border-emerald-900/50 bg-emerald-50/30 dark:bg-emerald-900/10">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2 text-emerald-700 dark:text-emerald-400">
                          <CheckCircle2 className="w-4 h-4" /> Strengths
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                          {data.strengths.map((s, i) => <li key={i} className="flex gap-2"><span className="text-emerald-500 mt-0.5 flex-shrink-0">✓</span>{s}</li>)}
                        </ul>
                      </CardContent>
                    </Card>
                  )}
                  {data.suggestions.length > 0 && (
                    <Card className="border-amber-200 dark:border-amber-900/50 bg-amber-50/30 dark:bg-amber-900/10">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-sm flex items-center gap-2 text-amber-700 dark:text-amber-400">
                          <ArrowUpRight className="w-4 h-4" /> Improve This
                        </CardTitle>
                      </CardHeader>
                      <CardContent>
                        <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-300">
                          {data.suggestions.map((s, i) => <li key={i} className="flex gap-2"><span className="text-amber-500 mt-0.5 flex-shrink-0">→</span>{s}</li>)}
                        </ul>
                      </CardContent>
                    </Card>
                  )}
                </div>

                {/* Deep Insights */}
                {data.insights && data.insights.length > 0 && <InsightsPanel insights={data.insights} />}

                {/* Audience Simulation */}
                {data.audienceSimulation && data.audienceSimulation.length > 0 && (
                  <AudienceSimulationTable data={data.audienceSimulation} />
                )}

                {/* Facebook Preview */}
                <div>
                  <p className="text-sm font-semibold text-slate-600 dark:text-slate-400 mb-3 flex items-center gap-2">
                    <Eye className="w-4 h-4" /> Facebook Feed Preview
                  </p>
                  <FacebookPreview content={content} hasMedia={hasMedia} imageSrc={imagePreviewUrl || undefined} />
                </div>

              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}

function PenIcon(props: React.SVGProps<SVGSVGElement>) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="m12 19 7-7 3 3-7 7-3-3z" /><path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" /><path d="m2 2 7.586 7.586" /><circle cx="11" cy="11" r="2" />
    </svg>
  );
}
