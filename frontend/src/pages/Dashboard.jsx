import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import API_BASE_URL from '../config/api';
import { 
  Activity, TrendingUp, History, AlertTriangle, CheckCircle2, 
  Zap, Brain, Home, LogOut, LayoutDashboard, Settings, User as UserIcon, 
  Search, Bell, FlaskConical, Microscope, Clock, ShieldCheck, User, Info, MapPin, Mail, Phone, Trash2, Heart, Droplets, Thermometer, Database
} from 'lucide-react';
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, Title, Tooltip, Legend, Filler
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { motion, AnimatePresence } from 'framer-motion';

ChartJS.register(
  CategoryScale, LinearScale, PointElement, LineElement, 
  Title, Tooltip, Legend, Filler
);

const FEATURE_SPECS = {
   ECG_mean: { min: 40, max: 180, unit: 'bpm', range: '40 - 180 bpm', defaultValue: 78 },
   EDA_mean: { min: 0, max: 40, unit: 'uS', range: '0 - 40 uS', defaultValue: 12 },
   TEMP_mean: { min: 30, max: 42, unit: 'deg C', range: '30 - 42 deg C', defaultValue: 36 },
   ECG_std: { min: 10, max: 180, unit: 'ms', range: '10 - 180 ms', defaultValue: 35 },
   sugar: { min: 70, max: 250, unit: 'mg/dL', range: '70 - 250 mg/dL', defaultValue: 95 },
   cholesterol: { min: 100, max: 320, unit: 'mg/dL', range: '100 - 320 mg/dL', defaultValue: 170 },
};

const DEFAULT_FEATURES = Object.fromEntries(
   Object.entries(FEATURE_SPECS).map(([key, spec]) => [key, spec.defaultValue])
);

const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

const normalizeFeatureValue = (key, value) => {
   const spec = FEATURE_SPECS[key];
   if (!spec) return 0.5;

   const safeValue = Number.isFinite(value) ? value : spec.defaultValue;
   const clamped = clamp(safeValue, spec.min, spec.max);
   return (clamped - spec.min) / (spec.max - spec.min);
};

const normalizeFeaturesForModel = (rawFeatures) => {
   const normalized = {};
   Object.keys(FEATURE_SPECS).forEach((key) => {
      normalized[key] = normalizeFeatureValue(key, Number(rawFeatures[key]));
   });
   return normalized;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState('overview');
   const [features, setFeatures] = useState(DEFAULT_FEATURES);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [history, setHistory] = useState([]);
  
  const userStr = localStorage.getItem('user');
  const userData = (userStr && userStr !== 'undefined') ? JSON.parse(userStr) : {};

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem('token');
      if (!token) return;
         const { data } = await axios.get(`${API_BASE_URL}/api/prediction/history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (Array.isArray(data)) setHistory(data);
    } catch (err) { console.error(err); }
  };

  const handlePredict = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
         const normalizedFeatures = normalizeFeaturesForModel(features);
         const { data } = await axios.post(`${API_BASE_URL}/api/prediction/predict`, {
            inputFeatures: normalizedFeatures
      }, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setResult(data);
      fetchHistory();
      setActiveTab('analysis'); 
    } catch (err) { 
      console.error(err);
      alert('Prediction Error: ' + (err.response?.data?.message || err.message));
    }
    finally { setLoading(false); }
  };

  const deleteOne = async (id) => {
    if (!window.confirm('Are you sure you want to delete this specific result?')) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
         await axios.delete(`${API_BASE_URL}/api/prediction/history/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchHistory();
    } catch (err) { alert('Delete failed'); } finally { setLoading(false); }
  };

  const clearAll = async () => {
    if (!window.confirm('Delete ALL history?')) return;
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
         await axios.delete(`${API_BASE_URL}/api/prediction/clear-history`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setHistory([]);
      alert('History cleared!');
    } catch (err) { alert('Clear failed'); } finally { setLoading(false); }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
    window.location.reload();
  };

  const lineData = {
    labels: (history || []).slice(0, 10).reverse().map(h => {
       const d = new Date(h.timestamp);
       return isNaN(d) ? '--' : d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }),
    datasets: [{
      label: 'Confidence',
      data: (history || []).slice(0, 10).reverse().map(h => (h.accuracy || 0) * 100),
      fill: true,
      borderColor: '#6366F1',
      backgroundColor: 'rgba(99, 102, 241, 0.05)',
      tension: 0.4,
      pointRadius: 4,
    }]
  };

  const renderContent = () => {
    switch(activeTab) {
      case 'overview': return <OverviewTab history={history} lineData={lineData} />;
      case 'analysis': return <AnalysisTab features={features} setFeatures={setFeatures} handlePredict={handlePredict} loading={loading} result={result} />;
      case 'history': return <HistoryTab history={history} fetchHistory={fetchHistory} deleteOne={deleteOne} />;
      case 'settings': return <SettingsTab userData={userData} clearAll={clearAll} />;
      default: return <OverviewTab history={history} lineData={lineData} />;
    }
  };

  return (
    <div className="flex bg-[#FAFAFA] min-h-screen font-sans overflow-hidden">
      {/* 🌑 DARK SIDEBAR (Updated as per request) */}
      <aside className="w-[280px] bg-slate-950 h-screen flex flex-col justify-between py-10 px-6 fixed left-0 top-0 z-30 shadow-2xl overflow-y-auto custom-scrollbar">
         <div>
            <div className="flex items-center space-x-3 mb-12 px-4 cursor-pointer" onClick={() => navigate('/')}>
               <div className="p-2.5 bg-indigo-500 rounded-xl shadow-lg shadow-indigo-500/20"><Brain className="w-8 h-8 text-white" /></div>
               <span className="text-xl font-black uppercase tracking-tighter text-white leading-none">Health AI.</span>
            </div>

            <nav className="space-y-2">
               <SidebarNavLink icon={<LayoutDashboard />} label="Summary" active={activeTab === 'overview'} onClick={() => setActiveTab('overview')} />
               <SidebarNavLink icon={<Activity />} label="Health Scan" active={activeTab === 'analysis'} onClick={() => setActiveTab('analysis')} />
               <SidebarNavLink icon={<Clock />} label="All Results" active={activeTab === 'history'} onClick={() => setActiveTab('history')} />
               <SidebarNavLink icon={<UserIcon />} label="My Profile" active={activeTab === 'settings'} onClick={() => setActiveTab('settings')} />
            </nav>
         </div>

         <div>
            <div className="bg-slate-900 p-6 rounded-[2rem] border border-slate-800 mb-6 group transition-all hover:bg-slate-800/50">
               <div className="flex items-center space-x-3 mb-4">
                  <div className="w-10 h-10 bg-indigo-500/20 rounded-full flex items-center justify-center text-indigo-400 font-black text-xs border border-indigo-500/30">{userData.name?.charAt(0)}</div>
                  <div className="flex flex-col overflow-hidden">
                     <span className="text-white text-xs font-black uppercase truncate">{userData.name}</span>
                     <span className="text-[9px] text-slate-500 font-bold uppercase truncate">Premium Member</span>
                  </div>
               </div>
               <button onClick={handleLogout} className="w-full flex items-center justify-center space-x-2 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-red-400 transition-colors py-2.5 border-t border-slate-800 cursor-pointer">
                  <LogOut className="w-3 h-3" />
                  <span>Log out</span>
               </button>
            </div>
         </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-grow pl-[280px]">
         <header className="h-[90px] border-b border-slate-100 flex items-center justify-between px-12 bg-white sticky top-0 z-20">
            <div>
               <h2 className="text-[10px] font-black uppercase tracking-[0.3em] text-slate-400 mb-1">HEALTH DASHBOARD / {activeTab}</h2>
               <p className="text-lg font-black text-slate-900 uppercase tracking-tighter">{activeTab === 'overview' ? 'Personal Status Centre' : activeTab.toUpperCase()}</p>
            </div>
            <div className="flex items-center space-x-5">
               <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all cursor-pointer hover:shadow-lg"><Bell className="w-5 h-5" /></div>
               <div className="w-10 h-10 bg-slate-50 border border-slate-100 rounded-xl flex items-center justify-center text-slate-400 hover:text-indigo-600 transition-all cursor-pointer hover:shadow-lg"><Settings className="w-5 h-5" /></div>
            </div>
         </header>

         <div className="p-10 lg:p-14">
            <AnimatePresence mode="wait">
               <motion.div key={activeTab} initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}} transition={{duration:0.25}}>
                  {renderContent()}
               </motion.div>
            </AnimatePresence>
         </div>
      </main>
    </div>
  );
};

/* --- TABS --- */

const OverviewTab = ({ history, lineData }) => (
  <div className="space-y-12">
     <div className="grid md:grid-cols-3 gap-8">
        <StatCard label="Total Scans" value={history.length} icon={<Activity />} sub="Full Profile" />
        <StatCard label="AI Integrity" value="98.4%" icon={<ShieldCheck />} sub="Confidence" color="primary" />
        <StatCard label="Latest Diagnostic" value={history[0]?.result || 'Pending'} icon={<TrendingUp />} sub={history[0]?.timestamp ? new Date(history[0].timestamp).toLocaleDateString() : 'Ready to Start'} />
     </div>
     
     <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-xl h-[480px] flex flex-col">
           <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-12">Diagnosis Trends</h3>
           <div className="flex-grow">
              <Line data={lineData} options={{ maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { display: false }, x: { grid: { display: false } } } }} />
           </div>
        </div>
        <div className="lg:col-span-4 bg-white p-10 rounded-[3.5rem] border border-slate-100 shadow-xl flex flex-col overflow-hidden max-h-[480px]">
           <h3 className="text-[11px] font-black uppercase tracking-widest text-slate-400 mb-8">Quick History</h3>
           <div className="space-y-5 overflow-y-auto pr-2 custom-scrollbar flex-grow">
              {history.slice(0, 10).map((h, i) => (
                 <div key={i} className="flex items-center justify-between p-5 bg-slate-50 rounded-2xl border border-slate-100 hover:bg-white hover:shadow-md transition-all">
                    <div className="flex flex-col">
                       <span className="text-[11px] font-black uppercase text-slate-800 leading-none mb-1">{h.result}</span>
                       <span className="text-[9px] font-bold text-slate-400 uppercase">{new Date(h.timestamp).toLocaleTimeString([], { hour:'2-digit', minute:'2-digit' })}</span>
                    </div>
                    <span className="text-[10px] font-black text-indigo-600">{(h.accuracy * 100).toFixed(0)}%</span>
                 </div>
              ))}
              {history.length === 0 && <div className="text-center py-20 opacity-20"><History className="w-8 h-8 mx-auto" /></div>}
           </div>
        </div>
     </div>
  </div>
);

const AnalysisTab = ({ features, setFeatures, handlePredict, loading, result }) => (
  <div className="grid lg:grid-cols-12 gap-10">
     <div className="lg:col-span-7 bg-white p-14 rounded-[3.5rem] border border-slate-100 shadow-2xl">
        <h3 className="text-2xl font-black text-slate-900 mb-12 uppercase tracking-tighter flex items-center">
           <div className="w-2.5 h-10 bg-indigo-600 rounded-full mr-5" />
           Holistic Diagnostic Input
        </h3>
        
        <div className="grid md:grid-cols-2 gap-8">
           <div className="md:col-span-2"><p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 px-2 border-l-2 border-indigo-600/30 ml-2">Physiological Telemetry</p></div>
           <SimpleIn icon={<Heart className="w-4 h-4" />} label="Pulse Rate (ECG)" value={features.ECG_mean} min={FEATURE_SPECS.ECG_mean.min} max={FEATURE_SPECS.ECG_mean.max} unit={FEATURE_SPECS.ECG_mean.unit} range={FEATURE_SPECS.ECG_mean.range} set={v => setFeatures({...features, ECG_mean: v})} />
           <SimpleIn icon={<Droplets className="w-4 h-4" />} label="Sweat Level (EDA)" value={features.EDA_mean} min={FEATURE_SPECS.EDA_mean.min} max={FEATURE_SPECS.EDA_mean.max} unit={FEATURE_SPECS.EDA_mean.unit} range={FEATURE_SPECS.EDA_mean.range} set={v => setFeatures({...features, EDA_mean: v})} />
           <SimpleIn icon={<Thermometer className="w-4 h-4" />} label="Body Temp (Skin)" value={features.TEMP_mean} min={FEATURE_SPECS.TEMP_mean.min} max={FEATURE_SPECS.TEMP_mean.max} unit={FEATURE_SPECS.TEMP_mean.unit} range={FEATURE_SPECS.TEMP_mean.range} set={v => setFeatures({...features, TEMP_mean: v})} />
           <SimpleIn icon={<Activity className="w-4 h-4" />} label="Pulse variability" value={features.ECG_std} min={FEATURE_SPECS.ECG_std.min} max={FEATURE_SPECS.ECG_std.max} unit={FEATURE_SPECS.ECG_std.unit} range={FEATURE_SPECS.ECG_std.range} set={v => setFeatures({...features, ECG_std: v})} />
           
           <div className="md:col-span-2 mt-6"><p className="text-[10px] font-black uppercase text-slate-400 tracking-widest mb-2 px-2 border-l-2 border-indigo-600/30 ml-2">Medical Profile</p></div>
           <SimpleIn icon={<FlaskConical className="w-4 h-4" />} label="Sugar Level (mg/dL)" value={features.sugar} min={FEATURE_SPECS.sugar.min} max={FEATURE_SPECS.sugar.max} unit={FEATURE_SPECS.sugar.unit} range={FEATURE_SPECS.sugar.range} set={v => setFeatures({...features, sugar: v})} />
           <SimpleIn icon={<Database className="w-4 h-4" />} label="Cholesterol Level" value={features.cholesterol} min={FEATURE_SPECS.cholesterol.min} max={FEATURE_SPECS.cholesterol.max} unit={FEATURE_SPECS.cholesterol.unit} range={FEATURE_SPECS.cholesterol.range} set={v => setFeatures({...features, cholesterol: v})} />
        </div>

        <button onClick={handlePredict} disabled={loading} className="w-full bg-indigo-600 text-white font-black py-7 rounded-[2rem] mt-16 shadow-2xl shadow-indigo-600/30 hover:scale-[1.01] hover:bg-slate-900 transition-all flex items-center justify-center space-x-3 text-sm uppercase tracking-[0.2em] cursor-pointer">
           {loading ? <div className="w-7 h-7 border-4 border-white/30 border-t-white rounded-full animate-spin" /> : <><span>Run Health Scan</span><Zap className="w-5 h-5" /></>}
        </button>
     </div>
     
     <div className="lg:col-span-5 flex flex-col justify-center">
        {result ? (
           <motion.div initial={{opacity:0, scale:0.92}} animate={{opacity:1, scale:1}} className={`p-14 rounded-[4rem] text-center border-4 ${result.result.includes('High') ? 'bg-red-50/50 border-red-500/10 text-red-950 shadow-red-200/50' : 'bg-green-50/50 border-green-500/10 text-green-950 shadow-green-200/50'} shadow-2xl`}>
              <div className="mx-auto w-20 h-20 bg-white rounded-[2rem] shadow-lg flex items-center justify-center mb-8 border border-white">
                 {result.result.includes('High') ? <AlertTriangle className="w-10 h-10 text-red-500" /> : <ShieldCheck className="w-10 h-10 text-green-500" />}
              </div>
              <p className="text-[12px] font-black uppercase tracking-[0.3em] mb-3 opacity-40">Diagnostic Report</p>
              <h4 className="text-6xl font-black uppercase tracking-tighter mb-8 leading-none">{result.result}</h4>
              <div className="inline-flex items-center space-x-3 bg-white px-8 py-3 rounded-full text-[11px] font-black uppercase shadow-md text-slate-800">
                 <Zap className="w-4 h-4 text-indigo-600" />
                 <span>Accuracy: {(result.accuracy * 100).toFixed(1)}%</span>
              </div>
           </motion.div>
        ) : (
           <div className="p-20 border-3 border-dashed border-slate-200 rounded-[4rem] text-center opacity-40 bg-white/50">
              <Microscope className="w-20 h-20 mx-auto mb-8 text-slate-300" />
              <p className="font-black uppercase tracking-[0.4em] text-[11px] text-slate-400">Awaiting Diagnostics</p>
           </div>
        )}
     </div>
  </div>
);

const HistoryTab = ({ history, fetchHistory, deleteOne }) => (
  <div className="bg-white p-14 rounded-[3.5rem] border border-slate-100 shadow-2xl">
     <div className="flex justify-between items-center mb-16">
        <h3 className="text-3xl font-black text-slate-900 uppercase tracking-tighter">Medical Records Centre.</h3>
        <button onClick={fetchHistory} className="p-4 bg-slate-50 border border-slate-100 rounded-2xl hover:bg-indigo-600 hover:text-white transition-all cursor-pointer hover:shadow-lg"><History className="w-6 h-6" /></button>
     </div>
     <div className="space-y-6 max-h-[650px] overflow-y-auto pr-4 custom-scrollbar">
        {history.map((h, i) => (
           <div key={i} className="p-10 bg-slate-50 rounded-[3rem] flex items-center justify-between border-2 border-transparent hover:border-indigo-600/20 hover:bg-white transition-all group shadow-sm hover:shadow-xl">
              <div className="flex items-center space-x-10">
                 <div className="w-16 h-16 bg-white rounded-3xl flex items-center justify-center shadow-lg text-slate-300 group-hover:text-indigo-600 transition-colors border border-slate-50"><Activity className="w-8 h-8" /></div>
                 <div>
                    <p className="text-2xl font-black text-slate-950 uppercase tracking-tighter mb-1">{h.result}</p>
                    <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">{new Date(h.timestamp).toLocaleString()}</p>
                 </div>
              </div>
              <div className="flex items-center space-x-14">
                 <div className="text-right flex flex-col items-center">
                    <span className="text-[10px] font-black uppercase text-slate-400 mb-2">Confidence Score</span>
                    <span className="text-2xl font-black text-indigo-600 uppercase tracking-tighter">{(h.accuracy * 100).toFixed(1)}%</span>
                 </div>
                 <div className="w-px h-12 bg-slate-200" />
                 <button onClick={() => deleteOne(h._id)} className="text-slate-300 hover:text-red-500 transition-all cursor-pointer p-3 hover:bg-red-50 rounded-2xl"><Trash2 className="w-6 h-6" /></button>
              </div>
           </div>
        ))}
        {history.length === 0 && <div className="text-center py-40 opacity-20"><History className="w-20 h-20 mx-auto" /></div>}
     </div>
  </div>
);

const SettingsTab = ({ userData, clearAll }) => (
  <div className="max-w-4xl space-y-12">
     <div className="bg-white p-14 rounded-[3.5rem] border border-slate-100 shadow-2xl">
        <div className="flex items-center space-x-12 mb-20">
           <div className="relative">
              <div className="w-36 h-36 bg-slate-900 rounded-[4rem] border-4 border-slate-100 flex items-center justify-center text-6xl font-black text-white uppercase shadow-xl">
                 {userData.name?.charAt(0)}
              </div>
              <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-indigo-600 rounded-2xl border-4 border-white flex items-center justify-center text-white"><ShieldCheck className="w-5 h-5" /></div>
           </div>
           <div className="space-y-3">
              <h3 className="text-5xl font-black text-slate-950 uppercase tracking-tighter leading-none">{userData.name}</h3>
              <div className="inline-flex items-center space-x-3 px-6 py-2 bg-indigo-50 border border-indigo-100 rounded-full">
                 <div className="w-2 h-2 bg-indigo-500 rounded-full animate-pulse" />
                 <span className="text-indigo-600 font-black text-[11px] uppercase tracking-widest leading-none">Security Cleared</span>
              </div>
           </div>
        </div>
        
        <div className="grid md:grid-cols-2 gap-10">
           <InfoItem icon={<Mail />} label="Registered Email" value={userData.email} />
           <InfoItem icon={<MapPin />} label="Profile Region" value="Verfied / EMEA" />
           <InfoItem icon={<ShieldCheck />} label="Authentication" value="MFA Active" />
           <InfoItem icon={<Phone />} label="Device Identity" value="Verified Session" />
        </div>
     </div>

     <div className="bg-red-50/80 p-12 rounded-[3.5rem] border border-red-100 flex items-center justify-between shadow-lg shadow-red-100/50">
        <div>
           <h4 className="text-red-900 font-black uppercase text-sm mb-2 flex items-center">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Restricted Area
           </h4>
           <p className="text-red-500 text-[11px] font-bold uppercase tracking-tight">This will permanently erase your diagnostic scan history from our secure servers.</p>
        </div>
        <button onClick={clearAll} className="px-10 py-4 bg-red-600 text-white rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.2em] hover:bg-slate-900 transition-all cursor-pointer shadow-xl shadow-red-600/20 active:scale-95">Purge Records</button>
     </div>
  </div>
);

/* --- UTILS --- */

const SidebarNavLink = ({ icon, label, active, onClick }) => (
  <button onClick={onClick} className={`w-full flex items-center space-x-5 px-6 py-5 rounded-[1.5rem] transition-all cursor-pointer ${active ? 'bg-indigo-600 text-white shadow-2xl shadow-indigo-600/40 translate-x-1' : 'text-slate-500 hover:bg-slate-900 hover:text-white'}`}>
     {React.cloneElement(icon, { className: "w-5 h-5 flex-shrink-0" })}
     <span className="text-[14px] font-black uppercase tracking-[0.15em]">{label}</span>
  </button>
);

const StatCard = ({ label, value, icon, sub, color }) => (
  <div className={`p-10 bg-white rounded-[3rem] border border-slate-100 shadow-xl flex flex-col justify-between h-[200px] hover:-translate-y-3 transition-all cursor-default`}>
     <div className="flex justify-between items-start">
        <span className="text-[11px] font-black uppercase text-slate-400 tracking-widest">{label}</span>
        <div className={`p-4 rounded-[1.5rem] ${color === 'primary' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/30' : 'bg-slate-50 text-slate-400 border border-slate-100'}`}>{React.cloneElement(icon, { className: "w-5 h-5" })}</div>
     </div>
     <div>
        <h4 className="text-4xl font-black text-slate-950 uppercase tracking-tighter leading-none mb-3">{value}</h4>
        <p className="text-[11px] text-slate-400 font-bold uppercase tracking-widest">{sub}</p>
     </div>
  </div>
);

const SimpleIn = ({ label, value, set, icon, min, max, unit, range }) => (
  <div className="space-y-3 group">
       <label className="text-[11px] font-black text-slate-400 uppercase tracking-widest ml-6 flex items-center group-hover:text-indigo-600 transition-colors">
        <span className="mr-3 text-slate-300 group-hover:text-indigo-600">{icon}</span>
        {label}
     </label>
       <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider ml-6">Range: {range}</p>
       <div className="relative">
            <input
               type="number"
               step="1"
               min={min}
               max={max}
               value={value}
               onChange={e => {
                  const raw = Number(e.target.value);
                  if (Number.isNaN(raw)) return;
                  set(clamp(Math.round(raw), min, max));
               }}
               className="w-full bg-slate-50 border-2 border-slate-100 rounded-[1.8rem] p-5 pl-8 pr-20 text-slate-950 font-black focus:bg-white focus:border-indigo-600/30 transition-all outline-none shadow-sm hover:shadow-md"
            />
            <span className="absolute right-6 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-400 uppercase tracking-wide">{unit}</span>
       </div>
  </div>
);

const InfoItem = ({ icon, label, value }) => (
  <div className="flex space-x-6 items-center p-8 bg-slate-50 rounded-[2.5rem] border border-slate-100 hover:bg-white hover:shadow-xl transition-all">
     <div className="p-4 bg-white rounded-2xl text-slate-400 shadow-md border border-slate-50">{React.cloneElement(icon, { className: "w-5 h-5" })}</div>
     <div>
        <p className="text-[10px] font-black text-slate-400 uppercase mb-1 tracking-widest">{label}</p>
        <p className="text-base font-black text-slate-950 truncate max-w-[180px]">{value}</p>
     </div>
  </div>
);

export default Dashboard;
