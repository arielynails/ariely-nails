import type { Metadata, Viewport } from "next";

export const metadata: Metadata = {
  title: "Ariely Nails",
  description: "Portfolio e agendamento",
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