import React, { useState, useRef } from 'react';
import { removeBackground } from '@imgly/background-removal';
import { Upload, Image as ImageIcon, Download, Trash2, Loader2, CheckCircle2, AlertCircle, X, Wand2, Sparkles, Layers, ChevronRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

const App = () => {
  const [image, setImage] = useState(null);
  const [processedImage, setProcessedImage] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState(null);

  const fileInputRef = useRef(null);

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file && file.type.startsWith('image/')) {
      handleImageUpload(file);
    } else {
      setError('Oups ! Merci de déposer une image valide (JPG, PNG, WEBP).');
    }
  };

  const handleImageUpload = (file) => {
    setError(null);
    setImage(null);
    setProcessedImage(null);

    // Preview original
    const reader = new FileReader();
    reader.onload = (e) => {
      setImage(e.target?.result);
      processImage(file);
    };
    reader.readAsDataURL(file);
  };

  const processImage = async (file) => {
    setIsProcessing(true);
    setProgress(0);

    try {
      // Direct high quality removal
      const resultBlob = await removeBackground(file, {
        progress: (step, current, total) => {
          const p = Math.round((current / total) * 100);
          setProgress(p);
        },
        output: {
          format: 'image/png',
          quality: 1.0,
        }
      });

      const url = URL.createObjectURL(resultBlob);
      setProcessedImage(url);
    } catch (err) {
      console.error(err);
      setError('Désolé, une erreur est survenue lors du traitement. Réessayez avec une image moins lourde.');
    } finally {
      setIsProcessing(false);
    }
  };

  const downloadImage = () => {
    if (!processedImage) return;
    const link = document.createElement('a');
    link.href = processedImage;
    link.download = 'removed-bg-hd.png';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const reset = () => {
    setImage(null);
    setProcessedImage(null);
    setIsProcessing(false);
    setProgress(0);
    setError(null);
  };

  return (
    <div className="min-h-screen selection:bg-violet-500/10 font-sans">
      <div className="hero-bg" />

      <main className="max-w-6xl mx-auto px-6 pt-16 pb-24 relative z-10">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          className="text-center mb-20 space-y-6"
        >
          <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full glass-morphism text-violet-600 text-sm font-semibold tracking-wide shadow-sm border-violet-200">
            <Sparkles size={16} className="text-violet-500" />
            L'IA la plus précise du marché
          </div>
          <h1 className="text-6xl md:text-8xl font-black text-violet-950 tracking-tight leading-none">
            Détourage <span className="bg-clip-text text-transparent bg-gradient-to-r from-violet-600 via-fuchsia-600 to-indigo-600">Magique.</span>
          </h1>
          <p className="text-2xl text-violet-900/60 max-w-3xl mx-auto font-light leading-relaxed">
            Supprimez l'arrière-plan de vos photos avec une qualité chirurgicale. <br />
            <span className="font-medium text-violet-600 underline decoration-violet-200 underline-offset-8">Gratuit, rapide et en ultra-haute définition.</span>
          </p>
        </motion.div>

        {/* Action Panel */}
        <section className="relative">
          <AnimatePresence mode="wait">
            {!image ? (
              <motion.div
                key="dropzone"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className={cn(
                  "drop-zone h-[550px] flex flex-col items-center justify-center rounded-[3rem] glass-card",
                  isDragging ? "drop-zone-active" : "border-violet-100 hover:border-violet-300 hover:shadow-2xl transition-all"
                )}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
              >
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  onChange={(e) => e.target.files?.[0] && handleImageUpload(e.target.files[0])}
                  accept="image/*"
                />

                <div className="relative group cursor-pointer mb-10">
                  <div className="absolute -inset-6 bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-full blur-xl opacity-20 group-hover:opacity-40 transition duration-700"></div>
                  <div className="relative bg-white p-10 rounded-[2rem] shadow-2xl transition-transform group-hover:scale-110 border border-violet-50">
                    <Upload size={56} className="text-violet-600" />
                  </div>
                </div>

                <div className="text-center space-y-4">
                  <p className="text-3xl font-bold text-violet-950 tracking-tight">
                    Glissez votre image ici
                  </p>
                  <p className="text-violet-400 max-w-sm text-lg font-light">
                    JPG, PNG ou WebP. Vos fichiers ne quittent jamais votre navigateur.
                  </p>
                  <div className="mt-8">
                    <button className="btn-primary flex items-center gap-3">
                      Ouvrir le dossier <ChevronRight size={20} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="results"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="grid lg:grid-cols-2 gap-10 items-stretch"
              >
                {/* Original View */}
                <div className="space-y-6 flex flex-col">
                  <div className="flex items-center justify-between px-4">
                    <h3 className="text-sm font-bold text-slate-400 flex items-center gap-2 uppercase tracking-[0.2em]">
                      <ImageIcon size={16} className="text-slate-300" /> Originale
                    </h3>
                  </div>
                  <div className="rounded-[3rem] bg-white border border-violet-50 shadow-2xl overflow-hidden flex-grow flex items-center justify-center p-8 relative min-h-[500px]">
                    <img src={image} alt="Original" className="max-w-full max-h-full object-contain rounded-2xl shadow-xl" />
                    <div className="absolute bottom-6 right-8 bg-black/50 backdrop-blur-md text-white text-[10px] px-3 py-1 rounded-full uppercase tracking-widest font-bold">Source</div>
                  </div>
                </div>

                {/* Processed View */}
                <div className="space-y-6 flex flex-col">
                  <div className="flex items-center justify-between px-4">
                    <h3 className="text-sm font-bold text-violet-500 flex items-center gap-2 uppercase tracking-[0.2em]">
                      <CheckCircle2 size={16} className={processedImage ? "text-green-500" : "text-violet-400"} /> Résultat HD
                    </h3>
                    {processedImage && (
                      <button onClick={reset} className="text-sm text-slate-400 hover:text-red-500 flex items-center gap-2 transition-all font-medium">
                        <Trash2 size={16} /> Recommencer
                      </button>
                    )}
                  </div>

                  <div className="rounded-[3rem] transparency-grid border border-violet-50 shadow-2xl overflow-hidden flex-grow flex items-center justify-center p-8 relative min-h-[500px]">
                    {isProcessing ? (
                      <div className="flex flex-col items-center gap-10">
                        <div className="relative">
                          <div className="absolute -inset-8 bg-violet-500/10 blur-3xl rounded-full animate-pulse"></div>
                          <Loader2 size={80} className="text-violet-600 animate-spin stroke-[1.5px]" />
                          <div className="absolute inset-0 flex items-center justify-center font-black text-violet-700">
                            {progress}%
                          </div>
                        </div>
                        <div className="space-y-4 text-center">
                          <p className="text-2xl font-bold text-slate-800">Magie en cours...</p>
                          <p className="text-sm text-slate-400 uppercase tracking-widest font-medium">Traitement IA par segmentation</p>
                        </div>
                        {/* Progress bar container */}
                        <div className="w-72 h-3 bg-violet-100/50 rounded-full overflow-hidden p-0.5 border border-violet-100 shadow-inner">
                          <motion.div
                            className="h-full bg-gradient-to-r from-violet-600 to-fuchsia-600 rounded-full shadow-[0_0_15px_rgba(139,92,246,0.5)]"
                            initial={{ width: 0 }}
                            animate={{ width: `${progress}%` }}
                          />
                        </div>
                      </div>
                    ) : processedImage ? (
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="relative w-full h-full flex items-center justify-center"
                      >
                        <img
                          src={processedImage}
                          alt="Résultat HD"
                          className="max-w-full max-h-full object-contain filter drop-shadow-[0_25px_50px_rgba(0,0,0,0.15)]"
                        />
                        <div className="absolute bottom-6 right-8 bg-violet-600 text-white text-[10px] px-3 py-1 rounded-full uppercase tracking-widest font-bold shadow-lg">Transparent</div>
                      </motion.div>
                    ) : (
                      <div className="text-slate-300 flex flex-col items-center gap-3">
                        <Layers size={40} className="opacity-20 translate-y-2" />
                        <p className="font-medium">Préparation du canevas...</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Error message */}
                {error && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="lg:col-span-2 flex items-center gap-4 p-5 bg-red-50 border border-red-100 text-red-600 rounded-[2rem] shadow-xl"
                  >
                    <AlertCircle size={24} />
                    <span className="font-semibold">{error}</span>
                    <button onClick={() => setError(null)} className="ml-auto bg-white p-2 rounded-full hover:bg-red-100 transition-colors">
                      <X size={20} />
                    </button>
                  </motion.div>
                )}

                {/* Action Footer */}
                <div className="lg:col-span-2 flex justify-center pt-10">
                  {processedImage && (
                    <motion.button
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onClick={downloadImage}
                      className="btn-primary group flex items-center gap-4 px-12 py-5 text-xl"
                    >
                      <Download size={28} className="transition-transform group-hover:translate-y-1" />
                      Télécharger mon image HD
                      <div className="ml-6 pl-6 border-l border-white/30 text-xs font-bold uppercase tracking-widest opacity-80">
                        PNG PREMIUM
                      </div>
                    </motion.button>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </section>

        {/* Features - Premium style */}
        <section className="mt-40 grid md:grid-cols-3 gap-12">
          {[
            {
              title: "Détection Intelligente",
              text: "Une IA entraînée sur des millions d'images pour isoler chaque mèche de cheveux et chaque détail.",
              icon: <Wand2 className="text-violet-500" />
            },
            {
              title: "Confidentialité Totale",
              text: "Le traitement se fait directement sur votre machine. Aucune donnée n'est envoyée dans le cloud.",
              icon: <div className="text-blue-500"><Sparkles size={24} /></div>
            },
            {
              title: "Export HD Gratuit",
              text: "Contrairement aux autres services, nous ne limitons pas la résolution. Téléchargez en pleine qualité.",
              icon: <ImageIcon className="text-pink-500" />
            }
          ].map((feature, i) => (
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1, duration: 0.6 }}
              viewport={{ once: true }}
              key={i}
              className="p-10 rounded-[2.5rem] bg-white border border-violet-50 hover:border-violet-200 shadow-sm hover:shadow-2xl transition-all group"
            >
              <div className="w-14 h-14 bg-violet-50 rounded-2xl flex items-center justify-center mb-8 group-hover:scale-110 transition-transform shadow-inner">
                {feature.icon}
              </div>
              <h4 className="text-2xl font-bold text-slate-800 mb-4 tracking-tight">{feature.title}</h4>
              <p className="text-slate-500 leading-relaxed font-light">{feature.text}</p>
            </motion.div>
          ))}
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-violet-50 bg-white py-16 mt-32 relative overflow-hidden">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-violet-600 to-fuchsia-600 rounded-[1rem] flex items-center justify-center shadow-xl">
              <ImageIcon size={24} className="text-white" />
            </div>
            <span className="font-black text-2xl tracking-tighter text-slate-900">REMOVER<span className="text-violet-600">.</span>AI</span>
          </div>
          <p className="text-slate-400 text-sm font-medium">
            L'outil de détourage nouvelle génération • 2026
          </p>
          <div className="flex items-center gap-10 text-sm font-bold text-slate-500 uppercase tracking-widest">
            <a href="#" className="hover:text-violet-600 transition-colors">Politique</a>
            <a href="#" className="hover:text-violet-600 transition-colors">API Node.js</a>
            <a href="#" className="hover:text-violet-600 transition-colors">Support</a>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
