
import React from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface OverviewProps {
  stats: {
    activeTasks: number;
    ongoingProjects: number;
  };
}

const data = [
  { name: 'Pzt', value: 8 }, { name: 'Sal', value: 12 }, { name: 'Çar', value: 10 },
  { name: 'Per', value: 16 }, { name: 'Cum', value: 11 }, { name: 'Cmt', value: 6 }, { name: 'Paz', value: 4 },
];

const Overview: React.FC<OverviewProps> = ({ stats }) => {
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col items-center text-center">
          <div className="text-5xl font-bold text-[#4A3728] mb-2 tracking-tighter">87%</div>
          <div className="font-bold text-xs text-[#8B5E3C] uppercase tracking-widest mb-1">Verimlilik</div>
          <p className="text-[10px] text-gray-400">Son 7 günlük tamamlama performansı</p>
        </div>
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col items-center text-center">
          <div className="text-5xl font-bold text-[#4A3728] mb-2 tracking-tighter">{stats.activeTasks}</div>
          <div className="font-bold text-xs text-[#8B5E3C] uppercase tracking-widest mb-1">Aktif Görev</div>
          <p className="text-[10px] text-gray-400">Takip edilen toplam yapılacaklar</p>
        </div>
        <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-gray-100 flex flex-col items-center text-center">
          <div className="text-5xl font-bold text-[#4A3728] mb-2 tracking-tighter">{stats.ongoingProjects}</div>
          <div className="font-bold text-xs text-[#8B5E3C] uppercase tracking-widest mb-1">Proje</div>
          <p className="text-[10px] text-gray-400">Yönetilen aktif portföy sayısı</p>
        </div>
      </div>

      <div className="bg-white p-10 rounded-[2.5rem] shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-[#4A3728] mb-8">Haftalık Üretkenlik Analizi</h3>
        <div className="h-[400px]">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data}>
              <defs>
                <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#8B5E3C" stopOpacity={0.15}/>
                  <stop offset="95%" stopColor="#8B5E3C" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f5f5f5" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#ccc', fontSize: 11}} dy={15} />
              <YAxis axisLine={false} tickLine={false} tick={{fill: '#ccc', fontSize: 11}} dx={-15} />
              <Tooltip contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 10px 25px rgba(0,0,0,0.05)', fontSize: '12px'}} />
              <Area type="monotone" dataKey="value" stroke="#8B5E3C" strokeWidth={4} fillOpacity={1} fill="url(#colorValue)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Overview;
