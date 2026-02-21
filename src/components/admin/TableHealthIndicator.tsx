import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Database, CheckCircle2, AlertTriangle, AlertCircle } from 'lucide-react';
import { TableSizes } from '@/hooks/useCleanupHistory';
import { cn } from '@/lib/utils';

interface TableHealthIndicatorProps {
  tableSizes: TableSizes;
}

const HEALTH_THRESHOLDS = {
  rate_limits: { warning: 10000, critical: 50000 },
  security_audit_log: { warning: 100000, critical: 500000 },
  webhook_delivery_logs: { warning: 50000, critical: 200000 },
  form_edit_locks: { warning: 1000, critical: 5000 },
  partial_submissions: { warning: 10000, critical: 50000 }
};

const TABLE_LABELS: Record<string, string> = {
  rate_limits: 'Rate Limits',
  security_audit_log: 'Security Logs',
  webhook_delivery_logs: 'Webhook Logs',
  form_edit_locks: 'Form Locks',
  partial_submissions: 'Partial Submissions'
};

type HealthStatus = 'healthy' | 'warning' | 'critical';

function getHealthStatus(table: keyof typeof HEALTH_THRESHOLDS, size: number): HealthStatus {
  const thresholds = HEALTH_THRESHOLDS[table];
  if (size >= thresholds.critical) return 'critical';
  if (size >= thresholds.warning) return 'warning';
  return 'healthy';
}

function getOverallHealth(tableSizes: TableSizes): HealthStatus {
  const statuses = Object.entries(tableSizes).map(([table, size]) => 
    getHealthStatus(table as keyof typeof HEALTH_THRESHOLDS, size)
  );
  if (statuses.includes('critical')) return 'critical';
  if (statuses.includes('warning')) return 'warning';
  return 'healthy';
}

const StatusIcon = ({ status }: { status: HealthStatus }) => {
  switch (status) {
    case 'healthy':
      return <CheckCircle2 className="h-4 w-4 text-green-500" />;
    case 'warning':
      return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
    case 'critical':
      return <AlertCircle className="h-4 w-4 text-red-500" />;
  }
};

const StatusBadge = ({ status }: { status: HealthStatus }) => {
  const variants = {
    healthy: 'bg-green-500/10 text-green-500 border-green-500/20',
    warning: 'bg-yellow-500/10 text-yellow-500 border-yellow-500/20',
    critical: 'bg-red-500/10 text-red-500 border-red-500/20'
  };

  return (
    <Badge variant="outline" className={cn('capitalize', variants[status])}>
      {status}
    </Badge>
  );
};

export function TableHealthIndicator({ tableSizes }: TableHealthIndicatorProps) {
  const overallHealth = getOverallHealth(tableSizes);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <Database className="h-4 w-4 text-muted-foreground" />
          Table Sizes & Health
          <div className="ml-auto">
            <StatusBadge status={overallHealth} />
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {Object.entries(tableSizes).map(([table, size]) => {
            const status = getHealthStatus(table as keyof typeof HEALTH_THRESHOLDS, size);
            const thresholds = HEALTH_THRESHOLDS[table as keyof typeof HEALTH_THRESHOLDS];
            
            return (
              <div 
                key={table} 
                className="flex items-center justify-between py-2 px-3 rounded-md bg-muted/50"
              >
                <div className="flex items-center gap-2">
                  <StatusIcon status={status} />
                  <span className="text-sm font-medium">
                    {TABLE_LABELS[table]}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-muted-foreground">
                    {size.toLocaleString()} rows
                  </span>
                  <span className="text-xs text-muted-foreground">
                    ({thresholds.warning.toLocaleString()} / {thresholds.critical.toLocaleString()})
                  </span>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-muted-foreground mt-3">
          Thresholds shown as (warning / critical) row counts
        </p>
      </CardContent>
    </Card>
  );
}

export function TableHealthSummary({ tableSizes }: TableHealthIndicatorProps) {
  const overallHealth = getOverallHealth(tableSizes);
  const totalRows = Object.values(tableSizes).reduce((sum, size) => sum + size, 0);

  return (
    <div className="flex items-center gap-2">
      <StatusIcon status={overallHealth} />
      <div>
        <p className="text-2xl font-bold capitalize">{overallHealth}</p>
        <p className="text-xs text-muted-foreground">{totalRows.toLocaleString()} total rows</p>
      </div>
    </div>
  );
}
