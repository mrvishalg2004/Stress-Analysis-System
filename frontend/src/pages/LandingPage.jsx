import { Link } from 'react-router-dom';
import { ArrowRight, Brain, Zap, ShieldCheck, Activity, Shield, Thermometer, Cpu, Globe, Database, Network, BarChart3, Lock, Microscope, Sparkles, Heart } from 'lucide-react';
import { motion } from 'framer-motion';

const LandingPage = () => {
  return (
    <div className="bg-slate-50 min-h-screen overflow-hidden selection:bg-primary/20">
      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none -z-10">
        <div className="absolute top-0 right-0 w-[50vw] h-[50vw] bg-primary/10 rounded-full blur-[120px] animate-pulse" />
        <div className="absolute bottom-0 left-0 w-[40vw] h-[40vw] bg-secondary/10 rounded-full blur-[100px] animate-pulse" />
      </div>

      {/* Hero Section */}
      <section className="container mx-auto px-6 pt-40 pb-32 flex flex-col items-center text-center relative z-10 min-h-[90vh] justify-center">
        <motion.div 
          initial={{ opacity: 0, y: 50 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1.2, ease: "easeOut" }}
          className="max-w-5xl"
        >
          <div className="inline-flex items-center space-x-3 bg-white px-6 py-3 rounded-3xl shadow-premium border border-slate-100 mb-12 transform hover:scale-105 transition-transform cursor-pointer">
            <span className="p-1 px-3 bg-primary text-white rounded-full text-[11px] font-black uppercase tracking-[0.2em] leading-none">Latest</span>
            <span className="text-sm font-black text-slate-700 tracking-tight uppercase px-2">Simple AI Stress Tracking</span>
          </div>
          
          <h1 className="text-7xl md:text-9xl font-black text-slate-950 leading-[0.9] mb-12 tracking-tighter">
            Smart Health <br /> 
            Monitoring <span className="text-primary">System.</span>
          </h1>
          
          <p className="text-xl md:text-2xl text-slate-500 mb-20 max-w-4xl mx-auto font-bold leading-relaxed tracking-tight px-10">
            A simple and safe way to track your health and find out your stress levels in real-time.
          </p>
          
          <div className="flex flex-col sm:row space-y-6 sm:space-y-0 sm:space-x-10 justify-center items-center">
            <Link to="/register" className="btn-primary !px-16 !py-7 text-[15px] !rounded-[2.5rem] shadow-2xl shadow-primary/30 group">
              Start Free Today <ArrowRight className="w-5 h-5 ml-4 group-hover:translate-x-3 transition-transform duration-500" />
            </Link>
            <Link to="/login" className="px-16 py-7 bg-white/80 border-2 border-slate-200 text-slate-950 rounded-[2.5rem] font-black uppercase tracking-widest text-[13px] hover:bg-slate-50 hover:border-primary/20 transition-all flex items-center justify-center shadow-lg">
              Check My Results <Zap className="w-5 h-5 ml-3 text-primary animate-pulse" />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-40 bg-white/40 backdrop-blur-3xl border-y border-slate-100 relative z-10 overflow-hidden">
        <div className="absolute top-0 right-0 p-20 opacity-5 pointer-events-none"><Sparkles className="w-80 h-80" /></div>
        <div className="container mx-auto px-6">
          <div className="text-center mb-32 space-y-6">
             <span className="text-primary font-black uppercase tracking-[0.4em] text-[11px] bg-primary/5 px-6 py-2 rounded-full border border-primary/10">How It Helps</span>
             <h2 className="text-6xl md:text-8xl font-black text-slate-950 tracking-tighter leading-none">Smart Tools.</h2>
          </div>
          <div className="grid lg:grid-cols-3 gap-12 text-left">
             <FeatureItem 
                icon={<Cpu className="w-10 h-10" />} 
                title="Easy Analysis" 
                desc="Our AI quickly checks your health markers to give you simple answers." 
             />
             <FeatureItem 
                icon={<ShieldCheck className="w-10 h-10" />} 
                title="Your Data stays Private" 
                desc="Your health information is never shared. It stays safe and private." 
             />
             <FeatureItem 
                icon={<Activity className="w-10 h-10" />} 
                title="All-in-one Check" 
                desc="Checks your pulse, sweat levels, and body heat all at once." 
             />
             <FeatureItem 
                icon={<BarChart3 className="w-10 h-10" />} 
                title="Easy History" 
                desc="See all your previous stress checks in one simple list." 
             />
             <FeatureItem 
                icon={<Heart className="w-10 h-10" />} 
                title="High Accuracy" 
                desc="Built to give you the most reliable results for your peace of mind." 
             />
             <FeatureItem 
                icon={<Lock className="w-10 h-10" />} 
                title="Secure Login" 
                desc="Modern security keys ensure only you can see your personal data." 
             />
          </div>
        </div>
      </section>

      {/* Methodology Section */}
      <section id="how-it-works" className="py-40 bg-white relative z-10">
        <div className="container mx-auto px-6">
          <div className="flex flex-col md:row items-center justify-between mb-32">
             <div className="max-w-2xl">
               <span className="text-secondary font-black uppercase tracking-[0.4em] text-[11px] mb-6 block border-l-4 border-secondary pl-6">Simple Steps</span>
               <h2 className="text-5xl md:text-7xl font-black text-slate-950 mb-8 tracking-tighter leading-[1.1]">Easy Process.</h2>
               <p className="text-xl text-slate-500 font-bold leading-relaxed pr-10">Three simple steps to understand your current stress level.</p>
             </div>
             <div className="hidden lg:block w-40 h-40 bg-slate-900 rounded-[3rem] p-10 shadow-premium">
                <Brain className="w-full h-full text-white" />
             </div>
          </div>

          <div className="grid lg:grid-cols-3 gap-20 items-start relative pb-20">
            {/* Step 1 */}
            <div className="relative group">
              <div className="w-20 h-20 bg-primary text-white text-3xl font-black rounded-[2rem] flex items-center justify-center shadow-premium mb-12">1</div>
              <h3 className="text-3xl font-black mb-6 uppercase tracking-tight">Add Info</h3>
              <p className="text-slate-500 font-bold text-lg leading-relaxed max-w-sm">Enter your body markers into our easy input page.</p>
              <div className="hidden lg:block absolute top-10 left-[60%] w-full h-1 border-t-8 border-dashed border-slate-100 -z-10" />
            </div>
            
            {/* Step 2 */}
            <div className="relative group">
              <div className="w-20 h-20 bg-secondary text-white text-3xl font-black rounded-[2rem] flex items-center justify-center shadow-premium mb-12">2</div>
              <h3 className="text-3xl font-black mb-6 uppercase tracking-tight">AI Check</h3>
              <p className="text-slate-500 font-bold text-lg leading-relaxed max-w-sm">Our AI system processes the data to find stress markers.</p>
              <div className="hidden lg:block absolute top-10 left-[60%] w-full h-1 border-t-8 border-dashed border-slate-100 -z-10" />
            </div>
            
            {/* Step 3 */}
            <div className="relative group">
              <div className="w-20 h-20 bg-slate-950 text-white text-3xl font-black rounded-[2rem] flex items-center justify-center shadow-premium mb-12">3</div>
              <h3 className="text-3xl font-black mb-6 uppercase tracking-tight">Direct Result</h3>
              <p className="text-slate-500 font-bold text-lg leading-relaxed max-w-sm">See your result instantly on your private dashboard.</p>
            </div>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-40 bg-slate-950 text-white relative z-10 overflow-hidden">
        <div className="absolute top-20 right-20 w-80 h-80 bg-primary/20 rounded-full blur-[150px]" />
        
        <div className="container mx-auto px-6 grid md:grid-cols-2 gap-32 items-center">
          <div className="space-y-12">
             <div className="inline-flex items-center space-x-3 bg-white/5 border border-white/10 px-8 py-3 rounded-3xl">
                <Microscope className="w-6 h-6 text-primary" />
                <span className="text-xs font-black uppercase tracking-[0.3em] text-slate-300">Who We Are</span>
             </div>
             <h2 className="text-6xl md:text-8xl font-black leading-[0.9] tracking-tighter">Your Health <br /> First.</h2>
             <p className="text-2xl text-slate-400 font-bold leading-relaxed border-l-4 border-primary pl-8">We bring modern health monitoring tools to your screen for daily use.</p>
             <div className="grid grid-cols-2 gap-10">
                <MiniInfo label="Source" value="Reliable Data" />
                <MiniInfo label="Method" value="Secure AI" />
             </div>
          </div>
          <div className="relative group text-center">
             <div className="relative bg-slate-900 shadow-2xl p-16 rounded-[4rem] border border-white/5">
                <Heart className="w-24 h-24 text-primary ml-auto mr-auto mb-10" />
                <h3 className="text-3xl font-black uppercase tracking-widest mb-6">Verified Results</h3>
                <p className="text-slate-400 font-bold leading-relaxed mb-10">We test our system constantly to ensure you get accurate and helpful information.</p>
                <div className="inline-flex items-center space-x-2 bg-white/5 px-8 py-4 rounded-2xl">
                   <Database className="w-4 h-4" /> <span>Secure 256-bit Connection</span>
                </div>
             </div>
          </div>
        </div>
      </section>
      
      {/* Final Call to Action */}
      <section className="py-40 container mx-auto px-6 text-center z-10 relative">
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="bg-primary p-24 md:p-40 rounded-[5rem] relative overflow-hidden group shadow-2xl shadow-primary/40"
        >
          <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-700 pointer-events-none" />
          <h2 className="text-5xl md:text-8xl font-black text-white mb-16 tracking-tighter leading-none">Get Started.</h2>
          <p className="text-blue-100 text-xl font-bold mb-20 max-w-2xl mx-auto uppercase tracking-widest text-[12px] opacity-80 leading-loose">Join thousands of users tracking their health markers today.</p>
          <Link to="/register" className="bg-white text-primary px-24 py-8 text-xl rounded-[3rem] font-black hover:scale-105 transition-all shadow-2xl inline-block">
             Join Now <ArrowRight className="w-6 h-6 ml-4 inline" />
          </Link>
        </motion.div>
      </section>
    </div>
  );
};

const FeatureItem = ({ icon, title, desc }) => (
  <div className="p-12 bg-white rounded-[3.5rem] border border-slate-100 shadow-premium hover:shadow-2xl transition-all duration-500 hover:-translate-y-4 group">
    <div className="w-16 h-16 bg-slate-50 text-primary rounded-3xl mb-10 flex items-center justify-center border border-slate-100 group-hover:bg-primary group-hover:text-white transition-colors duration-500 shadow-md transform group-hover:rotate-6">{icon}</div>
    <h4 className="text-2xl font-black text-slate-900 mb-6 uppercase tracking-tighter leading-none">{title}</h4>
    <p className="text-slate-500 font-bold leading-relaxed">{desc}</p>
  </div>
);

const MiniInfo = ({ label, value }) => (
  <div className="bg-white/5 border border-white/5 p-8 rounded-3xl">
     <p className="text-[11px] font-black text-primary uppercase tracking-[0.2em] mb-2">{label}</p>
     <p className="text-2xl font-black tracking-tight">{value}</p>
  </div>
);

export default LandingPage;
