import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { ArrowLeft, Loader2 } from 'lucide-react';
import { FunnelAnalyticsDashboard } from '@/components/funnel-builder/FunnelAnalyticsDashboard';
import { useAuth } from '@/contexts/AuthContext';

const FunnelAnalytics = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [funnel, setFunnel] = useState<{ id: string; name: string } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }

    if (id) {
      fetchFunnel();
    }
  }, [id, user]);

  const fetchFunnel = async () => {
    try {
      const { data, error } = await supabase
        .from('funnels')
        .select('id, name')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;

      if (!data) {
        setError('Funnel not found');
      } else {
        setFunnel(data);
      }
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !funnel) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Error</h2>
          <p className="text-muted-foreground mb-4">{error || 'Funnel not found'}</p>
          <Button onClick={() => navigate('/funnels')}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Funnels
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/funnels')}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="text-xl font-semibold">{funnel.name}</h1>
              <p className="text-sm text-muted-foreground">Analytics Dashboard</p>
            </div>
          </div>
          <Button variant="outline" onClick={() => navigate(`/funnel/edit/${funnel.id}`)}>
            Edit Funnel
          </Button>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8">
        <FunnelAnalyticsDashboard funnelId={funnel.id} funnelName={funnel.name} />
      </main>
    </div>
  );
};

export default FunnelAnalytics;
