export type PostType = "text" | "image" | "story" | "carousel" | "video";

const FORMAT_MULTIPLIERS: Record<PostType, number> = {
  text: 1,
  image: 1.4,
  story: 1.5,
  carousel: 2,
  video: 2.5,
};

const CURIOSITY_PATTERNS = [
  /\?/, /secret/i, /truth/i, /never/i, /always/i, /why/i, /how/i, /what if/i,
  /discover/i, /reveal/i, /hidden/i, /mistake/i, /wrong/i, /shocking/i,
  /surprise/i, /confess/i, /honest/i, /real/i, /finally/i, /stop/i,
];

const EMOTIONAL_PATTERNS = [
  /love/i, /hate/i, /fear/i, /hope/i, /dream/i, /faith/i, /god/i, /bless/i,
  /grateful/i, /journey/i, /struggle/i, /overcome/i, /transform/i, /healed/i,
  /pain/i, /joy/i, /peace/i, /purpose/i, /calling/i, /believe/i, /miracle/i,
  /heart/i, /soul/i, /spirit/i, /inspire/i, /courage/i, /strong/i,
];

const ENGAGEMENT_PATTERNS = [
  /\?/, /comment/i, /share/i, /tag/i, /like/i, /save this/i, /follow/i,
  /let me know/i, /tell me/i, /what do you/i, /have you/i, /do you/i,
  /drop a/i, /click/i, /link in bio/i, /dm me/i, /reach out/i,
  /repost/i, /pass this/i, /who else/i, /raise your hand/i,
];

const VALUE_PATTERNS = [
  /tips?/i, /steps?/i, /ways?/i, /how to/i, /learn/i, /teach/i, /share/i,
  /lesson/i, /insight/i, /truth/i, /fact/i, /study/i, /proven/i, /research/i,
  /guide/i, /strategy/i, /secret/i, /hack/i, /formula/i, /method/i,
];

const SPIRITUAL_PATTERNS = [
  /god/i, /faith/i, /pray/i, /prayer/i, /jesus/i, /spirit/i, /holy/i,
  /church/i, /bible/i, /scripture/i, /grace/i, /bless/i, /worship/i,
  /purpose/i, /calling/i, /mission/i, /kingdom/i, /miracle/i, /divine/i,
  /transform/i, /redeem/i, /salvation/i, /righteous/i,
];

function countMatches(text: string, patterns: RegExp[]): number {
  return patterns.filter((p) => p.test(text)).length;
}

function clamp(val: number, min = 1, max = 10): number {
  return Math.min(max, Math.max(min, val));
}

function wordCount(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function sentenceCount(text: string): number {
  return text.split(/[.!?]+/).filter((s) => s.trim().length > 0).length;
}

function averageWordsPerSentence(text: string): number {
  const wc = wordCount(text);
  const sc = sentenceCount(text);
  return sc > 0 ? wc / sc : wc;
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
}

export function analyzePost(input: AnalysisInput): AnalysisResult {
  const { content, postType, hasMedia = false, niche = "" } = input;
  const firstSentence = content.split(/[.!?\n]/)[0] || content.slice(0, 100);
  const wc = wordCount(content);
  const awps = averageWordsPerSentence(content);

  const suggestions: string[] = [];
  const strengths: string[] = [];

  // --- Hook Strength (1-10) ---
  let hook = 3;
  const firstWordUpper = /^[A-Z]/.test(firstSentence.trim());
  const hasQuestion = /\?/.test(firstSentence);
  const hasCuriosity = countMatches(firstSentence, CURIOSITY_PATTERNS);
  const isShortHook = firstSentence.trim().split(/\s+/).length <= 15;
  const hasNumber = /\d/.test(firstSentence);
  const hasBoldStatement = /never|always|stop|quit|truth|secret|wrong/i.test(firstSentence);

  hook += hasCuriosity * 1.2;
  if (hasQuestion) hook += 1.5;
  if (isShortHook) hook += 0.8;
  if (hasNumber) hook += 0.8;
  if (hasBoldStatement) hook += 1;
  if (firstWordUpper) hook += 0.3;

  hook = clamp(Math.round(hook));

  if (hook < 6) {
    suggestions.push("Your opening hook is weak. Try starting with a bold statement, surprising fact, or intriguing question to stop the scroll.");
  } else {
    strengths.push("Your hook grabs attention well and encourages people to keep reading.");
  }

  // --- Emotional Impact (1-10) ---
  let emotion = 3;
  const emotionalMatches = countMatches(content, EMOTIONAL_PATTERNS);
  const hasPersonalStory = /i /i.test(content) && /(struggle|journey|overcome|changed|realized|learned|felt|experienced)/i.test(content);
  const hasRelatable = /(you|your|we|us|our)/i.test(content);

  emotion += Math.min(emotionalMatches * 0.6, 4);
  if (hasPersonalStory) emotion += 1.5;
  if (hasRelatable) emotion += 0.8;

  emotion = clamp(Math.round(emotion));

  if (emotion < 6) {
    suggestions.push("This post lacks emotional depth. Share a personal story or vulnerability to connect with your audience on a deeper level.");
  } else {
    strengths.push("The post carries strong emotional resonance that will connect with readers.");
  }

  // --- Clarity (1-10) ---
  let clarity = 5;
  if (awps <= 12) clarity += 2;
  else if (awps <= 18) clarity += 1;
  else if (awps > 25) clarity -= 2;

  if (wc < 20) clarity -= 1;
  if (wc > 300) clarity -= 1;

  const hasLineBreaks = /\n/.test(content);
  if (hasLineBreaks) clarity += 1;

  const hasJargon = /(leverage|synergy|paradigm|holistic|actionable|utilize|optimize)/i.test(content);
  if (hasJargon) clarity -= 1;

  clarity = clamp(Math.round(clarity));

  if (clarity < 6) {
    suggestions.push("Improve readability by using shorter sentences, line breaks, and simpler language.");
  } else {
    strengths.push("Your post is clear, easy to read, and well-structured.");
  }

  // --- Value Score (1-10) ---
  let value = 3;
  const valueMatches = countMatches(content, VALUE_PATTERNS);
  const hasListOrSteps = /\d+[\.\)]\s|\•|\-\s/.test(content);
  const hasTakeaway = /(remember|takeaway|key point|bottom line|lesson|moral)/i.test(content);

  value += Math.min(valueMatches * 0.8, 4);
  if (hasListOrSteps) value += 1.5;
  if (hasTakeaway) value += 1;
  if (wc > 80) value += 0.5;

  value = clamp(Math.round(value));

  if (value < 6) {
    suggestions.push("Add more value to your post — teach something, share a tip, or provide an actionable insight your audience can use.");
  } else {
    strengths.push("This post delivers genuine value that your audience will find useful.");
  }

  // --- Engagement Potential (1-10) ---
  let engagement = 3;
  const engagementMatches = countMatches(content, ENGAGEMENT_PATTERNS);
  const questionCount = (content.match(/\?/g) || []).length;
  const hasCTA = /(comment|share|tag|like|follow|save|click|dm|message)/i.test(content);
  const hasShareTrigger = /(share this|pass this|repost|tag someone|who else)/i.test(content);

  engagement += Math.min(engagementMatches * 0.7, 3);
  engagement += Math.min(questionCount * 0.6, 2);
  if (hasCTA) engagement += 1;
  if (hasShareTrigger) engagement += 1;

  engagement = clamp(Math.round(engagement));

  if (engagement < 6) {
    suggestions.push("Boost engagement by including a clear call-to-action and asking a question that invites your audience to respond.");
  } else {
    strengths.push("The post has strong engagement triggers that will drive comments and shares.");
  }

  // --- Audience Relevance (1-10) ---
  let relevance = 5;
  const nicheKeywords = niche.toLowerCase().split(/[\s,]+/).filter(Boolean);
  const spiritualMatches = countMatches(content, SPIRITUAL_PATTERNS);
  const growthKeywords = /(growth|develop|improve|level up|potential|mindset|success)/i.test(content);
  const purposeKeywords = /(purpose|meaning|destiny|calling|legacy|impact)/i.test(content);

  if (spiritualMatches > 0) relevance += Math.min(spiritualMatches * 0.5, 2);
  if (growthKeywords) relevance += 1;
  if (purposeKeywords) relevance += 1;

  if (nicheKeywords.length > 0) {
    const nicheMatches = nicheKeywords.filter((k) => content.toLowerCase().includes(k)).length;
    relevance += Math.min(nicheMatches * 0.5, 1.5);
  }

  relevance = clamp(Math.round(relevance));

  if (relevance < 6) {
    suggestions.push("Make your post more relevant to your audience's specific interests in faith, growth, or purpose-driven living.");
  } else {
    strengths.push("This post is well-aligned with your target audience's values and interests.");
  }

  // --- Format Multiplier ---
  const formatMultiplier = FORMAT_MULTIPLIERS[postType];

  // --- Total Score ---
  const rawTotal = (hook + emotion + clarity + value + engagement + relevance) * formatMultiplier;
  const maxRaw = 60 * formatMultiplier;
  const totalScore = Math.round((rawTotal / maxRaw) * 100);

  // --- Performance Prediction ---
  let performancePrediction: "viral" | "strong" | "average" | "weak";
  if (totalScore >= 80) performancePrediction = "viral";
  else if (totalScore >= 60) performancePrediction = "strong";
  else if (totalScore >= 40) performancePrediction = "average";
  else performancePrediction = "weak";

  if (performancePrediction === "weak" || performancePrediction === "average") {
    suggestions.push("Consider adding a personal anecdote or real-life example to make your message more memorable and shareable.");
  }

  if (!hasMedia && postType === "text") {
    suggestions.push("Adding an eye-catching image or graphic could significantly increase your reach and engagement.");
  }

  // --- Advanced Metrics ---
  const scrollStopProbability = Math.min(100, Math.round((hook / 10) * 60 + (emotion / 10) * 25 + (hasMedia ? 15 : 0)));
  const shareabilityScore = Math.round((value + engagement + emotion) / 3 * 10);
  const emotionalWeightIndex = Math.round((emotion / 10) * 100);
  const simplicityScore = Math.round((clarity / 10) * 100);
  const spiritualImpactScore = Math.round(Math.min(100, (countMatches(content, SPIRITUAL_PATTERNS) / 5) * 60 + (purposeKeywords ? 25 : 0) + (hasPersonalStory ? 15 : 0)));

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
    suggestions,
    strengths,
  };
}

export function generateRewrite(content: string, analysis: AnalysisResult): { rewrittenContent: string; improvements: string[] } {
  const improvements: string[] = [];
  let parts: string[] = [];

  const sentences = content.split(/(?<=[.!?])\s+/);
  const originalFirstSentence = sentences[0] || content.slice(0, 100);

  if (analysis.hookStrength < 7) {
    const newHook = `What if I told you something that could completely change the way you think about this?\n\n`;
    parts.push(newHook);
    improvements.push("Added a curiosity-driven hook to stop the scroll.");
  } else {
    parts.push(originalFirstSentence + "\n\n");
  }

  const bodyLines = content.split(/\n+/).slice(1).filter(Boolean);
  if (bodyLines.length > 0) {
    parts.push(bodyLines.join("\n") + "\n\n");
  } else {
    parts.push(sentences.slice(1).join(" ") + "\n\n");
  }

  if (analysis.emotionalImpact < 7) {
    parts.push("I've been there. I understand how challenging this can be — and I want you to know: you're not alone in this journey.\n\n");
    improvements.push("Added emotional connection and empathy.");
  }

  if (analysis.engagementPotential < 7) {
    parts.push("👇 Drop a comment below — what resonates most with you?");
    improvements.push("Added a call-to-action to drive engagement.");
  }

  if (analysis.valueScore < 7) {
    parts.push("\n\nHere's what I want you to take away from this: [add your key insight here].");
    improvements.push("Added a clear value takeaway.");
  }

  return {
    rewrittenContent: parts.join("").trim(),
    improvements,
  };
}

export function generateHooks(topic: string, niche?: string): string[] {
  const nicheContext = niche ? ` (${niche} audience)` : "";
  return [
    `Stop everything you're doing — what I'm about to share about ${topic} will change how you see it forever.`,
    `I used to think ${topic} didn't matter. Then I discovered the truth that nobody talks about.`,
    `3 years ago, I had no idea how powerful ${topic} really was. Here's what finally changed everything:`,
    `The question nobody in your network is asking about ${topic}${nicheContext}: Are you truly ready for the answer?`,
    `If you only read one thing about ${topic} this week — make it this${nicheContext ? " (especially for " + niche + ")" : ""}.`,
  ];
}
