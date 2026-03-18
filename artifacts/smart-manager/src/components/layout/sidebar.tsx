import { Link, useRoute } from "wouter";
import { 
  LayoutDashboard, 
  History, 
  PenTool, 
  Wand2, 
  SplitSquareHorizontal,
  Sparkles
} from "lucide-react";
import { cn } from "@/lib/utils";

const navigation = [
  { name: "Analyzer", href: "/", icon: LayoutDashboard },
  { name: "History", href: "/history", icon: History },
  { name: "Rewrite Tool", href: "/rewrite", icon: PenTool },
  { name: "Hook Generator", href: "/hooks", icon: Wand2 },
  { name: "A/B Compare", href: "/compare", icon: SplitSquareHorizontal },
];

export function Sidebar({ className }: { className?: string }) {
  return (
    <div className={cn("flex flex-col h-full bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800", className)}>
      <div className="p-6 flex items-center gap-3">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-primary to-accent flex items-center justify-center shadow-md shadow-primary/20">
          <Sparkles className="w-4 h-4 text-white" />
        </div>
        <span className="font-display font-bold text-xl tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">
          Smart Manager
        </span>
      </div>

      <div className="px-4 py-2 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
        Tools & Analytics
      </div>

      <nav className="flex-1 px-3 space-y-1 mt-2">
        {navigation.map((item) => {
          const [isActive] = useRoute(item.href);
          return (
            <Link key={item.name} href={item.href} className="block">
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-200 group cursor-pointer",
                  isActive
                    ? "bg-primary/10 text-primary dark:bg-primary/20"
                    : "text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-200"
                )}
              >
                <item.icon
                  className={cn(
                    "w-5 h-5 transition-colors",
                    isActive ? "text-primary" : "text-slate-400 group-hover:text-slate-600 dark:group-hover:text-slate-300"
                  )}
                />
                {item.name}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 mt-auto">
        <div className="bg-slate-50 dark:bg-slate-800/50 rounded-2xl p-4 border border-slate-200 dark:border-slate-700/50">
          <h4 className="font-semibold text-sm mb-1 text-slate-900 dark:text-white">Pro Tip</h4>
          <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
            Posts with media attachments typically score 20% higher on emotional impact.
          </p>
        </div>
      </div>
    </div>
  );
}
