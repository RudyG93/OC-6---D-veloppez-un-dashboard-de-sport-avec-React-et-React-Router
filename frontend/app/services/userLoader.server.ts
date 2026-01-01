/**
 * Service de chargement des données utilisateur
 * Fournit une logique commune pour les loaders des routes authentifiées
 */

import { redirect } from "react-router";
import { getSession, destroySession } from "~/sessions.server";
import { getUserInfo, getAllActivitiesSinceCreation, ApiException } from "~/services/api";
import type { UserInfoResponse, ActivitySession } from "~/types/api";

export type AuthenticatedLoaderData = {
  user: UserInfoResponse;
  activities: ActivitySession[];
};

/**
 * Loader générique pour les routes nécessitant une authentification
 * Gère la vérification du token, le chargement des données et les erreurs
 * 
 * @param request - Request object de React Router
 * @returns Données utilisateur et activités, ou redirection vers login
 */
export async function loadAuthenticatedUserData(
  request: Request
): Promise<AuthenticatedLoaderData | Response> {
  const session = await getSession(request.headers.get("Cookie"));
  const token = session.get("token");

  // Rediriger vers login si pas de token
  if (!token) {
    return redirect("/");
  }

  try {
    // Charger les données utilisateur
    const user = await getUserInfo(token);
    
    // Charger toutes les activités depuis la création du compte
    const activities = await getAllActivitiesSinceCreation(
      token,
      user.profile.createdAt
    );

    return { user, activities };
  } catch (error) {
    // En cas d'erreur d'authentification, détruire la session et rediriger
    if (error instanceof ApiException && (error.status === 401 || error.status === 403)) {
      return redirect("/", {
        headers: {
          "Set-Cookie": await destroySession(session),
        },
      });
    }
    
    // Pour les autres erreurs, les laisser remonter au ErrorBoundary
    throw error;
  }
}