import React, { useState, useEffect } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { settingsService } from '../services/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Key, ShieldCheck, Save } from 'lucide-react';

export const Settings: React.FC = () => {
  const [keys, setKeys] = useState({ openai_api_key: '', llama_cloud_key: '' });

  const { data: settings, isLoading } = useQuery({
    queryKey: ['settings'],
    queryFn: settingsService.get
  });

  useEffect(() => {
    if (settings) {
        setKeys(settings);
    }
  }, [settings]);

  const mutation = useMutation({
    mutationFn: settingsService.update,
    onSuccess: () => alert("API Keys updated successfully.")
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setKeys(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  if (isLoading) return <div className="dark:text-white">Loading settings...</div>;

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Tenant Settings</h1>
        <p className="text-gray-500 dark:text-slate-400">Manage global API keys and integrations.</p>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-slate-800 bg-gray-50 dark:bg-slate-800/50">
            <div className="flex items-center text-gray-900 dark:text-white font-semibold">
                <Key className="mr-2" size={20} />
                API Configuration
            </div>
            <p className="text-sm text-gray-500 dark:text-slate-400 mt-1">These keys are used across all chatbots in your organization.</p>
        </div>
        
        <div className="p-6 space-y-6">
            <div>
                <Input 
                    name="openai_api_key" 
                    label="OpenAI API Key" 
                    type="password"
                    value={keys.openai_api_key} 
                    onChange={handleChange}
                    placeholder="sk-..."
                />
                <p className="text-xs text-gray-500 dark:text-slate-500 mt-2 flex items-center">
                    <ShieldCheck size={12} className="mr-1 text-green-600"/> 
                    Used for LLM generation (GPT-4o, GPT-3.5)
                </p>
            </div>

            <div>
                <Input 
                    name="llama_cloud_key" 
                    label="LlamaCloud API Key" 
                    type="password"
                    value={keys.llama_cloud_key} 
                    onChange={handleChange}
                    placeholder="llx-..."
                />
                <p className="text-xs text-gray-500 dark:text-slate-500 mt-2 flex items-center">
                    <ShieldCheck size={12} className="mr-1 text-green-600"/> 
                    Used for LlamaParse (Document Ingestion)
                </p>
            </div>

            <div className="pt-4 border-t border-gray-100 dark:border-slate-800">
                <Button onClick={() => mutation.mutate(keys)} isLoading={mutation.isPending}>
                    <Save size={18} className="mr-2"/> Save Changes
                </Button>
            </div>
        </div>
      </div>
    </div>
  );
};