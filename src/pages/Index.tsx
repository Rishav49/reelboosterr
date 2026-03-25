import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Rocket, Zap, Star, Crown } from "lucide-react";

export default function Index() {
  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Hero */}
      <section className="relative overflow-hidden py-20 md:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,hsl(270,80%,60%,0.15),transparent_60%)]" />
        <div className="container relative text-center space-y-8">
          <h1 className="font-display text-4xl md:text-6xl lg:text-7xl font-bold leading-tight animate-fade-in">
            Boost Your Reels <br />
            <span className="gradient-text">Faster 🚀</span>
          </h1>
          <p className="text-muted-foreground text-lg md:text-xl max-w-2xl mx-auto animate-fade-in" style={{ animationDelay: "0.1s" }}>
            Get your Instagram reels promoted, reviewed, and boosted by professionals. Grow your reach instantly.
          </p>
          <div className="animate-fade-in" style={{ animationDelay: "0.2s" }}>
            <Link to="/submit">
              <Button size="lg" className="gradient-bg text-primary-foreground px-8 py-6 text-lg font-display glow-shadow animate-pulse-glow">
                Submit Your Reel
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20">
        <div className="container">
          <h2 className="font-display text-2xl md:text-3xl font-bold text-center mb-12">
            Our <span className="gradient-text">Services</span>
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Rocket, title: "Basic Promotion", desc: "Get your reel in front of thousands of targeted viewers quickly." },
              { icon: Zap, title: "Engagement Boost", desc: "Increase likes, comments, and shares to trigger the algorithm." },
              { icon: Star, title: "Reel Review", desc: "Expert feedback to optimize your content before posting." },
              { icon: Crown, title: "Premium Package", desc: "Full promotion + review + priority support for maximum impact." },
            ].map((s, i) => (
              <div key={i} className="glass rounded-2xl p-6 card-shadow hover:scale-[1.02] transition-transform" style={{ animationDelay: `${i * 0.1}s` }}>
                <div className="gradient-bg rounded-xl w-12 h-12 flex items-center justify-center mb-4">
                  <s.icon className="h-6 w-6 text-primary-foreground" />
                </div>
                <h3 className="font-display text-lg font-semibold mb-2">{s.title}</h3>
                <p className="text-muted-foreground text-sm">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
