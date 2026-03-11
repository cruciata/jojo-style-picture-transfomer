import React, { useState, useRef, useMemo, useEffect, Component, ErrorInfo, ReactNode } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Sparkles, Image as ImageIcon, Loader2, Zap, Download, RefreshCw, BookOpen } from 'lucide-react';
import html2canvas from 'html2canvas';
import { transformToJoJoStyle } from './services/geminiService';
import { compressImage } from './utils/imageUtils';
import { StandRadarChart } from './components/StandRadarChart';
import { db, auth, handleFirestoreError, OperationType } from './firebase';
import { doc, onSnapshot, updateDoc, increment, setDoc, getDoc } from 'firebase/firestore';
import { signInWithPopup, GoogleAuthProvider, onAuthStateChanged } from 'firebase/auth';

// Error Boundary Component
interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-jojo-yellow flex items-center justify-center p-4">
          <div className="bg-white p-8 manga-border max-w-md w-full text-center">
            <h2 className="text-2xl font-black mb-4">噢！发生了意外错误 / OH NO!</h2>
            <p className="mb-6 text-gray-700">
              {this.state.error?.message.startsWith('{') 
                ? "数据库访问受限或发生错误。请尝试重新登录。" 
                : "程序运行中出现了一些小插曲，请刷新页面重试。"}
            </p>
            <button 
              onClick={() => window.location.reload()}
              className="bg-black text-white px-6 py-3 font-bold uppercase tracking-widest hover:bg-jojo-pink transition-colors"
            >
              刷新页面 / REFRESH
            </button>
          </div>
        </div>
      );
    }

    return (this as any).props.children;
  }
}

// JoJo-themed loading messages
const LOADING_MESSAGES = [
  "正在觉醒替身能力...",
  "荒木老师正在构思你的线条...",
  "正在注入黄金精神...",
  "正在调整拟声词层级...",
  "正在计算你的六维属性...",
  "正在绘制戏剧性的阴影...",
  "欧拉欧拉欧拉欧拉！",
  "木大木大木大木大！",
  "正在穿越杜王町...",
  "正在寻找箭的继承者..."
];

interface StandStats {
  power: string;
  speed: string;
  range: string;
  durability: string;
  precision: string;
  potential: string;
}

interface StandProfile {
  name: string;
  name_jp?: string;
  name_en?: string;
  master_jp?: string;
  master_cn?: string;
  ability: string;
  stats: StandStats;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

function AppContent() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [transformedImage, setTransformedImage] = useState<string | null>(null);
  const [standProfile, setStandProfile] = useState<StandProfile | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [loadingMessage, setLoadingMessage] = useState(LOADING_MESSAGES[0]);
  const [error, setError] = useState<string | null>(null);
  const [globalCount, setGlobalCount] = useState<number>(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resultRef = useRef<HTMLDivElement>(null);

  // Real-time global counter from Firebase
  useEffect(() => {
    const counterRef = doc(db, 'counters', 'global');
    
    const unsubscribe = onSnapshot(counterRef, (snapshot) => {
      if (snapshot.exists()) {
        setGlobalCount(snapshot.data().count || 0);
      } else {
        setGlobalCount(0);
      }
    }, (err) => {
      handleFirestoreError(err, OperationType.GET, 'counters/global');
    });

    return () => unsubscribe();
  }, []);

  // Generate a random volume number on load
  const volumeNumber = useMemo(() => Math.floor(Math.random() * 100) + 1, []);

  // Cycle through loading messages
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isProcessing) {
      let index = 0;
      interval = setInterval(() => {
        index = (index + 1) % LOADING_MESSAGES.length;
        setLoadingMessage(LOADING_MESSAGES[index]);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isProcessing]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setMimeType(file.type);
        setTransformedImage(null);
        setStandProfile(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleTransform = async () => {
    if (!selectedImage) return;

    setIsProcessing(true);
    setError(null);
    try {
      // Option A: Compress image before sending to Gemini - Further reduced to 768px for speed
      console.log("Compressing image...");
      const compressedBase64 = await compressImage(selectedImage, 768, 0.75);
      
      console.log("Transforming image...");
      const result = await transformToJoJoStyle(compressedBase64, 'image/jpeg');
      setTransformedImage(result.imageUrl);
      setStandProfile(result.standProfile);

      // Update global counter in Firebase
      const counterRef = doc(db, 'counters', 'global');
      try {
        await updateDoc(counterRef, {
          count: increment(1)
        });
      } catch (err) {
        // If document doesn't exist, try to create it (will only work if user is admin)
        try {
          await setDoc(counterRef, { count: 1 });
        } catch (innerErr) {
          handleFirestoreError(innerErr, OperationType.WRITE, 'counters/global');
        }
      }
    } catch (err) {
      setError("Failed to transform image. Please try again.");
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const reset = () => {
    setSelectedImage(null);
    setTransformedImage(null);
    setStandProfile(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const handleDownload = async () => {
    if (resultRef.current) {
      try {
        // Add a tiny delay to ensure all elements are rendered
        await new Promise(resolve => setTimeout(resolve, 500));
        
        const canvas = await html2canvas(resultRef.current, {
          useCORS: true,
          allowTaint: true,
          backgroundColor: '#FFD700',
          scale: 2,
          logging: false,
          onclone: (clonedDoc) => {
            // Ensure images in the clone are loaded
            const images = clonedDoc.getElementsByTagName('img');
            for (let i = 0; i < images.length; i++) {
              images[i].crossOrigin = "anonymous";
            }
          }
        });
        
        const link = document.createElement('a');
        link.download = `JOJO_STAND_${standProfile?.name || 'RESULT'}.png`;
        link.href = canvas.toDataURL('image/png', 1.0);
        link.click();
      } catch (e) {
        console.error("Download failed:", e);
        setError("保存图片失败，请尝试截图保存。");
      }
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 font-sans selection:bg-jojo-purple selection:text-white">
      {/* Manga Header Bar */}
      <div className="w-full max-w-5xl bg-black text-white px-4 py-2 flex justify-between items-center mb-8 manga-border relative z-10">
        <div className="flex items-center gap-2 font-black italic text-xl tracking-tighter">
          <BookOpen size={24} className="text-jojo-yellow" />
          少年JUMP 漫画
        </div>
        
        <div className="flex items-center gap-4">
          <div className="bg-jojo-green text-black px-3 py-1 font-black text-lg flex items-center gap-2">
            <Zap size={18} />
            第 {volumeNumber} 卷
          </div>
          <div className="bg-jojo-pink text-white px-2 sm:px-3 py-1 font-black text-sm sm:text-lg ml-1 sm:ml-2 flex items-center gap-1 sm:gap-2">
            <Sparkles size={16} />
            <span className="hidden xs:inline">觉醒者:</span> {globalCount}
          </div>
        </div>
      </div>

      {/* Main Title Area */}
      <header className="w-full max-w-5xl flex flex-col items-center mb-12 relative z-10">
        <motion.div 
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="relative z-10"
        >
          <h1 className="text-7xl md:text-9xl jojo-title text-jojo-pink italic transform -skew-x-12 leading-none">
            JOJO
          </h1>
          <div className="text-center mt-[-10px]">
            <span className="bg-jojo-blue text-white px-6 py-1 text-2xl md:text-4xl font-black italic transform -skew-x-12 inline-block border-4 border-black">
              奇妙冒险
            </span>
          </div>
        </motion.div>
        
        {/* Floating Katakana - Increased quantity */}
        <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
          <div className="absolute top-10 left-10 text-black text-6xl font-black opacity-10 animate-float">ゴ</div>
          <div className="absolute top-40 right-20 text-black text-8xl font-black opacity-10 animate-float" style={{ animationDelay: '1s' }}>ゴ</div>
          <div className="absolute bottom-20 left-1/4 text-black text-7xl font-black opacity-10 animate-float" style={{ animationDelay: '2s' }}>ゴ</div>
          <div className="absolute top-1/2 right-1/3 text-black text-5xl font-black opacity-10 animate-float" style={{ animationDelay: '0.5s' }}>ゴ</div>
          <div className="absolute bottom-10 right-10 text-black text-9xl font-black opacity-10 animate-float" style={{ animationDelay: '1.5s' }}>ゴ</div>
          <div className="absolute top-1/4 left-1/2 text-black text-4xl font-black opacity-10 animate-float" style={{ animationDelay: '2.5s' }}>ゴ</div>
          <div className="absolute bottom-1/3 left-10 text-black text-6xl font-black opacity-10 animate-float" style={{ animationDelay: '0.8s' }}>ゴ</div>
          <div className="absolute top-1/3 left-1/4 text-black text-8xl font-black opacity-10 animate-float" style={{ animationDelay: '1.2s' }}>ゴ</div>
          <div className="absolute bottom-1/4 right-1/4 text-black text-7xl font-black opacity-10 animate-float" style={{ animationDelay: '1.8s' }}>ゴ</div>
          <div className="absolute top-3/4 left-1/3 text-black text-5xl font-black opacity-10 animate-float" style={{ animationDelay: '2.2s' }}>ゴ</div>
        </div>
      </header>

      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-start mb-16 relative z-10">
        {/* Input Panel */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white font-black">1</div>
            <h2 className="font-black text-2xl uppercase italic">上传素材</h2>
          </div>
          
          <div 
            className={`relative aspect-[3/4] manga-border bg-white overflow-hidden group cursor-pointer transition-all hover:scale-[1.01] ${!selectedImage ? 'border-dashed' : ''}`}
            onClick={() => !isProcessing && fileInputRef.current?.click()}
          >
            {selectedImage ? (
              <img 
                src={selectedImage} 
                alt="Selected" 
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="absolute inset-0 flex flex-col items-center justify-center text-zinc-400 space-y-4">
                <div className="w-24 h-24 rounded-full border-4 border-zinc-200 flex items-center justify-center group-hover:border-jojo-pink transition-colors">
                  <Upload size={40} className="group-hover:text-jojo-pink transition-colors" />
                </div>
                <span className="font-black uppercase tracking-widest text-lg">选择照片</span>
              </div>
            )}
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleFileChange} 
              className="hidden" 
              accept="image/*"
            />
          </div>

          <div className="flex flex-col gap-4">
            <button
              onClick={handleTransform}
              disabled={!selectedImage || isProcessing}
              className={`flex-1 font-black py-5 px-6 manga-border transform hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center gap-3 uppercase tracking-tighter text-2xl italic ${
                !selectedImage || isProcessing
                  ? 'bg-zinc-300 text-zinc-500 cursor-not-allowed grayscale'
                  : 'bg-jojo-purple text-white hover:bg-black'
              }`}
            >
              {isProcessing ? (
                <>
                  <Loader2 className="animate-spin" />
                  {loadingMessage}
                </>
              ) : (
                <>
                  <Zap className="fill-current" />
                  开始转换！
                </>
              )}
            </button>
            
            {selectedImage && (
              <button
                onClick={reset}
                disabled={isProcessing}
                className="bg-white hover:bg-zinc-100 text-black p-5 manga-border transition-all flex items-center justify-center"
              >
                <RefreshCw size={28} />
              </button>
            )}
          </div>
        </section>

        {/* Output Panel */}
        <section className="space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 bg-black rounded-full flex items-center justify-center text-white font-black">2</div>
            <h2 className="font-black text-2xl uppercase italic">转换结果</h2>
          </div>

          <div className="w-full">
            <AnimatePresence mode="wait">
              {transformedImage ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="flex flex-col space-y-6"
                >
                  {/* The Result Panel to be Captured */}
                  <div 
                    ref={resultRef}
                    className="bg-jojo-yellow p-6 md:p-10 manga-border flex flex-col space-y-8 relative overflow-hidden w-full"
                    style={{ color: '#000000' }}
                  >
                    {/* Stand Name Info (Top) */}
                    <div className="flex flex-col border-b-4 border-black pb-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-baseline space-x-3">
                          <span className="bg-black text-white px-3 py-1 font-black italic text-lg md:text-xl">[STAND NAME]</span>
                          <span className="text-xl md:text-2xl font-bold">「 替身名字 」</span>
                        </div>
                        <div className="text-right">
                          <div 
                            className="bg-jojo-pink text-white px-3 py-1 font-black italic text-sm md:text-base transform -rotate-2"
                            style={{ boxShadow: '4px 4px 0px rgba(0,0,0,0.2)' }}
                          >
                            AWAKENING NO. {globalCount}
                          </div>
                        </div>
                      </div>
                      <div className="mt-6">
                        <h2 className="text-4xl md:text-6xl font-black italic tracking-tighter leading-tight text-jojo-purple">
                          {standProfile?.name_jp || 'ゴールド・エクスペリエンス'}
                        </h2>
                        <div className="flex items-baseline space-x-4 mt-2">
                          <p className="text-xl md:text-3xl font-bold">
                            「 {standProfile?.name} 」
                          </p>
                          <p className="text-lg md:text-xl font-black italic opacity-60">
                            ({standProfile?.name_en || 'Gold Experience'})
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* Main Content: Stats & Image */}
                    <div className="flex flex-col xl:flex-row gap-10 items-start">
                      {/* Left: Radar Chart & Ability */}
                      <div className="w-full xl:w-1/2 flex flex-col items-center space-y-6">
                        <div className="transform scale-90 md:scale-100 origin-center rounded-full p-4" style={{ backgroundColor: 'rgba(255, 255, 255, 0.3)' }}>
                          <StandRadarChart stats={standProfile!.stats} />
                        </div>
                        <div className="bg-black text-white p-5 w-full manga-border relative">
                          <div 
                            className="absolute -top-3 -left-3 bg-jojo-pink text-white px-2 py-0.5 text-xs font-black italic"
                            style={{ boxShadow: '4px 4px 0px rgba(0,0,0,0.2)' }}
                          >
                            ABILITY
                          </div>
                          <h4 className="font-black italic text-xl mb-2 text-jojo-yellow">能力描述 / ABILITY</h4>
                          <p className="text-sm md:text-base font-medium leading-relaxed opacity-90">
                            {standProfile?.ability}
                          </p>
                        </div>
                      </div>

                      {/* Right: Transformed Image */}
                      <div className="w-full xl:w-1/2 relative">
                        <div className="comic-panel shadow-[15px_15px_0px_rgba(0,0,0,0.1)]">
                          <img 
                            src={transformedImage} 
                            alt="JoJo Style" 
                            className="w-full h-auto border-4 border-black block"
                          />
                          {/* Menacing Effects Overlay */}
                          <div className="absolute top-6 right-6 text-5xl md:text-7xl font-black text-black opacity-30 select-none pointer-events-none animate-pulse">
                            ゴゴゴ
                          </div>
                          <div className="absolute bottom-6 left-6 text-5xl md:text-7xl font-black text-black opacity-30 select-none pointer-events-none animate-pulse" style={{ animationDelay: '0.5s' }}>
                            ドドド
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Aesthetic Background Elements */}
                    <div className="absolute top-0 right-0 w-64 h-64 rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)' }}></div>
                    <div className="absolute bottom-0 left-0 w-96 h-96 rounded-full translate-y-1/2 -translate-x-1/2 pointer-events-none" style={{ backgroundColor: 'rgba(255, 20, 147, 0.05)' }}></div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-4">
                    <button
                      onClick={handleDownload}
                      className="flex-1 py-5 bg-black text-white font-black italic text-xl flex items-center justify-center space-x-3 hover:bg-gray-800 transition-all manga-border transform hover:-translate-y-1 active:translate-y-0"
                    >
                      <Download size={24} />
                      <span>保存结果 / SAVE RESULT</span>
                    </button>
                    <button
                      onClick={reset}
                      className="px-10 py-5 bg-white text-black font-black italic text-xl flex items-center justify-center hover:bg-gray-100 transition-all manga-border transform hover:-translate-y-1 active:translate-y-0"
                    >
                      <RefreshCw size={24} />
                    </button>
                  </div>
                </motion.div>
              ) : (
                <div className="relative aspect-[3/4] manga-border bg-white overflow-hidden comic-panel">
                  <motion.div
                    key="placeholder"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="absolute inset-0 flex flex-col items-center justify-center text-zinc-300"
                  >
                    {isProcessing ? (
                      <div className="flex flex-col items-center space-y-6">
                        <motion.div
                          animate={{ 
                            scale: [1, 1.2, 1],
                            rotate: [0, 10, -10, 0]
                          }}
                          transition={{ repeat: Infinity, duration: 1.5 }}
                        >
                          <Sparkles size={80} className="text-jojo-pink" />
                        </motion.div>
                        <span className="font-black uppercase tracking-[0.1em] text-black text-xl animate-pulse italic text-center px-4">
                          {loadingMessage}
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center space-y-4 opacity-30">
                        <ImageIcon size={100} strokeWidth={1} />
                        <span className="font-black uppercase tracking-[0.3em] text-black">漫画分镜</span>
                      </div>
                    )}
                  </motion.div>
                </div>
              )}
            </AnimatePresence>
          </div>

          {!standProfile && !isProcessing && (
            <div className="bg-black text-white p-6 manga-border relative overflow-hidden">
              <div className="absolute top-0 right-0 p-2 bg-jojo-pink text-white font-black text-xs italic">
                提示
              </div>
              <h3 className="text-jojo-yellow font-black uppercase tracking-widest mb-3 italic">荒木风格指南</h3>
              <div className="grid grid-cols-2 gap-4 text-xs font-bold uppercase opacity-80">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-jojo-blue"></div>
                  大胆的墨线
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-jojo-pink"></div>
                  戏剧性的阴影
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-jojo-green"></div>
                  鲜艳的色彩
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 bg-jojo-yellow"></div>
                  动感的姿势
                </div>
              </div>
            </div>
          )}
        </section>
      </main>

      {/* How it Works Section - New for Web Project */}
      <section className="w-full max-w-5xl mb-24 relative z-10">
        <div className="bg-white manga-border p-8 md:p-12">
          <h2 className="text-4xl font-black italic mb-12 text-center underline decoration-jojo-pink decoration-8 underline-offset-8">
            觉醒你的替身能力！
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-20 h-20 bg-jojo-blue text-white rounded-full flex items-center justify-center manga-border text-3xl font-black italic">
                01
              </div>
              <h3 className="text-xl font-black">上传素材</h3>
              <p className="text-sm font-bold text-zinc-500">
                选择一张你最满意的照片，无论是自拍还是合影，AI 都能识别其中的灵魂。
              </p>
            </div>
            
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-20 h-20 bg-jojo-pink text-white rounded-full flex items-center justify-center manga-border text-3xl font-black italic">
                02
              </div>
              <h3 className="text-xl font-black">替身转换</h3>
              <p className="text-sm font-bold text-zinc-500">
                AI 将运用荒木飞吕彦式的墨线、阴影和色彩，将你带入《奇妙冒险》的世界。
              </p>
            </div>
            
            <div className="flex flex-col items-center text-center space-y-4">
              <div className="w-20 h-20 bg-jojo-green text-white rounded-full flex items-center justify-center manga-border text-3xl font-black italic">
                03
              </div>
              <h3 className="text-xl font-black">觉醒面板</h3>
              <p className="text-sm font-bold text-zinc-500">
                根据你的外貌和气质，AI 会为你量身定制一个专属替身及其六维属性面板。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer / Author Area */}
      <footer className="w-full max-w-5xl border-t-8 border-black pt-8 pb-12 flex flex-col sm:flex-row justify-between items-center gap-6 relative z-10">
        <div className="flex flex-col items-center sm:items-start">
          <span className="font-black text-3xl italic tracking-tighter">荒木 飞吕彦</span>
          <span className="text-xs font-bold uppercase tracking-[0.5em] opacity-60">HIROHIKO ARAKI 风格 AI 转换</span>
        </div>
        
        <div className="flex gap-4">
          <div className="bg-black text-white px-6 py-3 font-black italic manga-border">
            替身使者: {standProfile?.name || process.env.USER_EMAIL?.split('@')[0].toUpperCase() || '未知'}
          </div>
        </div>

        <div className="text-right hidden sm:block">
          <div className="font-black text-sm uppercase tracking-widest">© 2026 集英社 / SHUEISHA INC.</div>
          <div className="text-[10px] font-bold opacity-50 uppercase">版权所有。奇妙冒险 AI 项目。</div>
        </div>
      </footer>
    </div>
  );
}
