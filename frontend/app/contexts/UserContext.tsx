/**
 * Context pour la gestion de l'état utilisateur global
 * Fournit les données utilisateur et les activités à l'ensemble de l'application
 * 
 * @example
 * ```tsx
 * // Dans un composant
 * const { user, activities, setUserData } = useUser();
 * ```
 */

import {
  createContext,
  useContext,
  useState,
  useCallback,
  useMemo,
} from "react";
import type { ReactNode } from "react";
import type { UserInfoResponse, ActivitySession } from "~/types/api";

// ============================================
// Types
// ============================================

type UserState = {
  user: UserInfoResponse | null;
  activities: ActivitySession[];
};

type UserContextValue = UserState & {
  setUserData: (user: UserInfoResponse, activities: ActivitySession[]) => void;
};

type UserProviderProps = {
  children: ReactNode;
};

// ============================================
// Context
// ============================================

const UserContext = createContext<UserContextValue | undefined>(undefined);

// ============================================
// Provider
// ============================================

export function UserProvider({ children }: UserProviderProps) {
  const [state, setState] = useState<UserState>({
    user: null,
    activities: [],
  });

  /**
   * Met à jour les données utilisateur et les activités
   */
  const setUserData = useCallback(
    (newUser: UserInfoResponse, newActivities: ActivitySession[]) => {
      setState({
        user: newUser,
        activities: newActivities,
      });
    },
    []
  );

  // Mémoriser la valeur du context pour éviter les re-rendus inutiles
  const contextValue = useMemo<UserContextValue>(
    () => ({
      ...state,
      setUserData,
    }),
    [state, setUserData]
  );

  return (
    <UserContext.Provider value={contextValue}>
      {children}
    </UserContext.Provider>
  );
}

// ============================================
// Hook
// ============================================

/**
 * Hook pour accéder au contexte utilisateur
 * @throws Error si utilisé en dehors d'un UserProvider
 */
export function useUser(): UserContextValue {
  const context = useContext(UserContext);

  if (context === undefined) {
    throw new Error("useUser doit être utilisé à l'intérieur d'un UserProvider");
  }

  return context;
}
