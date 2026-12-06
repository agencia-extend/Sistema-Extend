import { z } from "zod";

/** RF-PER-06: contas de anúncio liberadas para um gestor (substitui a lista dele). */
export const adAccessSchema = z.object({
  profileId: z.uuid("Pessoa inválida."),
  accountIds: z.array(z.uuid("Conta inválida.")).max(500, "Contas demais de uma vez."),
});

export type AdAccessInput = z.infer<typeof adAccessSchema>;
