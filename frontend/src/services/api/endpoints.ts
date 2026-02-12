/**
 * Centralized API endpoint paths.
 * Base URL comes from env.apiUrl - paths are appended to it.
 */
export const endpoints = {
  auth: {
    login: '/auth/login',
    signup: '/auth/signup',
  },
  buildings: {
    base: '/buildings',
    list: '/buildings',
    create: '/buildings',
    floors: (buildingId: string) => `/buildings/${buildingId}/floors`,
  },
  floors: {
    base: '/floors',
    create: '/floors',
    blueprint: (floorId: string) => `/floors/${floorId}/blueprint`,
  },
  blueprints: {
    base: '/blueprint-elements',
    create: '/blueprint-elements',
    update: (id: string) => `/blueprint-elements/${id}`,
  },
  visitorCards: {
    base: '/visitor-cards',
    create: '/visitor-cards',
    list: '/visitor-cards',
    byId: (id: string) => `/visitor-cards/${id}`,
  },
  visitorPermissions: {
    byCardId: (visitorCardId: string) => `/visitor-permissions/${visitorCardId}`,
  },
  visitHistory: {
    base: '/visit-sessions',
    list: '/visit-sessions',
    start: '/visit-sessions/start',
    startDemo: '/visit-sessions/demo/start',
    byId: (id: string) => `/visit-sessions/${id}`,
    steps: (id: string) => `/visit-sessions/${id}/steps`,
  },
  helpRequests: {
    base: '/help-requests',
    list: '/help-requests',
  },
  feedback: {
    base: '/feedback',
    list: '/feedback',
  },
  sync: {
    pull: '/sync/pull',
  },
} as const;
