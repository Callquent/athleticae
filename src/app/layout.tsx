import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Mouvement, exercices pas à pas",
  description: "Apprenez chaque exercice grâce à un bonhomme animé.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header className="top">
          <Link href="/" className="brand">Mouvement</Link>
          <nav>
            <Link href="/">Exercices</Link>
            <Link href="/seance">Séance</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
