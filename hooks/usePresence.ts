import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

/** Signale la présence chaque minute ; pour l'admin, compte les comptes en attente. */
export function usePresence(userId: string | null, isAdmin: boolean) {
  const [pending, setPending] = useState(0);
  useEffect(() => {
    if (!supabase || !userId) return;
    const db = supabase;
    const tick = async () => {
      if (document.visibilityState === "visible") await db.rpc("touch_me");
      if (!isAdmin) return;
      const { count, error } = await db.from("profiles").select("id", { count: "exact", head: true }).eq("status", "pending");
      if (!error) setPending(count ?? 0);
    };
    void tick();
    const timer = window.setInterval(() => void tick(), 60000);
    const onVisible = () => void tick();
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [userId, isAdmin]);
  return isAdmin ? pending : 0;
}
