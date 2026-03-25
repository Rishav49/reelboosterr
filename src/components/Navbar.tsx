import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { LogOut, Menu, X } from "lucide-react";
import { useState } from "react";

export default function Navbar() {
  const { user, role, signOut } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate("/");
  };

  return (
    <nav className="glass sticky top-0 z-50 border-b border-border/50">
      <div className="container flex h-16 items-center justify-between">
        <Link to="/" className="font-display text-xl font-bold gradient-text">
          ReelBoost Pro
        </Link>

        {/* Desktop */}
        <div className="hidden md:flex items-center gap-6">
          {user ? (
            <>
              <Link to="/submit" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Submit Reel</Link>
              <Link to="/my-requests" className="text-sm text-muted-foreground hover:text-foreground transition-colors">My Requests</Link>
              <Link to="/payment" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Payment</Link>
              {role === "admin" && (
                <Link to="/admin" className="text-sm text-accent hover:text-accent/80 transition-colors font-medium">Admin</Link>
              )}
              <Button variant="ghost" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4 mr-1" /> Logout
              </Button>
            </>
          ) : (
            <Link to="/login">
              <Button size="sm" className="gradient-bg text-primary-foreground">Login</Button>
            </Link>
          )}
        </div>

        {/* Mobile toggle */}
        <button className="md:hidden text-foreground" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile menu */}
      {open && (
        <div className="md:hidden glass border-t border-border/50 p-4 space-y-3">
          {user ? (
            <>
              <Link to="/submit" className="block text-sm text-muted-foreground" onClick={() => setOpen(false)}>Submit Reel</Link>
              <Link to="/my-requests" className="block text-sm text-muted-foreground" onClick={() => setOpen(false)}>My Requests</Link>
              <Link to="/payment" className="block text-sm text-muted-foreground" onClick={() => setOpen(false)}>Payment</Link>
              {role === "admin" && (
                <Link to="/admin" className="block text-sm text-accent font-medium" onClick={() => setOpen(false)}>Admin</Link>
              )}
              <button onClick={handleSignOut} className="text-sm text-muted-foreground">Logout</button>
            </>
          ) : (
            <Link to="/login" onClick={() => setOpen(false)}>
              <Button size="sm" className="gradient-bg text-primary-foreground w-full">Login</Button>
            </Link>
          )}
        </div>
      )}
    </nav>
  );
}
