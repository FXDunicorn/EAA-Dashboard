import type { Metadata } from "next";
import { DemoProvider } from "@/components/store";
import { AppShell } from "@/components/shell";
import "./globals.css";
import "./ui-refresh.css";
import "./accessible-ui.css";

export const metadata: Metadata = {
  title: {
    default: "EAA Evaluation Platform",
    template: "%s · EAA Evaluation Platform",
  },
  description:
    "Workspace dimostrativo per la gestione delle analisi di accessibilità di prodotti e servizi bancari.",
  robots: { index: false, follow: false },
};
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="it">
      <body>
        <DemoProvider>
          <AppShell>{children}</AppShell>
        </DemoProvider>
      </body>
    </html>
  );
}
