import { useMemo } from "react";
import type { ActivitySession, UserInfoResponse } from "~/types/api";

type TimeFormatted = {
  hours: number;
  minutes: number;
  formatted: string;
};

export type UserStatistics = {
  activitiesSinceCreation: ActivitySession[];
  totalDistance: number;
  totalCalories: number;
  totalMinutes: number;
  totalSessions: number;
  restDays: number;
  time: TimeFormatted;
};

const DEFAULT_STATISTICS: UserStatistics = {
  activitiesSinceCreation: [],
  totalDistance: 0,
  totalCalories: 0,
  totalMinutes: 0,
  totalSessions: 0,
  restDays: 0,
  time: {
    hours: 0,
    minutes: 0,
    formatted: "0h 0min",
  },
};

/**
 * Filtre les activités depuis la création du compte
 */
function filterActivitiesSinceCreation(
  activities: ActivitySession[],
  createdAt: string
): ActivitySession[] {
  const accountCreatedDate = new Date(createdAt);
  const today = new Date();
  today.setHours(23, 59, 59, 999);

  return activities.filter((act) => {
    const actDate = new Date(act.date);
    return actDate >= accountCreatedDate && actDate <= today;
  });
}

/**
 * Calcule les statistiques agrégées à partir des activités
 */
function calculateStatistics(
  activities: ActivitySession[],
  createdAt: string
): UserStatistics {
  // Calculer les totaux
  const totalDistance = activities.reduce((sum, act) => sum + act.distance, 0);
  const totalCalories = activities.reduce((sum, act) => sum + act.caloriesBurned, 0);
  const totalMinutes = activities.reduce((sum, act) => sum + act.duration, 0);
  const totalSessions = activities.length;

  // Calculer le temps en heures et minutes
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  // Calculer les jours de repos
  const accountCreatedDate = new Date(createdAt);
  const today = new Date();
  const daysSinceCreation = Math.floor(
    (today.getTime() - accountCreatedDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Compter les jours uniques avec des sessions
  const daysWithSessions = new Set(
    activities.map((act) => new Date(act.date).toDateString())
  );
  const restDays = Math.max(0, daysSinceCreation - daysWithSessions.size);

  return {
    activitiesSinceCreation: activities,
    totalDistance: Math.round(totalDistance * 10) / 10,
    totalCalories,
    totalMinutes,
    totalSessions,
    restDays,
    time: {
      hours,
      minutes,
      formatted: `${hours}h ${minutes}min`,
    },
  };
}

/**
 * Hook pour calculer les statistiques utilisateur
 * 
 * @param user - Informations utilisateur avec la date de création du compte
 * @param activities - Liste de toutes les activités
 * @returns Statistiques calculées et activités filtrées
 * 
 * @example
 * const { totalDistance, totalCalories, time } = useUserStatistics(user, activities);
 */
export function useUserStatistics(
  user: UserInfoResponse | null,
  activities: ActivitySession[]
): UserStatistics {
  // Mémoriser la date de création pour stabiliser les dépendances
  const createdAt = user?.profile.createdAt;

  // Mémoriser le nombre d'activités pour détecter les changements
  const activitiesLength = activities.length;

  return useMemo(() => {
    if (!user || !createdAt) {
      return DEFAULT_STATISTICS;
    }

    const filteredActivities = filterActivitiesSinceCreation(activities, createdAt);
    return calculateStatistics(filteredActivities, createdAt);
  }, [user, createdAt, activities, activitiesLength]);
}
