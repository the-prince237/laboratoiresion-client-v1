import type { Metadata } from 'next';
import { Geist } from 'next/font/google';
import '../globals.css';

/**
 * Racine de l'espace d'administration. Volontairement séparée de la racine
 * `[locale]` du site public : l'administration n'est pas internationalisée et
 * n'embarque ni en-tête, ni pied de page, ni détection de langue.
 */

const geistSans = Geist({
  variable: '--font-geist-sans',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Administration | Laboratoire SION',
  description: 'Gestion du contenu du site Laboratoire SION.',
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${geistSans.variable} min-h-screen bg-muted/40 font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
