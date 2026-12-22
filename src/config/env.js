// Task Week 14 (Slide 05 & 06): Production Configuration & Controlled Logging
// Catatan Keamanan: Jangan pernah menyimpan API secret / private key di client bundle!

const isProd = process.env.EXPO_PUBLIC_APP_ENV === 'production' || !__DEV__;

export const APP_CONFIG = {
  appName: 'KostFinder',
  appId: 'com.umm.kostfinder',
  version: '1.0.0',
  buildNumber: 1,
  environment: isProd ? 'production' : 'development',
  apiBaseUrl: process.env.EXPO_PUBLIC_API_URL || 'https://jsonplaceholder.typicode.com',
  debugMode: isProd ? false : true,
};

// Controlled logger: mencegah kebocoran log sensitif di mode production
export const safeLog = (label, message) => {
  if (!APP_CONFIG.debugMode) return;
  console.log(`[${APP_CONFIG.environment.toUpperCase()}] ${label}:`, message);
};