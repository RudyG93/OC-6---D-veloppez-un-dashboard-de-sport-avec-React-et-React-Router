/**
 * Composant WeeklyDistanceChart
 * Graphique en barres affichant la distance parcourue sur 4 semaines calendaires
 * 
 * Fonctionnalités:
 * - Affiche 4 barres représentant 4 semaines consécutives (lundi-dimanche)
 * - Navigation temporelle avec boutons < > (par pas de 4 semaines)
 * - Limites: ne peut pas aller au-delà de la semaine actuelle ni avant la date de création du compte
 * - Affiche la moyenne km/session sur la période
 */

import { useState, useCallback, useMemo } from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import {
  aggregateByWeek,
  calculateAverageDistance,
  getLastFourWeeksActivities,
  formatDateRange,
} from "~/utils/activityUtils";
import { useUser } from "~/contexts/UserContext";
import type { ActivitySession } from "~/types/api";

type WeeklyDistanceChartProps = {
  activities: ActivitySession[];
};

type NavigationButtonProps = {
  direction: "previous" | "next";
  disabled: boolean;
  onClick: () => void;
};

type CustomTooltipProps = {
  active?: boolean;
  payload?: Array<{
    payload: {
      week: string;
      km: number;
      startDate: Date;
      endDate: Date;
    };
  }>;
};

/**
 * Tooltip personnalisé pour afficher la plage de dates et la distance
 */
function CustomTooltip({ active, payload }: CustomTooltipProps) {
  if (!active || !payload || !payload[0]) {
    return null;
  }

  const data = payload[0].payload;
  const startDate = data.startDate.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
  const endDate = data.endDate.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' });
  const dateRange = `${startDate} au ${endDate}`;

  return (
    <div className="bg-[#111111] text-white px-3 py-2 rounded shadow-lg">
      <p className="text-sm mb-1">{dateRange}</p>
      <p className="text-sm font-semibold">{data.km} km</p>
    </div>
  );
}

const WEEKS_PER_PAGE = 4;
const CHART_HEIGHT = 400;
const BAR_SIZE = 20;
const BAR_RADIUS: [number, number, number, number] = [10, 10, 10, 10];

/**
 * Bouton de navigation temporelle
 */
function NavigationButton({ direction, disabled, onClick }: NavigationButtonProps) {
  const label = direction === "previous" ? "<" : ">";
  const ariaLabel = direction === "previous" ? "Période précédente" : "Période suivante";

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
  return (
    <div className="flex items-center mt-4">
      <div className="w-3 h-3 rounded-full bg-sportsee-blue opacity-60 mr-2" />
      <span className="text-sm text-sportsee-black">Km</span>
    </div>
  );
}

export default function WeeklyDistanceChart({ activities }: WeeklyDistanceChartProps) {
  const { user } = useUser();
  const [weekOffset, setWeekOffset] = useState(0);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  // Calculer la date de référence basée sur l'offset de navigation
  const referenceDate = useMemo(() => {
    const date = new Date();
    date.setDate(date.getDate() + weekOffset * 7);
    return date;
  }, [weekOffset]);

  // Données du graphique
  const chartData = useMemo(() => {
    const fourWeeksActivities = getLastFourWeeksActivities(activities, referenceDate);
    return {
      weeklyData: aggregateByWeek(fourWeeksActivities, referenceDate),
      average: calculateAverageDistance(fourWeeksActivities),
    };
  }, [activities, referenceDate]);

  const { weeklyData, average } = chartData;

  // Période affichée
  const dateRange = useMemo(() => {
    const startDate = weeklyData[0]?.startDate || new Date();
    const endDate = weeklyData[3]?.endDate || new Date();
    return formatDateRange(startDate, endDate);
  }, [weeklyData]);

  // Vérifier les limites de navigation
  const navigationLimits = useMemo(() => {
    if (!user) {
      return { canGoForward: false, canGoBackward: false };
    }

    const accountCreatedDate = new Date(user.profile.createdAt);
    const startDate = weeklyData[0]?.startDate || new Date();

    return {
      canGoForward: weekOffset < 0,
      canGoBackward: startDate > accountCreatedDate,
    };
  }, [user, weeklyData, weekOffset]);

  const handlePrevious = useCallback(() => {
    if (navigationLimits.canGoBackward) {
      setWeekOffset((prev) => prev - WEEKS_PER_PAGE);
    }
  }, [navigationLimits.canGoBackward]);

  const handleNext = useCallback(() => {
    if (navigationLimits.canGoForward) {
      setWeekOffset((prev) => prev + WEEKS_PER_PAGE);
    }
  }, [navigationLimits.canGoForward]);

  // Gestion du cas où user n'est pas disponible
  if (!user) {
    return null;
  }

  return (
    <div className="bg-white rounded-xl p-6 shadow-sm">
      {/* En-tête avec moyenne et navigation */}
      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-3xl font-semibold text-sportsee-blue">
            {average}km en moyenne
          </h2>
          <p className="text-sportsee-black opacity-50 text-sm">
            Total des kilomètres 4 dernières semaines
          </p>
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
        <BarChart data={weeklyData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis dataKey="week" />
          <YAxis tickCount={4} domain={[0, 30]} />
          <Tooltip content={<CustomTooltip />} cursor={false} />
          <Bar
            dataKey="km"
            fill="#0B23F4"
            barSize={BAR_SIZE}
            radius={BAR_RADIUS}
            opacity={0.6}
            onMouseEnter={(data, index, e) => {
              const target = e.target as SVGElement;
              target.style.opacity = "1";
            }}
            onMouseLeave={(data, index, e) => {
              const target = e.target as SVGElement;
              target.style.opacity = "0.6";
            }}
          />
        </BarChart>
      </ResponsiveContainer>

      <ChartLegend />
    </div>
  );
}
