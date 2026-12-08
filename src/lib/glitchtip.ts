// Error tracking via self-hosted GlitchTip (Sentry-compatible), https://tracking.anejjar.com.
// A DSN is a public client key (it ships to the browser anyway), so a default here is safe;
// NEXT_PUBLIC_GLITCHTIP_DSN overrides it. Set it to an empty string at build time to disable.
export const GLITCHTIP_DSN =
  process.env.NEXT_PUBLIC_GLITCHTIP_DSN ??
  "https://66b65da6c6cb41558dd7cf86e68206e1@tracking.anejjar.com/3";

export const glitchtipOptions = {
  dsn: GLITCHTIP_DSN || undefined,
  // Only report from production builds, never from `next dev`.
  enabled: process.env.NODE_ENV === "production" && Boolean(GLITCHTIP_DSN),
  environment: process.env.NODE_ENV,
  // Errors only: no performance tracing, to keep the small VPS light.
  tracesSampleRate: 0,
  sendDefaultPii: false,
};
