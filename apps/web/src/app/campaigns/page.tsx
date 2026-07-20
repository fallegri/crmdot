'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Plus, ExternalLink, BarChart3 } from 'lucide-react';

interface Campaign {
  id: string; name: string; channel: string | null; source: string | null;
  cost: number | null; isActive: boolean; startDate: string | null; endDate: string | null;
}

export default function CampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCampaigns = async () => {
      try {
        const api = (await import('@/lib/api')).default;
        const res = await api.get('/campaigns');
        setCampaigns(res.data.data || []);
      } catch (err) {
        console.error('Error loading campaigns:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchCampaigns();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>;

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-bold text-gray-800">Campañas</h1>
        <Link href="/campaigns/new" className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-medium hover:bg-indigo-700">
          <Plus size={16} /> Nueva campaña
        </Link>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {campaigns.map((c) => (
          <div key={c.id} className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between mb-3">
              <h3 className="font-semibold text-gray-800">{c.name}</h3>
              <span className={`px-2 py-1 text-xs font-medium rounded-full ${c.isActive ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-500'}`}>
                {c.isActive ? 'Activa' : 'Inactiva'}
              </span>
            </div>
            <div className="space-y-2 text-sm text-gray-600">
              <p>Canal: {c.channel || '-'}</p>
              <p>Fuente: {c.source || '-'}</p>
              <p>Costo: ${(c.cost || 0).toLocaleString()}</p>
              {c.startDate && <p>Inicio: {new Date(c.startDate).toLocaleDateString()}</p>}
            </div>
            <div className="mt-4 flex gap-2">
              <Link href={`/campaigns/${c.id}`} className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800">
                <ExternalLink size={14} /> Ver
              </Link>
              <Link href={`/campaigns/${c.id}/metrics`} className="flex items-center gap-1 text-xs text-indigo-600 hover:text-indigo-800">
                <BarChart3 size={14} /> Métricas
              </Link>
            </div>
          </div>
        ))}
        {campaigns.length === 0 && (
          <div className="col-span-full text-center py-12 text-gray-400">No hay campañas aún</div>
        )}
      </div>
    </div>
  );
}
