import axios from 'axios';
import { 
  AuthResponse, 
  Chatbot, 
  CreateChatbotPayload, 
  Document, 
  ChatMessage, 
  ChatResponse, 
  IngestResponse,
  UsageStats,
  TenantSettings,
  DeepEvalMetric
} from '../types';

// Base API URL configuration
const API_URL = 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor to inject Token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('docbrain_token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// --- MOCK DATA STATE ---
let MOCK_CHATBOTS: Chatbot[] = [
  {
    id: '1',
    name: 'HR Policy Bot',
    public_id: 'uuid-1234',
    is_active: true,
    rag_config: { mode: 'hybrid' as any, chunking_strategy: 'semantic' as any, top_k: 5, temperature: 0.2 },
    widget_config: { title: 'HR Helper', primary_color: '#2563eb', welcome_message: 'Hi! Ask me about HR.' }
  },
  {
    id: '2',
    name: 'Technical Support',
    public_id: 'uuid-5678',
    is_active: true,
    rag_config: { mode: 'vector' as any, chunking_strategy: 'markdown' as any, top_k: 3, temperature: 0.1 },
    widget_config: { title: 'Tech Support', primary_color: '#10b981', welcome_message: 'How can I help fix your issue?' }
  }
];

let MOCK_SETTINGS: TenantSettings = {
    openai_api_key: 'sk-proj-********************',
    llama_cloud_key: 'llx-********************'
};

let MOCK_DEEPEVAL_METRICS: DeepEvalMetric[] = [
    { id: '1', query: 'What is the leave policy?', answer: '20 days paid leave.', faithfulness: 0.95, answer_relevance: 0.98, context_recall: 0.90, created_at: new Date().toISOString() },
    { id: '2', query: 'How to restart server?', answer: 'Use systemctl restart.', faithfulness: 0.88, answer_relevance: 0.92, context_recall: 0.85, created_at: new Date().toISOString() },
];

// Auth Services
export const authService = {
  login: async (formData: FormData): Promise<AuthResponse> => {
    // MOCK: Demo Bypass for UI Testing
    const username = formData.get('username') as string;
    const password = formData.get('password') as string;
    
    if (username === 'demo@docbrain.ai' && password === 'demo') {
      await new Promise(resolve => setTimeout(resolve, 800));
      return {
        access_token: 'mock-jwt-token-demo-mode',
        token_type: 'bearer',
        user: { id: 'demo-user', email: 'demo@docbrain.ai', company_name: 'Demo Corp' }
      };
    }

    const response = await api.post<AuthResponse>('/auth/login', formData, {
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' } 
    });
    return response.data;
  },
  
  register: async (data: any): Promise<any> => {
    const response = await api.post('/auth/register', data);
    return response.data;
  }
};

// Overview/Stats Service
export const statsService = {
    getOverview: async (): Promise<UsageStats> => {
        const isDemo = localStorage.getItem('docbrain_token') === 'mock-jwt-token-demo-mode';
        if (isDemo) {
            await new Promise(resolve => setTimeout(resolve, 600));
            return {
                chatbot_traffic: 12450,
                openai_usage: 45.20, // USD or K-Tokens
                llama_cloud_ops: 892,
                history: [
                    { date: 'Mon', value: 120 },
                    { date: 'Tue', value: 132 },
                    { date: 'Wed', value: 101 },
                    { date: 'Thu', value: 134 },
                    { date: 'Fri', value: 290 },
                    { date: 'Sat', value: 230 },
                    { date: 'Sun', value: 210 }
                ]
            };
        }
        const response = await api.get('/stats/overview');
        return response.data;
    }
};

// Tenant Settings Service
export const settingsService = {
    get: async (): Promise<TenantSettings> => {
        const isDemo = localStorage.getItem('docbrain_token') === 'mock-jwt-token-demo-mode';
        if (isDemo) {
            return MOCK_SETTINGS;
        }
        const response = await api.get('/tenant/settings');
        return response.data;
    },
    update: async (settings: TenantSettings): Promise<TenantSettings> => {
        const isDemo = localStorage.getItem('docbrain_token') === 'mock-jwt-token-demo-mode';
        if (isDemo) {
            await new Promise(resolve => setTimeout(resolve, 800));
            MOCK_SETTINGS = settings;
            return MOCK_SETTINGS;
        }
        const response = await api.patch('/tenant/settings', settings);
        return response.data;
    }
};

// Evaluation Service
export const evaluationService = {
    list: async (chatbotId: string): Promise<DeepEvalMetric[]> => {
        const isDemo = localStorage.getItem('docbrain_token') === 'mock-jwt-token-demo-mode';
        if (isDemo) {
            return MOCK_DEEPEVAL_METRICS;
        }
        const response = await api.get(`/chatbots/${chatbotId}/evaluations`);
        return response.data;
    },
    run: async (chatbotId: string): Promise<void> => {
        const isDemo = localStorage.getItem('docbrain_token') === 'mock-jwt-token-demo-mode';
        if (isDemo) {
            await new Promise(resolve => setTimeout(resolve, 2000));
            const newMetric: DeepEvalMetric = {
                id: Math.random().toString(),
                query: 'Sample query from history...',
                answer: 'Generated response...',
                faithfulness: 0.7 + Math.random() * 0.3,
                answer_relevance: 0.7 + Math.random() * 0.3,
                context_recall: 0.7 + Math.random() * 0.3,
                created_at: new Date().toISOString()
            };
            MOCK_DEEPEVAL_METRICS.unshift(newMetric);
            return;
        }
        await api.post(`/chatbots/${chatbotId}/evaluations/run`);
    }
};

// Chatbot Services
export const chatbotService = {
  list: async (): Promise<Chatbot[]> => {
    const isDemo = localStorage.getItem('docbrain_token') === 'mock-jwt-token-demo-mode';
    if (isDemo) {
        await new Promise(resolve => setTimeout(resolve, 500));
        return [...MOCK_CHATBOTS];
    }
    const response = await api.get<Chatbot[]>('/chatbots');
    return response.data;
  },
  
  create: async (payload: CreateChatbotPayload): Promise<Chatbot> => {
    const isDemo = localStorage.getItem('docbrain_token') === 'mock-jwt-token-demo-mode';
    if (isDemo) {
        await new Promise(resolve => setTimeout(resolve, 800));
        const newBot: Chatbot = {
            id: Math.random().toString(36).substr(2, 9),
            public_id: `uuid-${Math.random().toString(36).substr(2, 5)}`,
            is_active: true,
            created_at: new Date().toISOString(),
            ...payload
        };
        MOCK_CHATBOTS.push(newBot);
        return newBot;
    }

    const response = await api.post<Chatbot>('/chatbots', payload);
    return response.data;
  },

  update: async (id: string, payload: Partial<CreateChatbotPayload>): Promise<Chatbot> => {
    const isDemo = localStorage.getItem('docbrain_token') === 'mock-jwt-token-demo-mode';
    if (isDemo) {
        await new Promise(resolve => setTimeout(resolve, 500));
        const index = MOCK_CHATBOTS.findIndex(b => b.id === id);
        if (index !== -1) {
            MOCK_CHATBOTS[index] = { ...MOCK_CHATBOTS[index], ...payload };
            return MOCK_CHATBOTS[index];
        }
    }
    const response = await api.patch<Chatbot>(`/chatbots/${id}`, payload);
    return response.data;
  },

  delete: async (id: string): Promise<void> => {
    await api.delete(`/chatbots/${id}`);
  }
};

// Document Services
export const documentService = {
  list: async (chatbotId: string): Promise<Document[]> => {
    const isDemo = localStorage.getItem('docbrain_token') === 'mock-jwt-token-demo-mode';
    if (isDemo) {
       return [
         { id: '101', name: 'Employee_Handbook.pdf', status: 'indexed', created_at: new Date().toISOString(), chatbot_id: chatbotId },
         { id: '102', name: 'Q4_Financial_Report.docx', status: 'processing', created_at: new Date().toISOString(), chatbot_id: chatbotId },
         { id: '103', name: 'Legacy_Systems_v2.txt', status: 'error', created_at: new Date().toISOString(), chatbot_id: chatbotId },
       ] as Document[];
    }
    const response = await api.get<Document[]>(`/chatbots/${chatbotId}/documents`);
    return response.data;
  },

  ingest: async (file: File, chatbotId: string): Promise<IngestResponse> => {
    const isDemo = localStorage.getItem('docbrain_token') === 'mock-jwt-token-demo-mode';
    if (isDemo) {
        await new Promise(resolve => setTimeout(resolve, 1500));
        return { status: 'processing', document_id: Math.random().toString(), chunks: 0 };
    }

    const formData = new FormData();
    formData.append('file', file);
    formData.append('chatbot_id', chatbotId);

    const response = await api.post<IngestResponse>('/document/ingest', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  delete: async (documentId: string): Promise<void> => {
    const isDemo = localStorage.getItem('docbrain_token') === 'mock-jwt-token-demo-mode';
    if (isDemo) {
        await new Promise(resolve => setTimeout(resolve, 800));
        return;
    }
    await api.delete(`/document/${documentId}`);
  }
};

// Conversation Services
export const conversationService = {
  chat: async (publicId: string, messages: ChatMessage[]): Promise<ChatResponse> => {
    const isDemo = localStorage.getItem('docbrain_token') === 'mock-jwt-token-demo-mode';
    if (isDemo) {
        await new Promise(resolve => setTimeout(resolve, 1000));
        const lastMsg = messages[messages.length - 1].content.toLowerCase();
        
        let responseText = "I processed your request using the RAG engine.";
        let sources = [];
        
        if (lastMsg.includes('hr') || lastMsg.includes('leave')) {
            responseText = "According to the Employee Handbook, you are entitled to 20 days of paid leave per year. Remote work requests must be approved by your manager 48 hours in advance.";
            sources = [
                { node_id: '1', text: 'Employees are entitled to 20 days of paid leave.', score: 0.89 },
                { node_id: '2', text: 'Remote work requires 48h notice.', score: 0.85 }
            ];
        } else if (lastMsg.includes('error') || lastMsg.includes('fix')) {
            responseText = "Try restarting the service using 'systemctl restart docbrain'. If the issue persists, check /var/log/docbrain.log.";
            sources = [
                { node_id: '3', text: 'Troubleshooting: Restart service on failure.', score: 0.92 }
            ];
        } else {
            responseText = "I don't have specific information on that in my knowledge base, but I'm configured to help with company documentation.";
        }

        return {
            response: responseText,
            source_nodes: sources
        };
    }

    const response = await api.post<ChatResponse>('/conversation/chat', {
      public_id: publicId,
      messages
    });
    return response.data;
  }
};

export default api;