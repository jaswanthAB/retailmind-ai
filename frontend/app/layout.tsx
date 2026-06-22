import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { QueryProvider } from "@/components/providers/QueryProvider";
import { Toaster } from "sonner";

export const metadata: Metadata = {
  title: "RetailMind AI | Retail & Finance Intelligence Co-Pilot",
  description:
    "AI-powered analytics platform for retail & finance: demand forecasting, P&L analysis, anomaly detection, and natural language data querying.",
  keywords: ["retail analytics", "AI finance", "demand forecasting", "LLM", "DuckDB"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="flex h-screen overflow-hidden">
        <QueryProvider>
          <Sidebar />
          <main className="flex-1 overflow-y-auto">
            {children}
          </main>
          <Toaster
            theme="dark"
            position="bottom-right"
            toastOptions={{
              style: { background: "#161b27", border: "1px solid #1e2537", color: "#f1f5f9" },
            }}
          />
        </QueryProvider>
      </body>
    </html>
  );
}
