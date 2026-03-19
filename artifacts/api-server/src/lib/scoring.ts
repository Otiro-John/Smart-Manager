export type PostType = "text" | "image" | "story" | "carousel" | "video";

const FORMAT_MULTIPLIERS: Record<PostType, number> = {
  text: 1.0,
  image: 1.4,
  story: 1.5,
  carousel: 2.0,
  video: 2.5,
};

// ─── Pattern Libraries ────────────────────────────────────────────────────────

const HOOK_CURIOSITY = [/secret/i, /truth/i, /nobody tells/i, /what if/i, /discover/i, /reveal/i, /hidden/i, /shocking/i, /surprising/i, /confess/i, /finally/i, /real reason/i, /mistake/i, /wrong about/i];
const HOOK_BOLD = [/never/i, /always/i, /stop/i, /quit/i, /biggest lie/i, /most people/i, /the truth is/i, /change everything/i, /will shock/i];
const HOOK_QUESTION = [/^(what|why|how|are you|have you|did you|is it|can you|do you)/i];
const HOOK_NUMBER = [/^\d+\s/i, /top \d+/i, /\d+ (ways|tips|steps|reasons|secrets|mistakes)/i];
const HOOK_STORY = [/i was/i, /i used to/i, /i remember/i, /it was the day/i, /years ago/i, /last (week|month|year)/i, /one day/i, /the moment/i];

const EMOTION_POSITIVE = [/love/i, /joy/i, /hope/i, /grateful/i, /blessed/i, /peace/i, /beautiful/i, /amazing/i, /wonderful/i, /thankful/i];
const EMOTION_VULNERABILITY = [/struggle/i, /pain/i, /fear/i, /lost/i, /broken/i, /dark/i, /lonely/i, /doubt/i, /failed/i, /mistake/i, /hurt/i, /cried/i, /ashamed/i];
const EMOTION_TRANSFORMATION = [/overcome/i, /transform/i, /healed/i, /changed/i, /learned/i, /realized/i, /discovered/i, /grew/i, /became/i, /now i/i];
const EMOTION_ASPIRATION = [/dream/i, /purpose/i, /calling/i, /destiny/i, /mission/i, /vision/i, /goal/i, /potential/i, /greatness/i];
const EMOTION_SPIRITUAL = [/god/i, /faith/i, /pray/i, /jesus/i, /spirit/i, /holy/i, /grace/i, /bless/i, /worship/i, /kingdom/i, /divine/i, /miracle/i, /salvation/i, /church/i, /scripture/i, /bible/i];
const EMOTION_RELATABILITY = [/you (know|feel|ever|might|probably|sometimes)/i, /we all/i, /have you ever/i, /i bet you/i, /sounds familiar/i, /me too/i, /not alone/i];

const VALUE_EDUCATIONAL = [/how to/i, /steps? to/i, /ways? to/i, /tips? (for|to)/i, /guide to/i, /learn how/i, /here's what/i];
const VALUE_INSIGHT = [/truth is/i, /the reason/i, /the secret/i, /insight/i, /lesson/i, /key (is|to)/i, /what i (learned|discovered|found)/i];
const VALUE_ACTIONABLE = [/start (by|with)/i, /first step/i, /action/i, /implement/i, /do this/i, /apply/i, /practice/i, /try this/i];
const VALUE_LIST = [/\d+[\.\)]\s/, /•/, /[\-\*]\s/];

const ENGAGEMENT_QUESTION = [/\?/];
const ENGAGEMENT_CTA = [/comment (below|if|your)/i, /tag (a|someone|your)/i, /share this/i, /drop a/i, /let me know/i, /tell me/i, /save this/i, /follow (me|for)/i, /dm me/i, /click the link/i];
const ENGAGEMENT_SOCIAL_PROOF = [/everyone/i, /most people/i, /many of you/i, /we all/i, /community/i, /together/i];
const ENGAGEMENT_POLARITY = [/agree or disagree/i, /yes or no/i, /hot take/i, /controversial/i, /unpopular opinion/i, /fight me/i, /change my mind/i];

const GROWTH_NICHE = [/growth/i, /develop/i, /improve/i, /level up/i, /mindset/i, /success/i, /wealth/i, /abundance/i, /invest/i, /entrepreneur/i, /business/i, /leader/i, /coach/i];

// ─── Helpers ──────────────────────────────────────────────────────────────────

function matches(text: string, patterns: RegExp[]): boolean {
  return patterns.some((p) => p.test(text));
}

function matchCount(text: string, patterns: RegExp[]): number {
  return patterns.filter((p) => p.test(text)).length;
}

function clamp(val: number, min = 1, max = 10): number {
  return Math.min(max, Math.max(min, Math.round(val * 10) / 10));
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function sentenceCount(text: string): number {
  return text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
}

function avgWordsPerSentence(text: string): number {
  const wc = wordCount(text);
  const sc = sentenceCount(text);
  return sc > 0 ? wc / sc : wc;
}

function firstSentence(text: string): string {
  return (text.split(/[.!?\n]/)[0] || text).trim();
}

/** Unique suggestion picker — ensures no category is repeated */
class InsightBuilder {
  private usedCategories = new Set<string>();
  private _suggestions: string[] = [];
  private _strengths: string[] = [];

  addSuggestion(category: string, message: string) {
    if (!this.usedCategories.has(category)) {
      this.usedCategories.add(category);
      this._suggestions.push(message);
    }
  }

  addStrength(category: string, message: string) {
    if (!this.usedCategories.has(category)) {
      this.usedCategories.add(category);
      this._strengths.push(message);
    }
  }

  get suggestions() { return this._suggestions; }
  get strengths() { return this._strengths; }
}

// ─── Types ────────────────────────────────────────────────────────────────────

export interface AudienceTierSimulation {
  tier: string;
  followers: number;
  estimatedReach: number;
  estimatedLikes: number;
  estimatedComments: number;
  estimatedShares: number;
  estimatedEngagementRate: number;
  reachPercentage: number;
}

export interface PostDNA {
  contentType: string;
  primaryEmotion: string;
  contentStyle: string;
  toneLabel: string;
}

export interface AnalysisInput {
  content: string;
  postType: PostType;
  hasMedia?: boolean;
  niche?: string;
}

export interface AnalysisResult {
  hookStrength: number;
  emotionalImpact: number;
  clarity: number;
  valueScore: number;
  engagementPotential: number;
  audienceRelevance: number;
  formatMultiplier: number;
  totalScore: number;
  performancePrediction: "viral" | "strong" | "average" | "weak";
  scrollStopProbability: number;
  shareabilityScore: number;
  emotionalWeightIndex: number;
  simplicityScore: number;
  spiritualImpactScore: number;
  suggestions: string[];
  strengths: string[];
  insights: string[];
  audienceSimulation: AudienceTierSimulation[];
  postDNA: PostDNA;
}

// ─── Audience Simulation ─────────────────────────────────────────────────────

function simulateAudience(score: number, postType: PostType): AudienceTierSimulation[] {
  // Base organic reach % at score=60 (Facebook averages)
  const tiers = [
    { tier: "Beginner", followers: 500, baseReach: 0.32 },
    { tier: "Growing", followers: 5000, baseReach: 0.18 },
    { tier: "Intermediate", followers: 25000, baseReach: 0.10 },
    { tier: "Established", followers: 75000, baseReach: 0.055 },
    { tier: "Pro", followers: 200000, baseReach: 0.028 },
  ];

  // Score multiplier: score 100 → 1.6x, score 60 → 1.0x, score 20 → 0.45x
  const scoreFactor = 0.45 + (score / 100) * 1.15;

  // Format-specific engagement boosts
  const formatReachBoost: Record<PostType, number> = { text: 1.0, image: 1.15, story: 1.2, carousel: 1.35, video: 1.55 };
  const formatShareBoost: Record<PostType, number> = { text: 1.0, image: 1.2, story: 0.8, carousel: 1.5, video: 1.8 };

  // Engagement rates of reached audience (base, modulated by score)
  const baseReactionRate = 0.06 + (score / 100) * 0.10;    // 6-16%
  const baseCommentRate  = 0.018 + (score / 100) * 0.032;  // 1.8-5%
  const baseShareRate    = 0.008 + (score / 100) * 0.022;  // 0.8-3%

  return tiers.map(({ tier, followers, baseReach }) => {
    const reachPct = Math.min(0.95, baseReach * scoreFactor * formatReachBoost[postType]);
    const estimatedReach = Math.round(followers * reachPct);
    const estimatedLikes = Math.max(0, Math.round(estimatedReach * baseReactionRate));
    const estimatedComments = Math.max(0, Math.round(estimatedReach * baseCommentRate));
    const estimatedShares = Math.max(0, Math.round(estimatedReach * baseShareRate * formatShareBoost[postType]));
    const estimatedEngagementRate = parseFloat(
      (((estimatedLikes + estimatedComments + estimatedShares) / Math.max(1, estimatedReach)) * 100).toFixed(1)
    );

    return {
      tier,
      followers,
      estimatedReach,
      estimatedLikes,
      estimatedComments,
      estimatedShares,
      estimatedEngagementRate,
      reachPercentage: parseFloat((reachPct * 100).toFixed(1)),
    };
  });
}

// ─── Post DNA Classifier ──────────────────────────────────────────────────────

function classifyPost(content: string, hook: number, emotion: number, value: number, engagement: number): PostDNA {
  const wc = wordCount(content);

  let contentType = "Opinion Post";
  if (matches(content, VALUE_EDUCATIONAL)) contentType = "Educational Post";
  else if (matches(content, VALUE_LIST) || /\d+[\.\)]\s/.test(content)) contentType = "List / Breakdown";
  else if (matches(content, HOOK_STORY) || matches(content, EMOTION_TRANSFORMATION)) contentType = "Personal Story";
  else if ((content.match(/\?/g) || []).length >= 2) contentType = "Engagement Question";
  else if (matches(content, EMOTION_SPIRITUAL)) contentType = "Faith / Devotional";
  else if (matches(content, ENGAGEMENT_POLARITY)) contentType = "Controversy / Hot Take";
  else if (wc < 40) contentType = "Micro Post";

  let primaryEmotion = "Neutral";
  if (matchCount(content, EMOTION_VULNERABILITY) >= 2) primaryEmotion = "Vulnerability";
  else if (matchCount(content, EMOTION_SPIRITUAL) >= 2) primaryEmotion = "Faith & Hope";
  else if (matches(content, EMOTION_TRANSFORMATION)) primaryEmotion = "Transformation";
  else if (matchCount(content, EMOTION_POSITIVE) >= 2) primaryEmotion = "Joy & Gratitude";
  else if (matches(content, EMOTION_ASPIRATION)) primaryEmotion = "Aspiration";
  else if (matches(content, EMOTION_RELATABILITY)) primaryEmotion = "Relatability";

  let contentStyle = "Informative";
  if (hook > 7 && emotion > 6) contentStyle = "Storytelling";
  else if (value > 7 && matches(content, VALUE_ACTIONABLE)) contentStyle = "Coaching";
  else if (matches(content, ENGAGEMENT_POLARITY)) contentStyle = "Provocative";
  else if (emotion > 7) contentStyle = "Inspirational";
  else if (engagement > 7) contentStyle = "Community-Driven";

  const avgScore = (hook + emotion + value + engagement) / 4;
  let toneLabel = "Conversational";
  if (matches(content, EMOTION_SPIRITUAL)) toneLabel = "Spiritual & Purposeful";
  else if (avgScore > 7.5) toneLabel = "High-Energy & Bold";
  else if (emotion > 7) toneLabel = "Warm & Empathetic";
  else if (value > 7) toneLabel = "Educational & Authoritative";
  else if (matches(content, ENGAGEMENT_POLARITY)) toneLabel = "Direct & Challenging";

  return { contentType, primaryEmotion, contentStyle, toneLabel };
}

// ─── Deep Insights Generator ─────────────────────────────────────────────────

function generateInsights(
  content: string,
  hook: number,
  emotion: number,
  clarity: number,
  value: number,
  engagement: number,
  relevance: number,
  totalScore: number,
  postType: PostType,
  hasMedia: boolean,
  postDNA: PostDNA,
): string[] {
  const insights: string[] = [];
  const wc = wordCount(content);
  const qCount = (content.match(/\?/g) || []).length;
  const hasCTA = matches(content, ENGAGEMENT_CTA);
  const hasLineBreaks = content.split("\n").filter(Boolean).length > 2;

  // 1. Opening strength insight (always present)
  if (hook >= 8) {
    insights.push(`Your opening is exceptionally strong — it scores ${hook}/10. The first sentence creates immediate curiosity or emotional pull, which is the #1 factor in stopping the scroll on Facebook. Most viral posts score 8+ here.`);
  } else if (hook >= 6) {
    insights.push(`Your hook scores ${hook}/10 — above average, but there's room to push harder. The strongest hooks either (a) challenge a belief, (b) open a curiosity loop, or (c) make a bold, specific claim in the first 10 words. Yours does some of this, but could be sharper.`);
  } else {
    insights.push(`Your hook scores ${hook}/10 — this is the biggest opportunity to improve. Facebook users decide to keep reading within 1.5 seconds. Your first sentence needs to immediately signal "this is worth my time." Try leading with a number, a surprising statement, or a direct question.`);
  }

  // 2. Emotional depth insight
  if (emotion >= 8) {
    insights.push(`Emotional depth is ${emotion}/10 — this post will resonate deeply. Posts with high emotional weight are shared 3x more than purely informational content. Your audience will feel seen, which creates loyalty, not just engagement.`);
  } else if (emotion >= 5) {
    insights.push(`Emotional impact is ${emotion}/10. Your post has some emotional elements, but consider going deeper. The most shared content makes people feel something before it makes them think something. A 2-sentence personal micro-story could raise this score by 2-3 points.`);
  } else {
    insights.push(`Emotional impact is only ${emotion}/10. This is likely holding your reach back significantly. Even one sentence of personal vulnerability ("I used to believe…" or "The hardest moment was…") can transform engagement from passive scrollers into active commenters.`);
  }

  // 3. Format-specific insight
  if (postType === "carousel") {
    insights.push(`Carousel posts get ${(2.0).toFixed(1)}x the algorithmic weight in this scoring model — and for good reason. Facebook's algorithm shows carousels to 30-40% more of your audience than plain text. Each slide is an opportunity to add a new hook. Make sure slide 1 is your strongest.`);
  } else if (postType === "video") {
    insights.push(`Video is the highest-performing format on Facebook, with a ${(2.5).toFixed(1)}x multiplier. The first 3 seconds are critical — if you don't hook viewers immediately, they scroll. Add captions (85% watch without sound) and aim for 1-3 minutes for maximum completion rate.`);
  } else if (postType === "image") {
    insights.push(`A text + image post gets a ${(1.4).toFixed(1)}x reach boost over plain text. The image does double duty: it stops the scroll AND reinforces your message. The highest-performing images show a human face, use minimal text overlay, and have strong contrast.`);
  } else if (postType === "story") {
    insights.push(`Stories reach a different segment of your audience and are often shown to people who don't regularly see your posts. They're ideal for "behind the scenes" moments, quick polls, or repurposed top-performing posts from your feed.`);
  } else {
    insights.push(`Plain text posts score a ${(1.0).toFixed(1)}x multiplier — they can absolutely go viral, but require exceptional writing quality. Facebook's algorithm values completion rate: shorter, punchy posts with clear line breaks tend to get read fully and shared more.`);
  }

  // 4. Engagement mechanics insight
  if (qCount >= 2 && hasCTA) {
    insights.push(`You've included ${qCount} questions AND a call-to-action — this is ideal. The question invites a response, the CTA directs it. Posts with both components typically see 40-60% more comments than posts with just one. Make sure the question is easy to answer in 1-2 sentences.`);
  } else if (qCount >= 1) {
    insights.push(`You have ${qCount} question${qCount > 1 ? "s" : ""} — good. However, adding a specific CTA ("Drop your answer below 👇" or "Tag someone who needs this") will dramatically increase response rate. People need to be explicitly told what to do next.`);
  } else if (hasCTA) {
    insights.push(`You have a call-to-action — but no question to warm up your audience first. A question before the CTA is a psychological "micro-commitment": once someone answers mentally, they're more likely to physically comment. Try: "Have you experienced this? [CTA]"`);
  } else {
    insights.push(`This post is missing both questions and a CTA — which means you're leaving engagement on the table. Facebook's algorithm uses comments as a strong quality signal. Even one simple question at the end ("Have you felt this way? Let me know 👇") can triple your comment count.`);
  }

  // 5. Readability + structure insight
  if (clarity >= 8 && hasLineBreaks) {
    insights.push(`Structure is excellent — ${clarity}/10. You're using line breaks, which increases completion rate by keeping the reader's eye moving. Facebook posts with clear visual breathing room are read to the end 2.3x more often than dense paragraphs.`);
  } else if (!hasLineBreaks && wc > 60) {
    insights.push(`Your post has ${wc} words in a dense block. Adding line breaks every 2-3 sentences dramatically improves readability on mobile (where 80%+ of Facebook users browse). Each break is a micro-pause that keeps readers engaged rather than overwhelmed.`);
  } else if (wc < 30 && postType === "text") {
    insights.push(`At ${wc} words, this post is very short. While micro-posts can work, they require an extremely strong hook and emotional punch. For pure text posts, 80-150 words typically performs best — long enough to build value, short enough to finish reading.`);
  } else if (wc > 250) {
    insights.push(`At ${wc} words, this post is on the longer side. Long posts work when every paragraph earns the reader's continued attention. Check if any section could be cut — tighter writing scores higher clarity and keeps the algorithm's "completion rate" metric healthy.`);
  } else {
    insights.push(`At ${wc} words with a clarity score of ${clarity}/10, your post length and readability are solid. The sweet spot for Facebook text posts is 80-150 words — you're ${wc <= 150 ? "within" : "slightly above"} that range.`);
  }

  // 6. Score projection insight
  const potential = Math.min(100, totalScore + 15);
  insights.push(`Based on this analysis, your post could realistically reach ${potential}/100 with targeted improvements. Focus first on ${hook < emotion ? "hook strength" : "emotional depth"} — it has the highest leverage on your current score. A 2-point improvement in your weakest dimension adds approximately 4-7 points to the final score.`);

  return insights;
}

// ─── Main Analyzer ────────────────────────────────────────────────────────────

export function analyzePost(input: AnalysisInput): AnalysisResult {
  const { content, postType, hasMedia = false, niche = "" } = input;
  const fs = firstSentence(content);
  const wc = wordCount(content);
  const awps = avgWordsPerSentence(content);
  const qCount = (content.match(/\?/g) || []).length;
  const ib = new InsightBuilder();

  // ── HOOK STRENGTH (1–10) ──────────────────────────────────────────────────
  let hook = 2.5;

  // Curiosity patterns in first sentence
  hook += matchCount(fs, HOOK_CURIOSITY) * 1.1;
  hook += matchCount(fs, HOOK_BOLD) * 0.9;
  // Question-opening hook
  if (matches(fs, HOOK_QUESTION)) hook += 1.4;
  // Number-led hook (e.g. "3 ways to…")
  if (matches(fs, HOOK_NUMBER)) hook += 1.3;
  // Story opening
  if (matches(fs, HOOK_STORY)) hook += 1.0;
  // Short concise hook (≤12 words)
  const hookWords = fs.split(/\s+/).length;
  if (hookWords <= 8) hook += 0.8;
  else if (hookWords <= 12) hook += 0.5;
  else if (hookWords > 22) hook -= 0.5;
  // First word capitalized
  if (/^[A-Z]/.test(fs)) hook += 0.2;
  // Inline numbers create specificity
  if (/\d/.test(fs)) hook += 0.4;
  // Penalty: opening with "I" alone (weak start)
  if (/^I (am|was|have|think|feel|believe)\b/i.test(fs)) hook -= 0.4;

  hook = clamp(hook);

  if (hook >= 8) {
    ib.addStrength("hook", `Exceptional hook (${hook}/10) — your opening stops the scroll and creates immediate curiosity.`);
  } else if (hook >= 6) {
    ib.addStrength("hook", `Good hook (${hook}/10) — your opening line engages readers and earns their attention.`);
  } else if (hook <= 4) {
    ib.addSuggestion("hook", `Weak hook (${hook}/10): Your first sentence isn't stopping the scroll. Lead with a number ("3 reasons…"), a bold claim ("Most people get this wrong…"), or a direct question to your reader.`);
  } else {
    ib.addSuggestion("hook", `Average hook (${hook}/10): Sharpen your opener. Try replacing your first sentence with something that creates a curiosity gap — make readers feel they'll miss something if they don't continue.`);
  }

  // ── EMOTIONAL IMPACT (1–10) ──────────────────────────────────────────────
  let emotion = 2.5;

  const vulnMatches = matchCount(content, EMOTION_VULNERABILITY);
  const posMatches = matchCount(content, EMOTION_POSITIVE);
  const transMatches = matchCount(content, EMOTION_TRANSFORMATION);
  const aspMatches = matchCount(content, EMOTION_ASPIRATION);
  const spirMatches = matchCount(content, EMOTION_SPIRITUAL);
  const relMatches = matchCount(content, EMOTION_RELATABILITY);

  emotion += Math.min(vulnMatches * 1.0, 2.5);   // vulnerability is high-value
  emotion += Math.min(posMatches * 0.4, 1.5);
  emotion += Math.min(transMatches * 0.8, 1.8);
  emotion += Math.min(aspMatches * 0.5, 1.2);
  emotion += Math.min(spirMatches * 0.35, 1.5);
  emotion += Math.min(relMatches * 0.6, 1.2);

  // Personal story bonus
  const hasPersonalStory = /\bi\s/i.test(content) && matches(content, EMOTION_TRANSFORMATION);
  if (hasPersonalStory) emotion += 0.8;

  // Using "you/your" creates connection
  const youCount = (content.match(/\b(you|your)\b/gi) || []).length;
  emotion += Math.min(youCount * 0.12, 0.8);

  emotion = clamp(emotion);

  if (emotion >= 8) {
    ib.addStrength("emotion", `High emotional depth (${emotion}/10) — this post creates genuine human connection, which drives shares over likes.`);
  } else if (emotion >= 6) {
    ib.addStrength("emotion", `Solid emotional resonance (${emotion}/10) — readers will feel connected to this content.`);
  } else if (emotion <= 4) {
    ib.addSuggestion("emotion", `Low emotional impact (${emotion}/10): Add one moment of personal vulnerability or a relatable experience. Even 1-2 sentences describing a real struggle you faced makes audiences feel understood — and share content they relate to.`);
  } else {
    ib.addSuggestion("emotion", `Moderate emotion (${emotion}/10): Deepen the connection by using "you" and "we" more often, and by naming the specific feeling your audience experiences. Specific emotions ("that anxious Sunday-night feeling") outperform vague ones ("feeling stressed").`);
  }

  // ── CLARITY (1–10) ────────────────────────────────────────────────────────
  let clarity = 5.0;

  // Sentence length scoring
  if (awps <= 10) clarity += 2.0;
  else if (awps <= 14) clarity += 1.5;
  else if (awps <= 18) clarity += 0.8;
  else if (awps <= 22) clarity -= 0.3;
  else clarity -= 1.5;

  // Post length scoring (sweet spot: 80-150 words)
  if (wc >= 60 && wc <= 180) clarity += 0.8;
  else if (wc < 20) clarity -= 1.2;
  else if (wc > 300) clarity -= 0.8;

  // Line breaks = visual clarity
  const lineBreaks = (content.match(/\n/g) || []).length;
  clarity += Math.min(lineBreaks * 0.25, 1.5);

  // Jargon penalty
  const jargonCount = matchCount(content, [/leverage/i, /synergy/i, /paradigm/i, /utilize/i, /holistic/i, /scalable/i, /bandwidth/i]);
  clarity -= jargonCount * 0.4;

  // Lists improve structure
  if (matches(content, VALUE_LIST)) clarity += 0.7;

  clarity = clamp(clarity);

  if (clarity >= 8) {
    ib.addStrength("clarity", `Excellent clarity (${clarity}/10) — the post is easy to skim and digest, which improves Facebook's completion rate signal.`);
  } else if (lineBreaks === 0 && wc > 60) {
    ib.addSuggestion("clarity", `No line breaks detected (clarity: ${clarity}/10): Break your text into short 2-3 sentence paragraphs. On mobile, a wall of text is the #1 reason people abandon a post mid-read.`);
  } else if (awps > 20) {
    ib.addSuggestion("clarity", `Long sentences (avg ${Math.round(awps)} words/sentence, clarity: ${clarity}/10): Split complex sentences in two. Shorter sentences are processed faster and feel more confident.`);
  } else if (clarity < 6) {
    ib.addSuggestion("clarity", `Readability is ${clarity}/10: Simplify your language, remove any jargon, and check that your main point is clear by the end of the first paragraph. If your audience has to re-read a sentence, you've lost them.`);
  } else {
    ib.addStrength("clarity", `Good readability (${clarity}/10) — your writing is clear and accessible.`);
  }

  // ── VALUE SCORE (1–10) ────────────────────────────────────────────────────
  let value = 2.5;

  const eduMatches = matchCount(content, VALUE_EDUCATIONAL);
  const insightMatches = matchCount(content, VALUE_INSIGHT);
  const actionMatches = matchCount(content, VALUE_ACTIONABLE);

  value += Math.min(eduMatches * 0.9, 2.5);
  value += Math.min(insightMatches * 0.8, 2.0);
  value += Math.min(actionMatches * 0.7, 1.5);

  // Numbered lists = high value perception
  const hasNumberedList = /\d+[\.\)]\s/.test(content);
  if (hasNumberedList) value += 1.2;
  if (matches(content, VALUE_LIST)) value += 0.5;

  // Word count bonus (more words = more substance, up to a point)
  if (wc >= 80 && wc <= 250) value += 0.5;
  if (wc >= 120) value += 0.3;

  value = clamp(value);

  if (value >= 8) {
    ib.addStrength("value", `High value score (${value}/10) — this post teaches, inspires, or solves something, giving the audience a reason to save and share it.`);
  } else if (value >= 6) {
    ib.addStrength("value", `Good value delivery (${value}/10) — your audience will take something away from this post.`);
  } else if (!hasNumberedList && !matches(content, VALUE_EDUCATIONAL)) {
    ib.addSuggestion("value", `Low value score (${value}/10): Add a "what to do with this" component. Even 1-2 actionable takeaways ("Here's what I'd recommend: …") transforms a post from interesting to useful — and useful content gets saved and shared.`);
  } else {
    ib.addSuggestion("value", `Value score is ${value}/10: Strengthen your key insight. State your most important point explicitly (e.g., "The lesson here is…" or "What this means for you is…"). Clarity of value = higher save rate.`);
  }

  // ── ENGAGEMENT POTENTIAL (1–10) ──────────────────────────────────────────
  let engagement = 2.5;

  // Questions are powerful
  engagement += Math.min(qCount * 0.9, 2.5);
  // CTAs
  const ctaMatches = matchCount(content, ENGAGEMENT_CTA);
  engagement += Math.min(ctaMatches * 1.0, 2.5);
  // Social triggers
  if (matches(content, ENGAGEMENT_SOCIAL_PROOF)) engagement += 0.6;
  // Polarity / controversy
  if (matches(content, ENGAGEMENT_POLARITY)) engagement += 1.2;
  // Share triggers
  const hasShareTrigger = /(share this|pass this on|repost|tag someone)/i.test(content);
  if (hasShareTrigger) engagement += 0.8;
  // "you" usage creates dialogue
  engagement += Math.min(youCount * 0.08, 0.6);

  engagement = clamp(engagement);

  if (engagement >= 8) {
    ib.addStrength("engagement", `Strong engagement triggers (${engagement}/10) — this post is set up to drive comments, shares, and replies through clear questions and CTAs.`);
  } else if (qCount === 0 && ctaMatches === 0) {
    ib.addSuggestion("engagement", `No questions or CTAs found (engagement: ${engagement}/10): Add one direct question at the end ("Have you experienced this?") and a simple CTA ("Drop your story below 👇"). This alone typically 3-5x comment count.`);
  } else if (qCount === 0) {
    ib.addSuggestion("engagement", `You have a CTA but no question (engagement: ${engagement}/10): A question primes the audience emotionally before the CTA. Ask something easy and specific that your audience can answer in one sentence.`);
  } else if (ctaMatches === 0) {
    ib.addSuggestion("engagement", `You have ${qCount} question${qCount > 1 ? "s" : ""} but no CTA (engagement: ${engagement}/10): Add "Drop your answer below 👇" or "Tag someone who needs this" to explicitly direct your audience's energy.`);
  } else {
    ib.addStrength("engagement", `Good engagement mechanics (${engagement}/10) — you're prompting your audience to respond actively.`);
  }

  // ── AUDIENCE RELEVANCE (1–10) ─────────────────────────────────────────────
  let relevance = 4.5;

  if (spirMatches > 0) relevance += Math.min(spirMatches * 0.4, 2.0);
  if (matches(content, GROWTH_NICHE)) relevance += 1.0;
  if (matches(content, EMOTION_ASPIRATION)) relevance += 0.8;
  if (hasPersonalStory) relevance += 0.6;

  // Niche keyword matching
  if (niche.trim().length > 0) {
    const nicheWords = niche.toLowerCase().split(/[\s,]+/).filter(Boolean);
    const nicheMatches = nicheWords.filter((k) => content.toLowerCase().includes(k)).length;
    relevance += Math.min(nicheMatches * 0.7, 2.0);
    if (nicheMatches === 0) relevance -= 0.5;
  }

  relevance = clamp(relevance);

  if (relevance >= 8) {
    ib.addStrength("relevance", `Highly relevant (${relevance}/10) — this post is closely aligned with your audience's core interests and values.`);
  } else if (relevance >= 6) {
    ib.addStrength("relevance", `Good relevance (${relevance}/10) — your content matches what your audience cares about.`);
  } else if (niche.trim() && matchCount(content, [new RegExp(niche.split(" ")[0] || "x", "i")]) === 0) {
    ib.addSuggestion("relevance", `Relevance is ${relevance}/10: Your content doesn't explicitly reference your niche ("${niche}"). Weaving in niche-specific language or scenarios dramatically increases resonance with your target audience versus a generic audience.`);
  } else {
    ib.addSuggestion("relevance", `Relevance is ${relevance}/10: Connect this content more explicitly to your audience's daily reality. Name their specific challenge, desire, or context — this transforms a generic post into something they feel was written just for them.`);
  }

  // ── MEDIA BONUS ───────────────────────────────────────────────────────────
  if (hasMedia && postType === "text") {
    // hasMedia flag while type is text = image not selected properly, give slight bump
  }
  if (!hasMedia && (postType === "text")) {
    ib.addSuggestion("media", `No media attached (text-only post): Consider adding an image. Posts with visuals receive 2-3x more engagement than plain text. Even a simple quote card or relevant photo can significantly boost reach.`);
  }

  // ── TOTALS ────────────────────────────────────────────────────────────────
  const formatMultiplier = FORMAT_MULTIPLIERS[postType];
  const rawScore = (hook + emotion + clarity + value + engagement + relevance) / 6; // 1–10
  const normalizedScore = ((rawScore - 1) / 9) * 100; // convert to 0–100 percentage
  const totalScore = Math.min(100, Math.max(1, Math.round(normalizedScore * formatMultiplier * 0.72 + normalizedScore * 0.28)));

  let performancePrediction: "viral" | "strong" | "average" | "weak";
  if (totalScore >= 80) performancePrediction = "viral";
  else if (totalScore >= 60) performancePrediction = "strong";
  else if (totalScore >= 40) performancePrediction = "average";
  else performancePrediction = "weak";

  // ── ADVANCED METRICS ─────────────────────────────────────────────────────
  const scrollStopProbability = Math.min(100, Math.round(
    (hook / 10) * 50 + (emotion / 10) * 20 + (hasMedia || postType !== "text" ? 15 : 0) + (totalScore / 100) * 15
  ));
  const shareabilityScore = parseFloat(((value + engagement + emotion) / 3).toFixed(1));
  const emotionalWeightIndex = Math.min(100, Math.round((emotion / 10) * 100));
  const simplicityScore = Math.min(100, Math.round((clarity / 10) * 100));
  const spiritualImpactScore = Math.min(100, Math.round(
    (spirMatches / 8) * 55 + (matches(content, EMOTION_ASPIRATION) ? 22 : 0) + (hasPersonalStory ? 15 : 0) + (matches(content, EMOTION_TRANSFORMATION) ? 8 : 0)
  ));

  // ── POST DNA ─────────────────────────────────────────────────────────────
  const postDNA = classifyPost(content, hook, emotion, value, engagement);

  // ── DEEP INSIGHTS ─────────────────────────────────────────────────────────
  const insights = generateInsights(content, hook, emotion, clarity, value, engagement, relevance, totalScore, postType, hasMedia, postDNA);

  // ── AUDIENCE SIMULATION ───────────────────────────────────────────────────
  const audienceSimulation = simulateAudience(totalScore, postType);

  return {
    hookStrength: hook,
    emotionalImpact: emotion,
    clarity,
    valueScore: value,
    engagementPotential: engagement,
    audienceRelevance: relevance,
    formatMultiplier,
    totalScore,
    performancePrediction,
    scrollStopProbability,
    shareabilityScore,
    emotionalWeightIndex,
    simplicityScore,
    spiritualImpactScore,
    suggestions: ib.suggestions,
    strengths: ib.strengths,
    insights,
    audienceSimulation,
    postDNA,
  };
}

// ─── Rewrite Engine ──────────────────────────────────────────────────────────

export function generateRewrite(content: string, analysis: AnalysisResult): { rewrittenContent: string; improvements: string[] } {
  const improvements: string[] = [];
  const sentences = content.split(/(?<=[.!?])\s+/);
  const body = content.split(/\n+/).slice(1).filter(Boolean).join("\n");

  const parts: string[] = [];

  // Improve the hook if weak
  if (analysis.hookStrength < 7) {
    const topic = sentences[0]?.split(/\s+/).slice(-4).join(" ") || "this";
    parts.push(`Most people never realize the real power behind ${topic}.\n\n`);
    improvements.push("Replaced weak opener with a curiosity-gap hook.");
  } else {
    parts.push(sentences[0] + "\n\n");
  }

  // Keep original body
  if (body) parts.push(body + "\n\n");
  else if (sentences.length > 1) parts.push(sentences.slice(1).join(" ") + "\n\n");

  // Add emotional bridge if lacking
  if (analysis.emotionalImpact < 7) {
    parts.push("I've walked this road. And I know how heavy it can feel when you're doing everything right but still not seeing results — you are not alone in that.\n\n");
    improvements.push("Added personal vulnerability to increase emotional connection.");
  }

  // Add value summary if low
  if (analysis.valueScore < 7) {
    parts.push("Here's the core takeaway: [state your key insight clearly]. This one shift made all the difference.\n\n");
    improvements.push("Added explicit value summary to boost save and share rate.");
  }

  // Add CTA if missing
  if (analysis.engagementPotential < 7) {
    parts.push("Which part of this resonates most with you right now? Drop a comment below — I read every single one. 👇");
    improvements.push("Added open question + CTA to drive comment engagement.");
  }

  return { rewrittenContent: parts.join("").trim(), improvements };
}

// ─── Hook Generator ──────────────────────────────────────────────────────────

export function generateHooks(topic: string, niche?: string): string[] {
  const n = niche ? ` for ${niche}` : "";
  return [
    `Most people misunderstand ${topic}${n} — here's what they're getting wrong.`,
    `I spent 3 years figuring out the truth about ${topic}. This is what nobody tells you${n}.`,
    `${topic.charAt(0).toUpperCase() + topic.slice(1)}${n} changed my life — not in the way I expected. Here's the real story:`,
    `Stop. Before you post about ${topic} again${n}, read this first.`,
    `The question that will transform how you think about ${topic}${n}: Are you building it, or are you performing it?`,
  ];
}
