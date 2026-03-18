import { type ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function getScoreColor(score: number): string {
  if (score >= 80) return "text-emerald-500";
  if (score >= 60) return "text-blue-500";
  if (score >= 40) return "text-amber-500";
  return "text-rose-500";
}

export function getScoreBgColor(score: number): string {
  if (score >= 80) return "bg-emerald-500";
  if (score >= 60) return "bg-blue-500";
  if (score >= 40) return "bg-amber-500";
  return "bg-rose-500";
}

export function getScoreBorderColor(score: number): string {
  if (score >= 80) return "border-emerald-500";
  if (score >= 60) return "border-blue-500";
  if (score >= 40) return "border-amber-500";
  return "border-rose-500";
}

export function getScoreLabel(score: number): string {
  if (score >= 80) return "Viral Potential";
  if (score >= 60) return "Strong Performer";
  if (score >= 40) return "Average";
  return "Needs Work";
}
