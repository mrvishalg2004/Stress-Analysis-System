import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_BASE_URL from '../config/api';
import { Mail, Lock, LogIn, ArrowRight, BrainCircuit, Activity, ShieldCheck, User, Home } from 'lucide-react';
import { motion } from 'framer-motion';

const RegisterPage = () => {
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    try {
      const res = await axios.post(`${API_BASE_URL}/api/users/register`, formData);
      if (res.data.token) {
        localStorage.setItem('token', res.data.token);
        localStorage.setItem('user', JSON.stringify(res.data.user || {}));
        navigate('/dashboard');
        window.location.reload();
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Check your details and try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="h-screen w-full flex bg-slate-50 overflow-hidden relative font-sans">
      <Link to="/" className="absolute top-8 left-8 z-50 flex items-center space-x-2 text-slate-400 hover:text-primary transition-all group">
         <Home className="w-5 h-5" />
         <span className="text-[11px] font-bold uppercase tracking-wider">Home</span>
      </Link>

      <div className="flex w-full h-full">
        {/* Left Side - Subtle Info Panel */}
        <div className="hidden lg:flex w-1/2 bg-white p-24 flex-col justify-center border-r border-slate-100 relative">
           <div className="absolute top-0 left-0 w-full h-full opacity-[0.03] pointer-events-none">
              <Activity className="w-[120%] h-[120%] -translate-x-1/4 -translate-y-1/4" />
           </div>
           
           <div className="max-w-md relative z-10">
              <div className="flex items-center space-x-3 mb-12">
                 <div className="p-3 bg-primary/10 rounded-2xl">
                    <BrainCircuit className="w-8 h-8 text-primary" />
                 </div>
                 <span className="text-2xl font-black text-slate-900 tracking-tighter">Stress AI</span>
              </div>
              
              <h1 className="text-5xl font-black text-slate-900 mb-8 leading-tight tracking-tight">Create Your <br /> Health Profile.</h1>
              <p className="text-slate-500 font-medium text-lg leading-relaxed mb-16">
                 Join our platform to securely track and understand your physiological markers.
              </p>
              
              <div className="space-y-10">
                 <SubtleCheck text="Secure & Private Data" />
                 <SubtleCheck text="Real-time Health Insights" />
                 <SubtleCheck text="Advanced AI Protection" />
              </div>
           </div>
        </div>

        {/* Right Side - Clean Register Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-slate-50">
           <motion.div 
             initial={{ opacity: 0, scale: 0.95 }}
             animate={{ opacity: 1, scale: 1 }}
             className="max-w-md w-full"
           >
              <div className="bg-white p-12 rounded-[2.5rem] shadow-soft border border-slate-100">
                <div className="mb-12">
                   <h2 className="text-3xl font-black text-slate-900 mb-3 tracking-tighter">Sign Up.</h2>
                   <p className="text-slate-400 font-bold">Start your journey today.</p>
                </div>

                {error && (
                  <div className="bg-red-50 text-red-500 p-4 rounded-2xl mb-8 flex items-center space-x-3 text-sm font-bold border border-red-50">
                     <div className="w-1.5 h-1.5 bg-red-400 rounded-full" />
                     <span>{error}</span>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Full Name</label>
                    <div className="relative">
                      <User className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5" />
                      <input 
                        type="text" 
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        required
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 pl-14 text-slate-900 placeholder:text-slate-300 focus:bg-white focus:border-primary/20 transition-all outline-none font-bold"
                        placeholder="Your Name"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Email Address</label>
                    <div className="relative">
                      <Mail className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5" />
                      <input 
                        type="email" 
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        required
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 pl-14 text-slate-900 placeholder:text-slate-300 focus:bg-white focus:border-primary/20 transition-all outline-none font-bold"
                        placeholder="your@email.com"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black uppercase tracking-widest text-slate-400 ml-4">Password</label>
                    <div className="relative">
                      <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-300 w-5 h-5" />
                      <input 
                        type="password" 
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        required
                        className="w-full bg-slate-50 border border-slate-100 rounded-2xl p-4 pl-14 text-slate-900 placeholder:text-slate-300 focus:bg-white focus:border-primary/20 transition-all outline-none font-bold"
                        placeholder="••••••••"
                      />
                    </div>
                  </div>

                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="w-full bg-primary hover:bg-primary/90 text-white font-black py-4 rounded-2xl shadow-lg shadow-primary/10 transition-all flex items-center justify-center space-x-3 mt-4"
                  >
                    {isLoading ? (
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <span className="text-sm uppercase tracking-widest">Sign Up</span>
                        <ArrowRight className="w-5 h-5 translate-x-1" />
                      </>
                    )}
                  </button>
                </form>

                <div className="mt-12 pt-8 border-t border-slate-50 text-center">
                   <p className="text-slate-400 font-bold text-sm">
                     Already member? <Link to="/login" className="text-primary hover:text-indigo-700 ml-1">Log In securely</Link>
                   </p>
                </div>
              </div>
           </motion.div>
        </div>
      </div>
    </div>
  );
};

const SubtleCheck = ({ text }) => (
  <div className="flex items-center space-x-4">
    <div className="w-6 h-6 bg-slate-50 rounded-lg flex items-center justify-center">
       <ShieldCheck className="w-4 h-4 text-slate-300" />
    </div>
    <span className="text-slate-500 font-bold">{text}</span>
  </div>
);

export default RegisterPage;
