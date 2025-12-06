import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { chatbotService } from '../services/api';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';
import { Plus, MessageSquare, Settings2, Activity, ArrowRight } from 'lucide-react';

export const ChatbotList: React.FC = () => {
  const { data: chatbots, isLoading } = useQuery({
    queryKey: ['chatbots'],
    queryFn: chatbotService.list
  });

  if (isLoading) return <div className="flex justify-center p-10"><span className="animate-spin text-primary">Loading...</span></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">My Chatbots</h1>
          <p className="text-gray-500 dark:text-slate-400">Manage and configure your AI assistants.</p>
        </div>
        <Link to="/chatbots/new">
          <Button><Plus size={18} className="mr-2" /> New Chatbot</Button>
        </Link>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
          {chatbots?.length === 0 ? (
            <div className="text-center py-20">
              <div className="mx-auto h-12 w-12 bg-blue-50 dark:bg-blue-900/30 text-primary rounded-full flex items-center justify-center mb-3">
                <MessageSquare size={24} />
              </div>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">No chatbots yet</h3>
              <p className="text-gray-500 dark:text-slate-400 mt-1 mb-6">Create your first AI assistant to get started.</p>
              <Link to="/chatbots/new"><Button>Create Chatbot</Button></Link>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-slate-800">
                {chatbots?.map((bot) => (
                    <div key={bot.id} className="p-6 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-800/50 transition-colors group">
                        <div className="flex items-center space-x-4">
                            <div className="h-12 w-12 rounded-lg flex items-center justify-center flex-shrink-0" style={{ backgroundColor: bot.widget_config.primary_color + '20', color: bot.widget_config.primary_color }}>
                                <MessageSquare size={24} />
                            </div>
                            <div>
                                <h3 className="text-lg font-semibold text-gray-900 dark:text-white group-hover:text-primary transition-colors">{bot.name}</h3>
                                <div className="flex items-center space-x-3 text-sm text-gray-500 dark:text-slate-400 mt-1">
                                    <span className={`inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${bot.is_active ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400' : 'bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-slate-400'}`}>
                                        {bot.is_active ? 'Active' : 'Inactive'}
                                    </span>
                                    <span className="flex items-center"><Settings2 size={12} className="mr-1"/> {bot.rag_config.mode}</span>
                                    <span className="flex items-center"><Activity size={12} className="mr-1"/> {bot.rag_config.top_k} docs</span>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center">
                            <Link to={`/chatbots/${bot.id}`}>
                                <Button variant="outline" className="group-hover:bg-primary group-hover:text-white group-hover:border-primary">
                                    Configure <ArrowRight size={16} className="ml-2" />
                                </Button>
                            </Link>
                        </div>
                    </div>
                ))}
            </div>
          )}
      </div>
    </div>
  );
};