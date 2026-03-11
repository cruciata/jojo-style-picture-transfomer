import React, { useState, useRef, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Sparkles, Image as ImageIcon, Loader2, Zap, Download, RefreshCw, BookOpen } from 'lucide-react';
import { transformToJoJoStyle } from './services/geminiService';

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
  ability: string;
  stats: StandStats;
}

export default function App() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('');
  const [transformedImage, setTransformedImage] = useState<string | null>(null);
  const [standProfile, setStandProfile] = useState<StandProfile | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Generate a random volume number on load
  const volumeNumber = useMemo(() => Math.floor(Math.random() * 100) + 1, []);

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
      const result = await transformToJoJoStyle(selectedImage, mimeType);
      setTransformedImage(result.imageUrl);
      setStandProfile(result.standProfile);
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

  const StatItem = ({ label, value }: { label: string; value: string }) => (
    <div className="flex flex-col items-center p-2 border border-black bg-white shadow-[2px_2px_0px_#000]">
      <span className="text-[10px] font-black uppercase text-zinc-500">{label}</span>
      <span className="text-2xl font-black text-jojo-pink italic">{value}</span>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col items-center p-4 md:p-8 font-sans selection:bg-jojo-purple selection:text-white">
      {/* Background Characters - New Request */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0 opacity-10">
        <motion.img 
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 1 }}
          src="https://images.tuyacdn.com/fe-static/standard/66560942-7098-4b7b-898e-79075760899f.jpg" 
          className="absolute -left-20 top-1/4 w-1/2 grayscale contrast-150"
          referrerPolicy="no-referrer"
        />
        <motion.img 
          initial={{ x: 100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          transition={{ duration: 1, delay: 0.5 }}
          src="https://images.tuyacdn.com/fe-static/standard/66560942-7098-4b7b-898e-79075760899f.jpg" 
          className="absolute -right-20 bottom-1/4 w-1/2 grayscale contrast-150 scale-x-[-1]"
          referrerPolicy="no-referrer"
        />
      </div>

      {/* Manga Header Bar */}
      <div className="w-full max-w-5xl bg-black text-white px-4 py-2 flex justify-between items-center mb-8 manga-border relative z-10">
        <div className="flex items-center gap-2 font-black italic text-xl tracking-tighter">
          <BookOpen size={24} className="text-jojo-yellow" />
          少年JUMP 漫画
        </div>
        <div className="text-xs font-bold tracking-widest opacity-70 hidden sm:block">
          周刊·奇妙冒险 特别限定版
        </div>
        <div className="bg-jojo-green text-black px-3 py-1 font-black text-lg">
          第 {volumeNumber} 卷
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

          <div className="flex gap-4">
            <button
              onClick={handleTransform}
              disabled={!selectedImage || isProcessing}
              className="flex-1 bg-jojo-purple hover:bg-jojo-purple/90 disabled:bg-zinc-300 disabled:text-zinc-500 text-white font-black py-5 px-6 manga-border transform hover:-translate-y-1 active:translate-y-0 transition-all flex items-center justify-center gap-3 uppercase tracking-tighter text-2xl italic"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="animate-spin" />
                  替身觉醒中...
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
                className="bg-white hover:bg-zinc-100 text-black p-5 manga-border transition-all"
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

          <div className="relative aspect-[3/4] manga-border bg-white overflow-hidden comic-panel">
            <AnimatePresence mode="wait">
              {transformedImage ? (
                <motion.div
                  key="result"
                  initial={{ opacity: 0, scale: 1.1, rotate: 2 }}
                  animate={{ opacity: 1, scale: 1, rotate: 0 }}
                  className="w-full h-full relative"
                >
                  <img 
                    src={transformedImage} 
                    alt="Transformed" 
                    className="w-full h-full object-cover"
                    referrerPolicy="no-referrer"
                  />
                  <div className="absolute bottom-6 right-6 flex gap-3">
                    <a 
                      href={transformedImage} 
                      download="jojo-manga-cover.png"
                      className="bg-jojo-green text-black p-4 manga-border hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-2 font-black italic"
                    >
                      <Download size={24} />
                      保存结果
                    </a>
                  </div>
                </motion.div>
              ) : (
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
                      <span className="font-black uppercase tracking-[0.3em] text-black text-xl animate-pulse italic">替身使者招募中...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center space-y-4 opacity-30">
                      <ImageIcon size={100} strokeWidth={1} />
                      <span className="font-black uppercase tracking-[0.3em] text-black">漫画分镜</span>
                    </div>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Stand Profile Section */}
          <AnimatePresence>
            {standProfile && (
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-black text-white p-6 manga-border relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 p-2 bg-jojo-pink text-white font-black text-xs italic">
                  替身面板
                </div>
                <h3 className="text-jojo-yellow font-black uppercase tracking-widest mb-1 italic text-2xl">
                  {standProfile.name}
                </h3>
                <p className="text-zinc-400 text-sm mb-4 italic font-bold">
                  能力: {standProfile.ability}
                </p>
                
                <div className="grid grid-cols-3 gap-2">
                  <StatItem label="破坏力" value={standProfile.stats.power} />
                  <StatItem label="速度" value={standProfile.stats.speed} />
                  <StatItem label="射程" value={standProfile.stats.range} />
                  <StatItem label="持久力" value={standProfile.stats.durability} />
                  <StatItem label="精密度" value={standProfile.stats.precision} />
                  <StatItem label="成长性" value={standProfile.stats.potential} />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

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
