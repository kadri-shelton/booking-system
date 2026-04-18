// src/lib/app-params.js

export const appParams = {
  databaseUrl: import.meta.env.VITE_NEON_DATABASE_URL,
  appEnv: import.meta.env.MODE, // "development" or "production"
};