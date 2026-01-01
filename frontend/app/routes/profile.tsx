/**
 * Page Profile
 * Affiche le profil complet de l'utilisateur avec ses statistiques globales
 */

import { useEffect } from "react";
import type { Route } from "./+types/profile";
import { useUser } from "~/contexts/UserContext";
import { useUserStatistics } from "~/hooks/useUserStatistics";
import { formatDateLong } from "~/utils/dateFormat";
import PageLayout, { LoadingState } from "~/components/PageLayout";
import UserCard from "~/components/UserCard";
import ProfileDetails from "~/components/ProfileDetails";
import StatisticsPanel from "~/components/StatisticsPanel";
import {
  loadAuthenticatedUserData,
  type AuthenticatedLoaderData,
} from "~/services/userLoader.server";

// ============================================
// Loader
// ============================================

export async function loader({ request }: Route.LoaderArgs) {
  return loadAuthenticatedUserData(request);
}

// ============================================
// Composant principal
// ============================================

export default function Profile({ loaderData }: Route.ComponentProps) {
  const { user: contextUser, activities: contextActivities, setUserData } = useUser();

  // Mettre à jour le Context avec les données du loader
  useEffect(() => {
    const data = loaderData as AuthenticatedLoaderData;
    if (data?.user && data?.activities) {
      setUserData(data.user, data.activities);
    }
  }, [loaderData, setUserData]);

  // Calculer les statistiques (doit être appelé avant tout return anticipé)
  const statistics = useUserStatistics(contextUser, contextActivities);

  // Afficher l'état de chargement
  if (!contextUser) {
    return <LoadingState />;
  }

  const { profile } = contextUser;
  const fullName = `${profile.firstName} ${profile.lastName}`;
  const memberSince = formatDateLong(profile.createdAt);

  return (
    <PageLayout>
      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Colonne gauche - Informations du profil */}
        <div className="space-y-6">
          <UserCard
            profilePicture={profile.profilePicture}
            fullName={fullName}
            memberSince={memberSince}
          />
          <ProfileDetails
            age={profile.age}
            gender={profile.gender}
            height={profile.height}
            weight={profile.weight}
          />
        </div>

        {/* Colonne droite - Statistiques */}
        <StatisticsPanel
          memberSince={memberSince}
          statistics={statistics}
        />
      </div>
    </PageLayout>
  );
}
