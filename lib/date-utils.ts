// lib/date-utils.ts
const SP_TIMEZONE = "America/Sao_Paulo";

function formatParts(date: Date) {
  return new Intl.DateTimeFormat("sv-SE", {
    timeZone: SP_TIMEZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  }).formatToParts(date);
}

function partValue(parts: Intl.DateTimeFormatPart[], type: string) {
  return parts.find((p) => p.type === type)?.value || "00";
}

/** Data atual em São Paulo: yyyy-mm-dd */
export function getTodaySP(): string {
  const p = formatParts(new Date());
  return `${partValue(p, "year")}-${partValue(p, "month")}-${partValue(p, "day")}`;
}

/** Mês atual em São Paulo: yyyy-mm */
export function getCurrentMonthSP(): string {
  return getTodaySP().slice(0, 7);
}

/** Dia da semana atual em São Paulo (Domingo...Sábado) */
export function getDayOfWeekSP(): string {
  const p = formatParts(new Date());
  const iso = `${partValue(p, "year")}-${partValue(p, "month")}-${partValue(p, "day")}T12:00:00Z`;
  const d = new Date(iso);
  const map = ["Domingo", "Segunda", "Terça", "Quarta", "Quinta", "Sexta", "Sábado"];
  return map[d.getUTCDay()];
}

/** Data/hora atual em São Paulo para datetime-local: yyyy-mm-ddTHH:mm */
export function getNowLocalSP(): string {
  const p = formatParts(new Date());
  return `${partValue(p, "year")}-${partValue(p, "month")}-${partValue(p, "day")}T${partValue(p, "hour")}:${partValue(p, "minute")}`;
}

/** Data/hora atual em São Paulo para queries: yyyy-mm-dd HH:mm:ss */
export function getNowTimestampSP(): string {
  const p = formatParts(new Date());
  return `${partValue(p, "year")}-${partValue(p, "month")}-${partValue(p, "day")} ${partValue(p, "hour")}:${partValue(p, "minute")}:${partValue(p, "second")}`;
}

/** yyyy-mm-dd -> dd/mm/yyyy (sem conversão de fuso) */
export function formatDateBR(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.slice(0, 10).split("-");
  if (!y || !m || !d) return "";
  return `${d}/${m}/${y}`;
}

/** yyyy-mm-dd -> "sexta-feira, 11 de dezembro" (sem deslocar dia) */
export function formatDateLongBR(dateStr: string): string {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.slice(0, 10).split("-");
  if (!y || !m || !d) return "";
  const date = new Date(Date.UTC(Number(y), Number(m) - 1, Number(d), 12));
  return date.toLocaleDateString("pt-BR", {
    weekday: "long",
    day: "2-digit",
    month: "long",
    timeZone: "UTC",
  });
}

/**
 * Formata data/hora do banco (yyyy-mm-ddTHH:mm:ss ou timestamp sem fuso)
 * para dd/mm/yyyy HH:mm no horário de São Paulo.
 */
export function formatDateTimeBR(dateTimeStr: string): string {
  if (!dateTimeStr) return "";
  const clean = dateTimeStr.replace("Z", "");
  const [datePart, timePart = "00:00:00"] = clean.split("T");
  const [y, m, d] = datePart.split("-");
  const [hh = "00", mm = "00"] = timePart.split(":");
  return `${d}/${m}/${y} ${hh.padStart(2, "0")}:${mm.padStart(2, "0")}`;
}

/** Extrai HH:mm de uma data/hora do banco */
export function formatTimeBR(dateTimeStr: string): string {
  if (!dateTimeStr) return "";
  const clean = dateTimeStr.replace("Z", "").replace(" ", "T");
  const timePart = clean.split("T")[1] || "00:00:00";
  const [hh = "00", mm = "00"] = timePart.split(":");
  return `${hh.padStart(2, "0")}:${mm.padStart(2, "0")}`;
}

function toUTCFromSPClock(dateTimeStr: string): Date {
  const clean = dateTimeStr.replace("Z", "").replace(" ", "T");
  return new Date(clean + "Z");
}

function getNowAsUTCFromSP(): Date {
  const p = formatParts(new Date());
  const str = `${partValue(p, "year")}-${partValue(p, "month")}-${partValue(p, "day")}T${partValue(p, "hour")}:${partValue(p, "minute")}:${partValue(p, "second")}Z`;
  return new Date(str);
}

/**
 * Diferença em ms entre uma data/hora do banco e o momento atual em São Paulo.
 * Positivo = futuro; negativo = passado.
 */
export function diffFromNowSP(dateTimeStr: string): number {
  if (!dateTimeStr) return -Infinity;
  return toUTCFromSPClock(dateTimeStr).getTime() - getNowAsUTCFromSP().getTime();
}
