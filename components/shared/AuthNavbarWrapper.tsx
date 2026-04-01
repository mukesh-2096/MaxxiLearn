"use client";
import { useEffect, useState } from "react";

export function AuthNavbarWrapper({ children }: { children: React.ReactNode }) {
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
