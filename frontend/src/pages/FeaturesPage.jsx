import { Cpu, ShieldCheck, Activity, Database, Zap, Lock, BarChart3, Globe, Smartphone, Microscope } from 'lucide-react';
import { motion } from 'framer-motion';

const FeaturesPage = () => {
  return (
    <div className="bg-slate-50 min-h-screen py-24 px-6 overflow-hidden">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-secondary/5 rounded-full blur-[100px]" />
      </div>

      <div className="container mx-auto max-w-6xl relative z-10">
        <div className="text-center mb-20 space-y-4">
          <motion.span 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-primary font-black uppercase tracking-[0.3em] text-[10px]"
          >
            System Capabilities
          </motion.span>
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl md:text-7xl font-black text-slate-950 tracking-tighter"
          >
            Core Technology Features.
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-slate-500 font-bold max-w-2xl mx-auto"
          >
            Explore the advanced architecture behind our Classical-Quantum Federated Learning stress detection system.
          </motion.p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          <FeatureCard 
            icon={<Cpu className="w-8 h-8" />}
            title="Quantum QNN"
            desc="Leveraging PennyLane quantum simulation for high-dimensional feature analysis with minimal parameters."
            tag="Algorithm"
          />
          <FeatureCard 
            icon={<ShieldCheck className="w-8 h-8" />}
            title="Federated Privacy"
            desc="Models are trained locally on user devices. Only secure weight updates are shared, keeping your raw signals private."
            tag="Security"
          />
          <FeatureCard 
            icon={<Database className="w-8 h-8" />}
            title="WESAD Dataset"
            desc="Trained on the gold-standard Wearable Stress and Affect Detection dataset from the UCI Research Repository."
            tag="Research"
          />
          <FeatureCard 
            icon={<BarChart3 className="w-8 h-8" />}
            title="Real-time Charts"
            desc="Interactive historical visualization of your stress levels using React-Chartjs-2 for clear trend analysis."
            tag="UI/UX"
          />
          <FeatureCard 
            icon={<Zap className="w-8 h-8" />}
            title="Fast Inference"
            desc="Optimized Python-Node bridge ensures sub-second prediction times even with complex quantum computations."
            tag="Performance"
          />
          <FeatureCard 
            icon={<Lock className="w-8 h-8" />}
            title="JWT Protection"
            desc="Every request is secured with JSON Web Tokens and encrypted storage via MongoDB Compass."
            tag="Auth"
          />
          <FeatureCard 
            icon={<Smartphone className="w-8 h-8" />}
            title="Device Support"
            desc="Responsive design ensures you can track your mental health metrics across mobile, tablet, and desktop."
            tag="Cross-Platform"
          />
          <FeatureCard 
            icon={<Globe className="w-8 h-8" />}
            title="Scalable Backend"
            desc="Architecture built with Express.js and Mongoose for reliable data handling and system scaling."
            tag="Cloud"
          />
          <FeatureCard 
            icon={<Microscope className="w-8 h-8" />}
            title="Subject Focus"
            desc="Deep categorical analysis on Subject S2 from the WESAD study for high-fidelity classification results."
            tag="Analysis"
          />
        </div>

        {/* Technical Summary */}
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 1 }}
          className="mt-32 p-12 bg-slate-900 rounded-[3rem] text-white border border-slate-800 shadow-2xl relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 p-8 h-full flex items-center opacity-10 pointer-events-none">
             <Activity className="w-[30vw] h-[30vw] text-primary" />
          </div>
          <div className="max-w-xl relative z-10">
            <h2 className="text-3xl font-black mb-6 uppercase tracking-tighter italic">Integrated Hybrid Architecture</h2>
            <p className="text-slate-400 font-bold leading-relaxed mb-8">
              Our system is more than just a model. It's a full-stack solution where Classical Random Forest handles the preprocessing, and Quantum layers perform the final high-precision decision-making.
            </p>
            <div className="flex space-x-4">
               <div className="px-5 py-2.5 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest">PennyLane 0.38+</div>
               <div className="px-5 py-2.5 bg-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest">Node v20 LTS</div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

const FeatureCard = ({ icon, title, desc, tag }) => (
  <motion.div 
    whileHover={{ y: -8, scale: 1.02 }}
    className="bg-white p-10 rounded-[2.5rem] border border-slate-100 shadow-soft transition-all duration-300 group hover:shadow-premium"
  >
    <div className="flex items-center justify-between mb-8">
       <div className="p-4 bg-slate-50 text-primary rounded-2xl group-hover:bg-primary group-hover:text-white transition-colors duration-500 shadow-sm border border-slate-100">
          {icon}
       </div>
       <span className="text-[10px] font-black uppercase tracking-widest text-slate-400 p-2 px-4 bg-slate-100 rounded-lg">{tag}</span>
    </div>
    <h3 className="text-xl font-black text-slate-950 mb-4 uppercase tracking-tighter">{title}</h3>
    <p className="text-slate-500 text-sm font-bold leading-relaxed">{desc}</p>
  </motion.div>
);

export default FeaturesPage;
