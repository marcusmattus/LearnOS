'use client';

import { useState, useRef, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Camera, 
  Upload, 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  ArrowLeft, 
  FlipHorizontal, 
  BookOpen, 
  Layers, 
  Zap, 
  Sliders, 
  Info,
  ChevronRight,
  Eye,
  AlertCircle
} from 'lucide-react';
import Link from 'next/link';
import { useLearnStore } from '@/lib/store';
import { scanAndAnalyzeBookImage, analyzeLearningMaterial } from '@/lib/services/gemini';
import { devLog } from '@/components/DeveloperPanel';
import DeveloperPanel from '@/components/DeveloperPanel';
import { ScannedBook } from '@/types/learnos';

const PRESET_BOOKS = [
  {
    title: 'Thinking, Fast and Slow',
    author: 'Daniel Kahneman',
    category: 'Cognitive Psychology & Decision Making',
    badge: 'Cognitive Biases',
    description: 'The definitive exploration of System 1 (intuitive, fast) vs System 2 (deliberative, logical) thinking and how heuristic biases skew human judgment.',
    sampleExcerpt: `Chapter 1: Two Systems. System 1 operates automatically and quickly, with little or no effort and no sense of voluntary control. System 2 allocates attention to the effortful mental operations that demand it, including complex computations. The operations of System 2 are often associated with the subjective experience of agency, choice, and concentration.
Key Concepts:
- System 1 (Fast, emotional, automatic) vs System 2 (Slow, analytical, deliberate)
- Cognitive Ease vs Cognitive Strain
- Anchoring Heuristic & Availability Bias
- Loss Aversion: losses loom larger than gains
- Overconfidence & The Illusion of Validity`
  },
  {
    title: 'The Psychology of Money',
    author: 'Morgan Housel',
    category: 'Behavioral Finance & Psychology',
    badge: 'Wealth Mindset',
    description: 'Doing well with money has a little to do with how smart you are and a lot to do with how you behave. Behavioral finance meets human emotional resilience.',
    sampleExcerpt: `Core Principles:
1. No One's Crazy: People from different generations and backgrounds develop radically different mental models of financial risk.
2. Luck & Risk: Nothing is as good or as bad as it looks. The role of chance in exceptional outcomes.
3. Never Enough: When rich people do crazy things because their goalposts keep moving.
4. Compounding Magic: 99% of Warren Buffett's wealth was accumulated after his 50th birthday. Time in the market trumps timing the market.
5. Freedom as Highest Dividend: The highest form of wealth is the ability to wake up every morning and say, "I can do whatever I want today."`
  },
  {
    title: 'Mindset: The New Psychology of Success',
    author: 'Carol S. Dweck',
    category: 'Growth Mindset & Resilience',
    badge: 'Neuroplasticity',
    description: 'How we can learn to fulfill our potential through a Growth Mindset rather than a Fixed Mindset in relationships, business, sports, and life.',
    sampleExcerpt: `Key Framework:
- Fixed Mindset: Believing your intelligence and talents are carved in stone. Creates an urgency to prove yourself over and over.
- Growth Mindset: Believing your basic qualities are things you can cultivate through your efforts.
- Embracing Failure as Information: Transforming setbacks into neural growth signals.
- The Power of "Yet": "I haven't mastered this yet" versus "I cannot do this."
- Praise the Process, Not Natural Ability: How constructive feedback reinforces neuroplasticity.`
  },
  {
    title: 'The 7 Habits of Highly Effective People',
    author: 'Stephen R. Covey',
    category: 'Character Ethics & Leadership',
    badge: 'Principle-Centered Life',
    description: 'A holistic, integrated approach for solving personal and professional problems based on timeless character ethics and paradigms.',
    sampleExcerpt: `Habit 1: Be Proactive (Focus on your Circle of Influence vs Circle of Concern).
Habit 2: Begin with the End in Mind (Mental creation precedes physical creation).
Habit 3: Put First Things First (Eisenhower Matrix: Urgent vs Important).
Habit 4: Think Win-Win (Abundance mentality over scarcity).
Habit 5: Seek First to Understand, Then to Be Understood (Empathic listening).
Habit 6: Synergize (The whole is greater than the sum of parts).
Habit 7: Sharpen the Saw (Continuous physical, mental, emotional, and spiritual renewal).`
  }
];

export default function BookScannerPage() {
  const router = useRouter();
  const { addScannedBook, startSession, profile, enableDemoMode } = useLearnStore();

  const [activeTab, setActiveTab] = useState<'camera' | 'upload' | 'presets'>('camera');
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [userNotes, setUserNotes] = useState('');
  const [isScanning, setIsScanning] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [scanStage, setScanStage] = useState<string>('');

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const streamRef = useRef<MediaStream | null>(null);

  // Initialize camera stream
  const startCamera = useCallback(async (mode: 'environment' | 'user') => {
    setCameraError(null);
    try {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: mode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
        audio: false,
      });

      streamRef.current = stream;
      setCameraStream(stream);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err: any) {
      console.warn('Camera access error:', err);
      setCameraError(
        'Camera permission was not granted or camera is not available. You can switch to photo upload or select a preset book below.'
      );
    }
  }, []);

  useEffect(() => {
    let active = true;

    const initCam = async () => {
      if (activeTab === 'camera' && !capturedImage) {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode,
              width: { ideal: 1920 },
              height: { ideal: 1080 },
            },
            audio: false,
          });
          if (!active) {
            stream.getTracks().forEach((track) => track.stop());
            return;
          }
          if (streamRef.current) {
            streamRef.current.getTracks().forEach((track) => track.stop());
          }
          streamRef.current = stream;
          setCameraStream(stream);
          if (videoRef.current) {
            videoRef.current.srcObject = stream;
          }
          setCameraError(null);
        } catch (err) {
          if (active) {
            setCameraError(
              'Camera permission was not granted or camera is not available. You can switch to photo upload or select a preset book below.'
            );
          }
        }
      }
    };

    initCam();

    return () => {
      active = false;
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((track) => track.stop());
        streamRef.current = null;
      }
    };
  }, [activeTab, facingMode, capturedImage]);



  // Capture snapshot from video
  const captureSnapshot = () => {
    if (!videoRef.current) return;
    const video = videoRef.current;
    const canvas = canvasRef.current || document.createElement('canvas');
    canvas.width = video.videoWidth || 1280;
    canvas.height = video.videoHeight || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
    setCapturedImage(dataUrl);

    // Stop video stream after capture
    if (cameraStream) {
      cameraStream.getTracks().forEach((track) => track.stop());
      setCameraStream(null);
    }
  };

  // Toggle front/back camera
  const toggleFacingMode = () => {
    const next = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(next);
    startCamera(next);
  };

  // Handle file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setCapturedImage(event.target.result as string);
        setActiveTab('camera');
      }
    };
    reader.readAsDataURL(file);
  };

  // Process image with Gemini Multimodal
  const processImageScan = async () => {
    if (!capturedImage) return;
    setIsScanning(true);
    setScanStage('Transmitting high-res frame to Gemini 3.7 Flash...');

    devLog({
      model: 'GEMINI 3.7 FLASH',
      task: 'Multimodal Book Vision Analysis',
      details: {
        stage: 'Frame Ingestion & OCR',
        imageSize: `${Math.round(capturedImage.length / 1024)} KB`,
        notes: userNotes || 'None',
      },
    });

    try {
      if (!profile) {
        enableDemoMode();
      }

      setScanStage('Extracting core self-help mental models & habits...');
      const scannedBook = await scanAndAnalyzeBookImage(capturedImage, userNotes);

      devLog({
        model: 'GEMINI 3.7 FLASH',
        task: 'Structured Knowledge Graph Synthesized',
        details: {
          bookTitle: scannedBook.title,
          author: scannedBook.author,
          conceptCount: scannedBook.knowledgeGraph.concepts.length,
          habitsCount: scannedBook.habits.length,
        },
      });

      addScannedBook(scannedBook);
      const firstConcept = scannedBook.knowledgeGraph.concepts[0]?.id || 'concept-1';
      startSession(scannedBook.title, firstConcept, scannedBook.id);

      setScanStage('Learning path assembled! Redirecting...');
      setTimeout(() => {
        router.push(`/books/${scannedBook.id}`);
      }, 500);
    } catch (err: any) {
      console.error('Scan processing error:', err);
      setScanStage('');
      alert('Could not analyze the image. Please try another shot or a preset self-help book.');
    } finally {
      setIsScanning(false);
    }
  };

  // Process preset text
  const processPresetBook = async (preset: typeof PRESET_BOOKS[0]) => {
    setIsScanning(true);
    setScanStage(`Analyzing "${preset.title}" with Gemini 3.7 Flash...`);

    devLog({
      model: 'GEMINI 3.7 FLASH',
      task: 'Self-Help Book Deep Extraction',
      details: {
        title: preset.title,
        author: preset.author,
        category: preset.category,
      },
    });

    try {
      if (!profile) {
        enableDemoMode();
      }

      const scannedBook = await analyzeLearningMaterial(preset.sampleExcerpt, preset.title);
      scannedBook.author = preset.author;
      scannedBook.category = preset.category;
      scannedBook.summary = preset.description;

      devLog({
        model: 'GEMMA 4 LOCAL',
        task: 'Local Adaptive Profile Alignment',
        details: {
          learningPacing: 'Dynamic',
          initialConcept: scannedBook.knowledgeGraph.concepts[0]?.title,
        },
      });

      addScannedBook(scannedBook);
      const firstConcept = scannedBook.knowledgeGraph.concepts[0]?.id || 'concept-1';
      startSession(scannedBook.title, firstConcept, scannedBook.id);

      setScanStage('Knowledge graph ready! Launching...');
      setTimeout(() => {
        router.push(`/books/${scannedBook.id}`);
      }, 400);
    } catch (err: any) {
      console.error('Preset analysis error:', err);
      alert('Error generating book path. Please try again.');
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0B0B12] text-[#F5F5F7]">
      {/* Header */}
      <header className="flex items-center justify-between px-8 py-4 border-b border-[#2A2A3C] glass-panel">
        <div className="flex items-center gap-4">
          <Link
            href="/"
            className="p-2 rounded-xl bg-surface hover:bg-surface-hover border border-[#2A2A3C] transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-brand-primary/20 text-brand-primary border border-brand-primary/30 uppercase tracking-wide">
                Vision Engine
              </span>
              <span className="text-xs text-text-muted">Multimodal Book Ingestion</span>
            </div>
            <h1 className="text-xl font-bold tracking-tight">Camera Book Scanner</h1>
          </div>
        </div>

        {/* Tab Controls */}
        <div className="flex bg-[#151522] p-1 rounded-xl border border-[#2A2A3C]">
          <button
            onClick={() => {
              setCapturedImage(null);
              setActiveTab('camera');
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'camera'
                ? 'bg-brand-primary text-white shadow-lg'
                : 'text-text-muted hover:text-white'
            }`}
          >
            <Camera size={14} /> Live Camera
          </button>
          <button
            onClick={() => {
              setActiveTab('upload');
              fileInputRef.current?.click();
            }}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'upload'
                ? 'bg-brand-primary text-white shadow-lg'
                : 'text-text-muted hover:text-white'
            }`}
          >
            <Upload size={14} /> Upload Photo
          </button>
          <button
            onClick={() => setActiveTab('presets')}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'presets'
                ? 'bg-brand-primary text-white shadow-lg'
                : 'text-text-muted hover:text-white'
            }`}
          >
            <BookOpen size={14} /> Self-Help Presets
          </button>
        </div>
      </header>

      {/* Hidden File Input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileUpload}
      />
      <canvas ref={canvasRef} className="hidden" />

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-8 max-w-6xl mx-auto w-full flex flex-col items-center justify-center">
        {/* Loading Overlay */}
        <AnimatePresence>
          {isScanning && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center"
            >
              <div className="relative mb-8">
                <div className="w-24 h-24 rounded-full border-4 border-brand-primary/20 border-t-brand-primary animate-spin" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <Sparkles className="text-brand-secondary animate-pulse" size={36} />
                </div>
              </div>
              <h2 className="text-2xl font-bold mb-2">Analyzing Book with Gemini Vision</h2>
              <p className="text-text-muted text-sm font-mono max-w-md animate-pulse">
                {scanStage || 'Extracting psychological models, habit loops, and knowledge graphs...'}
              </p>
            </motion.div>
          )}
        </AnimatePresence>

        {activeTab === 'camera' && (
          <div className="w-full max-w-2xl flex flex-col items-center">
            {/* Viewfinder Container */}
            <div className="w-full aspect-[4/3] max-h-[460px] bg-black rounded-3xl overflow-hidden border-2 border-[#2A2A3C] relative shadow-2xl flex items-center justify-center">
              {!capturedImage ? (
                <>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />

                  {/* Camera Reticle Overlay */}
                  <div className="absolute inset-8 pointer-events-none border border-white/20 rounded-2xl flex flex-col justify-between p-4">
                    <div className="flex justify-between">
                      <div className="w-8 h-8 border-t-2 border-l-2 border-brand-secondary rounded-tl-lg" />
                      <div className="w-8 h-8 border-t-2 border-r-2 border-brand-secondary rounded-tr-lg" />
                    </div>
                    <div className="text-center">
                      <div className="inline-block bg-black/60 backdrop-blur-md text-[11px] text-white/90 px-3 py-1 rounded-full border border-white/10 font-mono">
                        Align Book Cover, Contents, or Chapter Page
                      </div>
                    </div>
                    <div className="flex justify-between">
                      <div className="w-8 h-8 border-b-2 border-l-2 border-brand-secondary rounded-bl-lg" />
                      <div className="w-8 h-8 border-b-2 border-r-2 border-brand-secondary rounded-br-lg" />
                    </div>
                  </div>

                  {/* Switch Camera Button */}
                  <button
                    onClick={toggleFacingMode}
                    className="absolute top-4 right-4 p-3 rounded-full bg-black/60 backdrop-blur-md border border-white/20 text-white hover:bg-black/90 transition-colors"
                    title="Flip camera"
                  >
                    <FlipHorizontal size={18} />
                  </button>
                </>
              ) : (
                <div className="relative w-full h-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={capturedImage}
                    alt="Captured Book"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-brand-accent text-black text-xs font-bold px-3 py-1 rounded-full flex items-center gap-1.5 shadow-lg">
                    <CheckCircle2 size={14} /> Scan Captured
                  </div>
                  <button
                    onClick={() => {
                      setCapturedImage(null);
                      startCamera(facingMode);
                    }}
                    className="absolute top-4 right-4 p-2 rounded-xl bg-black/70 text-white text-xs font-medium border border-white/20 hover:bg-black transition-colors"
                  >
                    Retake Photo
                  </button>
                </div>
              )}

              {/* Camera Error Message */}
              {cameraError && (
                <div className="absolute inset-0 bg-[#151522] flex flex-col items-center justify-center p-6 text-center z-20">
                  <AlertCircle size={40} className="text-brand-warning mb-3" />
                  <h3 className="text-base font-bold text-white mb-2">Camera Unavailable</h3>
                  <p className="text-xs text-text-muted mb-6 max-w-sm">{cameraError}</p>
                  <div className="flex gap-3">
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2 rounded-xl bg-brand-primary text-white text-xs font-semibold hover:bg-brand-primary/90"
                    >
                      Upload Book Photo
                    </button>
                    <button
                      onClick={() => setActiveTab('presets')}
                      className="px-4 py-2 rounded-xl bg-surface border border-[#2A2A3C] text-white text-xs font-semibold hover:bg-surface-hover"
                    >
                      Choose Sample Book
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Controls Bar */}
            <div className="w-full mt-6 flex flex-col gap-4">
              {!capturedImage ? (
                <div className="flex items-center justify-center gap-4">
                  <button
                    onClick={captureSnapshot}
                    disabled={!!cameraError}
                    className="flex items-center justify-center gap-3 bg-brand-primary hover:bg-brand-primary/90 text-white font-bold px-8 py-4 rounded-full shadow-[0_0_30px_rgba(124,92,255,0.4)] transition-all transform hover:scale-105 disabled:opacity-50"
                  >
                    <Camera size={22} />
                    <span>CAPTURE BOOK PAGE</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-4 bg-surface p-6 rounded-2xl border border-[#2A2A3C]">
                  <div>
                    <label className="block text-xs font-semibold text-text-muted mb-1 uppercase tracking-wider">
                      Optional: Context, Chapter Name, or specific questions
                    </label>
                    <input
                      type="text"
                      value={userNotes}
                      onChange={(e) => setUserNotes(e.target.value)}
                      placeholder="e.g. Chapter 3: Habit loops, focusing on morning procrastination"
                      className="w-full bg-[#0B0B12] border border-[#2A2A3C] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-brand-primary"
                    />
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      onClick={() => {
                        setCapturedImage(null);
                        startCamera(facingMode);
                      }}
                      className="text-xs text-text-muted hover:text-white px-3 py-2"
                    >
                      Cancel & Retake
                    </button>
                    <button
                      onClick={processImageScan}
                      className="flex items-center gap-2 bg-brand-secondary hover:bg-brand-secondary/90 text-black font-bold px-6 py-3 rounded-xl transition-all shadow-[0_0_20px_rgba(61,187,255,0.3)]"
                    >
                      <Sparkles size={18} />
                      Generate Adaptive Learning Path
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'presets' && (
          <div className="w-full max-w-4xl">
            <div className="text-center mb-8">
              <h2 className="text-2xl font-bold mb-2">Self-Help & Personal Growth Masterclasses</h2>
              <p className="text-text-muted text-sm max-w-lg mx-auto">
                Select any benchmark book to instantaneously generate its structured knowledge graph, habit roadmap, and interactive adaptive lessons.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {PRESET_BOOKS.map((book) => (
                <div
                  key={book.title}
                  className="glass-panel p-6 rounded-2xl flex flex-col justify-between hover:border-brand-primary/50 transition-all group"
                >
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-brand-primary/20 text-brand-primary border border-brand-primary/30">
                        {book.badge}
                      </span>
                      <span className="text-xs text-text-muted">{book.category}</span>
                    </div>
                    <h3 className="text-xl font-bold group-hover:text-brand-secondary transition-colors mb-1">
                      {book.title}
                    </h3>
                    <div className="text-xs text-text-muted mb-3">by {book.author}</div>
                    <p className="text-xs text-gray-300 line-clamp-3 leading-relaxed mb-4">
                      {book.description}
                    </p>
                  </div>

                  <button
                    onClick={() => processPresetBook(book)}
                    className="w-full flex items-center justify-center gap-2 bg-[#1E1E2E] hover:bg-brand-primary text-white font-semibold py-2.5 px-4 rounded-xl text-xs transition-all border border-[#2A2A3C] hover:border-transparent group-hover:shadow-lg"
                  >
                    <span>Build Learning Path</span>
                    <ChevronRight size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <DeveloperPanel />
    </div>
  );
}
