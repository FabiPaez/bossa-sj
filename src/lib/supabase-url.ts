// El SDK agrega /rest/v1 a la URL del proyecto.
export function normalizeSupabaseProjectUrl(value: string | undefined): string | null {
  if (!value?.trim()) return null;
  try {
    const url = new URL(value.trim());
    const path = url.pathname.replace(/(?:\/rest\/v1)+\/*$/i, "").replace(/\/+$/, "");
    return `${url.origin}${path}`;
  } catch {
    return null;
  }
}

export function getSupabaseProjectUrl(): string | null {
  return normalizeSupabaseProjectUrl(process.env.NEXT_PUBLIC_SUPABASE_URL);
}
