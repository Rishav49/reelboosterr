import { useState, useEffect } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/hooks/use-toast";
import { Upload, CheckCircle, Rocket, Zap, Star, Crown, Copy, Check } from "lucide-react";
import upiQr from "@/assets/upi-qr.jpg";
import type { Database } from "@/integrations/supabase/types";

type Request = Database["public"]["Tables"]["requests"]["Row"];

const serviceLabels: Record<string, string> = {
  basic_promotion: "Basic Promotion",
  engagement_boost: "Engagement Boost",
  reel_review: "Reel Review",
  premium: "Premium Package",
};

export default function Payment() {
  const { user } = useAuth();
  const [file, setFile] = useState<File | null>(null);
  const [copied, setCopied] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [uploaded, setUploaded] = useState(false);
  const [requests, setRequests] = useState<Request[]>([]);
  const [selectedRequest, setSelectedRequest] = useState<string>("");
  const [loadingRequests, setLoadingRequests] = useState(true);

  useEffect(() => {
    if (!user) return;
    supabase
      .from("requests")
      .select("*")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false })
      .then(({ data }) => {
        setRequests(data ?? []);
        setLoadingRequests(false);
      });
  }, [user]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) {
      setFile(f);
      setPreview(URL.createObjectURL(f));
    }
  };

  const handleUpload = async () => {
    if (!file || !user || !selectedRequest) return;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop();
      const path = `${user.id}/${selectedRequest}/${Date.now()}.${ext}`;
      const { error: uploadError } = await supabase.storage
        .from("payment-screenshots")
        .upload(path, file, { upsert: true });
      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from("payment-screenshots")
        .getPublicUrl(path);

      const { error: updateError } = await supabase
        .from("requests")
        .update({ payment_screenshot: urlData.publicUrl })
        .eq("id", selectedRequest);
      if (updateError) throw updateError;

      setUploaded(true);
      setRequests(prev =>
        prev.map(r => r.id === selectedRequest ? { ...r, payment_screenshot: urlData.publicUrl } : r)
      );
      toast({ title: "Uploaded! ✅", description: "Payment screenshot linked to your request." });
    } catch (err: any) {
      toast({ title: "Upload failed", description: err.message, variant: "destructive" });
    } finally {
      setUploading(false);
    }
  };

  const unpaidRequests = requests.filter(r => !r.payment_screenshot);

  return (
    <div className="container max-w-lg py-12 px-4">
      <h1 className="font-display text-3xl font-bold mb-8">
        <span className="gradient-text">Payment</span>
      </h1>

      {/* Pricing Cards */}
      <div className="grid gap-4 mb-8">
        {[
          { icon: Rocket, name: "Basic Promotion", price: "₹19", desc: "Targeted reach boost for your reel" },
          { icon: Zap, name: "Engagement Boost", price: "₹29", desc: "Likes, comments & shares surge" },
          { icon: Star, name: "Reel Review", price: "₹39", desc: "Expert feedback & optimization tips" },
          { icon: Crown, name: "Premium Package", price: "₹99", desc: "Full promotion + review + priority support" },
        ].map((s, i) => (
          <div key={i} className="glass rounded-xl p-4 flex items-center gap-4 card-shadow">
            <div className="gradient-bg rounded-lg w-10 h-10 flex items-center justify-center flex-shrink-0">
              <s.icon className="h-5 w-5 text-primary-foreground" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-display font-semibold text-sm">{s.name}</p>
              <p className="text-xs text-muted-foreground">{s.desc}</p>
            </div>
            <p className="font-display text-lg font-bold gradient-text flex-shrink-0">{s.price}</p>
          </div>
        ))}
      </div>

      <div className="glass rounded-2xl p-6 card-shadow space-y-6">
        {/* UPI Info */}
        <div className="space-y-3">
          <h2 className="font-display text-lg font-semibold">Pay via UPI</h2>
          <div className="bg-secondary/50 rounded-xl p-4 flex items-center justify-between gap-2">
            <div>
              <p className="text-sm text-muted-foreground">UPI ID</p>
              <p className="font-mono text-foreground font-medium">8252641032@cnrb</p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="shrink-0"
              onClick={() => {
                navigator.clipboard.writeText("8252641032@cnrb");
                setCopied(true);
                setTimeout(() => setCopied(false), 2000);
                toast({ title: "Copied!", description: "UPI ID copied to clipboard." });
              }}
            >
              {copied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4 text-muted-foreground" />}
            </Button>
          </div>
          <div className="bg-foreground rounded-xl p-4 flex items-center justify-center">
            <img src={upiQr} alt="UPI QR Code - Scan to Pay" className="w-48 h-48 rounded-lg" />
          </div>
        </div>

        {/* Select Request + Upload Screenshot */}
        <div className="space-y-3">
          <h2 className="font-display text-lg font-semibold">Upload Payment Screenshot</h2>

          {loadingRequests ? (
            <div className="flex justify-center py-4">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-primary border-t-transparent" />
            </div>
          ) : unpaidRequests.length === 0 ? (
            <div className="bg-secondary/50 rounded-xl p-4 text-center">
              <p className="text-sm text-muted-foreground">
                {requests.length === 0
                  ? "No requests yet. Submit a reel first!"
                  : "All your requests already have payment screenshots attached."}
              </p>
            </div>
          ) : (
            <>
              <div>
                <Label className="text-sm text-muted-foreground mb-1.5 block">Select Request</Label>
                <Select value={selectedRequest} onValueChange={setSelectedRequest}>
                  <SelectTrigger className="bg-secondary/50 border-border">
                    <SelectValue placeholder="Choose a request..." />
                  </SelectTrigger>
                  <SelectContent>
                    {unpaidRequests.map((r) => (
                      <SelectItem key={r.id} value={r.id}>
                        @{r.instagram_username} — {serviceLabels[r.service_type]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedRequest && (
                <>
                  <Label htmlFor="screenshot" className="cursor-pointer">
                    <div className="border-2 border-dashed border-border rounded-xl p-6 text-center hover:border-primary/50 transition-colors">
                      {preview ? (
                        <img src={preview} alt="Preview" className="max-h-48 mx-auto rounded-lg" />
                      ) : (
                        <div className="space-y-2">
                          <Upload className="h-8 w-8 mx-auto text-muted-foreground" />
                          <p className="text-sm text-muted-foreground">Click to upload screenshot</p>
                        </div>
                      )}
                    </div>
                  </Label>
                  <Input id="screenshot" type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

                  {file && !uploaded && (
                    <Button onClick={handleUpload} className="w-full gradient-bg text-primary-foreground" disabled={uploading}>
                      {uploading ? "Uploading..." : "Upload Screenshot"}
                    </Button>
                  )}
                  {uploaded && (
                    <div className="flex items-center gap-2 text-sm" style={{ color: "hsl(142, 71%, 45%)" }}>
                      <CheckCircle className="h-4 w-4" /> Screenshot uploaded & linked to request
                    </div>
                  )}
                </>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
