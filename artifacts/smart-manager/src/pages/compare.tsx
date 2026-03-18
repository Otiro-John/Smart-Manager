import { useState } from "react";
import { SplitSquareHorizontal, Trophy, AlertCircle } from "lucide-react";
import { useComparePosts } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { RadialProgress } from "@/components/ui/radial-progress";
import { cn, getScoreColor } from "@/lib/utils";
import { motion } from "framer-motion";

export default function Compare() {
  const [postA, setPostA] = useState("");
  const [postB, setPostB] = useState("");
  
  const compareMutation = useComparePosts();

  const handleCompare = () => {
    if (!postA.trim() || !postB.trim()) return;
    compareMutation.mutate({
      data: {
        postA: { content: postA, postType: "text" },
        postB: { content: postB, postType: "text" }
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-orange-100 dark:bg-orange-900/50 rounded-lg text-orange-600">
          <SplitSquareHorizontal className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">A/B Testing</h1>
          <p className="text-slate-500">Compare two variations of a post to find the winner.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-sm border-slate-200">
          <CardHeader className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 pb-3">
            <CardTitle className="text-base text-slate-500 flex justify-between items-center">
              <span>Variation A</span>
              {compareMutation.data?.winner === "A" && <Trophy className="w-5 h-5 text-amber-500" />}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Textarea 
              className="border-0 rounded-none min-h-[200px] focus-visible:ring-0 focus-visible:ring-offset-0 text-base p-4"
              placeholder="Enter first version here..."
              value={postA}
              onChange={(e) => setPostA(e.target.value)}
            />
            {compareMutation.data && (
              <div className="p-6 bg-slate-50 border-t border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col items-center">
                <RadialProgress value={compareMutation.data.resultA.totalScore} size={100} strokeWidth={8} />
                <div className="mt-4 grid grid-cols-2 gap-4 w-full text-sm">
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-slate-500">Hook</span>
                    <span className="font-medium">{compareMutation.data.resultA.hookStrength}/10</span>
                  </div>
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-slate-500">Emotion</span>
                    <span className="font-medium">{compareMutation.data.resultA.emotionalImpact}/10</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-sm border-slate-200">
          <CardHeader className="bg-slate-50 dark:bg-slate-900 border-b border-slate-100 dark:border-slate-800 pb-3">
            <CardTitle className="text-base text-slate-500 flex justify-between items-center">
              <span>Variation B</span>
              {compareMutation.data?.winner === "B" && <Trophy className="w-5 h-5 text-amber-500" />}
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <Textarea 
              className="border-0 rounded-none min-h-[200px] focus-visible:ring-0 focus-visible:ring-offset-0 text-base p-4"
              placeholder="Enter second version here..."
              value={postB}
              onChange={(e) => setPostB(e.target.value)}
            />
            {compareMutation.data && (
              <div className="p-6 bg-slate-50 border-t border-slate-100 dark:bg-slate-900 dark:border-slate-800 flex flex-col items-center">
                <RadialProgress value={compareMutation.data.resultB.totalScore} size={100} strokeWidth={8} />
                <div className="mt-4 grid grid-cols-2 gap-4 w-full text-sm">
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-slate-500">Hook</span>
                    <span className="font-medium">{compareMutation.data.resultB.hookStrength}/10</span>
                  </div>
                  <div className="flex justify-between border-b pb-1">
                    <span className="text-slate-500">Emotion</span>
                    <span className="font-medium">{compareMutation.data.resultB.emotionalImpact}/10</span>
                  </div>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-center mt-8">
        <Button 
          size="lg" 
          onClick={handleCompare}
          disabled={!postA.trim() || !postB.trim() || compareMutation.isPending}
          className="px-12 h-14 text-lg font-bold bg-orange-500 hover:bg-orange-600 text-white shadow-lg shadow-orange-500/20"
        >
          {compareMutation.isPending ? "Analyzing Both..." : "Run A/B Comparison"}
        </Button>
      </div>

      {compareMutation.data && (
        <motion.div 
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="mt-8 p-6 bg-amber-50 dark:bg-amber-900/10 border border-amber-200 dark:border-amber-800/50 rounded-2xl flex items-start gap-4 max-w-3xl mx-auto"
        >
          <div className="p-3 bg-amber-100 dark:bg-amber-900/50 rounded-full text-amber-600">
            <Trophy className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-amber-900 dark:text-amber-500">
              {compareMutation.data.winner === "tie" ? "It's a Tie!" : `Variation ${compareMutation.data.winner} Wins`}
            </h3>
            <p className="text-amber-800/80 dark:text-amber-200/80 mt-1 leading-relaxed">
              {compareMutation.data.winnerReason}
            </p>
          </div>
        </motion.div>
      )}
    </div>
  );
}
