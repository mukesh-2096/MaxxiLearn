"use client";
// This file adds scroll-based navbar background for the landing page only.
import { useEffect, useState } from "react";

export function LandingNavbarWrapper({ children }: { children: React.ReactNode }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    function onScroll() {
      setScrolled(window.scrollY > 10);
    }
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div className={scrolled ? "navbar-bg-solid" : "navbar-bg-transparent"}>
      {children}
    </div>
  );
}
