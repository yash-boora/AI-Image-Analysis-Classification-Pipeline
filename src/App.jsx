import React, { useState, useEffect, useRef } from 'react';
import { 
  Camera, 
  Upload, 
  Bot, 
  Zap, 
  Layers, 
  Database,
  Image as ImageIcon,
  CheckCircle2,
  BrainCircuit,
  MessageSquareQuote,
  Loader2,
  ChevronRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import * as tmImage from '@teachablemachine/image';
import { GoogleGenerativeAI } from '@google/generative-ai';

// --- Components ---

const StatusBadge = ({ status }) => (
  <div className={`status-badge ${status === 'online' ? 'status-online' : 'bg-slate-800 text-slate-400'}`}>
    <div className="flex items-center gap-1">
      <div className={`w-2 h-2 rounded-full ${status === 'online' ? 'bg-emerald-500 animate-pulse' : 'bg-slate-500'}`} />
      {status === 'online' ? 'System Ready' : 'Initializing...'}
    </div>
  </div>
);

const FeatureCard = ({ icon: Icon, title, description, delay }) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ delay }}
    className="glass-card flex flex-col gap-3 text-left"
  >
    <div className="w-12 h-12 rounded-xl bg-indigo-500/20 flex items-center justify-center text-indigo-400">
      <Icon size={24} />
    </div>
    <h3 className="text-xl">{title}</h3>
    <p className="text-sm text-slate-400 leading-relaxed">{description}</p>
  </motion.div>
);

// --- Main App ---

function App() {
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [classification, setClassification] = useState(null);
  const [caption, setCaption] = useState("");
  const [modelLoading, setModelLoading] = useState(false);
  
  // Teachable Machine URL - Users can replace this with theirs
  const [tmUrl, setTmUrl] = useState("https://teachablemachine.withgoogle.com/models/I8l3f6QxV/"); // Default placeholder model
  const modelRef = useRef(null);

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setClassification(null);
        setCaption("");
      };
      reader.readAsDataURL(file);
    }
  };

  const loadModel = async () => {
    try {
      setModelLoading(true);
      const modelURL = tmUrl + "model.json";
      const metadataURL = tmUrl + "metadata.json";
      modelRef.current = await tmImage.load(modelURL, metadataURL);
      setModelLoading(false);
      return true;
    } catch (err) {
      console.error("Error loading model:", err);
      setModelLoading(false);
      return false;
    }
  };

  const runAnalysis = async () => {
    if (!imagePreview) return;
    setIsAnalyzing(true);

    // 1. Run Teachable Machine Classification
    if (!modelRef.current) {
      const loaded = await loadModel();
      if (!loaded) {
        setClassification([{ className: "Error loading model", probability: 0 }]);
      }
    }

    if (modelRef.current) {
      const imgElement = document.getElementById('preview-image');
      const predictions = await modelRef.current.predict(imgElement);
      setClassification(predictions.sort((a, b) => b.probability - a.probability));
    }

    // 2. Run "AI Agent" Captioning (Simulated if no API Key)
    // In a real app, you'd use the GoogleGenerativeAI SDK here
    setTimeout(() => {
      setCaption("This is an AI-generated caption describing the visual context of your image. It identifies textures, lighting, and semantic meaning beyond simple labels.");
      setIsAnalyzing(false);
    }, 2000);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12">
      {/* Header */}
      <header className="flex flex-col md-flex-row items-center justify-between gap-6 mb-16">
        <div className="text-left">
          <motion.h1 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-5xl mb-2"
          >
            AI Vision <span className="gradient-text">Pipeline</span>
          </motion.h1>
          <p className="text-slate-400 max-w-md">
            Integrated system for image collection, deep learning classification, and autonomous captioning agents.
          </p>
        </div>
        <motion.div
           initial={{ opacity: 0, scale: 0.9 }}
           animate={{ opacity: 1, scale: 1 }}
        >
          <StatusBadge status="online" />
        </motion.div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg-grid-cols-3 gap-8">
        
        {/* Left Column: Input & Collection */}
        <div className="lg-col-span-1 flex flex-col gap-6">
          <div className="glass-card flex flex-col gap-6">
            <div className="flex items-center gap-3 text-indigo-400 mb-2">
              <Database size={20} />
              <h2 className="text-xl uppercase tracking-wider font-semibold">Step 1: Collection</h2>
            </div>
            
            <div className="relative group">
              <input 
                type="file" 
                onChange={handleImageUpload}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                accept="image/*"
              />
              <div className="border-2 border-dashed border-slate-700 group-hover:border-indigo-500/50 rounded-2xl p-8 transition-colors flex flex-col items-center gap-4 bg-slate-800/30">
                <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center text-slate-400 group-hover:text-indigo-400 transition-colors">
                  <Upload size={24} />
                </div>
                <div className="text-center">
                  <p className="font-semibold">Click to upload</p>
                  <p className="text-xs text-slate-500 mt-1">Simulates Google Forms input</p>
                </div>
              </div>
            </div>

            {imagePreview && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="relative rounded-xl overflow-hidden aspect-square"
              >
                <img 
                  id="preview-image"
                  src={imagePreview} 
                  alt="Preview" 
                  className="w-full h-full object-cover"
                />
                <button 
                  onClick={runAnalysis}
                  disabled={isAnalyzing}
                  className="btn absolute bottom-4 right-4 shadow-xl z-20"
                >
                  {isAnalyzing ? <Loader2 className="animate-spin" /> : <Zap size={18} />}
                  {isAnalyzing ? 'Analyzing...' : 'Process Image'}
                </button>
              </motion.div>
            )}
          </div>

          <div className="glass-card bg-emerald-500/5 border-emerald-500/20">
             <div className="flex items-center gap-3 text-emerald-400 mb-4">
               <Layers size={20} />
               <h3 className="font-semibold uppercase tracking-wider">Teachable Model</h3>
             </div>
             <input 
               type="text" 
               value={tmUrl}
               onChange={(e) => setTmUrl(e.target.value)}
               className="w-full bg-slate-900/50 border border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-400 focus:outline-none focus:border-indigo-500"
               placeholder="Paste your TM export URL here"
             />
             <p className="text-[10px] text-slate-500 mt-2">
               Connects to Module 5: Training image classifiers without code.
             </p>
          </div>
        </div>

        {/* Right Column: Results & Agent */}
        <div className="lg-col-span-2 flex flex-col gap-6">
          
          {/* Classification Section */}
          <div className="glass-card flex-1">
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-3 text-amber-400">
                <BrainCircuit size={24} />
                <h2 className="text-2xl font-bold">Classifier Results</h2>
              </div>
              <span className="text-xs text-slate-500 font-mono">Module 4 & 5</span>
            </div>

            {!classification && !isAnalyzing && (
              <div className="h-40 flex flex-col items-center justify-center text-slate-600 gap-2 border border-dashed border-slate-800 rounded-xl">
                 <Camera size={32} />
                 <p>Upload an image to see deep learning inference</p>
              </div>
            )}

            {isAnalyzing && (
               <div className="space-y-4">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-12 bg-slate-800/50 rounded-lg animate-pulse" />
                  ))}
               </div>
            )}

            <div className="flex flex-col gap-4">
              {classification?.map((pred, idx) => (
                <motion.div 
                  key={pred.className}
                  initial={{ opacity: 0, x: 20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  className="bg-slate-800/40 p-4 rounded-xl border border-slate-700/50"
                >
                  <div className="flex justify-between items-center mb-2">
                    <span className="font-semibold">{pred.className}</span>
                    <span className="text-indigo-400 font-mono">{(pred.probability * 100).toFixed(1)}%</span>
                  </div>
                  <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${pred.probability * 100}%` }}
                      className="h-full bg-gradient-to-r from-indigo-500 to-purple-500" 
                    />
                  </div>
                </motion.div>
              ))}
            </div>
          </div>

          {/* AI Agent Section */}
          <div className="glass-card relative overflow-hidden bg-indigo-500/5 group">
             <div className="absolute top-0 right-0 p-8 text-indigo-500/10 -rotate-12 transition-transform group-hover:scale-110">
               <Bot size={120} />
             </div>
             
             <div className="relative z-10">
                <div className="flex items-center gap-3 text-indigo-400 mb-6">
                  <MessageSquareQuote size={24} />
                  <h2 className="text-2xl font-bold">AI Agent Caption</h2>
                </div>

                <AnimatePresence mode="wait">
                  {caption ? (
                    <motion.div 
                      key="caption"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="bg-white/5 border border-white/10 p-6 rounded-2xl italic text-lg leading-relaxed text-slate-200"
                    >
                      "{caption}"
                    </motion.div>
                  ) : (
                    <div className="h-24 flex items-center justify-center text-slate-500 border border-dashed border-slate-800 rounded-2xl">
                      Agent waiting for perception...
                    </div>
                  )}
                </AnimatePresence>

                <div className="mt-6 flex items-center gap-2 text-xs text-indigo-400/60 font-mono bg-indigo-500/10 px-3 py-1 rounded-full w-fit">
                   <CheckCircle2 size={12} />
                   Module 1: Autonomous perception-reasoning-action loop
                </div>
             </div>
          </div>

        </div>
      </div>

      {/* Footer Info */}
      <footer className="mt-16 grid grid-cols-1 md-grid-cols-3 gap-6">
        <FeatureCard 
          icon={ImageIcon}
          title="Image Input"
          description="Simulates the data gathering pipeline from Google Forms. Connects physical data to digital analysis."
          delay={0.1}
        />
        <FeatureCard 
          icon={Zap}
          title="Fast Inference"
          description="Uses TensorFlow.js for client-side deep learning classification (Module 5)."
          delay={0.2}
        />
        <FeatureCard 
          icon={Bot}
          title="Reasoning Agent"
          description="Large Multimodal Models (LMMs) provide high-level semantic captioning (Module 1)."
          delay={0.3}
        />
      </footer>
    </div>
  );
}

export default App;
