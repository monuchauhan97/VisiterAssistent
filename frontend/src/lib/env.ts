/**
 * Environment variables for client-side usage.
 * Only NEXT_PUBLIC_* variables are exposed to the browser.
 */
export const env = {
  apiUrl: process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:3000/api',
  authTokenKey: process.env.NEXT_PUBLIC_AUTH_TOKEN_KEY ?? 'auth_token',
} as const;
