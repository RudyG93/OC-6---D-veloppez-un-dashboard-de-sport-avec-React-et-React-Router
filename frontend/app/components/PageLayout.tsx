/**
 * Composant PageLayout
 * Layout commun pour les pages authentifiées avec Header, contenu et Footer
 */

import Header from "~/components/Header";
import Footer from "~/components/Footer";

type PageLayoutProps = {
  children: React.ReactNode;
};

/**
 * Layout de page standard avec Header et Footer
 */
export default function PageLayout({ children }: PageLayoutProps) {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 w-full mx-auto pt-16 p-4">
        {children}
      </main>
      <Footer />
    </div>
  );
}

/**
 * Composant d'état de chargement
 */
export function LoadingState() {
  return (
    <PageLayout>
      <div className="flex items-center justify-center h-full min-h-[50vh]">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-sportsee-blue" />
          <p className="mt-4 text-sportsee-black">Chargement de vos données...</p>
        </div>
      </div>
    </PageLayout>
  );
}
