import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";

export default function SubmitReel() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [form, setForm] = useState({
    instagram_username: "",
    reel_link: "",
    service_type: "basic_promotion" as "basic_promotion" | "engagement_boost" | "reel_review" | "premium",
    message: "",
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    if (!form.reel_link.includes("instagram.com")) {
      toast({ title: "Invalid link", description: "Please enter a valid Instagram reel link.", variant: "destructive" });
      return;
    }
    setLoading(true);
    try {
      const { error } = await supabase.from("requests").insert({
        user_id: user.id,
        instagram_username: form.instagram_username.trim(),
        reel_link: form.reel_link.trim(),
        service_type: form.service_type,
        message: form.message.trim() || null,
      });
      if (error) throw error;
      toast({ title: "Success! 🎉", description: "Your reel has been submitted for review." });
      navigate("/my-requests");
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container max-w-lg py-12 px-4">
      <h1 className="font-display text-3xl font-bold mb-8">
        Submit Your <span className="gradient-text">Reel</span>
      </h1>
      <form onSubmit={handleSubmit} className="glass rounded-2xl p-6 space-y-5 card-shadow">
        <div>
          <Label>Instagram Username</Label>
          <Input value={form.instagram_username} onChange={e => setForm(f => ({ ...f, instagram_username: e.target.value }))} required placeholder="@username" className="bg-secondary/50 border-border" />
        </div>
        <div>
          <Label>Reel Link</Label>
          <Input value={form.reel_link} onChange={e => setForm(f => ({ ...f, reel_link: e.target.value }))} required placeholder="https://instagram.com/reel/..." className="bg-secondary/50 border-border" />
        </div>
        <div>
          <Label>Service Type</Label>
          <Select value={form.service_type} onValueChange={(v: any) => setForm(f => ({ ...f, service_type: v }))}>
            <SelectTrigger className="bg-secondary/50 border-border">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="basic_promotion">Basic Promotion — ₹19</SelectItem>
              <SelectItem value="engagement_boost">Engagement Boost — ₹29</SelectItem>
              <SelectItem value="reel_review">Reel Review — ₹39</SelectItem>
              <SelectItem value="premium">Premium Package — ₹99</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div>
          <Label>Message (optional)</Label>
          <Textarea value={form.message} onChange={e => setForm(f => ({ ...f, message: e.target.value }))} placeholder="Any special instructions..." className="bg-secondary/50 border-border" maxLength={500} />
        </div>
        <Button type="submit" className="w-full gradient-bg text-primary-foreground" disabled={loading}>
          {loading ? "Submitting..." : "Submit Reel 🚀"}
        </Button>
      </form>
    </div>
  );
}
