import { format, formatDistanceToNow } from 'date-fns';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { History, CheckCircle2, XCircle, User, Clock, Bot } from 'lucide-react';
import { CleanupHistoryEntry } from '@/hooks/useCleanupHistory';
import { cn } from '@/lib/utils';

interface CleanupHistoryTableProps {
  history: CleanupHistoryEntry[];
}

const TriggerBadge = ({ type }: { type: string }) => {
  const config = {
    manual: { label: 'Manual', icon: User, className: 'bg-blue-500/10 text-blue-500' },
    scheduled: { label: 'Scheduled', icon: Clock, className: 'bg-purple-500/10 text-purple-500' },
    api: { label: 'API', icon: Bot, className: 'bg-orange-500/10 text-orange-500' }
  };

  const { label, icon: Icon, className } = config[type as keyof typeof config] || config.api;

  return (
    <Badge variant="outline" className={cn('gap-1', className)}>
      <Icon className="h-3 w-3" />
      {label}
    </Badge>
  );
};

export function CleanupHistoryTable({ history }: CleanupHistoryTableProps) {
  if (history.length === 0) {
    return (
      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <History className="h-4 w-4 text-muted-foreground" />
            Recent Cleanup History
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground text-center py-8">
            No cleanup operations recorded yet.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <History className="h-4 w-4 text-muted-foreground" />
          Recent Cleanup History
          <span className="ml-auto text-xs text-muted-foreground font-normal">
            Last {history.length} operations
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {history.slice(0, 10).map((entry) => (
            <div 
              key={entry.id}
              className="flex items-center justify-between py-2 px-3 rounded-md bg-muted/50"
            >
              <div className="flex items-center gap-3">
                {entry.success ? (
                  <CheckCircle2 className="h-4 w-4 text-green-500" />
                ) : (
                  <XCircle className="h-4 w-4 text-red-500" />
                )}
                <div>
                  <p className="text-sm font-medium">
                    {format(new Date(entry.executed_at), 'MMM d, yyyy HH:mm')}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {formatDistanceToNow(new Date(entry.executed_at), { addSuffix: true })}
                  </p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm font-medium">
                    {entry.total_records_deleted.toLocaleString()} deleted
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {entry.duration_ms}ms
                  </p>
                </div>
                <TriggerBadge type={entry.trigger_type} />
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
