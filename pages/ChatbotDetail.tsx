import React, { useState, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { chatbotService, documentService, conversationService, evaluationService } from '../services/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { RagMode, ChunkingStrategy, ChatMessage } from '../types';
import { Save, Upload, FileText, Send, User, Bot, CheckCircle, AlertCircle, Loader2, BarChart3, Play, Trash2, AlertTriangle, X, Lock, Info, Sliders, Database } from 'lucide-react';

const Tabs = ({ active, onChange }: { active: string, onChange: (v: string) => void }) => (
  <div className="flex space-x-1 bg-gray-100 dark:bg-slate-800 p-1 rounded-lg mb-6 w-fit overflow-x-auto max-w-full">
    {['Configuration', 'Knowledge Base', 'Playground', 'DeepEval Evaluation'].map((tab) => (
      <button
        key={tab}
        onClick={() => onChange(tab)}
        className={`px-4 py-2 rounded-md text-sm font-medium transition-all whitespace-nowrap ${
          active === tab 
            ? 'bg-white dark:bg-slate-700 text-primary dark:text-white shadow-sm' 
            : 'text-gray-500 dark:text-slate-400 hover:text-gray-700 dark:hover:text-slate-200'
        }`}
      >
        {tab}
      </button>
    ))}
  </div>
);

export const ChatbotDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [activeTab, setActiveTab] = useState('Configuration');

  // Fetch Chatbot Details
  const { data: chatbot, isLoading } = useQuery({
    queryKey: ['chatbot', id],
    queryFn: async () => {
        const bots = await chatbotService.list();
        return bots.find(b => b.id === id);
    },
    enabled: !!id
  });

  if (isLoading) return <div className="dark:text-white flex justify-center p-10"><Loader2 className="animate-spin mr-2"/> Loading...</div>;
  if (!chatbot) return <div className="dark:text-white">Chatbot not found</div>;

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{chatbot.name}</h1>
        <p className="text-gray-500 dark:text-slate-400">ID: {chatbot.public_id}</p>
      </div>

      <Tabs active={activeTab} onChange={setActiveTab} />

      <div className="animate-in fade-in duration-300">
        {activeTab === 'Configuration' && <ConfigTab chatbot={chatbot} />}
        {activeTab === 'Knowledge Base' && <KnowledgeTab chatbotId={chatbot.id} ragConfig={chatbot.rag_config} />}
        {activeTab === 'Playground' && <PlaygroundTab chatbot={chatbot} />}
        {activeTab === 'DeepEval Evaluation' && <EvaluationTab chatbotId={chatbot.id} />}
      </div>
    </div>
  );
};

// --- Sub-Components ---

const ConfigTab = ({ chatbot }: { chatbot: any }) => {
  const [formData, setFormData] = useState(chatbot);
  
  // Check if documents exist to determine if settings should be locked
  const { data: documents } = useQuery({
    queryKey: ['documents', chatbot.id],
    queryFn: () => documentService.list(chatbot.id)
  });
  
  const hasDocuments = documents && documents.length > 0;

  const handleChange = (section: string, field: string, value: any) => {
    setFormData((prev: any) => ({
      ...prev,
      [section]: { ...prev[section], [field]: value }
    }));
  };

  const handleRootChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setFormData((prev: any) => ({ ...prev, name: e.target.value }));
  };

  const saveMutation = useMutation({
    mutationFn: () => chatbotService.update(chatbot.id, formData),
    onSuccess: () => alert('Saved successfully!')
  });

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
      {/* General & Widget Settings */}
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-lg border border-gray-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">General & Appearance</h3>
          <div className="space-y-4">
            <Input label="Chatbot Name" value={formData.name} onChange={handleRootChange} />
            <Input 
              label="Widget Title" 
              value={formData.widget_config.title} 
              onChange={(e) => handleChange('widget_config', 'title', e.target.value)} 
            />
            <Input 
              label="Welcome Message" 
              value={formData.widget_config.welcome_message} 
              onChange={(e) => handleChange('widget_config', 'welcome_message', e.target.value)} 
            />
             <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Primary Color</label>
                <div className="flex items-center space-x-3">
                  <input 
                    type="color" 
                    className="h-9 w-12 rounded cursor-pointer border border-gray-300 dark:border-slate-700"
                    value={formData.widget_config.primary_color}
                    onChange={(e) => handleChange('widget_config', 'primary_color', e.target.value)}
                  />
                  <span className="text-sm text-gray-500 dark:text-slate-400">{formData.widget_config.primary_color}</span>
                </div>
            </div>
          </div>
        </div>
      </div>

      {/* RAG Settings */}
      <div className="space-y-6">
        <div className="bg-white dark:bg-slate-900 p-6 rounded-lg border border-gray-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-lg font-semibold mb-6 text-gray-900 dark:text-white">RAG Configuration</h3>
          
          {hasDocuments && (
              <div className="mb-6 p-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-900/50 rounded-md flex items-start gap-3">
                  <Lock className="text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" size={20} />
                  <div className="text-sm text-amber-900 dark:text-amber-200">
                      <p className="font-semibold mb-1">Core Indexing Strategies are Locked</p>
                      <p className="opacity-90">Retrieval Mode and Chunking Strategy are bound to your ingested documents. To modify these core settings, you must delete all documents from the Knowledge Base first.</p>
                  </div>
              </div>
          )}

          <div className="space-y-6">
             {/* Core Strategy Section */}
             <div className={`p-5 rounded-lg border transition-colors ${hasDocuments ? 'bg-gray-100 border-gray-200 dark:bg-slate-800/50 dark:border-slate-700' : 'bg-white border-blue-200 dark:bg-slate-900 dark:border-blue-900/30 ring-1 ring-blue-100 dark:ring-blue-900/20'}`}>
                <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center text-gray-900 dark:text-white font-medium">
                        {hasDocuments ? <Lock size={16} className="mr-2 text-gray-500"/> : <Database size={16} className="mr-2 text-primary"/>}
                        Core Indexing Strategy
                    </div>
                    {hasDocuments && <span className="text-xs font-semibold bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-slate-300 px-2 py-1 rounded">LOCKED</span>}
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className={hasDocuments ? 'opacity-70 pointer-events-none' : ''}>
                      <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">
                          Retrieval Mode
                      </label>
                      <select 
                        className={`w-full border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white rounded-md shadow-sm p-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none ${hasDocuments ? 'bg-gray-100 dark:bg-slate-800 cursor-not-allowed' : ''}`}
                        value={formData.rag_config.mode}
                        onChange={(e) => handleChange('rag_config', 'mode', e.target.value)}
                        disabled={hasDocuments}
                      >
                        {Object.values(RagMode).map(m => <option key={m} value={m}>{m}</option>)}
                      </select>
                    </div>
                    <div className={hasDocuments ? 'opacity-70 pointer-events-none' : ''}>
                      <label className="block text-sm font-medium text-gray-700 dark:text-slate-300 mb-1">Chunking Strategy</label>
                      <select 
                        className={`w-full border border-gray-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-gray-900 dark:text-white rounded-md shadow-sm p-2 text-sm focus:ring-2 focus:ring-primary focus:outline-none ${hasDocuments ? 'bg-gray-100 dark:bg-slate-800 cursor-not-allowed' : ''}`}
                        value={formData.rag_config.chunking_strategy}
                        onChange={(e) => handleChange('rag_config', 'chunking_strategy', e.target.value)}
                        disabled={hasDocuments}
                      >
                        {Object.values(ChunkingStrategy).map(m => <option key={m} value={m}>{m}</option>)}
                      </select>
                    </div>
                </div>
                {!hasDocuments && <p className="text-xs text-gray-500 mt-3 dark:text-slate-400">* These settings will be locked once the first document is uploaded.</p>}
             </div>

             {/* Runtime Parameters Section */}
             <div className="p-5 rounded-lg border border-gray-200 dark:border-slate-800 bg-white dark:bg-slate-900/50">
                <div className="flex items-center mb-4 text-gray-900 dark:text-white font-medium">
                    <Sliders size={16} className="mr-2 text-blue-600 dark:text-blue-400"/>
                    Inference Parameters
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input 
                      label="Top K (Sources)" 
                      type="number" 
                      value={formData.rag_config.top_k} 
                      onChange={(e) => handleChange('rag_config', 'top_k', parseInt(e.target.value))} 
                    />
                    <Input 
                      label="Temperature" 
                      type="number" 
                      step="0.1" 
                      min="0" max="1"
                      value={formData.rag_config.temperature} 
                      onChange={(e) => handleChange('rag_config', 'temperature', parseFloat(e.target.value))} 
                    />
                </div>
             </div>
          </div>
        </div>

        <div className="flex justify-end">
          <Button onClick={() => saveMutation.mutate()} isLoading={saveMutation.isPending}>
            <Save size={18} className="mr-2" /> Save Configuration
          </Button>
        </div>
      </div>
    </div>
  );
};

const KnowledgeTab = ({ chatbotId, ragConfig }: { chatbotId: string, ragConfig: any }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const queryClient = useQueryClient();
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [showUploadConfirm, setShowUploadConfirm] = useState(false);
  
  // State for Delete Confirmation Modal
  const [docToDelete, setDocToDelete] = useState<any | null>(null);

  const { data: documents, isLoading } = useQuery({
    queryKey: ['documents', chatbotId],
    queryFn: () => documentService.list(chatbotId)
  });

  const ingestMutation = useMutation({
    mutationFn: (file: File) => documentService.ingest(file, chatbotId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['documents', chatbotId] });
      alert('File uploaded and processing started.');
      setSelectedFile(null);
      setShowUploadConfirm(false);
    }
  });

  const deleteMutation = useMutation({
    mutationFn: (docId: string) => documentService.delete(docId),
    onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: ['documents', chatbotId] });
        setDocToDelete(null);
    }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFile(e.target.files[0]);
      setShowUploadConfirm(true);
      // Reset the input value so the same file can be selected again if cancelled
      e.target.value = ''; 
    }
  };

  const proceedUpload = () => {
    if (selectedFile) {
        ingestMutation.mutate(selectedFile);
    }
  };

  return (
    <div className="space-y-6">
        {/* Upload Confirmation Modal */}
        {showUploadConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl max-w-md w-full p-6 border border-gray-200 dark:border-slate-800 animate-in fade-in zoom-in duration-200">
                    <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center text-amber-500">
                            <AlertTriangle size={24} className="mr-2" />
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">Confirm Ingestion Settings</h3>
                        </div>
                        <button onClick={() => setShowUploadConfirm(false)} className="text-gray-400 hover:text-gray-500 dark:hover:text-slate-300">
                            <X size={20} />
                        </button>
                    </div>
                    
                    <div className="mb-6 space-y-3">
                        <p className="text-sm text-gray-600 dark:text-slate-300">
                            You are about to ingest <strong>{selectedFile?.name}</strong>.
                        </p>
                        <div className="bg-amber-50 dark:bg-amber-900/20 p-3 rounded-md border border-amber-100 dark:border-amber-900/50">
                            <p className="text-xs text-amber-800 dark:text-amber-200 font-medium">
                                Important:
                            </p>
                            <p className="text-xs text-amber-700 dark:text-amber-300 mt-1">
                                The current <strong>Chunking Strategy ({ragConfig?.chunking_strategy})</strong> and <strong>Retrieval Mode ({ragConfig?.mode})</strong> will be permanently locked for this chatbot once this file is ingested.
                            </p>
                        </div>
                    </div>

                    <div className="flex justify-end space-x-3">
                        <Button variant="outline" onClick={() => { setShowUploadConfirm(false); setSelectedFile(null); }}>
                            Cancel
                        </Button>
                        <Button onClick={proceedUpload} isLoading={ingestMutation.isPending}>
                            Confirm & Upload
                        </Button>
                    </div>
                </div>
            </div>
        )}

        {/* Delete Confirmation Modal */}
        {docToDelete && (
         <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white dark:bg-slate-900 rounded-lg shadow-xl max-w-md w-full p-6 border border-gray-200 dark:border-slate-800 animate-in fade-in zoom-in duration-200">
               <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center text-red-600">
                      <Trash2 size={24} className="mr-2" />
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white">Delete Document?</h3>
                  </div>
                  <button onClick={() => setDocToDelete(null)} className="text-gray-400 hover:text-gray-500 dark:hover:text-slate-300"><X size={20}/></button>
               </div>
               
               <p className="text-gray-600 dark:text-slate-300 mb-4">
                  Are you sure you want to delete <strong>{docToDelete.name}</strong>?
               </p>

               <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-md border border-red-100 dark:border-red-900/50 mb-6">
                  <div className="flex items-start">
                     <AlertTriangle className="text-red-600 dark:text-red-400 mt-0.5 mr-2 shrink-0" size={16} />
                     <div className="text-xs text-red-800 dark:text-red-200">
                        <p className="font-semibold mb-1">Warning:</p>
                        <ul className="list-disc pl-4 space-y-1 opacity-90">
                            <li>File will be permanently removed from Cloud Storage.</li>
                            <li>All related embeddings will be deleted from Vector Storage.</li>
                            <li className="font-semibold">Re-indexing this file later will incur new OpenAI embedding costs.</li>
                        </ul>
                     </div>
                  </div>
               </div>

               <div className="flex justify-end space-x-3">
                  <Button variant="ghost" onClick={() => setDocToDelete(null)}>Cancel</Button>
                  <Button variant="destructive" onClick={() => deleteMutation.mutate(docToDelete.id)} isLoading={deleteMutation.isPending}>
                    Delete Permanently
                  </Button>
               </div>
            </div>
         </div>
       )}

      <div className="bg-white dark:bg-slate-900 p-8 border-2 border-dashed border-gray-300 dark:border-slate-700 rounded-lg text-center hover:border-primary dark:hover:border-primary transition-colors">
        <div className="mx-auto h-12 w-12 text-gray-400 dark:text-slate-500 mb-3">
          <Upload size={48} />
        </div>
        <h3 className="text-lg font-medium text-gray-900 dark:text-white">Upload Knowledge</h3>
        <p className="text-gray-500 dark:text-slate-400 mb-4">Drag and drop PDF, TXT, or DOCX files here</p>
        <input 
            type="file" 
            ref={fileInputRef}
            className="hidden" 
            onChange={handleFileChange}
            accept=".pdf,.txt,.docx,.md"
        />
        <Button onClick={() => fileInputRef.current?.click()} isLoading={ingestMutation.isPending}>
            Select File
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100 dark:border-slate-800 font-medium text-gray-900 dark:text-white flex justify-between items-center">
            <span>Documents ({documents?.length || 0})</span>
        </div>
        <ul className="divide-y divide-gray-100 dark:divide-slate-800">
          {isLoading && <li className="p-6 text-center text-gray-500">Loading documents...</li>}
          {documents?.map((doc) => (
            <li key={doc.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-slate-800/50">
              <div className="flex items-center space-x-3">
                <div className="bg-blue-50 dark:bg-blue-900/20 p-2 rounded text-blue-600 dark:text-blue-400">
                  <FileText size={20} />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900 dark:text-white">{doc.name}</p>
                  <p className="text-xs text-gray-500 dark:text-slate-500">{new Date(doc.created_at).toLocaleDateString()}</p>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium
                  ${doc.status === 'indexed' ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : ''}
                  ${doc.status === 'processing' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400' : ''}
                  ${doc.status === 'error' ? 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400' : ''}
                `}>
                  {doc.status.charAt(0).toUpperCase() + doc.status.slice(1)}
                </span>
                <button 
                    onClick={() => setDocToDelete(doc)}
                    className="text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                >
                    <Trash2 size={18} />
                </button>
              </div>
            </li>
          ))}
          {documents?.length === 0 && !isLoading && (
              <li className="p-8 text-center text-gray-500 dark:text-slate-500">No documents uploaded yet.</li>
          )}
        </ul>
      </div>
    </div>
  );
};

const PlaygroundTab = ({ chatbot }: { chatbot: any }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'assistant', content: chatbot.widget_config.welcome_message }
  ]);
  const [input, setInput] = useState('');
  const [lastSources, setLastSources] = useState<any[]>([]);

  const chatMutation = useMutation({
    mutationFn: (msgs: ChatMessage[]) => conversationService.chat(chatbot.public_id, msgs),
    onSuccess: (data) => {
      setMessages(prev => [...prev, { role: 'assistant', content: data.response }]);
      setLastSources(data.source_nodes);
    },
    onError: () => {
        setMessages(prev => [...prev, { role: 'assistant', content: "Sorry, I encountered an error processing your request." }]);
    }
  });

  const handleSend = () => {
    if (!input.trim()) return;
    const newHistory: ChatMessage[] = [...messages, { role: 'user', content: input }];
    setMessages(newHistory);
    setInput('');
    chatMutation.mutate(newHistory);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[600px]">
      {/* Chat Window */}
      <div className="lg:col-span-2 flex flex-col bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`flex max-w-[80%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
                <div className={`flex-shrink-0 h-8 w-8 rounded-full flex items-center justify-center mx-2 ${msg.role === 'user' ? 'bg-gray-200 dark:bg-slate-700 text-gray-600 dark:text-slate-300' : 'bg-primary text-white'}`}>
                  {msg.role === 'user' ? <User size={16} /> : <Bot size={16} />}
                </div>
                <div className={`p-3 rounded-lg text-sm ${
                  msg.role === 'user' 
                    ? 'bg-primary text-white' 
                    : 'bg-gray-100 dark:bg-slate-800 text-gray-900 dark:text-slate-100'
                }`}>
                  {msg.content}
                </div>
              </div>
            </div>
          ))}
          {chatMutation.isPending && (
             <div className="flex justify-start">
                 <div className="flex max-w-[80%] flex-row">
                    <div className="flex-shrink-0 h-8 w-8 rounded-full bg-primary text-white flex items-center justify-center mx-2">
                        <Bot size={16} />
                    </div>
                    <div className="bg-gray-100 dark:bg-slate-800 p-3 rounded-lg text-sm flex items-center text-gray-500 dark:text-slate-400">
                        <Loader2 className="animate-spin mr-2 h-4 w-4" /> Thinking...
                    </div>
                 </div>
             </div>
          )}
        </div>
        <div className="p-4 bg-gray-50 dark:bg-slate-800/50 border-t border-gray-200 dark:border-slate-800 flex gap-2">
          <Input 
            value={input} 
            onChange={(e) => setInput(e.target.value)} 
            placeholder="Type your message..." 
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            className="flex-1"
          />
          <Button onClick={handleSend} disabled={chatMutation.isPending || !input.trim()}>
            <Send size={18} />
          </Button>
        </div>
      </div>

      {/* Sources / Debug Panel */}
      <div className="bg-white dark:bg-slate-900 rounded-xl border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden flex flex-col">
        <div className="p-4 border-b border-gray-100 dark:border-slate-800 font-semibold text-gray-900 dark:text-white bg-gray-50 dark:bg-slate-800/50">
            Retrieval Context
        </div>
        <div className="p-4 flex-1 overflow-y-auto space-y-4">
            {lastSources.length > 0 ? (
                lastSources.map((source, i) => (
                    <div key={i} className="text-xs bg-gray-50 dark:bg-slate-800 border border-gray-200 dark:border-slate-700 rounded p-3">
                        <div className="flex justify-between mb-1 text-gray-500 dark:text-slate-400 font-medium">
                            <span>Node ID: {source.node_id.substr(0,8)}...</span>
                            <span>Score: {(source.score * 100).toFixed(1)}%</span>
                        </div>
                        <p className="text-gray-700 dark:text-slate-300 italic line-clamp-4">"{source.text}"</p>
                    </div>
                ))
            ) : (
                <div className="text-center text-gray-400 dark:text-slate-500 text-sm mt-10">
                    <FileText size={32} className="mx-auto mb-2 opacity-50"/>
                    <p>No citations for the last response.</p>
                </div>
            )}
        </div>
      </div>
    </div>
  );
};

const EvaluationTab = ({ chatbotId }: { chatbotId: string }) => {
    const queryClient = useQueryClient();
    const { data: metrics, isLoading } = useQuery({
        queryKey: ['evaluations', chatbotId],
        queryFn: () => evaluationService.list(chatbotId)
    });

    const runEvalMutation = useMutation({
        mutationFn: () => evaluationService.run(chatbotId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['evaluations', chatbotId] });
            alert('Evaluation started! New metrics will appear shortly.');
        }
    });

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg border border-blue-100 dark:border-blue-900/50">
                <div>
                    <h3 className="font-semibold text-blue-900 dark:text-blue-100">DeepEval Assessment</h3>
                    <p className="text-sm text-blue-700 dark:text-blue-300">Run automated evaluation on your chat history to measure faithfulness and relevance using DeepEval framework.</p>
                </div>
                <Button onClick={() => runEvalMutation.mutate()} isLoading={runEvalMutation.isPending}>
                    <Play size={16} className="mr-2"/> Run Eval
                </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-gray-200 dark:border-slate-800 shadow-sm text-center">
                    <div className="text-gray-500 dark:text-slate-400 text-sm mb-1">Avg Faithfulness</div>
                    <div className="text-2xl font-bold text-green-600 dark:text-green-400">0.92</div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-gray-200 dark:border-slate-800 shadow-sm text-center">
                    <div className="text-gray-500 dark:text-slate-400 text-sm mb-1">Avg Answer Relevance</div>
                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">0.88</div>
                </div>
                <div className="bg-white dark:bg-slate-900 p-4 rounded-lg border border-gray-200 dark:border-slate-800 shadow-sm text-center">
                    <div className="text-gray-500 dark:text-slate-400 text-sm mb-1">Avg Context Recall</div>
                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">0.85</div>
                </div>
            </div>

            <div className="bg-white dark:bg-slate-900 rounded-lg border border-gray-200 dark:border-slate-800 shadow-sm overflow-hidden">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-slate-800">
                    <thead className="bg-gray-50 dark:bg-slate-800">
                        <tr>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">Query & Answer</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">Faithfulness</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">Relevance</th>
                            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-slate-400 uppercase tracking-wider">Date</th>
                        </tr>
                    </thead>
                    <tbody className="bg-white dark:bg-slate-900 divide-y divide-gray-200 dark:divide-slate-800">
                        {isLoading && <tr><td colSpan={4} className="px-6 py-4 text-center">Loading metrics...</td></tr>}
                        {metrics?.map((m) => (
                            <tr key={m.id} className="hover:bg-gray-50 dark:hover:bg-slate-800/50">
                                <td className="px-6 py-4">
                                    <div className="text-sm font-medium text-gray-900 dark:text-white truncate max-w-xs">{m.query}</div>
                                    <div className="text-xs text-gray-500 dark:text-slate-400 truncate max-w-xs">{m.answer}</div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${m.faithfulness > 0.8 ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {(m.faithfulness * 100).toFixed(0)}%
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap">
                                    <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${m.answer_relevance > 0.8 ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400' : 'bg-yellow-100 text-yellow-800'}`}>
                                        {(m.answer_relevance * 100).toFixed(0)}%
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-slate-500">
                                    {new Date(m.created_at).toLocaleDateString()}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
};