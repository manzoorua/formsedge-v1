import { useMemo } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp } from 'lucide-react';
import { CleanupHistoryEntry } from '@/hooks/useCleanupHistory';
import { format, subDays, startOfDay, isSameDay } from 'date-fns';

interface CleanupTrendChartProps {
  history: CleanupHistoryEntry[];
}

export function CleanupTrendChart({ history }: CleanupTrendChartProps) {
  const chartData = useMemo(() => {
    // Generate last 14 days
    const days = Array.from({ length: 14 }, (_, i) => {
      const date = startOfDay(subDays(new Date(), 13 - i));
      return {
        date,
        dateStr: format(date, 'MMM d'),
        records: 0,
        cleanups: 0
      };
    });

    // Aggregate history data by day
    history.forEach(entry => {
      const entryDate = startOfDay(new Date(entry.executed_at));
      const dayData = days.find(d => isSameDay(d.date, entryDate));
      if (dayData) {
        dayData.records += entry.total_records_deleted;
        dayData.cleanups += 1;
      }
    });

    return days.map(d => ({
      date: d.dateStr,
      records: d.records,
      cleanups: d.cleanups
    }));
  }, [history]);

  const totalRecords = chartData.reduce((sum, d) => sum + d.records, 0);

  return (
    <Card>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
          Cleanup Trends (Last 14 Days)
          <span className="ml-auto text-xs text-muted-foreground font-normal">
            {totalRecords.toLocaleString()} records cleaned
          </span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-[200px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 5, right: 5, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="colorRecords" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="date" 
                tick={{ fontSize: 11 }} 
                className="text-muted-foreground"
                tickLine={false}
              />
              <YAxis 
                tick={{ fontSize: 11 }} 
                className="text-muted-foreground"
                tickLine={false}
                axisLine={false}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--popover))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px',
                  fontSize: '12px'
                }}
                labelStyle={{ color: 'hsl(var(--foreground))' }}
                formatter={(value: number, name: string) => [
                  value.toLocaleString(),
                  name === 'records' ? 'Records Deleted' : 'Cleanups'
                ]}
              />
              <Area 
                type="monotone" 
                dataKey="records" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                fillOpacity={1} 
                fill="url(#colorRecords)" 
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </CardContent>
    </Card>
  );
}
