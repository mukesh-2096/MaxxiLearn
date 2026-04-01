"use client";

import { useEffect, useState } from "react";
import { Footer } from "@/components/shared/Footer";

interface User {
  id: string;
  name: string;
  email: string;
  initials: string;
}

export function ClientFooter() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkAuth() {
      try {
        const response = await fetch("/api/auth/me");
        if (response.ok) {
          const data = (await response.json()) as {
            authenticated: boolean;
            user?: User;
          };
          setIsAuthenticated(data.authenticated);
        }
      } catch (error) {
        console.error("Auth check failed:", error);
      } finally {
        setLoading(false);
      }
    }

    checkAuth();
  }, []);

  if (loading || isAuthenticated) {
    return null;
  }

  return <Footer />;
}
