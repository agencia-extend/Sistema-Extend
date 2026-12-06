"use client";

import { useTransition } from "react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { saveGroup } from "@/features/whatsapp/actions";
import { handleResult } from "@/lib/action-feedback";

export type PickerGroup = { id: string; name: string; clientId: string | null; isAlerts: boolean; isReports: boolean };
const NONE = "__nenhum";

/**
 * Grupo do WhatsApp do cliente (o relatório dele vai para esse grupo). Lista os grupos sem cliente e o do próprio
 * cliente; trocar desliga o anterior. Gravado pela mesma regra de Configurações › WhatsApp (o banco confere quem pode).
 */
export function ClientGroupPicker({ client, groups }: { client: { id: string; name: string }; groups: PickerGroup[] }) {
  const [pending, run] = useTransition();
  const current = groups.find((g) => g.clientId === client.id) ?? null;
  const options = groups.filter((g) => !g.clientId || g.clientId === client.id);
  const change = (value: string) =>
    run(async () => {
      if (current && current.id !== value) {
        const res = await saveGroup({ id: current.id, clientId: null, alerts: current.isAlerts, reports: false });
        if (!res.ok || value === NONE) return void handleResult(res);
      }
      const g = groups.find((x) => x.id === value);
      if (g) handleResult(await saveGroup({ id: g.id, clientId: client.id, alerts: g.isAlerts, reports: false }));
    });
  return (
    <Select value={current?.id ?? NONE} onValueChange={change} disabled={pending}>
      <SelectTrigger className="w-full min-w-48" aria-label={`Grupo do WhatsApp de ${client.name}`}><SelectValue /></SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>Sem grupo (não envia)</SelectItem>
        {options.map((g) => <SelectItem key={g.id} value={g.id}>{g.name || "Grupo sem nome"}</SelectItem>)}
      </SelectContent>
    </Select>
  );
}
