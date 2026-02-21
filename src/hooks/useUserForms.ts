import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/contexts/AuthContext';

interface UserForm {
  id: string;
  title: string;
  status: string;
}

export function useUserForms() {
  const { user } = useAuth();
  const [forms, setForms] = useState<UserForm[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      fetchForms();
    }
  }, [user]);

  const fetchForms = async () => {
    try {
      const { data, error } = await supabase
        .from('forms')
        .select('id, title, status')
        .eq('owner_id', user?.id)
        .order('updated_at', { ascending: false });

      if (error) throw error;
      setForms(data || []);
    } catch (err) {
      console.error('Error fetching forms:', err);
    } finally {
      setLoading(false);
    }
  };

  return { forms, loading, refetch: fetchForms };
}
