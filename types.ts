// API Response & Request Types

export interface User {
  id: string;
  email: string;
  company_name: string;
}

export interface AuthResponse {
  access_token: string;
  token_type: string;
  user?: User; // Depending on if backend returns user details on login
}

export enum RagMode {
  VECTOR = "vector",
  HYBRID = "hybrid",
  ROUTER = "router",
  FAST = "fast",
  PRECISE = "precise"
}

export enum ChunkingStrategy {
  STANDARD = "standard",
  MARKDOWN = "markdown",
  SEMANTIC = "semantic",
  WINDOW = "window"
}

export interface RagConfig {
  mode: RagMode;
  chunking_strategy: ChunkingStrategy;
  top_k: number;
  temperature: number;
}

export interface WidgetConfig {
  title: string;
  primary_color: string;
  welcome_message: string;
}

export interface Chatbot {
  id: string;
  name: string;
  public_id: string;
  rag_config: RagConfig;
  widget_config: WidgetConfig;
  is_active: boolean;
  created_at?: string;
}

export interface CreateChatbotPayload {
  name: string;
  rag_config: RagConfig;
  widget_config: WidgetConfig;
}

export interface Document {
  id: string;
  name: string;
  status: 'processing' | 'indexed' | 'error';
  created_at: string;
  chatbot_id: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

export interface SourceNode {
  node_id: string;
  text: string;
  score: number;
  metadata?: Record<string, any>;
}

export interface ChatResponse {
  response: string;
  source_nodes: SourceNode[];
}

export interface IngestResponse {
  status: string;
  document_id: string;
  chunks: number;
}

export interface UsageStats {
  chatbot_traffic: number;
  openai_usage: number; // in tokens or USD
  llama_cloud_ops: number;
  history: { date: string; value: number }[];
}

export interface TenantSettings {
  openai_api_key: string;
  llama_cloud_key: string;
}

export interface DeepEvalMetric {
  id: string;
  query: string;
  answer: string;
  context_recall: number;
  faithfulness: number;
  answer_relevance: number;
  created_at: string;
}