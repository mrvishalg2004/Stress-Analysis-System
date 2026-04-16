import { Link, useNavigate, useLocation } from 'react-router-dom';
import { BrainCircuit, LogOut, LayoutDashboard, Menu, ArrowRight } from 'lucide-react';
import { useState, useEffect } from 'react';

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const isAuth = !!localStorage.getItem('token');
  const userStr = localStorage.getItem('user');
  const userData = (userStr && userStr !== 'undefined') ? JSON.parse(userStr) : {};

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
    window.location.reload();
  };

  const scrollToSection = (id) => {
    if (location.pathname !== '/') {
      navigate('/' + id);
    } else {
      const element = document.querySelector(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  return (
    <nav className={`fixed w-full top-0 z-50 transition-all duration-300 px-6 py-6 ${scrolled ? 'pt-2' : 'pt-6'}`}>
      <div className={`container mx-auto px-8 h-12 flex items-center justify-between rounded-2xl transition-all ${scrolled ? 'bg-white/95 backdrop-blur-md shadow-lg border border-slate-100 h-16' : 'bg-transparent'}`}>
        <Link to="/" className="flex items-center space-x-3 group">
          <BrainCircuit className="w-8 h-8 text-primary animate-pulse" />
          <span className="text-2xl font-black uppercase text-slate-950 tracking-tighter">Stress AI</span>
        </Link>
        
        <div className="hidden lg:flex items-center space-x-12 pl-12 font-black uppercase tracking-[0.2em] text-[13px] text-slate-500">
          <button onClick={() => scrollToSection('#features')} className="hover:text-primary transition-colors cursor-pointer hover:scale-105">Features</button>
          <button onClick={() => scrollToSection('#how-it-works')} className="hover:text-primary transition-colors cursor-pointer hover:scale-105">How it works</button>
          <button onClick={() => scrollToSection('#about')} className="hover:text-primary transition-colors cursor-pointer hover:scale-105">About</button>
          
          <div className="flex items-center space-x-8 pl-12 border-l border-slate-200">
            {isAuth ? (
              <div className="flex items-center space-x-6">
                <Link to="/dashboard" className="flex items-center space-x-2 text-primary hover:scale-105 transition-transform bg-primary/5 px-6 py-3 rounded-xl border border-primary/10 text-[12px]">
                  <LayoutDashboard className="w-4 h-4" />
                  <span>Dashboard</span>
                </Link>
                <div className="flex items-center space-x-4 bg-slate-50 px-5 py-2.5 rounded-xl border border-slate-100">
                  <span className="text-slate-700 text-[13px]">{userData.name}</span>
                  <button onClick={handleLogout} className="text-slate-300 hover:text-danger hover:scale-110 transition-all cursor-pointer">
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex items-center space-x-8">
                <Link to="/login" className="hover:text-primary transition-colors text-slate-400">Login</Link>
                <Link to="/register" className="btn-primary !px-10 !py-3.5 !text-[12px] !rounded-xl !shadow-none">Register <ArrowRight className="w-4 h-4 ml-2" /></Link>
              </div>
            )}
          </div>
        </div>
        
        <button className="lg:hidden p-2 bg-slate-100 rounded-xl">
          <Menu className="w-6 h-6" />
        </button>
      </div>
    </nav>
  );
};

export default Navbar;
