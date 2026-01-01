import {
    type RouteConfig,
    index,
    route,
} from "@react-router/dev/routes";

/**
 * Configuration des routes de l'application
 * Note: root.tsx est automatiquement utilisé comme layout racine par React Router
 */
export default [
    index("routes/login.tsx"),
    route("dashboard", "routes/dashboard.tsx"),
    route("profile", "routes/profile.tsx"),
    route("logout", "routes/logout.tsx"),
    route("*", "routes/error.tsx"),
] satisfies RouteConfig;
