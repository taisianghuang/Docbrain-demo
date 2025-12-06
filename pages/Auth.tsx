import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authService } from '../services/api';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useNavigate } from 'react-router-dom';
import { Brain } from 'lucide-react';

export const Login: React.FC = () => {
  const { login, isLoading } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('demo@docbrain.ai');
  const [password, setPassword] = useState('demo');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);
    try {
      await login(formData);
      navigate('/');
    } catch (err) {
      setError('Invalid credentials. Please try again.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <div className="text-center">
          <div className="mx-auto h-12 w-12 bg-primary text-white rounded-lg flex items-center justify-center mb-4">
            <Brain size={28} />
          </div>
          <h2 className="text-3xl font-extrabold text-gray-900">Welcome back</h2>
          <p className="mt-2 text-sm text-gray-600">Sign in to your DocBrain account</p>
        </div>
        
        <div className="bg-blue-50 p-3 rounded-md border border-blue-100 text-sm text-blue-800 mb-4">
          <strong>Demo Credentials:</strong><br/>
          Email: demo@docbrain.ai<br/>
          Password: demo
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          <Input 
            label="Email" 
            type="text" 
            required 
            value={username} 
            onChange={(e) => setUsername(e.target.value)} 
            placeholder="you@company.com"
          />
          <Input 
            label="Password" 
            type="password" 
            required 
            value={password} 
            onChange={(e) => setPassword(e.target.value)} 
          />
          {error && <div className="text-red-500 text-sm bg-red-50 p-2 rounded">{error}</div>}
          <Button type="submit" className="w-full" size="lg" isLoading={isLoading}>
            Sign In
          </Button>
        </form>
        <div className="text-center text-sm">
          <span className="text-gray-500">Don't have an account? </span>
          <a href="#/register" className="font-medium text-primary hover:text-blue-600">
            Register
          </a>
        </div>
      </div>
    </div>
  );
};

export const Register: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    company_name: '',
    openai_key: '',
    llama_cloud_key: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await authService.register(formData);
      // Auto redirect to login
      navigate('/login');
    } catch (err) {
      console.error(err);
      alert("Registration failed");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4 py-12">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-xl shadow-lg border border-gray-100">
        <div className="text-center">
          <h2 className="text-3xl font-extrabold text-gray-900">Create Account</h2>
          <p className="mt-2 text-sm text-gray-600">Start building smarter chatbots</p>
        </div>
        <form className="mt-8 space-y-4" onSubmit={handleSubmit}>
          <Input name="email" label="Email" type="email" required onChange={handleChange} />
          <Input name="password" label="Password" type="password" required onChange={handleChange} />
          <Input name="company_name" label="Company Name" required onChange={handleChange} />
          
          <div className="border-t pt-4 mt-4">
             <h3 className="text-sm font-semibold text-gray-700 mb-2">API Keys (Optional)</h3>
             <p className="text-xs text-gray-500 mb-4">Required for RAG functionality. Can be added later.</p>
             <div className="space-y-4">
                <Input name="openai_key" label="OpenAI API Key" type="password" onChange={handleChange} placeholder="sk-..." />
                <Input name="llama_cloud_key" label="LlamaCloud Key" type="password" onChange={handleChange} placeholder="llx-..." />
             </div>
          </div>

          <Button type="submit" className="w-full mt-6" size="lg" isLoading={loading}>
            Create Account
          </Button>
        </form>
        <div className="text-center text-sm">
          <span className="text-gray-500">Already have an account? </span>
          <a href="#/login" className="font-medium text-primary hover:text-blue-600">
            Log in
          </a>
        </div>
      </div>
    </div>
  );
};