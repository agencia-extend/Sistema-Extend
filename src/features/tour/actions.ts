"use server";

import { z } from "zod";
import { defineAction, must } from "@/lib/actions";
import { createClient } from "@/lib/supabase/server";
import { ok } from "@/domain/shared/result";
import { seenToursFrom, tourById } from "./tours";

async function savePreferences(userId: string, change: (prefs: Record<string, unknown>) => Record<string, unknown>) {
  const supabase = await createClient();
  const { preferences } = must(await supabase.from("profiles").select("preferences").eq("id", userId).single());
  const prefs = preferences && typeof preferences === "object" && !Array.isArray(preferences) ? (preferences as Record<string, unknown>) : {};
  must(await supabase.from("profiles").update({ preferences: change(prefs) as never }).eq("id", userId));
}

/** Marca um tour como visto (concluído ou pulado): não abre mais sozinho. */
export const markTourSeen = defineAction(
  { schema: z.object({ tourId: z.string().refine((id) => tourById(id) !== null, "Tour desconhecido.") }) },
  async ({ tourId }, { user }) => {
    await savePreferences(user.id, (prefs) => ({ ...prefs, tours: [...new Set([...seenToursFrom(prefs), tourId])] }));
    return ok(null);
  },
);
