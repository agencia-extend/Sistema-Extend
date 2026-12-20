"use server";

import { z } from "zod";
import { defineAction, must } from "@/lib/actions";
import { createClient } from "@/lib/supabase/server";
import { ok } from "@/domain/shared/result";
import { isKnownTourId, seenToursFrom } from "./tours";

/** Marca tours como vistos (concluídos ou pulados): não abrem mais sozinhos, em nenhum aparelho. */
export const markToursSeen = defineAction(
  { schema: z.object({ tourIds: z.array(z.string().refine(isKnownTourId, "Tour desconhecido.")).min(1).max(100) }) },
  async ({ tourIds }, { user }) => {
    const supabase = await createClient();
    const { preferences } = must(await supabase.from("profiles").select("preferences").eq("id", user.id).single());
    const prefs = preferences && typeof preferences === "object" && !Array.isArray(preferences) ? (preferences as Record<string, unknown>) : {};
    const tours = [...new Set([...seenToursFrom(prefs), ...tourIds])];
    must(await supabase.from("profiles").update({ preferences: { ...prefs, tours } as never }).eq("id", user.id));
    return ok(null);
  },
);
