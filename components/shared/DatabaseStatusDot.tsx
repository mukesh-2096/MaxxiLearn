"use client";

import { useEffect, useState } from "react";

type DbStatus = "up" | "down";

export function DatabaseStatusDot() {
  const [status, setStatus] = useState<DbStatus>("down");

  useEffect(() => {
    let mounted = true;

    const checkDatabaseStatus = async () => {
      try {
        const response = await fetch("/api/health/db", { cache: "no-store" });
        const data = (await response.json()) as { ok?: boolean };

        if (!mounted) {
          return;
        }

        setStatus(response.ok && data.ok ? "up" : "down");
      } catch {
        if (mounted) {
          setStatus("down");
        }
      }
    };

    checkDatabaseStatus();
    const intervalId = window.setInterval(checkDatabaseStatus, 30000);

    return () => {
      mounted = false;
      window.clearInterval(intervalId);
    };
  }, []);

  const dotClassName =
    status === "up" ? "bg-emerald-500" : "bg-amber-400";

  return (
    <span
      className={`inline-block h-2.5 w-2.5 rounded-full ${dotClassName}`}
      aria-label={status === "up" ? "Database connected" : "Database unavailable"}
      title={status === "up" ? "Database connected" : "Database unavailable"}
    />
  );
}
