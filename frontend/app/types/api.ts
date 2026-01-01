// ============================================
// Types d'authentification
// ============================================

export type LoginCredentials = {
  username: string;
  password: string;
};

export type LoginResponse = {
  token: string;
  userId: string;
};

// ============================================
// Types de profil utilisateur
// ============================================

export type UserProfile = {
  firstName: string;
  lastName: string;
  createdAt: string;
  age: number;
  gender: string;
  weight: number;
  height: number;
  profilePicture: string;
  weeklyGoal: number;
};

export type UserStatistics = {
  totalDistance: string;
  totalSessions: number;
  totalDuration: number;
};

export type UserInfoResponse = {
  profile: UserProfile;
  statistics: UserStatistics;
};

// ============================================
// Types d'activité
// ============================================

export type HeartRate = {
  min: number;
  max: number;
  average: number;
};

export type ActivitySession = {
  date: string;
  distance: number;
  duration: number;
  heartRate: HeartRate;
  caloriesBurned: number;
};