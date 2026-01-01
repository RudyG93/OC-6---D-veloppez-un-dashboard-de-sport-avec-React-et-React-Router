import { Link, Form, useLocation } from "react-router";
import { useState, useCallback } from "react";

type NavLinkProps = {
  to: string;
  isActive: boolean;
  children: React.ReactNode;
  onClick?: () => void;
  className?: string;
};

/**
 * Lien de navigation avec gestion de l'état actif
 */
function NavLink({ to, isActive, children, onClick, className = "" }: NavLinkProps) {
  const baseClasses = isActive ? "text-sportsee-blue" : "text-sportsee-black hover:opacity-70";
  return (
    <Link to={to} className={`${baseClasses} ${className}`} onClick={onClick}>
      {children}
    </Link>
  );
}

/**
 * Lien de navigation mobile avec style de bouton
 */
function MobileNavLink({ to, isActive, children, onClick }: NavLinkProps) {
  const activeClasses = isActive
    ? "bg-sportsee-blue text-white"
    : "text-sportsee-black hover:opacity-70 hover:bg-gray-100";
  
  return (
    <Link
      to={to}
      className={`block py-2 px-4 rounded-lg ${activeClasses}`}
      onClick={onClick}
    >
      {children}
    </Link>
  );
}

/**
 * Icône du menu hamburger/croix
 */
function MenuIcon({ isOpen }: { isOpen: boolean }) {
  return (
    <svg className="w-6 h-6 text-sportsee-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
      {isOpen ? (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
      ) : (
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
      )}
    </svg>
  );
}

export default function Header() {
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const closeMobileMenu = useCallback(() => {
    setIsMobileMenuOpen(false);
  }, []);

  const toggleMobileMenu = useCallback(() => {
    setIsMobileMenuOpen((prev) => !prev);
  }, []);

  const isDashboardActive = location.pathname === "/dashboard";
  const isProfileActive = location.pathname === "/profile";

  return (
    <header className="w-full p-4">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center space-x-2">
          <img src="/icon-logo.png" alt="SportSee Icon" className="h-7" />
          <img src="/logo.png" alt="SportSee Logo" className="h-8" />
        </div>

        {/* Navigation desktop */}
        <nav className="hidden lg:block" aria-label="Navigation principale">
          <ul className="rounded-[40px] bg-white flex items-center space-x-8 px-8 py-3">
            <li>
              <NavLink to="/dashboard" isActive={isDashboardActive}>
                Dashboard
              </NavLink>
            </li>
            <li>
              <NavLink to="/profile" isActive={isProfileActive}>
                Mon profil
              </NavLink>
            </li>
            <li className="text-sportsee-blue opacity-30" aria-hidden="true">
              |
            </li>
            <li>
              <Form method="post" action="/logout">
                <button
                  type="submit"
                  className="text-sportsee-blue cursor-pointer hover:opacity-80"
                >
                  Se déconnecter
                </button>
              </Form>
            </li>
          </ul>
        </nav>

        {/* Bouton menu mobile */}
        <button
          className="lg:hidden bg-white rounded-lg p-2"
          onClick={toggleMobileMenu}
          aria-label={isMobileMenuOpen ? "Fermer le menu" : "Ouvrir le menu"}
          aria-expanded={isMobileMenuOpen}
        >
          <MenuIcon isOpen={isMobileMenuOpen} />
        </button>
      </div>

      {/* Navigation mobile */}
      {isMobileMenuOpen && (
        <nav className="lg:hidden mt-4" aria-label="Navigation mobile">
          <ul className="bg-white rounded-xl p-4 space-y-3">
            <li>
              <MobileNavLink
                to="/dashboard"
                isActive={isDashboardActive}
                onClick={closeMobileMenu}
              >
                Dashboard
              </MobileNavLink>
            </li>
            <li>
              <MobileNavLink
                to="/profile"
                isActive={isProfileActive}
                onClick={closeMobileMenu}
              >
                Mon profil
              </MobileNavLink>
            </li>
            <li className="pt-2 border-t border-gray-200">
              <Form method="post" action="/logout">
                <button
                  type="submit"
                  className="w-full text-left py-2 px-4 rounded-lg text-sportsee-blue hover:bg-gray-100"
                >
                  Se déconnecter
                </button>
              </Form>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
