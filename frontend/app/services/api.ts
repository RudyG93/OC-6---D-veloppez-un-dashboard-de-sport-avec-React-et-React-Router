import type {
  LoginCredentials,
  LoginResponse,
  UserInfoResponse,
  ActivitySession,
} from "~/types/api";
import { USE_MOCK_DATA, API_BASE_URL } from "~/config/dataSource";
import {
  MOCK_CREDENTIALS,
  MOCK_LOGIN_RESPONSE,
  MOCK_USER_INFO,
  MOCK_ACTIVITIES,
} from "~/mocks/mockData";

// ============================================
// Classe d'erreur personnalisée
// ============================================

/**
 * Exception personnalisée pour les erreurs API
 * Permet de distinguer les erreurs réseau des erreurs métier
 */
export class ApiException extends Error {
  status: number;

  constructor(message: string, status: number = 500) {
    super(message);
    this.name = "ApiException";
    this.status = status;
  }
}

// ============================================
// Fonctions utilitaires
// ============================================

/**
 * Effectue une requête fetch avec gestion d'erreurs standardisée
 */
async function fetchApi<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  try {
    const response = await fetch(url, options);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      if (response.status === 401 || response.status === 403) {
        throw new ApiException(
          "Session expirée. Veuillez vous reconnecter.",
          response.status
        );
      }
      
      throw new ApiException(
        errorData.message || "Une erreur est survenue",
        response.status
      );
    }

    return await response.json();
  } catch (error) {
    if (error instanceof ApiException) {
      throw error;
    }
    throw new ApiException(
      "Impossible de se connecter au serveur. Vérifiez que le backend est démarré.",
      503
    );
  }
}

// ============================================
// Fonctions d'authentification
// ============================================

/**
 * Authentifie un utilisateur et retourne un token JWT
 * @param credentials - Identifiants de connexion
 * @returns Token JWT et identifiant utilisateur
 */
export async function login(credentials: LoginCredentials): Promise<LoginResponse> {
  if (USE_MOCK_DATA) {
    
    if (
      credentials.username !== MOCK_CREDENTIALS.username ||
      credentials.password !== MOCK_CREDENTIALS.password
    ) {
      throw new ApiException("Identifiants invalides", 401);
    }
    
    return MOCK_LOGIN_RESPONSE;
  }

  return fetchApi<LoginResponse>(`${API_BASE_URL}/api/login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(credentials),
  });
}

// ============================================
// Fonctions de données utilisateur
// ============================================

/**
 * Récupère les informations du profil utilisateur
 * @param token - Token JWT d'authentification
 * @returns Informations du profil et statistiques globales
 */
export async function getUserInfo(token: string): Promise<UserInfoResponse> {
  if (USE_MOCK_DATA) {
    return MOCK_USER_INFO;
  }

  return fetchApi<UserInfoResponse>(`${API_BASE_URL}/api/user-info`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

/**
 * Récupère les sessions d'activité pour une période donnée
 * @param token - Token JWT d'authentification
 * @param startWeek - Date de début de période (format YYYY-MM-DD, n'importe quel jour)
 * @param endWeek - Date de fin de période (format YYYY-MM-DD, n'importe quel jour)
 * @returns Liste des sessions d'activité
 * @note Les paramètres s'appellent "startWeek"/"endWeek" pour compatibilité backend,
 *       mais acceptent n'importe quelle date (pas nécessairement lundi/dimanche)
 */
export async function getActivities(
  token: string,
  startWeek: string,
  endWeek: string
): Promise<ActivitySession[]> {
  if (USE_MOCK_DATA) {
    
    const startDate = new Date(startWeek);
    const endDate = new Date(endWeek);
    const now = new Date();
    
    return MOCK_ACTIVITIES.filter((activity) => {
      const activityDate = new Date(activity.date);
      return activityDate >= startDate && activityDate <= endDate && activityDate <= now;
    });
  }

  const params = new URLSearchParams({ startWeek, endWeek });

  return fetchApi<ActivitySession[]>(
    `${API_BASE_URL}/api/user-activity?${params}`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }
  );
}

/**
 * Récupère toutes les activités depuis la date de création du compte jusqu'à aujourd'hui
 * @param token - Token JWT d'authentification
 * @param createdAt - Date de création du compte (format YYYY-MM-DD)
 * @returns Liste complète des sessions d'activité (exclut les dates futures)
 */
export async function getAllActivitiesSinceCreation(
  token: string,
  createdAt: string
): Promise<ActivitySession[]> {
  // Période depuis la création du compte jusqu'à aujourd'hui
  const startWeek = createdAt;  // Date de début (ex: "2025-01-01")
  const endWeek = new Date().toISOString().split("T")[0];  // Date du jour (ex: "2025-12-29")
  
  return getActivities(token, startWeek, endWeek);
}
