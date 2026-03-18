import { useState } from "react";
import { format } from "date-fns";
import { useGetPostHistory, useUpdateActualPerformance, useDeletePostHistory, type HistoricalPost } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { cn, getScoreColor, getScoreBgColor } from "@/lib/utils";
import { History as HistoryIcon, TrendingUp, Trash2, Edit2, Check, X } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

export default function History() {
  const { data: history, isLoading } = useGetPostHistory();
  const [editingId, setEditingId] = useState<number | null>(null);

  if (isLoading) {
    return <div className="flex items-center justify-center h-[50vh]">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>;
  }

  return (
    <div className="space-y-6 pb-12">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-indigo-100 dark:bg-indigo-900/50 rounded-lg text-primary">
          <HistoryIcon className="w-6 h-6" />
        </div>
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Analytics History</h1>
          <p className="text-slate-500">Track your past predictions vs actual performance.</p>
        </div>
      </div>

      {!history || history.length === 0 ? (
        <Card className="border-dashed">
          <CardContent className="flex flex-col items-center justify-center h-64 text-center">
            <TrendingUp className="w-12 h-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-semibold text-slate-700">No history yet</h3>
            <p className="text-slate-500">Analyze some posts and save them to build your history.</p>
          </CardContent>
        </Card>
      ) : (
        <Card className="overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-slate-50 dark:bg-slate-900">
                <TableRow>
                  <TableHead className="w-[300px]">Post Content</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Prediction</TableHead>
                  <TableHead className="text-right">Predicted Score</TableHead>
                  <TableHead className="text-right">Actual Engagement</TableHead>
                  <TableHead className="w-[100px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {history.map((post) => (
                  <HistoryRow 
                    key={post.id} 
                    post={post} 
                    isEditing={editingId === post.id}
                    onEdit={() => setEditingId(post.id)}
                    onCancel={() => setEditingId(null)}
                    onSaved={() => setEditingId(null)}
                  />
                ))}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  );
}

function HistoryRow({ 
  post, 
  isEditing, 
  onEdit, 
  onCancel, 
  onSaved 
}: { 
  post: HistoricalPost, 
  isEditing: boolean,
  onEdit: () => void,
  onCancel: () => void,
  onSaved: () => void
}) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [likes, setLikes] = useState(post.actualLikes?.toString() || "");
  const [comments, setComments] = useState(post.actualComments?.toString() || "");

  const updateMutation = useUpdateActualPerformance({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/posts/history"] });
        toast({ title: "Updated", description: "Actual metrics saved." });
        onSaved();
      }
    }
  });

  const deleteMutation = useDeletePostHistory({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ["/api/posts/history"] });
        toast({ title: "Deleted", description: "Post removed from history." });
      }
    }
  });

  const handleSave = () => {
    updateMutation.mutate({
      id: post.id,
      data: {
        actualLikes: likes ? parseInt(likes, 10) : undefined,
        actualComments: comments ? parseInt(comments, 10) : undefined,
      }
    });
  };

  const isViral = post.predictedScore >= 80;

  return (
    <>
      <TableRow className="group">
        <TableCell className="font-medium">
          <div className="line-clamp-2 text-sm text-slate-700 dark:text-slate-300">
            {post.content}
          </div>
          <div className="flex gap-2 mt-2">
            <Badge variant="secondary" className="text-[10px]">{post.postType}</Badge>
          </div>
        </TableCell>
        <TableCell className="text-slate-500 text-sm">
          {format(new Date(post.createdAt), "MMM d, yyyy")}
        </TableCell>
        <TableCell>
          <Badge className={cn("bg-opacity-20 capitalize", getScoreColor(post.predictedScore), isViral && "border-emerald-500")}>
            {post.performancePrediction}
          </Badge>
        </TableCell>
        <TableCell className="text-right">
          <span className={cn("font-bold text-lg font-display", getScoreColor(post.predictedScore))}>
            {Math.round(post.predictedScore)}
          </span>
        </TableCell>
        <TableCell className="text-right">
          {post.actualLikes != null || post.actualComments != null ? (
            <div className="flex flex-col items-end text-sm">
              {post.actualLikes != null && <span className="text-slate-600 dark:text-slate-400">{post.actualLikes} Likes</span>}
              {post.actualComments != null && <span className="text-slate-500 text-xs">{post.actualComments} Comments</span>}
            </div>
          ) : (
            <span className="text-slate-400 text-sm italic">Pending</span>
          )}
        </TableCell>
        <TableCell className="text-right">
          <div className="flex justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
            <Button variant="ghost" size="icon" onClick={onEdit} className="h-8 w-8 text-slate-500 hover:text-primary">
              <Edit2 className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" onClick={() => deleteMutation.mutate({ id: post.id })} className="h-8 w-8 text-slate-500 hover:text-destructive">
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </TableCell>
      </TableRow>

      {/* Editing Row */}
      {isEditing && (
        <TableRow className="bg-slate-50 dark:bg-slate-900/50">
          <TableCell colSpan={6} className="p-4">
            <div className="flex items-end gap-4 bg-white dark:bg-slate-800 p-4 rounded-lg border border-slate-200 dark:border-slate-700 shadow-sm">
              <div className="space-y-1">
                <Label className="text-xs">Actual Likes</Label>
                <Input 
                  type="number" 
                  value={likes} 
                  onChange={(e) => setLikes(e.target.value)}
                  className="w-32"
                  placeholder="0"
                />
              </div>
              <div className="space-y-1">
                <Label className="text-xs">Actual Comments</Label>
                <Input 
                  type="number" 
                  value={comments} 
                  onChange={(e) => setComments(e.target.value)}
                  className="w-32"
                  placeholder="0"
                />
              </div>
              <div className="flex gap-2 ml-auto">
                <Button variant="outline" size="sm" onClick={onCancel}>
                  <X className="w-4 h-4 mr-1" /> Cancel
                </Button>
                <Button size="sm" onClick={handleSave} disabled={updateMutation.isPending}>
                  <Check className="w-4 h-4 mr-1" /> Save
                </Button>
              </div>
            </div>
          </TableCell>
        </TableRow>
      )}
    </>
  );
}
