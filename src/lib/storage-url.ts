export function storagePublicUrl(path: string): string | null {
  const base = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!base || path.startsWith("http")) return path.startsWith("http") ? path : null;
  return `${base}/storage/v1/object/public/${path}`;
}