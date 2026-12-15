/** URL pública do site (Vercel / domínio). Usada em Open Graph e links absolutos. */
export function getSiteUrl(): string {
  const raw = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (raw) return raw.replace(/\/$/, "");
  return "https://arielynails.com";
}