import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { statsService } from '../services/api';
import { Activity, MessageSquare, Cloud, DollarSign } from 'lucide-react';

const StatCard = ({ title, value, subtext, icon: Icon, color }: any) => (
  <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm flex items-center space-x-4">
    <div className={`p-4 rounded-lg ${color}`}>
      <Icon size={24} className="text-white" />
    </div>
    <div>
      <p className="text-sm text-gray-500 dark:text-slate-400 font-medium">{title}</p>
      <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{value}</h3>
      <p className="text-xs text-gray-400 dark:text-slate-500 mt-1">{subtext}</p>
    </div>
  </div>
);

export const Overview: React.FC = () => {
  const { data: stats, isLoading } = useQuery({
    queryKey: ['stats'],
    queryFn: statsService.getOverview
  });

  if (isLoading) return <div className="flex justify-center p-10 dark:text-white">Loading Dashboard...</div>;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard Overview</h1>
        <p className="text-gray-500 dark:text-slate-400">Real-time metrics for your AI infrastructure.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <StatCard 
          title="Total Chatbot Traffic" 
          value={stats?.chatbot_traffic.toLocaleString()} 
          subtext="Total messages processed"
          icon={MessageSquare}
          color="bg-blue-500"
        />
        <StatCard 
          title="OpenAI Usage" 
          value={`$${stats?.openai_usage}`} 
          subtext="Current billing cycle cost"
          icon={DollarSign}
          color="bg-green-500"
        />
        <StatCard 
          title="LlamaCloud Ops" 
          value={stats?.llama_cloud_ops.toLocaleString()} 
          subtext="Parsing & indexing operations"
          icon={Cloud}
          color="bg-purple-500"
        />
      </div>

      {/* Activity Chart Area (Mock Visual) */}
      <div className="bg-white dark:bg-slate-900 p-6 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-6 flex items-center">
            <Activity className="mr-2 text-gray-400" size={20}/> 
            Traffic History (Last 7 Days)
        </h3>
        <div className="h-64 flex items-end justify-between px-4 space-x-2">
            {stats?.history.map((item, idx) => {
                const height = `${(item.value / 300) * 100}%`;
                return (
                    <div key={idx} className="flex flex-col items-center flex-1 group">
                        <div 
                            className="w-full bg-blue-100 dark:bg-blue-900/40 rounded-t-sm group-hover:bg-blue-200 dark:group-hover:bg-blue-800 transition-all relative" 
                            style={{ height }}
                        >
                            <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity z-10">
                                {item.value}
                            </div>
                        </div>
                        <span className="text-xs text-gray-500 dark:text-slate-500 mt-2 font-medium">{item.date}</span>
                    </div>
                );
            })}
        </div>
      </div>
    </div>
  );
};