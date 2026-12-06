import { z } from "zod";
import { MIN_DAILY_BUDGET_CENTS } from "@/domain/ads/create";

/** Nova campanha na Meta (como no HubSystem): conta, objetivo, orçamento, público e anúncio. */
export const newCampaignSchema = z
  .object({
    accountId: z.uuid("Escolha a conta de anúncio."),
    objective: z.enum(["whatsapp", "trafego", "alcance"], "Escolha o objetivo."),
    name: z.string().trim().min(3, "Dê um nome à campanha.").max(200, "Use até 200 caracteres."),
    dailyBudgetCents: z.number({ error: "Informe o orçamento por dia." }).int().min(MIN_DAILY_BUDGET_CENTS, "A Meta pede pelo menos R$ 6,00 por dia.").max(100_000_000, "Orçamento alto demais."),
    active: z.boolean(),
    countries: z.array(z.string().regex(/^[A-Z]{2}$/)).max(10),
    cities: z.array(z.object({ key: z.string().regex(/^\d+$/), radiusKm: z.number().int().min(1).max(80) })).max(50),
    regions: z.array(z.string().regex(/^\d+$/)).max(30),
    ageMin: z.number().int().min(18).max(65),
    ageMax: z.number().int().min(18).max(65),
    genders: z.array(z.enum(["homens", "mulheres"])).max(2),
    pageId: z.string().regex(/^\d+$/, "Escolha a página do Facebook."),
    imageBase64: z.string().max(5_000_000, "A imagem precisa ter até 3,5 MB.").nullable(),
    message: z.string().trim().min(1, "Escreva o texto do anúncio.").max(2000, "Use até 2000 caracteres."),
    headline: z.string().trim().max(255, "Use até 255 caracteres."),
    link: z.string().trim().max(2000).nullable(),
    cta: z.enum(["LEARN_MORE", "SHOP_NOW", "SIGN_UP", "CONTACT_US", "GET_QUOTE", "BOOK_TRAVEL", "WHATSAPP_MESSAGE"]),
    validateOnly: z.boolean().default(false),
  })
  .refine((v) => v.ageMin <= v.ageMax, { message: "A idade mínima passa da máxima.", path: ["ageMin"] })
  .refine((v) => v.objective === "whatsapp" || Boolean(v.link && /^https:\/\/\S+\.\S+/.test(v.link)), { message: "Informe o link de destino, começando com https://", path: ["link"] });

export type NewCampaignInput = z.infer<typeof newCampaignSchema>;

export const locationQuerySchema = z.object({ q: z.string().trim().min(2, "Digite pelo menos 2 letras.").max(80) });
