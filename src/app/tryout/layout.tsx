import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "TigerHire Tryout",
  description: "Experience AI-powered candidate scoring in under 20 seconds.",
};

export default function TryoutLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-full bg-gradient-to-b from-amber-50/40 to-white">{children}</div>;
}
