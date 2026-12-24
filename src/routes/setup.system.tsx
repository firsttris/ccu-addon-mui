import { createFileRoute } from '@tanstack/react-router';
import { SystemInfo } from '../views/setup/SystemInfo';
import { SYSTEM_TABS, type SystemTab } from '../views/setup/systemTabs';

export const Route = createFileRoute('/setup/system')({
  validateSearch: (search: Record<string, unknown>): { tab?: SystemTab } =>
    SYSTEM_TABS.includes(search.tab as SystemTab) && search.tab !== 'overview' ? { tab: search.tab as SystemTab } : {},
  component: SystemInfo,
});
