import { Globe, MoreHorizontal, Share2, ThumbsUp, Image as ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";

interface FacebookPreviewProps {
  content: string;
  authorName?: string;
  timeAgo?: Date | string;
  hasMedia?: boolean;
  imageSrc?: string;
  className?: string;
}

export function FacebookPreview({
  content,
  authorName = "Your Page Name",
  timeAgo = new Date(),
  hasMedia = false,
  imageSrc,
  className,
}: FacebookPreviewProps) {
  const formattedTime =
    typeof timeAgo === "string"
      ? timeAgo
      : formatDistanceToNow(timeAgo, { addSuffix: true });

  return (
    <div
      className={cn(
        "bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm max-w-lg mx-auto w-full",
        className
      )}
    >
      {/* Header */}
      <div className="p-4 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center flex-shrink-0">
          <span className="text-white font-bold text-sm">
            {authorName.charAt(0)}
          </span>
        </div>
        <div className="flex flex-col">
          <span className="font-bold text-slate-900 text-[15px] hover:underline cursor-pointer leading-tight">
            {authorName}
          </span>
          <div className="flex items-center text-[13px] text-slate-500 gap-1">
            <span>{formattedTime}</span>
            <span>·</span>
            <Globe className="w-3 h-3" />
          </div>
        </div>
        <button className="ml-auto text-slate-500 hover:bg-slate-100 p-2 rounded-full transition-colors">
          <MoreHorizontal className="w-5 h-5" />
        </button>
      </div>

      {/* Content */}
      <div className="px-4 pb-3">
        {content ? (
          <p className="text-[15px] text-slate-900 whitespace-pre-wrap leading-snug">
            {content}
          </p>
        ) : (
          <div className="space-y-2">
            <div className="h-4 bg-slate-100 rounded w-3/4"></div>
            <div className="h-4 bg-slate-100 rounded w-full"></div>
            <div className="h-4 bg-slate-100 rounded w-5/6"></div>
          </div>
        )}
      </div>

      {/* Media */}
      {(hasMedia || imageSrc) && (
        <div className="w-full border-y border-slate-200">
          {imageSrc ? (
            <img
              src={imageSrc}
              alt="Post attachment"
              className="w-full object-cover max-h-80"
            />
          ) : (
            <div className="w-full bg-slate-100 aspect-[4/3] flex flex-col items-center justify-center text-slate-400">
              <ImageIcon className="w-12 h-12 mb-2 opacity-50" />
              <span className="text-sm font-medium">Media Attachment Preview</span>
            </div>
          )}
        </div>
      )}

      {/* Stats */}
      <div className="px-4 py-2 flex items-center justify-between text-slate-500 text-[13px] border-b border-slate-200">
        <div className="flex items-center gap-1">
          <div className="flex -space-x-1">
            <div className="w-4 h-4 rounded-full bg-blue-500 flex items-center justify-center ring-2 ring-white">
              <ThumbsUp className="w-2 h-2 text-white fill-white" />
            </div>
          </div>
          <span>1.2K</span>
        </div>
        <div className="flex gap-3">
          <span>124 comments</span>
          <span>48 shares</span>
        </div>
      </div>

      {/* Actions */}
      <div className="px-4 py-1 flex items-center justify-between">
        <button className="flex-1 flex items-center justify-center gap-2 py-2 text-slate-500 hover:bg-slate-100 rounded-md font-semibold text-sm transition-colors">
          <ThumbsUp className="w-5 h-5" />
          Like
        </button>
        <button className="flex-1 flex items-center justify-center gap-2 py-2 text-slate-500 hover:bg-slate-100 rounded-md font-semibold text-sm transition-colors">
          <MessageSquareIcon className="w-5 h-5" />
          Comment
        </button>
        <button className="flex-1 flex items-center justify-center gap-2 py-2 text-slate-500 hover:bg-slate-100 rounded-md font-semibold text-sm transition-colors">
          <Share2 className="w-5 h-5" />
          Share
        </button>
      </div>
    </div>
  );
}

function MessageSquareIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
    </svg>
  );
}
