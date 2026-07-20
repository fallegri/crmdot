'use client';

import { useEffect, useState } from 'react';
import { TrendingUp, Users, DollarSign, Target } from 'lucide-react';

interface DashboardData {
  pipeline: { stage: string; count: number; totalValue: number }[];
  forecast: { stage: string; weightedValue: number }[];
  sources: { source: string; count: number }[];
}

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const api = (await import('@/lib/api')).default;
        const [pipelineRes, forecastRes, sourcesRes] = await Promise.all([
          api.get('/dashboard/pipeline'),
          api.get('/dashboard/forecast'),
          api.get('/dashboard/sources'),
        ]);
        setData({ pipeline: pipelineRes.data, forecast: forecastRes.data, sources: sourcesRes.data });
      } catch (err) {
        console.error('Error loading dashboard:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="flex items-center justify-center h-64"><div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600" /></div>;

  const totalLeads = data?.pipeline.reduce((s, p) => s + p.count, 0) || 0;
  const totalValue = data?.pipeline.reduce((s, p) => s + p.totalValue, 0) || 0;
  const weightedForecast = data?.forecast.reduce((s, f) => s + f.weightedValue, 0) || 0;

  const cards = [
    { label: 'Total Leads', value: totalLeads, icon: Users, color: 'bg-blue-500' },
    { label: 'Pipeline Value', value: `$${(totalValue / 1000).toFixed(0)}k`, icon: DollarSign, color: 'bg-green-500' },
    { label: 'Forecast', value: `$${(weightedForecast / 1000).toFixed(0)}k`, icon: TrendingUp, color: 'bg-purple-500' },
    { label: 'Stages', value: data?.pipeline.length || 0, icon: Target, color: 'bg-orange-500' },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold text-gray-800 mb-6">Dashboard</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="bg-white rounded-xl p-6 shadow-sm border">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-500">{card.label}</p>
                  <p className="text-2xl font-bold mt-1">{card.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${card.color}`}>
                  <Icon size={20} className="text-white" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h2 className="text-lg font-semibold mb-4">Pipeline por etapa</h2>
          <div className="space-y-3">
            {data?.pipeline.map((p) => {
              const maxCount = Math.max(...data.pipeline.map((x) => x.count));
              return (
                <div key={p.stage}>
                  <div className="flex justify-between text-sm mb-1">
                    <span>{p.stage}</span>
                    <span className="font-medium">{p.count} leads</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-indigo-500 rounded-full transition-all" style={{ width: `${maxCount > 0 ? (p.count / maxCount * 100) : 0}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white rounded-xl p-6 shadow-sm border">
          <h2 className="text-lg font-semibold mb-4">Fuentes de leads</h2>
          <div className="space-y-3">
            {data?.sources.map((s) => (
              <div key={s.source} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <span className="text-sm font-medium">{s.source}</span>
                <span className="text-sm text-gray-600">{s.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
