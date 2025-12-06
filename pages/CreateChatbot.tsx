import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useMutation } from '@tanstack/react-query';
import { chatbotService } from '../services/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { RagMode, ChunkingStrategy, CreateChatbotPayload } from '../types';
import { Bot, ArrowLeft, Cpu, Paintbrush } from 'lucide-react';

export const CreateChatbot: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<CreateChatbotPayload>({
    name: '',
    rag_config: {
      mode: RagMode.HYBRID,
      chunking_strategy: ChunkingStrategy.SEMANTIC,
      top_k: 5,
      temperature: 0.1
    },
    widget_config: {
      title: 'Help Assistant',
      primary_color: '#2563eb',
      welcome_message: 'Hi! How can I help you today?'
    }
  });

  const createMutation = useMutation({
    mutationFn: chatbotService.create,
    onSuccess: (data) => {
      navigate(`/chatbots/${data.id}`);
    },
    onError: () => {
      alert("Failed to create chatbot");
    }
  });

  const handleRootChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, name: e.target.value }));
  };

  const handleDeepChange = (section: 'rag_config' | 'widget_config', field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-6 flex items-center space-x-4">
        <Button variant="ghost" size="sm" onClick={() => navigate(-1)}>
          <ArrowLeft size={16} className="mr-2"/> Back
        </Button>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Create New Chatbot</h1>
      </div>

      <div className="space-y-6">
        {/* Core Info */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-lg border border-gray-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center mb-4 text-primary">
            <Bot size={24} className="mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">General Information</h3>
          </div>
          <div className="space-y-4">
            <Input 
              label="Chatbot Name" 
              placeholder="e.g. Legal Copilot" 
              value={formData.name} 
              onChange={handleRootChange} 
            />
          </div>
        </div>

        {/* Brain Config */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-lg border border-gray-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center mb-4 text-purple-600 dark:text-purple-400">
            <Cpu size={24} className="mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Intelligence (RAG)</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Retrieval Mode</label>
              <select 
                className="w-full border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white rounded-md shadow-sm p-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                value={formData.rag_config.mode}
                onChange={(e) => handleDeepChange('rag_config', 'mode', e.target.value)}
              >
                {Object.values(RagMode).map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Chunking Strategy</label>
              <select 
                className="w-full border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white rounded-md shadow-sm p-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none"
                value={formData.rag_config.chunking_strategy}
                onChange={(e) => handleDeepChange('rag_config', 'chunking_strategy', e.target.value)}
              >
                {Object.values(ChunkingStrategy).map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <Input 
              label="Top K Sources" 
              type="number" 
              value={formData.rag_config.top_k} 
              onChange={(e) => handleDeepChange('rag_config', 'top_k', parseInt(e.target.value))} 
            />
            <Input 
              label="Temperature (Creativity)" 
              type="number" 
              step="0.1" 
              min="0" max="1"
              value={formData.rag_config.temperature} 
              onChange={(e) => handleDeepChange('rag_config', 'temperature', parseFloat(e.target.value))} 
            />
          </div>
        </div>

        {/* Appearance */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-lg border border-gray-200 dark:border-slate-800 shadow-sm">
          <div className="flex items-center mb-4 text-teal-600 dark:text-teal-400">
            <Paintbrush size={24} className="mr-2" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">Widget Appearance</h3>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
             <Input 
              label="Widget Title" 
              value={formData.widget_config.title} 
              onChange={(e) => handleDeepChange('widget_config', 'title', e.target.value)} 
            />
             <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Brand Color</label>
                <div className="flex items-center space-x-3">
                  <input 
                    type="color" 
                    className="h-9 w-12 rounded cursor-pointer border border-gray-300 dark:border-slate-700"
                    value={formData.widget_config.primary_color}
                    onChange={(e) => handleDeepChange('widget_config', 'primary_color', e.target.value)}
                  />
                  <span className="text-sm text-gray-500 dark:text-slate-400">{formData.widget_config.primary_color}</span>
                </div>
            </div>
            <div className="md:col-span-2">
                <Input 
                  label="Welcome Message" 
                  value={formData.widget_config.welcome_message} 
                  onChange={(e) => handleDeepChange('widget_config', 'welcome_message', e.target.value)} 
                />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 pb-8">
          <Button 
            size="lg" 
            onClick={() => createMutation.mutate(formData)} 
            isLoading={createMutation.isPending}
            disabled={!formData.name}
          >
            Create Chatbot
          </Button>
        </div>
      </div>
    </div>
  );
};