import { FestivalStatusSchema } from "../../schemas/festival";
import { developmentPlayerHeaders } from "./developmentPlayer";
export const FESTIVAL_UPDATED = "festival-updated";
export const fetchFestival = async (signal: AbortSignal) => {
  const response = await fetch("/api/festival", { signal, headers: developmentPlayerHeaders(), cache: "no-store" });
  if (!response.ok) throw new Error("Could not load the festival.");
  return FestivalStatusSchema.parse(await response.json());
};
export const submitFestival = async (opensAt: number) => {
  const response = await fetch("/api/festival/register", { method: "POST", signal: AbortSignal.timeout(10000),
    headers: { ...developmentPlayerHeaders(), "content-type": "application/json" }, body: JSON.stringify({ opensAt }) });
  if (!response.ok) {
    const body = await response.json() as { error?: { message?: string } };
    throw new Error(body.error?.message ?? "Could not register. Please retry.");
  }
  const status = FestivalStatusSchema.parse(await response.json());
  window.dispatchEvent(new Event(FESTIVAL_UPDATED));
  return status;
};
