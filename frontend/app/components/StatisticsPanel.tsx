/**
 * Composant StatisticsPanel
 * Affiche le panneau de statistiques de l'utilisateur
 */

import { useUserStatistics } from "~/hooks/useUserStatistics";
import StatCard from "./StatCard";

type StatisticsPanelProps = {
  memberSince: string;
  statistics: ReturnType<typeof useUserStatistics>;
};

export default function StatisticsPanel({ memberSince, statistics }: StatisticsPanelProps) {
  const { totalDistance, totalCalories, totalSessions, restDays, time } = statistics;

  return (
    <div>
      <div className="mb-6">
        <h2 className="text-2xl font-semibold mb-1">Vos statistiques</h2>
        <p className="text-sportsee-black text-sm">depuis le {memberSince}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <StatCard
          label="Temps total couru"
          value={`${time.hours}h`}
          subValue={`${time.minutes}min`}
        />
        <StatCard
          label="Calories brûlées"
          value={totalCalories.toLocaleString()}
          subValue="cal"
        />
        <StatCard
          label="Distance totale parcourue"
          value={String(totalDistance)}
          subValue="km"
        />
        <StatCard
          label="Nombre de jours de repos"
          value={String(restDays)}
          subValue="jours"
        />
        <div className="col-span-1 sm:col-span-2 lg:col-span-1">
          <StatCard
            label="Nombre de sessions"
            value={String(totalSessions)}
            subValue="sessions"
          />
        </div>
      </div>
    </div>
  );
}
