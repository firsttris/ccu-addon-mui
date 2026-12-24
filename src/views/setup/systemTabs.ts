// The tabs of the page System. Apart from SystemInfo for the same reason as
// deviceTabs.ts: the route's validateSearch is not split off.
export const SYSTEM_TABS = ['overview', 'settings', 'network', 'software', 'backup'] as const;
export type SystemTab = (typeof SYSTEM_TABS)[number];
