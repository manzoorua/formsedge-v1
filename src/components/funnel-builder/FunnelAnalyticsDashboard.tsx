import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, FunnelChart, Funnel, LabelList, Cell } from 'recharts';
import { TrendingUp, TrendingDown, Users, Eye, CheckCircle, ArrowDown, RefreshCw, Loader2 } from 'lucide-react';
import { useFunnelAnalyticsData } from '@/hooks/useFunnelAnalytics';
import { subDays, startOfDay, endOfDay } from 'date-fns';

interface FunnelAnalyticsDashboardProps {
  funnelId: string;
  funnelName: string;
}

type DateRange = '7d' | '30d' | '90d' | 'all';

const COLORS = ['#6366f1', '#8b5cf6', '#a78bfa', '#c4b5fd', '#ddd6fe'];

export function FunnelAnalyticsDashboard({ funnelId, funnelName }: FunnelAnalyticsDashboardProps) {
  const { fetchAnalytics } = useFunnelAnalyticsData(funnelId);
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [dateRange, setDateRange] = useState<DateRange>('30d');

  const loadAnalytics = async () => {
    setLoading(true);
    
    let range: { start: Date; end: Date } | undefined;
    if (dateRange !== 'all') {
      const days = dateRange === '7d' ? 7 : dateRange === '30d' ? 30 : 90;
      range = {
        start: startOfDay(subDays(new Date(), days)),
        end: endOfDay(new Date()),
      };
    }

    const data = await fetchAnalytics(range);
    setAnalytics(data);
    setLoading(false);
  };

  useEffect(() => {
    loadAnalytics();
  }, [funnelId, dateRange]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!analytics || analytics.steps.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold">{funnelName} Analytics</h2>
            <p className="text-muted-foreground">Track your funnel performance</p>
          </div>
          <DateRangeSelector value={dateRange} onChange={setDateRange} />
        </div>
        <Card>
          <CardContent className="py-16 text-center">
            <Eye className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Analytics Data Yet</h3>
            <p className="text-muted-foreground max-w-md mx-auto">
              Start collecting data by publishing your funnel and sharing it with your audience.
              Analytics will appear here once visitors interact with your funnel.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Prepare funnel chart data
  const funnelData = analytics.steps.map((step: any, index: number) => ({
    name: step.stepName,
    value: step.views,
    fill: COLORS[index % COLORS.length],
  }));

  // Prepare bar chart data
  const barData = analytics.steps.map((step: any) => ({
    name: step.stepName.length > 15 ? step.stepName.slice(0, 15) + '...' : step.stepName,
    views: step.views,
    completions: step.completions,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">{funnelName} Analytics</h2>
          <p className="text-muted-foreground">Track your funnel performance</p>
        </div>
        <div className="flex items-center gap-2">
          <DateRangeSelector value={dateRange} onChange={setDateRange} />
          <Button variant="outline" size="icon" onClick={loadAnalytics}>
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <KPICard
          title="Total Views"
          value={analytics.totalViews}
          icon={Eye}
          description="First step views"
        />
        <KPICard
          title="Completions"
          value={analytics.totalCompletions}
          icon={CheckCircle}
          description="Funnel completions"
        />
        <KPICard
          title="Unique Visitors"
          value={analytics.uniqueVisitors}
          icon={Users}
          description="Distinct visitors"
        />
        <KPICard
          title="Conversion Rate"
          value={`${analytics.overallConversionRate.toFixed(1)}%`}
          icon={analytics.overallConversionRate > 0 ? TrendingUp : TrendingDown}
          description="Overall conversion"
          trend={analytics.overallConversionRate > 10 ? 'up' : analytics.overallConversionRate > 0 ? 'neutral' : 'down'}
        />
      </div>

      {/* Funnel Visualization */}
      <Card>
        <CardHeader>
          <CardTitle>Funnel Flow</CardTitle>
          <CardDescription>Visualize how visitors progress through your funnel</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <FunnelChart>
                <Tooltip
                  content={({ payload }) => {
                    if (payload && payload.length > 0) {
                      return (
                        <div className="bg-background border rounded-lg p-3 shadow-lg">
                          <p className="font-medium">{payload[0].payload.name}</p>
                          <p className="text-sm text-muted-foreground">
                            {payload[0].value} views
                          </p>
                        </div>
                      );
                    }
                    return null;
                  }}
                />
                <Funnel
                  dataKey="value"
                  data={funnelData}
                  isAnimationActive
                >
                  <LabelList
                    position="right"
                    fill="#888"
                    stroke="none"
                    dataKey="name"
                  />
                  {funnelData.map((entry: any, index: number) => (
                    <Cell key={`cell-${index}`} fill={entry.fill} />
                  ))}
                </Funnel>
              </FunnelChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Step-by-Step Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Step Performance</CardTitle>
          <CardDescription>Views and completions at each step</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barData}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                <XAxis dataKey="name" className="text-xs" />
                <YAxis className="text-xs" />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--background))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                  }}
                />
                <Bar dataKey="views" fill="#6366f1" name="Views" radius={[4, 4, 0, 0]} />
                <Bar dataKey="completions" fill="#22c55e" name="Completions" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Drop-off Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Drop-off Analysis</CardTitle>
          <CardDescription>See where visitors are leaving your funnel</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {analytics.steps.map((step: any, index: number) => (
              <div key={step.stepId} className="relative">
                <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium"
                      style={{ backgroundColor: COLORS[index % COLORS.length] }}
                    >
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{step.stepName}</p>
                      <p className="text-sm text-muted-foreground capitalize">{step.stepType.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-8 text-right">
                    <div>
                      <p className="text-sm text-muted-foreground">Views</p>
                      <p className="font-semibold">{step.views}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Completions</p>
                      <p className="font-semibold">{step.completions}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Conv. Rate</p>
                      <p className="font-semibold">{step.conversionRate.toFixed(1)}%</p>
                    </div>
                    {index > 0 && (
                      <div className={step.dropOffRate > 50 ? 'text-destructive' : step.dropOffRate > 30 ? 'text-yellow-500' : 'text-green-500'}>
                        <p className="text-sm text-muted-foreground">Drop-off</p>
                        <p className="font-semibold">{step.dropOffRate.toFixed(1)}%</p>
                      </div>
                    )}
                  </div>
                </div>
                {index < analytics.steps.length - 1 && (
                  <div className="flex justify-center my-2">
                    <ArrowDown className="h-5 w-5 text-muted-foreground" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// KPI Card Component
interface KPICardProps {
  title: string;
  value: string | number;
  icon: React.ElementType;
  description: string;
  trend?: 'up' | 'down' | 'neutral';
}

function KPICard({ title, value, icon: Icon, description, trend }: KPICardProps) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="text-3xl font-bold mt-1">{value}</p>
            <p className="text-xs text-muted-foreground mt-1">{description}</p>
          </div>
          <div className={`p-2 rounded-lg ${
            trend === 'up' ? 'bg-green-100 text-green-600' :
            trend === 'down' ? 'bg-red-100 text-red-600' :
            'bg-primary/10 text-primary'
          }`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Date Range Selector
function DateRangeSelector({ value, onChange }: { value: DateRange; onChange: (v: DateRange) => void }) {
  return (
    <Select value={value} onValueChange={onChange}>
      <SelectTrigger className="w-36">
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="7d">Last 7 days</SelectItem>
        <SelectItem value="30d">Last 30 days</SelectItem>
        <SelectItem value="90d">Last 90 days</SelectItem>
        <SelectItem value="all">All time</SelectItem>
      </SelectContent>
    </Select>
  );
}
