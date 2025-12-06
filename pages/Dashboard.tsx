import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { chatbotService } from '../services/api';
import { Button } from '../components/ui/Button';
import { Link } from 'react-router-dom';
import { Plus, MessageSquare, Settings2, Activity } from 'lucide-react';

export const Dashboard: React.FC = () => {
  const { data: chatbots, isLoading, error } = useQuery({
    queryKey: ['chatbots'],
    queryFn: chatbotService.list
  });

  if (isLoading) return <div className="flex justify-center p-10"><span className="animate-spin text-primary">Loading...</span></div>;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Your Chatbots</h1>
          <p className="text-gray-500">Manage your AI assistants and knowledge bases.</p>
        </div>
        <Link to="/chatbots/new">
          <Button><Plus size={18} className="mr-2" /> New Chatbot</Button>
        </Link>
      </div>

      {chatbots?.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-lg border border-dashed border-gray-300">
          <div className="mx-auto h-12 w-12 bg-blue-50 text-primary rounded-full flex items-center justify-center mb-3">
            <MessageSquare size={24} />
          </div>
          <h3 className="text-lg font-medium text-gray-900">No chatbots yet</h3>
          <p className="text-gray-500 mt-1 mb-6">Create your first AI assistant to get started.</p>
          <Link to="/chatbots/new"><Button>Create Chatbot</Button></Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {chatbots?.map((bot) => (
            <div key={bot.id} className="bg-white rounded-lg border border-gray-200 shadow-sm hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex justify-between items-start mb-4">
                   <div className="h-10 w-10 rounded-lg flex items-center justify-center" style={{ backgroundColor: bot.widget_config.primary_color + '20', color: bot.widget_config.primary_color }}>
                      <MessageSquare size={20} />
                   </div>
                   <span className={`px-2 py-1 rounded-full text-xs font-medium ${bot.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {bot.is_active ? 'Active' : 'Inactive'}
                   </span>
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-1">{bot.name}</h3>
                <p className="text-sm text-gray-500 line-clamp-2">{bot.widget_config.welcome_message}</p>
                
                <div className="mt-6 flex items-center text-sm text-gray-500 space-x-4">
                  <div className="flex items-center"><Settings2 size={14} className="mr-1"/> {bot.rag_config.mode}</div>
                  <div className="flex items-center"><Activity size={14} className="mr-1"/> {bot.rag_config.top_k} docs</div>
                </div>
              </div>
              <div className="bg-gray-50 px-6 py-3 border-t border-gray-200 rounded-b-lg flex justify-end">
                <Link to={`/chatbots/${bot.id}`}>
                   <Button variant="outline" size="sm">Manage & Train</Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};