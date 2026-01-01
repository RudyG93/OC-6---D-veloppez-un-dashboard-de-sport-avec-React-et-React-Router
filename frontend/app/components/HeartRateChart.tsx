/**
 * Composant HeartRateChart
 * Graphique en barres affichant la fréquence cardiaque (min/max) sur une semaine calendaire
 * 
 * Fonctionnalités:
 * - Affiche 7 barres (Lun-Dim) avec BPM min (rose) et max (rouge)
 * - Jours sans activité affichent l'axe mais pas de barres
 * - Navigation temporelle avec boutons < > (par semaine)
 * - Limites: ne peut pas aller au-delà de la semaine actuelle ni avant la date de création du compte
 * - Affiche le BPM moyen sur les jours avec activités
 */

import { useState, useCallback, useMemo } from "react";
import {
  BarChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { getWeekActivities, calculateAverageBPM, formatDateRange } from "~/utils/activityUtils";
import { useUser } from "~/contexts/UserContext";
import type { ActivitySession } from "~/types/api";

type HeartRateChartProps = {
  activities: ActivitySession[];
};

type NavigationButtonProps = {
  direction: "previous" | "next";
  disabled: boolean;
  onClick: () => void;
};

// Constantes de configuration
const CHART_HEIGHT = 400;
const BAR_SIZE = 20;
const BAR_RADIUS: [number, number, number, number] = [10, 10, 10, 10];
const COLORS = {
  min: "#ffb3b3",
  max: "#ff4444",
  average: "#0B23F4",
} as const;

/**
 * Bouton de navigation temporelle
 */
function NavigationButton({ direction, disabled, onClick }: NavigationButtonProps) {
  const label = direction === "previous" ? "<" : ">";
  const ariaLabel = direction === "previous" ? "Semaine précédente" : "Semaine suivante";

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className="px-2 rounded-xl border hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed hover:cursor-pointer"
    >
      <span>{label}</span>
    </button>
  );
}

/**
 * Légende du graphique
 */
function ChartLegend() {
  const legendItems = [
    { color: COLORS.min, label: "Min" },
    { color: COLORS.max, label: "Max BPM" },
    { color: COLORS.average, label: "Moy. BPM" },
  ];

  return (
    <div className="flex items-center space-x-6 mt-4">
      {legendItems.map(({ color, label }) => (
        <div key={label} className="flex items-center">
          <div
            className="w-3 h-3 rounded-full mr-2"
            style={{ backgroundColor: color }}
          />
          <span className="text-sm text-sportsee-black">{label}</span>
        </div>
      ))}
    </div>
  );
}

export default function HeartRateChart({ activities }: HeartRateChartProps) {
  const { user } = useUser();
  const [weekOffset, setWeekOffset] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Calculer la date de référence basée sur l'offset de navigation
  const referenceDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + weekOffset * 7);
    return date;
  }, [weekOffset]);

  // Obtenir les 7 jours de la semaine avec leurs données de fréquence cardiaque
  const weekData = useMemo(() => {
    return getWeekActivities(activities, referenceDate);
  }, [activities, referenceDate]);

  const { data: heartRateData, startDate, endDate } = weekData;

  // Calculer le BPM moyen uniquement sur les jours ayant des activités
  const averageBPM = useMemo(() => {
    const activitiesWithData = activities.filter((act) => {
      const actDate = new Date(act.date);
      return actDate >= startDate && actDate <= endDate;
    });
    return calculateAverageBPM(activitiesWithData);
  }, [activities, startDate, endDate]);

  const dateRange = useMemo(() => {
    return formatDateRange(startDate, endDate);
  }, [startDate, endDate]);

  // Vérifier les limites de navigation
  const navigationLimits = useMemo(() => {
    if (!user) {
      return { canGoForward: false, canGoBackward: false };
    }

    const accountCreatedDate = new Date(user.profile.createdAt);

    return {
      canGoForward: weekOffset < 0,
      canGoBackward: startDate > accountCreatedDate,
    };
  }, [user, startDate, weekOffset]);

  const handlePrevious = useCallback(() => {
    if (navigationLimits.canGoBackward) {
      setWeekOffset((prev) => prev - 1);
    }
  }, [navigationLimits.canGoBackward]);

  const handleNext = useCallback(() => {
    if (navigationLimits.canGoForward) {
      setWeekOffset((prev) => prev + 1);
    }
  }, [navigationLimits.canGoForward]);

  // Gestion du cas où user n'est pas disponible
  if (!user) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      {/* En-tête avec BPM moyen et navigation */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-3xl font-bold text-sportsee-red">{averageBPM} BPM</h2>
          <p className="text-sportsee-black opacity-50 text-sm">Fréquence cardiaque moyenne</p>
        </div>

        <div className="flex space-x-2 items-center">
          <NavigationButton
            direction="previous"
            disabled={!navigationLimits.canGoBackward}
            onClick={handlePrevious}
          />
          <span className="text-sm text-sportsee-black px-2 py-2">{dateRange}</span>
          <NavigationButton
            direction="next"
            disabled={!navigationLimits.canGoForward}
            onClick={handleNext}
          />
        </div>
      </div>

      {/* Graphique */}
      <ResponsiveContainer width="100%" height={CHART_HEIGHT}>
        <BarChart 
          data={heartRateData}
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="day" />
          <YAxis tickCount={4} domain={[130, 190]} />
          <Tooltip />
          <Bar
            dataKey="min"
            fill={COLORS.min}
            barSize={BAR_SIZE}
            radius={BAR_RADIUS}
          />
          <Bar
            dataKey="max"
            fill={COLORS.max}
            barSize={BAR_SIZE}
            radius={BAR_RADIUS}
          />
          <Line
            type="monotone"
            dataKey="average"
            stroke={COLORS.average}
            strokeWidth={2}
            strokeOpacity={isHovered ? 1 : 0.4}
            connectNulls={true}
            dot={{
              fill: COLORS.average,
              stroke: "#ffffff",
              strokeWidth: 2,
              r: 5,
            }}
            activeDot={{
              fill: COLORS.average,
              stroke: "#ffffff",
              strokeWidth: 2,
              r: 6,
            }}
          />
        </BarChart>
      </ResponsiveContainer>

      <ChartLegend />
    </div>
  );
}
