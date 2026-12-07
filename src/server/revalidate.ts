import "server-only";
import { revalidatePath } from "next/cache";

/** Invalide le cache de toutes les pages publiques (ISR) après une modification éditoriale. */
export function revalidateSite() {
  revalidatePath("/", "layout");
}
