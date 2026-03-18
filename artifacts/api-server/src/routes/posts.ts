import { Router, type IRouter } from "express";
import { db } from "@workspace/db";
import { postHistoryTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  AnalyzePostBody,
  SavePostResultBody,
  UpdateActualPerformanceBody,
  RewritePostBody,
  GenerateHookBody,
  ComparePostsBody,
} from "@workspace/api-zod";
import { analyzePost, generateRewrite, generateHooks, type PostType } from "../lib/scoring.js";

const router: IRouter = Router();

router.post("/analyze", (req, res) => {
  const parsed = AnalyzePostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error.issues });
    return;
  }
  const { content, postType, hasMedia, niche } = parsed.data;
  const result = analyzePost({ content, postType: postType as PostType, hasMedia, niche });
  res.json(result);
});

router.get("/history", async (_req, res) => {
  try {
    const rows = await db.select().from(postHistoryTable).orderBy(postHistoryTable.createdAt);
    res.json(rows.map((r) => ({
      ...r,
      postType: r.postType,
      analysisResult: r.analysisResult,
    })));
  } catch (err) {
    console.error("Error fetching history:", err);
    res.status(500).json({ error: "Failed to fetch history" });
  }
});

router.post("/history", async (req, res) => {
  const parsed = SavePostResultBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error.issues });
    return;
  }
  const { content, postType, title, analysisResult } = parsed.data;
  try {
    const [inserted] = await db
      .insert(postHistoryTable)
      .values({
        content,
        postType,
        title: title ?? null,
        predictedScore: analysisResult.totalScore,
        performancePrediction: analysisResult.performancePrediction,
        analysisResult: analysisResult as any,
      })
      .returning();
    res.status(201).json(inserted);
  } catch (err) {
    console.error("Error saving post:", err);
    res.status(500).json({ error: "Failed to save post" });
  }
});

router.patch("/history/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  const parsed = UpdateActualPerformanceBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error.issues });
    return;
  }
  try {
    const [updated] = await db
      .update(postHistoryTable)
      .set({
        actualReach: parsed.data.actualReach ?? null,
        actualLikes: parsed.data.actualLikes ?? null,
        actualComments: parsed.data.actualComments ?? null,
        actualShares: parsed.data.actualShares ?? null,
        actualEngagementRate: parsed.data.actualEngagementRate ?? null,
      })
      .where(eq(postHistoryTable.id, id))
      .returning();
    if (!updated) {
      res.status(404).json({ error: "Post not found" });
      return;
    }
    res.json(updated);
  } catch (err) {
    console.error("Error updating post:", err);
    res.status(500).json({ error: "Failed to update post" });
  }
});

router.delete("/history/:id", async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  try {
    await db.delete(postHistoryTable).where(eq(postHistoryTable.id, id));
    res.status(204).send();
  } catch (err) {
    console.error("Error deleting post:", err);
    res.status(500).json({ error: "Failed to delete post" });
  }
});

router.post("/rewrite", (req, res) => {
  const parsed = RewritePostBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error.issues });
    return;
  }
  const { content, postType, analysisResult } = parsed.data;

  const fakeAnalysis = analysisResult ?? analyzePost({ content, postType: postType as PostType });
  const result = generateRewrite(content, fakeAnalysis as any);
  res.json(result);
});

router.post("/generate-hook", (req, res) => {
  const parsed = GenerateHookBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error.issues });
    return;
  }
  const { topic, niche } = parsed.data;
  const hooks = generateHooks(topic, niche);
  res.json({ hooks });
});

router.post("/compare", (req, res) => {
  const parsed = ComparePostsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request", details: parsed.error.issues });
    return;
  }
  const { postA, postB } = parsed.data;
  const resultA = analyzePost({ content: postA.content, postType: postA.postType as PostType, hasMedia: postA.hasMedia, niche: postA.niche });
  const resultB = analyzePost({ content: postB.content, postType: postB.postType as PostType, hasMedia: postB.hasMedia, niche: postB.niche });

  let winner: "A" | "B" | "tie";
  let winnerReason: string;

  const diff = resultA.totalScore - resultB.totalScore;
  if (Math.abs(diff) < 3) {
    winner = "tie";
    winnerReason = "Both posts are very close in performance potential. Try testing both with your audience.";
  } else if (diff > 0) {
    winner = "A";
    winnerReason = `Post A scores ${resultA.totalScore} vs Post B's ${resultB.totalScore}. Post A has a stronger hook (${resultA.hookStrength}/10) and higher engagement potential.`;
  } else {
    winner = "B";
    winnerReason = `Post B scores ${resultB.totalScore} vs Post A's ${resultA.totalScore}. Post B is more emotionally compelling and has a better format for your audience.`;
  }

  res.json({ resultA, resultB, winner, winnerReason });
});

export default router;
