import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") || "https://arielynails.com"
  ),
  applicationName: "Ariely Nails",
  appleWebApp: {
    capable: true,
    statusBarStyle: "black-translucent",
    title: "Ariely Nails",
  },
  formatDetection: {
    telephone: true,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#e879a9",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return children;
}