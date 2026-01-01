import { Link } from "react-router";

type FooterLinkProps = {
  to: string;
  children: React.ReactNode;
};

function FooterLink({ to, children }: FooterLinkProps) {
  return (
    <li>
      <Link to={to} className="hover:opacity-70 transition-colors">
        {children}
      </Link>
    </li>
  );
}

export default function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="bg-white mt-auto flex items-center justify-between p-4 text-sm text-sportsee-black">
      <div className="flex space-x-4 items-center">
        <p>©{currentYear} SportSee</p>
        <p>Tous droits réservés</p>
      </div>
      <ul className="flex space-x-4 items-center">
        <FooterLink to="#">Conditions générales</FooterLink>
        <FooterLink to="#">Contact</FooterLink>
        <li>
          <img src="/icon-logo.png" alt="SportSee Icon" className="h-6" />
        </li>
      </ul>
    </footer>
  );
}
