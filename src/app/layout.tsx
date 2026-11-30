import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Athleticae, exercices pas à pas",
  icons: { icon: "/logo.svg" },
  description: "Apprenez chaque exercice grâce à un bonhomme animé.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body>
        <header className="top">
          <Link href="/" className="brand">
            <img src="/logo.svg" alt="" width={32} height={32} />
            Athleticae
          </Link>
          <nav>
            <Link href="/">Exercices</Link>
            <Link href="/seance">Séances</Link>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
