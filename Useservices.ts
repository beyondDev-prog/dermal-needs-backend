import { useEffect, useState } from 'react';
import type { Service } from '../frontend/public/types';
import { fetchActiveServices } from './Supabaseclient';
import { SERVICES_DATA } from '../frontend/public/constants';

interface UseServicesResult {
  services: Service[];
  loading: boolean;
  error: string | null;
}

export function useServices(): UseServicesResult {
  const [services, setServices] = useState<Service[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    fetchActiveServices()
      .then((data) => {
        if (cancelled) return;
        setServices(data.length > 0 ? data : SERVICES_DATA);
      })
      .catch((err) => {
        console.error('Failed to fetch services from Supabase, using fallback data:', err);
        if (cancelled) return;
        setError(err.message ?? 'Failed to load services');
        setServices(SERVICES_DATA);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return { services, loading, error };
}