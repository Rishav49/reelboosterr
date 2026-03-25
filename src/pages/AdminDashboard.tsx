import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { ExternalLink, Copy, Trash2, Image } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import type { Database } from "@/integrations/supabase/types";

type Request = Database["public"]["Tables"]["requests"]["Row"];
type Status = Database["public"]["Enums"]["request_status"];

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

export default function AdminDashboard() {
  const { user } = useAuth();
  const [requests, setRequests] = useState<Request[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("all");

  const fetchRequests = async () => {
    const { data } = await supabase
      .from("requests")
      .select("*")
      .order("created_at", { ascending: false });
    setRequests(data ?? []);
    setLoading(false);
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const updateStatus = async (id: string, status: Status) => {
    const { error } = await supabase.from("requests").update({ status }).eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    setRequests(prev => prev.map(r => r.id === id ? { ...r, status } : r));
    toast({ title: "Updated", description: `Status set to ${status}` });
  };

  const deleteRequest = async (id: string) => {
    const { error } = await supabase.from("requests").delete().eq("id", id);
    if (error) {
      toast({ title: "Error", description: error.message, variant: "destructive" });
      return;
    }
    setRequests(prev => prev.filter(r => r.id !== id));
    toast({ title: "Deleted", description: "Request removed." });
  };

  const copyLink = (link: string) => {
    navigator.clipboard.writeText(link);
    toast({ title: "Copied!" });
  };

  const filtered = requests.filter(r => {
    if (filter === "all") return true;
    return r.status === filter;
  });

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="container py-12 px-4">
      <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
        <h1 className="font-display text-3xl font-bold">
          Admin <span className="gradient-text">Dashboard</span>
        </h1>
        <div className="flex items-center gap-2">
          <Select value={filter} onValueChange={setFilter}>
            <SelectTrigger className="w-40 bg-secondary/50 border-border">
              <SelectValue placeholder="Filter" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All</SelectItem>
              <SelectItem value="pending">Pending</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
          <Badge variant="outline" className="text-muted-foreground">
            {filtered.length} requests
          </Badge>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass rounded-2xl p-8 text-center card-shadow">
          <p className="text-muted-foreground">No requests found.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((r) => (
            <div key={r.id} className="glass rounded-2xl p-5 card-shadow">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <Checkbox
                    checked={r.status === "completed"}
                    onCheckedChange={(checked) => updateStatus(r.id, checked ? "completed" : "pending")}
                    className="mt-1"
                  />
                  <div className="space-y-1">
                    <p className="font-medium">@{r.instagram_username}</p>
                    <p className="text-sm text-muted-foreground">{serviceLabels[r.service_type]}</p>
                    {r.message && <p className="text-sm text-muted-foreground">{r.message}</p>}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Select value={r.status} onValueChange={(v: Status) => updateStatus(r.id, v)}>
                    <SelectTrigger className="w-32 h-8 text-xs bg-secondary/50 border-border">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button variant="ghost" size="icon" onClick={() => deleteRequest(r.id)} className="text-destructive hover:text-destructive">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <a href={r.reel_link} target="_blank" rel="noopener noreferrer" className="text-sm text-primary hover:underline flex items-center gap-1 truncate">
                  <ExternalLink className="h-3 w-3 flex-shrink-0" /> {r.reel_link}
                </a>
                <button onClick={() => copyLink(r.reel_link)} className="text-muted-foreground hover:text-foreground">
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>

              {r.payment_screenshot && (
                <div className="mt-3">
                  <p className="text-xs text-muted-foreground mb-2 flex items-center gap-1"><Image className="h-3.5 w-3.5" /> Payment Screenshot</p>
                  <a href={r.payment_screenshot} target="_blank" rel="noopener noreferrer">
                    <img src={r.payment_screenshot} alt="Payment screenshot" className="max-h-40 rounded-lg border border-border hover:opacity-80 transition-opacity" />
                  </a>
                </div>
              )}

              <div className="flex items-center justify-between mt-3">
                <Badge className={statusColors[r.status]}>
                  {r.status === "completed" ? "Completed ✔️" : r.status === "in_progress" ? "In Progress" : "Pending"}
                </Badge>
                <p className="text-xs text-muted-foreground">{new Date(r.created_at).toLocaleDateString()}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
