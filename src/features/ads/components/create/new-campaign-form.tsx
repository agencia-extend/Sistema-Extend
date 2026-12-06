"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ImagePlus, LoaderCircle } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { FormAlert, FormField } from "@/components/app/form-field";
import { CREATE_OBJECTIVES, CTAS, type CreateObjective } from "@/domain/ads/create";
import { formatBRL, parseBRL } from "@/domain/shared/money";
import { createCampaign } from "@/features/ads/create-actions";
import { cn } from "@/lib/utils";
import { AudienceFields, type AudienceState } from "./audience-fields";

export type CreateAccount = { id: string; name: string; clientId: string | null; clientName: string | null };
export type CreatePage = { id: string; name: string; clientId: string | null };

/** Reduz para no máximo 1600 px em JPEG: cabe no limite de envio e a Meta aceita bem. */
async function compress(file: File) {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 1600 / Math.max(bitmap.width, bitmap.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  const url = canvas.toDataURL("image/jpeg", 0.88);
  return { url, base64: url.slice(url.indexOf(",") + 1) };
}

/** Nova campanha na Meta (como no HubSystem): conta, objetivo, orçamento, público, anúncio e publicar ou conferir. */
export function NewCampaignForm({ accounts, pages }: { accounts: CreateAccount[]; pages: CreatePage[] }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const pageOf = (accountId: string) => pages.find((p) => p.clientId && p.clientId === accounts.find((a) => a.id === accountId)?.clientId)?.id ?? "";
  const [accountId, setAccountId] = useState(accounts[0]?.id ?? "");
  const [objective, setObjective] = useState<CreateObjective>("whatsapp");
  const [name, setName] = useState("");
  const [budget, setBudget] = useState("20,00");
  const [audience, setAudience] = useState<AudienceState>({ places: [], ageMin: 18, ageMax: 65, gender: "todos" });
  const [pageId, setPageId] = useState(() => pageOf(accounts[0]?.id ?? ""));
  const [image, setImage] = useState<{ url: string; base64: string } | null>(null);
  const [message, setMessage] = useState("");
  const [headline, setHeadline] = useState("");
  const [link, setLink] = useState("");
  const [cta, setCta] = useState("LEARN_MORE");
  const [active, setActive] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [alert, setAlert] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const budgetCents = parseBRL(budget);

  function submit(validateOnly: boolean) {
    setErrors({});
    setAlert(null);
    start(async () => {
      const res = await createCampaign({
        accountId, objective, name, dailyBudgetCents: budgetCents ?? 0, active,
        countries: audience.places.length ? [] : ["BR"],
        cities: audience.places.filter((p) => p.type === "city").map((p) => ({ key: p.key, radiusKm: p.radiusKm })),
        regions: audience.places.filter((p) => p.type === "region").map((p) => p.key),
        ageMin: audience.ageMin, ageMax: audience.ageMax, genders: audience.gender === "todos" ? [] : [audience.gender],
        pageId, imageBase64: image?.base64 ?? null, message, headline, link: objective === "whatsapp" ? null : link,
        cta: (objective === "whatsapp" ? "WHATSAPP_MESSAGE" : cta) as never, validateOnly,
      });
      if (!res.ok) {
        setErrors(Object.fromEntries(Object.entries(res.fieldErrors ?? {}).map(([k, v]) => [k, v[0]])));
        setAlert(res.message);
        return;
      }
      toast.success(res.message);
      if (validateOnly) return setChecked(true);
      const id = (res.data as { campaignId: string | null }).campaignId;
      router.push(id ? `/anuncios/campanhas/${id}` : "/anuncios/campanhas");
    });
  }

  return (
    <form className="grid gap-6" noValidate onSubmit={(e) => { e.preventDefault(); submit(false); }} onChange={() => setChecked(false)}>
      <fieldset className="grid gap-4 rounded-xl border bg-surface p-4 sm:p-5">
        <legend className="px-1 text-base font-semibold">Objetivo e orçamento</legend>
        <div className="grid gap-4 sm:grid-cols-2">
          <FormField label="Conta de anúncio" required error={errors.accountId}>
            <Select value={accountId} onValueChange={(v) => { setAccountId(v); setPageId(pageOf(v) || pageId); }}>
              <SelectTrigger className="w-full" aria-label="Conta de anúncio"><SelectValue /></SelectTrigger>
              <SelectContent>{accounts.map((a) => <SelectItem key={a.id} value={a.id}>{a.clientName ? `${a.clientName} · ${a.name}` : a.name}</SelectItem>)}</SelectContent>
            </Select>
          </FormField>
          <FormField label="Nome da campanha" required error={errors.name}>
            <Input name="nome" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ex.: Clareamento – Dezembro…" maxLength={200} autoComplete="off" />
          </FormField>
        </div>
        <div role="radiogroup" aria-label="Objetivo" className="grid gap-2 sm:grid-cols-3">
          {CREATE_OBJECTIVES.map((o) => (
            <button key={o.key} type="button" role="radio" aria-checked={objective === o.key} onClick={() => { setObjective(o.key); setChecked(false); }}
              className={cn("grid gap-1 rounded-lg border p-3 text-left text-sm focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none", objective === o.key ? "border-primary bg-primary/5" : "hover:border-foreground/30")}>
              <span className="font-medium">{o.title}</span>
              <span className="text-xs text-muted-foreground">{o.detail}</span>
            </button>
          ))}
        </div>
        <FormField label="Orçamento por dia (R$)" required error={errors.dailyBudgetCents} hint={budgetCents ? `Cerca de ${formatBRL(budgetCents * 30)} por mês.` : "Ex.: 20,00"}>
          <Input name="orcamento" inputMode="decimal" autoComplete="off" className="w-48" value={budget} onChange={(e) => setBudget(e.target.value)} />
        </FormField>
      </fieldset>

      <AudienceFields value={audience} onChange={(v) => { setAudience(v); setChecked(false); }} errors={errors} />

      <fieldset className="grid gap-4 rounded-xl border bg-surface p-4 sm:p-5">
        <legend className="px-1 text-base font-semibold">Anúncio</legend>
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
          <div className="grid content-start gap-4">
            <FormField label="Página do Facebook" required error={errors.pageId} hint="O anúncio sai em nome dela. As páginas vêm de Configurações › Integrações › Páginas e Instagram.">
              <Select value={pageId || undefined} onValueChange={setPageId} disabled={!pages.length}>
                <SelectTrigger className="w-full" aria-label="Página do Facebook"><SelectValue placeholder={pages.length ? "Escolha a página" : "Nenhuma página ligada a cliente"} /></SelectTrigger>
                <SelectContent>{pages.map((p) => <SelectItem key={p.id} value={p.id}>{p.name}</SelectItem>)}</SelectContent>
              </Select>
            </FormField>
            <FormField label="Texto principal" required error={errors.message}>
              <Textarea name="texto" value={message} onChange={(e) => setMessage(e.target.value)} rows={5} maxLength={2000} placeholder="Ex.: Agende sua avaliação gratuita…" />
            </FormField>
            <FormField label="Título" optional error={errors.headline}>
              <Input name="titulo" value={headline} onChange={(e) => setHeadline(e.target.value)} maxLength={255} autoComplete="off" placeholder="Ex.: Avaliação sem custo…" />
            </FormField>
            {objective !== "whatsapp" && (
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
                <FormField label="Link de destino" required error={errors.link}>
                  <Input name="link" type="url" inputMode="url" value={link} onChange={(e) => setLink(e.target.value)} placeholder="https://…" autoComplete="off" spellCheck={false} />
                </FormField>
                <FormField label="Botão">
                  <Select value={cta} onValueChange={setCta}>
                    <SelectTrigger className="w-full" aria-label="Botão"><SelectValue /></SelectTrigger>
                    <SelectContent>{CTAS.map(([k, l]) => <SelectItem key={k} value={k}>{l}</SelectItem>)}</SelectContent>
                  </Select>
                </FormField>
              </div>
            )}
          </div>
          <div className="grid content-start gap-2">
            <p className="text-sm font-medium">Imagem <span className="font-normal text-muted-foreground">(opcional)</span></p>
            <input ref={fileRef} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Escolher imagem do anúncio"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                if (f.size > 25 * 1024 * 1024) return void toast.error("Imagem muito grande. Use uma de até 25 MB.");
                setImage(await compress(f));
                setChecked(false);
              }} />
            <button type="button" onClick={() => fileRef.current?.click()}
              className="grid aspect-square place-items-center overflow-hidden rounded-xl border border-dashed bg-muted/40 text-sm text-muted-foreground hover:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none">
              {image ? (
                // eslint-disable-next-line @next/next/no-img-element -- prévia local (data URL)
                <img src={image.url} alt="Prévia da imagem do anúncio" width={288} height={288} className="size-full object-cover" />
              ) : (
                <span className="grid justify-items-center gap-2 p-4 text-center">
                  <ImagePlus className="size-6" aria-hidden="true" /> Escolher imagem
                  <span className="text-xs">Quadrada (1080×1080) funciona em todos os lugares.</span>
                </span>
              )}
            </button>
            {image && <Button type="button" variant="ghost" size="sm" className="justify-self-start" onClick={() => setImage(null)}>Remover imagem</Button>}
          </div>
        </div>
      </fieldset>

      <section aria-labelledby="publicar" className="grid gap-4 rounded-xl border bg-surface p-4 sm:p-5">
        <h2 id="publicar" className="text-base font-semibold">Publicar</h2>
        <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border p-3 text-sm">
          <span className="grid gap-0.5">
            <span className="font-medium">Já começar ativa</span>
            <span className="text-xs text-muted-foreground">Desligado, a campanha é criada pausada para você revisar no sistema ou na Meta.</span>
          </span>
          <Switch checked={active} onCheckedChange={setActive} className="mt-0.5 shrink-0" aria-label="Já começar ativa" />
        </label>
        <FormAlert>{alert}</FormAlert>
        {checked && <FormAlert tone="success"><CheckCircle2 className="mr-1 inline size-4" aria-hidden="true" /> A Meta conferiu a campanha. Pode criar.</FormAlert>}
        <div className="flex flex-wrap gap-2">
          <Button type="submit" disabled={pending || !accountId}>
            {pending && <LoaderCircle className="animate-spin motion-reduce:animate-none" aria-hidden="true" />} {pending ? "Enviando…" : active ? "Criar e publicar" : "Criar pausada"}
          </Button>
          <Button type="button" variant="outline" disabled={pending || !accountId} onClick={() => submit(true)}>Conferir com a Meta</Button>
        </div>
      </section>
    </form>
  );
}
