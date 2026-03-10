"use client";

import { useEffect, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

const KEY = "czech-platform:demo-user-id";

export function useDemoUserId() {
  const [userId, setUserId] = useState<Id<"users"> | null>(() => {
    if (typeof window === "undefined") return null;
    return (window.localStorage.getItem(KEY) as Id<"users"> | null) ?? null;
  });
  const ensureUser = useMutation(api.users.getOrCreateDemoUser);

  useEffect(() => {
    if (userId) return;
    void (async () => {
      try {
        const id = await ensureUser({
          email: "demo@czech.local",
          displayName: "Demo Learner",
        });
        window.localStorage.setItem(KEY, id);
        setUserId(id);
      } catch {
        // ignore; app falls back to local prototype stores
      }
    })();
  }, [ensureUser, userId]);

  return userId;
}
