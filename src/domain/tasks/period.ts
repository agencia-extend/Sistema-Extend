import { spDayKey, spMidnight } from "@/domain/calendar";
import { daysAgoMs } from "@/domain/shared/dates";

// RF-DSH-03: período dos painéis (hoje, 7, 30 dias ou personalizado de/até), lido da URL.
export type PeriodKey = "" | "hoje" | "7" | "30" | "personalizado";
export type ParsedPeriod = {
  key: PeriodKey;
  /** Datas do personalizado (AAAA-MM-DD), como vieram ou completadas. */
  de: string;
  ate: string;
  sinceIso?: string;
  /** Fim exclusivo (meia-noite do dia seguinte ao "até", em São Paulo). */
  untilIso?: string;
  error?: string;
};

const MAX_DAYS = 366;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

function validDay(s: string | undefined): s is string {
  if (!s || !DAY.test(s)) return false;
  const d = new Date(`${s}T12:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

function nextDay(day: string): string {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d + 1)).toISOString().slice(0, 10);
}

export function parsePeriod(sp: { periodo?: string; de?: string; ate?: string }, now: Date = new Date()): ParsedPeriod {
  const key = sp.periodo ?? "";
  if (key === "hoje" || key === "7" || key === "30") {
    return { key, de: "", ate: "", sinceIso: new Date(daysAgoMs(key === "hoje" ? 1 : Number(key), now)).toISOString() };
  }
  if (key !== "personalizado") return { key: "", de: "", ate: "" };

  const today = spDayKey(now);
  const ate = sp.ate || today;
  const de = sp.de || "";
  if (!de) return { key, de, ate, error: "Escolha a data inicial." };
  if (!validDay(de) || !validDay(ate)) return { key, de, ate, error: "Data inválida. Use o calendário para escolher." };
  if (de > ate) return { key, de, ate, error: "A data inicial é depois da final." };
  const days = (spMidnight(nextDay(ate)).getTime() - spMidnight(de).getTime()) / 86_400_000;
  if (days > MAX_DAYS) return { key, de, ate, error: "Escolha no máximo 1 ano." };
  return { key, de, ate, sinceIso: spMidnight(de).toISOString(), untilIso: spMidnight(nextDay(ate)).toISOString() };
}
