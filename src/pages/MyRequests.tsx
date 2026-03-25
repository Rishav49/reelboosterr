import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Copy } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Request = Database["public"]["Tables"]["requests"]["Row"];

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
  in_progress: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  completed: "bg-green-500/20 text-green-400 border-green-500/30",
};

const serviceLabels: Record<string, string> = {
  basic_promotion: "Basic Promotion",
  engagement_boost: "Engagement Boost",
  reel_review: "Reel Review",
  premium: "Premium Package",
};

export default function MyRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("requests")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setRequests(data ?? []);
        setLoading(false);
      });
  }, [user]);

  const copyLink = (link: string) => {
    navigator.clipboard.writeText(link);
    toast({ title: "Copied!", description: "Link copied to clipboard." });
  };

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="container max-w-3xl py-12 px-4">
      <h1 className="font-display text-3xl font-bold mb-8">
        My <span className="gradient-text">Requests</span>
      </h1>
      {requests.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center card-shadow">
          <p className="text-muted-foreground">No requests yet. Submit your first reel!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {requests.map((r) => (
            <div key={r.id} className="glass rounded-2xl p-5 card-shadow">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="space-y-1">
                  <p className="font-medium">@{r.instagram_username}</p>
                  <p className="text-sm text-muted-foreground">{serviceLabels[r.service_type]}</p>
                </div>
                <Badge className={statusColors[r.status]}>
                  {r.status === "completed" ? "Completed ✔️" : r.status === "in_progress" ? "In Progress" : "Pending"}
                </Badge>
              </div>
              <div className="flex items-center gap-2 mt-3">
                <a href={r.reel_link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex items-center gap-1 truncate">
                  <ExternalLink className="h-3 w-3 flex-shrink-0" /> {r.reel_link}
                </a>
                <button onClick={() => copyLink(r.reel_link)} className="text-muted-foreground hover:text-foreground">
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
              {r.message && <p className="text-sm text-muted-foreground mt-2">{r.message}</p>}
              <p className="text-xs text-muted-foreground mt-2">{new Date(r.created_at).toLocaleDateString()}</p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
