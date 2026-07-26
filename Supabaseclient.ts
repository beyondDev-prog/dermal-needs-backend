import { createClient } from '@supabase/supabase-js';
import type { Service } from '../frontend/public/types';
import { assets } from '../frontend/public/assets';

const getEnvVar = (key: string): string => {
  try {
    if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env[key]) {
      return import.meta.env[key] as string;
    }
  } catch {
    // import.meta not available
  }
  try {
    if (typeof process !== 'undefined' && process.env && process.env[key]) {
      return process.env[key] as string;
    }
  } catch {
    // process.env not available
  }
  return '';
};

const rawUrl =
  getEnvVar('VITE_SUPABASE_URL') ||
  getEnvVar('REACT_APP_SUPABASE_URL') ||
  'https://qcfxdqfllxfrqunwxajt.supabase.co';

// Clean up trailing /rest/v1/ if user accidentally added it
export const supabaseUrl = rawUrl.replace(/\/rest\/v1\/?$/i, '').replace(/\/+$/, '');

export const supabaseAnonKey =
  getEnvVar('VITE_SUPABASE_ANON_KEY') ||
  getEnvVar('REACT_APP_SUPABASE_ANON_KEY') ||
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InFjZnhkcWZsbHhmcnF1bnd4YWp0Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODQ4MDQ5OTksImV4cCI6MjEwMDM4MDk5OX0.-F2YF0tYt8JIV9noxkYPN2jAAwgdMYRieGCl5EmgUFM';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export interface ServiceRow {
  id: string;
  item_name: string;
  description: string | null;
  category: string;
  subcategory: string | null;
  price: number;
  currency: string;
  discount_percentage: number;
  image_url: string | null;
  active: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
}

function resolveImage(imageUrl: string | null): string {
  if (!imageUrl) return assets.servicesHeader;
  if (imageUrl.startsWith('http') || imageUrl.startsWith('/')) return imageUrl;
  return (assets as Record<string, string>)[imageUrl] ?? assets.servicesHeader;
}

export function rowToService(row: ServiceRow): Service {
  return {
    _id: row.id,
    itemName: row.item_name,
    description: row.description ?? '',
    imageUrl: resolveImage(row.image_url),
    category: row.category,
    subcategory: row.subcategory ?? '',
    price: row.price,
    currency: row.currency,
    discountPercentage: row.discount_percentage || undefined,
  } as Service;
}

export function serviceToRowInput(service: Partial<Service> & { active?: boolean; sortOrder?: number }) {
  return {
    ...(service._id ? { id: service._id } : {}),
    item_name: service.itemName,
    description: service.description,
    category: service.category,
    subcategory: service.subcategory,
    price: service.price,
    currency: service.currency ?? 'NGN',
    discount_percentage: service.discountPercentage ?? 0,
    image_url: service.imageUrl,
    active: service.active ?? true,
    sort_order: service.sortOrder ?? 0,
  };
}

export async function fetchActiveServices(): Promise<Service[]> {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('active', true)
    .order('sort_order', { ascending: true });

  if (error) throw error;
  return (data as ServiceRow[]).map(rowToService);
}

export async function fetchAllServiceRows(): Promise<ServiceRow[]> {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .order('sort_order', { ascending: true });

  if (error) throw error;
  return data as ServiceRow[];
}