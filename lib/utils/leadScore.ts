export type LeadScore = 'healthy' | 'warning' | 'risk';

export interface LeadScoreConfig {
  label: string;
  dotClass: string;
  ariaLabel: string;
}

/**
 * Derives a deal's health score from rotting status and activity status.
 *
 * activityStatus comes from getActivityStatus() in useBoardsController:
 *   'red'   = overdue next activity
 *   'yellow' = no next activity scheduled
 *   'green'  = next activity today
 *   'gray'   = next activity in the future
 */
export function getLeadScore(isRotting: boolean, activityStatus: string): LeadScore {
  if (isRotting || activityStatus === 'red') return 'risk';
  if (activityStatus === 'yellow') return 'warning';
  return 'healthy';
}

export const leadScoreConfig: Record<LeadScore, LeadScoreConfig> = {
  healthy: {
    label: 'Ativo',
    dotClass: 'bg-emerald-500',
    ariaLabel: 'Saúde do negócio: Ativo',
  },
  warning: {
    label: 'Atenção',
    dotClass: 'bg-amber-400',
    ariaLabel: 'Saúde do negócio: Atenção',
  },
  risk: {
    label: 'Em risco',
    dotClass: 'bg-red-500',
    ariaLabel: 'Saúde do negócio: Em risco',
  },
};
