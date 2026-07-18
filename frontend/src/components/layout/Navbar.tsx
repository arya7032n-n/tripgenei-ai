import React from "react";
import { Link } from "react-router-dom";
import { Button } from "../ui/Button";
import { Sparkles } from "lucide-react";

export function Navbar() {
  return (
    <header className="fixed top-4 left-1/2 -translate-x-1/2 w-[95%] max-w-container-max z-50 bg-surface/70 backdrop-blur-3xl rounded-full border border-white/20 shadow-[0_10px_30px_-10px_rgba(15,23,42,0.1)] flex justify-between items-center px-sm py-xs">
      <div className="flex items-center gap-xs ml-4">
        {/* Placeholder for Logo */}
        <span className="font-display-lg text-lg font-bold tracking-tighter text-on-surface">TripGenei AI</span>
      </div>
      <nav className="hidden md:flex items-center gap-md">
        <Link to="/" className="font-body-md text-primary font-semibold border-b-2 border-primary pb-1">Discover</Link>
        <Link to="/saved-trips" className="font-body-md text-on-surface-variant hover:text-primary transition-colors">History</Link>
        <Link to="/profile" className="font-body-md text-on-surface-variant hover:text-primary transition-colors">Profile</Link>
      </nav>
      <div className="flex items-center gap-sm mr-2">
        <button className="p-2 text-on-surface-variant hover:bg-white/10 rounded-full transition-all active:scale-95">
          <Sparkles className="w-5 h-5" />
        </button>
        <Link to="/create-trip">
          <Button variant="primary" size="sm">START PLANNING</Button>
        </Link>
      </div>
    </header>
  );
}
