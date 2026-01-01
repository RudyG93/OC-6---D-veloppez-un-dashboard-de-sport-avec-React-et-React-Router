/**
 * Action Logout
 * Gère la déconnexion de l'utilisateur en détruisant la session
 * Pas d'interface : cette route est appelée uniquement via Form action
 */

import { redirect } from "react-router";
import type { Route } from "./+types/logout";
import { destroySession, getSession } from "~/sessions.server";

// ============================================
// Action - Déconnexion
// ============================================

export async function action({ request }: Route.ActionArgs) {
  // Récupérer la session actuelle
  const session = await getSession(request.headers.get("Cookie"));
  
  // Détruire la session (supprime le cookie avec le JWT)
  // Rediriger vers la page de connexion
  return redirect("/", {
    headers: { "Set-Cookie": await destroySession(session) },
  });
}

// ============================================
// Composant (vide - jamais affiché)
// ============================================

export default function Logout() {
  // Pas d'interface : l'action redirige immédiatement
  return null;
}