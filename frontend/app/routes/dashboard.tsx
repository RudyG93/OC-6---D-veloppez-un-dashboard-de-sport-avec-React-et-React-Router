/**
 * Page Dashboard
 * Affiche le tableau de bord principal avec les statistiques et graphiques de l'utilisateur
 */

import { useEffect } from "react";
import type { Route } from "./+types/dashboard";
import { useUser } from "~/contexts/UserContext";
import { useUserStatistics } from "~/hooks/useUserStatistics";
import { formatDateLong } from "~/utils/dateFormat";
import PageLayout, { LoadingState } from "~/components/PageLayout";
import WeeklyDistanceChart from "~/components/WeeklyDistanceChart";
import HeartRateChart from "~/components/HeartRateChart";
import WeeklySummary from "~/components/WeeklySummary";
import UserProfileHeader from "~/components/UserProfileHeader";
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

export default function Dashboard({ loaderData }: Route.ComponentProps) {
  const { user: contextUser, activities: contextActivities, setUserData } = useUser();

  // Mettre à jour le Context avec les données du loader
  useEffect(() => {
    const data = loaderData as AuthenticatedLoaderData;
    if (data?.user && data?.activities) {
      setUserData(data.user, data.activities);
    }
  }, [loaderData, setUserData]);

  // Calculer les statistiques (doit être appelé avant tout return anticipé)
  const { totalDistance } = useUserStatistics(contextUser, contextActivities);

  // Afficher l'état de chargement
  if (!contextUser) {
    return <LoadingState />;
  }

  const { profile } = contextUser;
  const fullName = `${profile.firstName} ${profile.lastName}`;
  const memberSince = formatDateLong(profile.createdAt);

  return (
    <PageLayout>
      <div className="space-y-4">
        {/* Section profil utilisateur */}
        <UserProfileHeader
          profilePicture={profile.profilePicture}
          fullName={fullName}
          memberSince={memberSince}
          totalDistance={totalDistance}
        />

        {/* Section des graphiques */}
        <section className="max-w-7xl mx-auto space-y-8 mt-8">
          <h2 className="text-2xl font-semibold">Vos dernières performances</h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <WeeklyDistanceChart activities={contextActivities} />
            <HeartRateChart activities={contextActivities} />
          </div>
        </section>

        {/* Section résumé de la semaine */}
        <section className="max-w-7xl mx-auto mt-8 mb-8">
          <WeeklySummary activities={contextActivities} />
        </section>
      </div>
    </PageLayout>
  );
}
