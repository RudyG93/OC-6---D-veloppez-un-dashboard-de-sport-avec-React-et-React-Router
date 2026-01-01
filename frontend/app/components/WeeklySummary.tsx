/**
 * Composant WeeklySummary
 * Résumé des activités de la semaine en cours avec graphique donut et statistiques
 * 
 * Fonctionnalités:
 * - Affiche un graphique donut des sessions réalisées vs objectif
 * - Affiche la durée totale et la distance de la semaine
 * - Gère le cas où weeklyGoal n'est pas défini (valeur par défaut: 3)
 */

import { useMemo } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { getWeekActivities } from "~/utils/activityUtils";
import { useUser } from "~/contexts/UserContext";
import type { ActivitySession } from "~/types/api";

type WeeklySummaryProps = {
  activities: ActivitySession[];
};

// Constantes de configuration
const DEFAULT_WEEKLY_GOAL = 3;
const CHART_SIZE = 250;
const COLORS = {
  completed: "#0B23F4",
  remaining: "#C4CAF9",
} as const;

/**
 * Composant pour une carte de statistique
 */
type StatCardProps = {
  label: string;
  value: number | string;
  unit: string;
  colorClass: string;
};

function StatCard({ label, value, unit, colorClass }: StatCardProps) {
  return (
    <div className="bg-gray-50 rounded-xl p-6">
      <p className="text-sportsee-black text-sm mb-2">{label}</p>
      <p className={`text-4xl ${colorClass}`}>
        {value} <span className={`text-lg ${colorClass} opacity-50`}>{unit}</span>
      </p>
    </div>
  );
}

/**
 * Élément de légende pour le graphique donut
 */
type LegendItemProps = {
  color: string;
  label: string;
};

function LegendItem({ color, label }: LegendItemProps) {
  return (
    <div className="flex items-center">
      <div
        className="w-3 h-3 rounded-full mr-2"
        style={{ backgroundColor: color }}
      />
      <span className="text-sm text-sportsee-black">{label}</span>
    </div>
  );
}

export default function WeeklySummary({ activities }: WeeklySummaryProps) {
  const { user } = useUser();

  // Obtenir les données de la semaine en cours
  const weekData = useMemo(() => {
    const currentDate = new Date();
    return getWeekActivities(activities, currentDate);
  }, [activities]);

  const { startDate, endDate } = weekData;

  // Filtrer les activités de la semaine
  const weekActivities = useMemo(() => {
    return activities.filter((act) => {
      const actDate = new Date(act.date);
      return actDate >= startDate && actDate <= endDate;
    });
  }, [activities, startDate, endDate]);

  // Calculer les statistiques
  const statistics = useMemo(() => {
    const sessionsCompleted = weekActivities.length;
    const weeklyGoal = user?.profile.weeklyGoal ?? DEFAULT_WEEKLY_GOAL;
    const sessionsRemaining = Math.max(0, weeklyGoal - sessionsCompleted);
    const totalDuration = weekActivities.reduce((sum, act) => sum + act.duration, 0);
    const totalDistance = weekActivities.reduce((sum, act) => sum + act.distance, 0);

    return {
      sessionsCompleted,
      weeklyGoal,
      sessionsRemaining,
      totalDuration,
      totalDistance: Math.round(totalDistance * 10) / 10,
    };
  }, [weekActivities, user]);

  // Données pour le graphique donut
  const chartData = useMemo(() => [
    { name: "Réalisées", value: statistics.sessionsCompleted },
    { name: "Restantes", value: statistics.sessionsRemaining },
  ], [statistics]);

  // Formatage des dates pour l'affichage
  const formattedDateRange = useMemo(() => {
    const formatOptions: Intl.DateTimeFormatOptions = {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    };
    const startFormatted = startDate.toLocaleDateString("fr-FR", formatOptions);
    const endFormatted = endDate.toLocaleDateString("fr-FR", formatOptions);
    return `Du ${startFormatted} au ${endFormatted}`;
  }, [startDate, endDate]);

  // Gestion du cas où user n'est pas disponible
  if (!user) {
    return null;
  }

  return (
    <div>
      {/* En-tête */}
      <div className="mb-6">
        <h2 className="text-2xl font-semibold mb-1">Cette semaine</h2>
        <p className="text-sportsee-black opacity-50 text-sm">{formattedDateRange}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Graphique des sessions */}
        <div className="bg-gray-50 rounded-xl p-6">
          <div className="mb-4">
            <h3 className="flex flex-row items-center text-4xl font-bold text-sportsee-blue mb-1">
              x <span className="ml-1">{statistics.sessionsCompleted}</span>
              <span className="ml-2 text-lg text-sportsee-blue opacity-50 font-normal">
                sur objectif de {statistics.weeklyGoal}
              </span>
            </h3>
            <p className="text-sportsee-black opacity-50 text-sm">Courses hebdomadaires réalisées</p>
          </div>

          <div className="flex items-center justify-center">
            <ResponsiveContainer width={CHART_SIZE} height={CHART_SIZE}>
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={100}
                  startAngle={120}
                  endAngle={360 + 120}
                  paddingAngle={0}
                  dataKey="value"
                >
                  <Cell fill={COLORS.completed} />
                  <Cell fill={COLORS.remaining} />
                </Pie>
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="flex flex-col space-y-2 mt-4">
            <LegendItem
              color={COLORS.completed}
              label={`${statistics.sessionsCompleted} réalisées`}
            />
            <LegendItem
              color={COLORS.remaining}
              label={`${statistics.sessionsRemaining} restantes`}
            />
          </div>
        </div>

        {/* Statistiques de la semaine */}
        <div className="flex flex-col space-y-6">
          <StatCard
            label="Durée d'activité"
            value={statistics.totalDuration}
            unit="minutes"
            colorClass="text-sportsee-blue"
          />
          <StatCard
            label="Distance"
            value={statistics.totalDistance}
            unit="kilomètres"
            colorClass="text-sportsee-red"
          />
        </div>
      </div>
    </div>
  );
}
