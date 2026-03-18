import { pgTable, serial, text, real, integer, jsonb, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const postHistoryTable = pgTable("post_history", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  postType: text("post_type").notNull(),
  title: text("title"),
  predictedScore: real("predicted_score").notNull(),
  performancePrediction: text("performance_prediction").notNull(),
  analysisResult: jsonb("analysis_result").notNull(),
  actualReach: integer("actual_reach"),
  actualLikes: integer("actual_likes"),
  actualComments: integer("actual_comments"),
  actualShares: integer("actual_shares"),
  actualEngagementRate: real("actual_engagement_rate"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPostHistorySchema = createInsertSchema(postHistoryTable).omit({ id: true, createdAt: true });
export type InsertPostHistory = z.infer<typeof insertPostHistorySchema>;
export type PostHistory = typeof postHistoryTable.$inferSelect;
