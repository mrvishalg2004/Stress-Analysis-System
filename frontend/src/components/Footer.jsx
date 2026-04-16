import { Mail, Shield, Brain, Microscope, Globe, FileText, Info, HelpCircle } from 'lucide-react';

const Footer = () => {
  return (
    <footer className="relative mt-20 pt-20 overflow-hidden bg-slate-900 border-t border-white/5">
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[60vw] h-[10vw] bg-primary/10 rounded-full blur-[80px] pointer-events-none" />
      
      <div className="relative container mx-auto px-6 pb-20 grid grid-cols-1 md:grid-cols-4 gap-12 border-b border-white/5">
        <div className="flex flex-col space-y-8">
          <div className="flex items-center space-x-3 group">
            <div className="p-2 bg-primary/20 rounded-xl group-hover:bg-primary/30 transition-colors">
               <Brain className="w-8 h-8 text-primary animate-pulse" />
            </div>
            <span className="text-2xl font-black uppercase text-white tracking-widest">Stress AI</span>
          </div>
          <p className="text-slate-500 text-sm leading-relaxed max-w-xs font-bold uppercase tracking-widest text-[10px] opacity-60">
            A secure and modern system for analyzing your daily health markers.
          </p>
          <div className="flex space-x-4">
            <SocialIcon icon={<Globe className="w-5 h-5 text-slate-400" />} />
            <SocialIcon icon={<Info className="w-5 h-5 text-slate-400" />} />
            <SocialIcon icon={<Mail className="w-5 h-5 text-slate-400" />} />
          </div>
        </div>

        <div>
           <h4 className="text-white font-black mb-8 uppercase tracking-widest text-[11px] border-l-2 border-primary pl-4">Technologies</h4>
           <ul className="space-y-4">
            <FooterLink label="Smart Models" />
            <FooterLink label="Data Privacy" />
            <FooterLink label="Health Research" />
            <FooterLink label="Secure Storage" />
          </ul>
        </div>

        <div>
           <h4 className="text-white font-black mb-8 uppercase tracking-widest text-[11px] border-l-2 border-primary pl-4">Useful Links</h4>
           <ul className="space-y-4">
            <FooterLink label="Methodology" />
            <FooterLink label="Privacy Policy" />
            <FooterLink label="Terms of Use" />
            <FooterLink label="Contact Us" />
          </ul>
        </div>

        <div className="bg-white/5 backdrop-blur-3xl p-10 rounded-[2.5rem] border border-white/10 space-y-8 text-center">
            <Microscope className="w-8 h-8 text-secondary ml-auto mr-auto" />
            <h4 className="text-white font-black text-[12px] uppercase tracking-widest leading-none">Get Updates</h4>
            <p className="text-slate-500 text-[10px] font-bold uppercase tracking-widest">Join our notification engine for the latest information.</p>
            <div className="relative text-center">
              <input 
                type="text" 
                className="w-full bg-slate-800 border-none rounded-2xl p-4 text-xs text-white placeholder:text-slate-600 focus:ring-2 focus:ring-primary/40 transition-all text-center" 
                placeholder="Enter email address"
              />
              <button className="w-full mt-4 p-4 bg-primary hover:bg-indigo-700 rounded-2xl transition-all font-black text-[10px] uppercase tracking-widest text-white shadow-xl shadow-primary/20 cursor-pointer">
                Subscribe
              </button>
            </div>
        </div>
      </div>
      
      <div className="relative container mx-auto px-6 py-12 flex flex-col md:flex-row justify-between items-center text-slate-600 text-[10px] font-black uppercase tracking-[0.2em]">
        <p>© 2026 StressAI Research Project. Secure & Verified.</p>
        <div className="flex space-x-8 mt-4 md:mt-0">
          <a href="#" className="hover:text-primary transition-all">Privacy</a>
          <a href="#" className="hover:text-primary transition-all">Terms</a>
        </div>
      </div>
    </footer>
  );
};

const SocialIcon = ({ icon }) => (
  <a href="#" className="p-3 bg-white/5 hover:bg-primary/20 hover:text-primary border border-white/5 rounded-2xl transition-all">
    {icon}
  </a>
);

const FooterLink = ({ label }) => (
  <li>
    <a href="#" className="text-slate-500 hover:text-white transition-all text-sm font-bold uppercase tracking-widest text-[10px] hover:translate-x-1 inline-block">
      {label}
    </a>
  </li>
);

export default Footer;
