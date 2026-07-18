import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { Navbar } from "../components/layout/Navbar";
import { Download, Bookmark, Plus, MapPin, Calendar, Wallet, Lightbulb, CheckCircle2, Sparkles, Navigation, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { jsPDF } from "jspdf";
import html2canvas from "html2canvas";

const PlaceImage = ({ placeName, destination }: { placeName: string, destination: string }) => {
  const [imgUrl, setImgUrl] = useState<string | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let isMounted = true;
    const fetchImage = async () => {
      try {
        // Query Wikipedia for the closest matching article and get its main image
        const searchQuery = encodeURIComponent(`${placeName} ${destination}`);
        const res = await fetch(`https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch=${searchQuery}&gsrlimit=1&prop=pageimages&pithumbsize=800&format=json&origin=*`);
        const data = await res.json();
        
        const pages = data?.query?.pages;
        if (pages) {
          const pageId = Object.keys(pages)[0];
          if (pages[pageId]?.thumbnail?.source) {
            if (isMounted) setImgUrl(pages[pageId].thumbnail.source);
            return;
          }
        }
        
        // Fallback to picsum if Wikipedia has no image
        if (isMounted) setImgUrl(`https://picsum.photos/seed/${encodeURIComponent(destination + placeName)}/500/700`);
      } catch (e) {
        if (isMounted) setImgUrl(`https://picsum.photos/seed/${encodeURIComponent(destination + placeName)}/500/700`);
      }
    };
    
    fetchImage();
    return () => { isMounted = false; };
  }, [placeName, destination]);

  if (error) {
    return (
      <div className="fallback-text w-full h-full flex flex-col items-center justify-center text-[#4a6b8c] p-6 text-center">
        <span className="font-serif-classic italic text-2xl mb-2">{placeName}</span>
        <span className="text-xs uppercase tracking-widest opacity-50">Image Unavailable</span>
      </div>
    );
  }

  if (!imgUrl) {
    return <div className="w-full h-full bg-[#eef1f5] animate-pulse"></div>;
  }

  return (
    <img 
      src={imgUrl} 
      className="w-full h-full object-cover hover:scale-105 transition-transform duration-700" 
      alt={placeName}
      onError={() => setError(true)}
    />
  );
};

export default function TravelRecommendationPage() {
  const location = useLocation();
  const tripData = location.state?.tripData;
  const tripContext = location.state?.tripContext || {};
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const [showPdfPreview, setShowPdfPreview] = useState(false);
  const [isPdfGenerating, setIsPdfGenerating] = useState(false);
  const pdfRef = useRef<HTMLDivElement>(null);

  const handleDownloadPdf = async () => {
    try {
      setIsPdfGenerating(true);
      
      const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";
      const response = await fetch(`${API_BASE_URL}/api/pdf/export`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(finalPlan),
      });

      if (!response.ok) {
        let errorDetail = "Failed to generate PDF on the backend";
        try {
          const errorData = await response.json();
          errorDetail = errorData.detail || errorDetail;
        } catch (e) {
          errorDetail += ` (HTTP ${response.status})`;
        }
        throw new Error(errorDetail);
      }

      // Convert the response to a Blob (PDF file)
      const blob = await response.blob();
      
      // Create a temporary link to trigger the browser download
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `Travel_Report_${destination.replace(/ /g, '_')}.pdf`);
      document.body.appendChild(link);
      link.click();
      
      // Cleanup
      link.parentNode?.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error: any) {
      console.error("PDF Generation error:", error);
      alert(`There was an error generating the PDF: ${error.message || error}`);
    } finally {
      setIsPdfGenerating(false);
    }
  };

  // Background animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    function syncSize() {
      if (!canvas) return;
      const w = canvas.clientWidth || 1280;
      const h = canvas.clientHeight || 720;
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
    }
    const resizeObserver = new ResizeObserver(syncSize);
    resizeObserver.observe(canvas);
    syncSize();

    const gl = canvas.getContext('webgl') || canvas.getContext('experimental-webgl');
    if (!gl) return;

    const vs = `attribute vec2 a_position; varying vec2 v_texCoord; void main() { v_texCoord = a_position * 0.5 + 0.5; gl_Position = vec4(a_position, 0.0, 1.0); }`;
    const fs = `precision highp float; varying vec2 v_texCoord; uniform float u_time; uniform vec2 u_resolution; uniform vec2 u_mouse;
    void main() {
        vec2 uv = v_texCoord;
        vec2 p = (gl_FragCoord.xy * 2.0 - u_resolution.xy) / min(u_resolution.x, u_resolution.y);
        float t = u_time * 0.1;
        vec3 color1 = vec3(0.02, 0.05, 0.1); 
        vec3 color2 = vec3(0.05, 0.1, 0.15);  
        vec3 color = mix(color1, color2, 0.5 + 0.5 * sin(p.x + p.y + t));
        float dist = length(uv - 0.5);
        color *= smoothstep(1.0, 0.2, dist);
        gl_FragColor = vec4(color, 1.0);
    }`;

    function cs(type: number, src: string) {
      if (!gl) return null;
      const s = gl.createShader(type);
      if (!s) return null;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      return s;
    }
    const prog = gl.createProgram();
    if (!prog) return;
    
    const vertexShader = cs(gl.VERTEX_SHADER, vs);
    const fragmentShader = cs(gl.FRAGMENT_SHADER, fs);
    if (vertexShader) gl.attachShader(prog, vertexShader);
    if (fragmentShader) gl.attachShader(prog, fragmentShader);
    
    gl.linkProgram(prog);
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const pos = gl.getAttribLocation(prog, 'a_position');
    gl.enableVertexAttribArray(pos);
    gl.vertexAttribPointer(pos, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uRes = gl.getUniformLocation(prog, 'u_resolution');
    let animationFrameId: number;
    function render(t: number) {
      if (!gl) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (uTime) gl.uniform1f(uTime, t * 0.001);
      if (uRes) gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      animationFrameId = requestAnimationFrame(render);
    }
    render(0);

    return () => {
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, []);

  // Fallback to mock data if no tripData is provided (useful for testing when API limits are hit)
  const MOCK_TRIP_DATA = {
    destination: "Tokyo, Japan",
    travelStyle: "Balanced",
    budget: "Flexible",
    accommodations: [
      { name: "Shinjuku Granbell", description: "Modern hotel in the heart of Shinjuku", price_per_night: "$120" }
    ],
    final_recommendation: "A mesmerizing 7-day journey through the vibrant streets, serene temples, and bustling markets of Tokyo. This itinerary perfectly balances modern technological marvels with ancient traditions.",
    why_selected: "Tokyo was selected based on your preference for a relaxed yet culturally rich experience within a moderate budget. It offers world-class public transport and unmatched culinary delights.",
    overall_budget_summary: "Total Estimated Cost: $2,850. Allocation: Flights $1,200, Accommodation $850, Food $400, Activities $300, Transport $100.",
    packing_checklist: ["Comfortable walking shoes", "Universal power adapter", "Light jacket", "Portable charger", "Camera"],
    food_recommendations: [
      "Sukiyabashi Jiro for world-class sushi",
      "Ichiran Ramen for the best tonkotsu ramen",
      "Tsukiji Outer Market for fresh seafood street food"
    ],
    travel_tips: [
      "Purchase a Suica or Pasmo card for seamless transit.",
      "Most places accept credit cards, but carry some Yen for small shrines and street food.",
      "Stand on the left side of escalators in Tokyo."
    ],
    day_wise_itinerary: [
      "Day 1: Arrival in Tokyo, evening stroll through Shinjuku and welcome dinner at a local Izakaya.",
      "Day 2: Morning visit to Meiji Shrine, afternoon exploring Harajuku fashion, evening at Shibuya Crossing.",
      "Day 3: Day trip to Mt. Fuji with a relaxing soak in an onsen (hot spring).",
      "Day 4: Tech and anime culture in Akihabara, followed by a serene evening in Ueno Park.",
      "Day 5: Traditional Asakusa, Senso-ji Temple, and a cruise along the Sumida River.",
      "Day 6: Sushi breakfast at Tsukiji Outer Market, afternoon in upscale Ginza.",
      "Day 7: Last-minute souvenir shopping in Omotesando and departure from Haneda Airport."
    ]
  };

  const finalPlan = tripData || MOCK_TRIP_DATA; 
  const destination = tripContext?.destination || "Tokyo, Japan";
  const days = tripContext?.days || 7;

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  };

  return (
    <div className="min-h-screen bg-[#060811] relative overflow-x-hidden flex flex-col font-sans">
      <div className="no-print">
        <Navbar />
      </div>
      
      {/* Absolute Background Canvas */}
      <div className="fixed inset-0 z-0 pointer-events-none no-print">
        <canvas ref={canvasRef} className="block w-full h-full opacity-40"></canvas>
      </div>

      <main className="relative flex-1 pt-32 pb-24 px-6 lg:px-12 z-10 no-print">
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="max-w-7xl mx-auto space-y-8"
        >
          
          {/* Header */}
          <motion.div variants={itemVariants} className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 relative">
            <div className="absolute -top-20 -left-20 w-64 h-64 bg-primary/20 rounded-full blur-[100px] pointer-events-none"></div>
            <div className="relative z-10">
              <motion.div 
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring" }}
                className="inline-flex items-center gap-2 px-4 py-1.5 mb-6 rounded-full bg-gradient-to-r from-green-500/10 to-emerald-500/10 text-green-400 border border-green-500/20 shadow-[0_0_20px_rgba(34,197,94,0.1)]"
              >
                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse shadow-[0_0_8px_currentColor]"></span>
                <span className="font-label-caps text-[11px] tracking-widest font-semibold">OPTIMIZED BY 7 AGENTS</span>
              </motion.div>
              <h1 className="font-display-lg text-[44px] md:text-[64px] text-white leading-[1.1] font-extrabold tracking-tight">
                {destination} <br className="hidden md:block" />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-tertiary">Itinerary</span>
              </h1>
              <div className="flex items-center gap-6 text-white/60 mt-6 font-body-md">
                <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5"><MapPin className="w-4 h-4 text-primary" /> {destination}</span>
                <span className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-full border border-white/5"><Calendar className="w-4 h-4 text-secondary" /> {days} Days</span>
              </div>
            </div>
            
            <div className="flex flex-wrap gap-4 z-10">
              <motion.button 
                whileHover={{ scale: 1.05 }} 
                whileTap={{ scale: 0.95 }} 
                onClick={() => setShowPdfPreview(true)}
                className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-5 py-2.5 rounded-full font-label-caps text-xs tracking-wider transition-all"
              >
                <Download className="w-4 h-4" /> PDF
              </motion.button>
              <motion.button whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }} className="flex items-center gap-2 bg-white/5 hover:bg-white/10 border border-white/10 text-white px-5 py-2.5 rounded-full font-label-caps text-xs tracking-wider transition-all">
                <Bookmark className="w-4 h-4" /> SAVE
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.05, boxShadow: "0 0 25px rgba(79,70,229,0.5)" }} 
                whileTap={{ scale: 0.95 }} 
                onClick={() => navigate("/create")} 
                className="flex items-center gap-2 bg-gradient-to-r from-primary to-tertiary text-white px-6 py-2.5 rounded-full font-label-caps text-xs tracking-wider font-bold shadow-[0_0_15px_rgba(37,99,235,0.3)] transition-all"
              >
                <Plus className="w-4 h-4" /> NEW TRIP
              </motion.button>
            </div>
          </motion.div>

          <div className="grid lg:grid-cols-12 gap-8 mt-12 relative z-10">
            {/* Left Column - Main Itinerary */}
            <div className="lg:col-span-8 space-y-8">
              
              <motion.div variants={itemVariants} className="group relative bg-white/[0.03] backdrop-blur-3xl border border-white/10 p-8 rounded-[32px] shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] overflow-hidden hover:border-white/20 hover:bg-white/[0.05] transition-all duration-500">
                {/* Animated Gradient Background */}
                <div className="absolute -top-24 -right-24 w-72 h-72 bg-gradient-to-br from-primary/20 to-tertiary/20 rounded-full blur-[80px] group-hover:scale-110 transition-transform duration-700"></div>
                <div className="absolute -bottom-24 -left-24 w-72 h-72 bg-gradient-to-tr from-secondary/10 to-transparent rounded-full blur-[80px] group-hover:scale-110 transition-transform duration-700"></div>
                
                <div className="flex items-center gap-3 mb-6 relative z-10">
                  <div className="p-3 bg-gradient-to-br from-primary/20 to-primary/5 rounded-2xl border border-primary/20 shadow-[0_0_15px_rgba(37,99,235,0.2)]">
                    <span className="text-2xl" role="img" aria-label="sparkles">✨</span>
                  </div>
                  <h3 className="font-headline-md text-2xl text-white tracking-wide">Decision Summary</h3>
                </div>
                
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="relative z-10"
                >
                  <p className="font-body-md text-white/90 text-lg mb-8 leading-relaxed font-medium">
                    {finalPlan.final_recommendation}
                  </p>
                </motion.div>
                
                <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.3 }}
                  className="bg-black/20 backdrop-blur-md p-6 rounded-2xl border border-white/5 relative z-10 shadow-inner group-hover:border-white/10 transition-colors"
                >
                  <h4 className="font-label-caps text-[11px] tracking-widest text-primary mb-4 flex items-center gap-2">
                    <span role="img" aria-label="target">🎯</span>
                    WHY THIS WAS SELECTED
                  </h4>
                  <p className="font-body-md text-[15px] text-white/70 leading-relaxed">
                    {finalPlan.why_selected}
                  </p>
                </motion.div>
              </motion.div>

              <motion.div variants={itemVariants} className="bg-white/[0.02] backdrop-blur-xl border border-white/10 p-8 rounded-[32px] shadow-2xl relative overflow-hidden">
                <h3 className="font-headline-md text-2xl text-white mb-10 flex items-center gap-3">
                  <span role="img" aria-label="calendar">📅</span>
                  Day-by-Day Itinerary
                </h3>
                
                <div className="relative ml-6 space-y-12 pb-4">
                  {/* Static Background Line */}
                  <div className="absolute top-2 bottom-2 -left-px w-0.5 bg-white/10 rounded-full"></div>
                  
                  {/* Animated Foreground Line (progress) */}
                  <motion.div 
                    initial={{ height: 0 }}
                    whileInView={{ height: "100%" }}
                    viewport={{ once: true, margin: "-100px" }}
                    transition={{ duration: 1.5, ease: "easeInOut", delay: 0.2 }}
                    className="absolute top-2 left-[-1.5px] w-1 bg-gradient-to-b from-primary via-secondary to-tertiary shadow-[0_0_15px_rgba(59,130,246,0.6)] rounded-full z-0"
                  ></motion.div>

                  {finalPlan.day_wise_itinerary?.map((day: string, idx: number) => {
                    // Extracting the "Day X:" part to make it look nicer if it exists
                    const colonIndex = day.indexOf(':');
                    let title = `Day ${idx + 1}`;
                    let description = day;
                    
                    if (colonIndex !== -1 && colonIndex < 15) {
                      title = day.substring(0, colonIndex);
                      description = day.substring(colonIndex + 1).trim();
                    }

                    return (
                      <motion.div 
                        key={idx} 
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true, margin: "-100px" }}
                        transition={{ delay: 0.1, duration: 0.6, type: "spring", bounce: 0.4 }}
                        className="relative pl-10 group"
                      >
                        {/* Timeline dot */}
                        <div className="absolute -left-[24px] top-2 w-12 h-12 bg-[#060811] rounded-full border-4 border-[#060811] flex items-center justify-center z-10 group-hover:scale-110 transition-transform duration-500">
                          <div className="w-full h-full bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center font-bold text-white shadow-[0_0_20px_rgba(37,99,235,0.4)] relative">
                             <div className="absolute inset-0 bg-white/20 rounded-full opacity-0 group-hover:opacity-100 transition-opacity animate-pulse"></div>
                            {idx + 1}
                          </div>
                        </div>
                        
                        <div className="bg-black/20 backdrop-blur-md border border-white/5 hover:border-white/20 hover:bg-white/[0.04] p-7 rounded-3xl transition-all duration-500 transform group-hover:-translate-y-1 shadow-xl relative overflow-hidden">
                          <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                          <h4 className="font-headline-md text-white text-xl mb-3 relative z-10 text-transparent bg-clip-text bg-gradient-to-r from-white to-white/70">{title}</h4>
                          <p className="font-body-md text-white/70 leading-relaxed text-[15px] relative z-10">{description}</p>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </motion.div>

            </div>

            {/* Right Column - Info Cards */}
            <div className="lg:col-span-4 space-y-6">
              <motion.div variants={itemVariants} className="bg-white/[0.03] backdrop-blur-3xl border border-white/10 p-8 rounded-[32px] shadow-[0_8px_32px_0_rgba(0,0,0,0.3)] relative overflow-hidden group hover:border-white/20 transition-all">
                <div className="absolute inset-0 bg-gradient-to-br from-secondary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                <div className="flex items-center gap-3 mb-6 relative z-10">
                  <div className="p-3 bg-gradient-to-br from-tertiary/20 to-tertiary/5 rounded-2xl border border-tertiary/20 shadow-[0_0_15px_rgba(168,85,247,0.2)]">
                    <span className="text-2xl" role="img" aria-label="money">💰</span>
                  </div>
                  <h4 className="font-headline-md text-xl text-white">Budget Analysis</h4>
                </div>
                
                <div className="space-y-4 relative z-10 mb-6">
                  {finalPlan.overall_budget_summary.split('. ').filter((s: string) => s.trim().length > 0).map((sentence: string, idx: number) => {
                    if (sentence.toLowerCase().includes('allocation:')) {
                      const parts = sentence.split(':');
                      const items = parts[1]?.split(/,\s+(?=[a-zA-Z])/i) || [];
                      return (
                        <motion.div 
                          key={idx} 
                          initial={{ opacity: 0, y: 10 }} 
                          whileInView={{ opacity: 1, y: 0 }} 
                          viewport={{ once: true }}
                          transition={{ delay: 0.2 + (idx * 0.1), duration: 0.5 }} 
                          className="bg-black/20 backdrop-blur-md p-5 rounded-2xl border border-white/5 shadow-inner group-hover:border-white/10 transition-colors"
                        >
                          <h5 className="font-label-caps text-white/50 text-[10px] tracking-widest mb-4 flex items-center gap-2">
                            <span role="img" aria-label="pie">🥧</span> BUDGET ALLOCATION
                          </h5>
                          <div className="flex flex-wrap gap-2.5">
                            {items.map((item: string, i: number) => {
                              const parsed = item.trim().split(/(\$\d+(?:,\d+)?)/);
                              return (
                                <motion.span 
                                  key={i} 
                                  initial={{ opacity: 0, scale: 0.8 }}
                                  whileInView={{ opacity: 1, scale: 1 }}
                                  viewport={{ once: true }}
                                  transition={{ delay: 0.3 + (idx * 0.1) + (i * 0.05), type: "spring" }}
                                  className="bg-white/5 hover:bg-white/10 transition-all hover:-translate-y-0.5 border border-white/10 px-3.5 py-1.5 rounded-xl text-[13px] text-white/80 flex items-center gap-1.5 cursor-default shadow-sm hover:shadow-md hover:border-white/20"
                                >
                                   {parsed.map((p, j) => p.match(/^\$/) ? <span key={j} className="text-tertiary font-bold">{p}</span> : <span key={j} className="capitalize">{p}</span>)}
                                </motion.span>
                              );
                            })}
                          </div>
                        </motion.div>
                      );
                    }
                    
                    let icon = '✨';
                    if (sentence.toLowerCase().includes('total')) icon = '💰';
                    else if (sentence.toLowerCase().includes('average')) icon = '📊';

                    return (
                      <motion.div 
                        key={idx} 
                        initial={{ opacity: 0, x: -10 }} 
                        whileInView={{ opacity: 1, x: 0 }} 
                        viewport={{ once: true }}
                        transition={{ delay: 0.2 + (idx * 0.1), duration: 0.4 }} 
                        className="bg-black/20 backdrop-blur-md p-4 rounded-2xl border border-white/5 flex gap-4 items-center hover:border-white/10 hover:bg-white/[0.02] transition-colors"
                      >
                        <div className="w-10 h-10 bg-gradient-to-br from-white/5 to-white/10 rounded-xl border border-white/10 flex items-center justify-center shrink-0 shadow-sm">
                           <span role="img" aria-label="icon" className="text-lg">{icon}</span>
                        </div>
                        <p className="font-body-md text-[14px] text-white/80 leading-relaxed m-0">
                          {sentence.trim().replace(/\.$/, '')}
                        </p>
                      </motion.div>
                    );
                  })}
                </div>
                
                <div className="space-y-3 relative z-10 bg-gradient-to-r from-white/5 to-transparent p-5 rounded-2xl border border-white/5">
                  <div className="flex justify-between items-center text-xs font-label-caps tracking-wider mb-2">
                    <span className="flex items-center gap-2 text-white/70">
                      <span className="w-2 h-2 rounded-full bg-tertiary animate-pulse shadow-[0_0_8px_rgba(168,85,247,0.8)]"></span>
                      Budget Health
                    </span>
                    <span className="text-tertiary font-bold px-2 py-1 bg-tertiary/10 rounded-md border border-tertiary/20">Optimal</span>
                  </div>
                  <div className="w-full h-3 bg-black/40 rounded-full overflow-hidden border border-white/5 shadow-inner">
                     <motion.div 
                       initial={{ width: 0 }}
                       whileInView={{ width: "85%" }}
                       viewport={{ once: true }}
                       transition={{ duration: 1.5, ease: "easeOut", delay: 0.3 }}
                       className="h-full bg-gradient-to-r from-secondary to-tertiary rounded-full relative"
                     >
                       <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                     </motion.div>
                  </div>
                </div>
              </motion.div>

              <motion.div variants={itemVariants} className="bg-white/[0.02] backdrop-blur-xl border border-white/10 p-7 rounded-[32px] shadow-2xl relative overflow-hidden hover:bg-white/[0.04] transition-colors">
                <div className="flex items-center gap-3 mb-6">
                  <div className="p-3 bg-yellow-500/10 rounded-2xl border border-yellow-500/20">
                    <span className="text-2xl" role="img" aria-label="lightbulb">💡</span>
                  </div>
                  <h4 className="font-headline-md text-xl text-white">Travel Tips</h4>
                </div>
                
                <div className="space-y-3">
                  {finalPlan.travel_tips?.map((tip: string, idx: number) => (
                    <motion.div 
                      key={idx} 
                      whileHover={{ x: 5, backgroundColor: "rgba(255,255,255,0.05)" }}
                      className="flex gap-3 items-start p-4 rounded-2xl border border-transparent hover:border-white/5 transition-all cursor-default"
                    >
                      <span role="img" aria-label="check" className="shrink-0 mt-0.5 text-lg">✅</span>
                      <span className="font-body-md text-[14px] text-white/80 leading-relaxed">{tip}</span>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
              
              <motion.div variants={itemVariants} className="bg-white/[0.02] backdrop-blur-xl border border-white/10 p-7 rounded-[32px] shadow-2xl relative overflow-hidden">
                <h4 className="font-headline-md text-xl text-white mb-6 flex items-center gap-2">
                  <span role="img" aria-label="luggage">🎒</span> Packing Summary
                </h4>
                <div className="flex flex-wrap gap-3">
                  {finalPlan.packing_summary?.map((item: string, idx: number) => (
                    <motion.span 
                      key={idx} 
                      whileHover={{ scale: 1.05, y: -2 }}
                      className="px-4 py-2.5 bg-gradient-to-br from-white/5 to-white/10 rounded-xl border border-white/10 font-label-caps text-[11px] text-white/90 tracking-wider shadow-sm cursor-default transition-colors hover:border-white/20 hover:shadow-lg"
                    >
                      {item}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            </div>
            
          </div>
        </motion.div>
      </main>

      <style>{`
        @media print {
          .no-print {
            display: none !important;
          }
          
          /* Reset all scrolling and fixed positioning for print */
          html, body {
            height: auto !important;
            overflow: visible !important;
            background: #ffffff !important;
          }
          
          /* Remove background colors that might bleed */
          .bg-\\[\\#060811\\] {
            background: transparent !important;
          }
          
          /* Reset modal container so it flows normally in the document */
          .print-modal {
            position: static !important;
            background: transparent !important;
          }
          .print-container {
            overflow: visible !important;
            padding: 0 !important;
          }
          
          /* Make the PDF container take up the full page */
          #printable-pdf {
            width: 100% !important;
            max-width: none !important;
            margin: 0 !important;
            padding: 0 !important;
            box-shadow: none !important;
          }
        }
      `}</style>

      {/* PDF Preview Modal */}
      <AnimatePresence>
        {showPdfPreview && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex flex-col bg-[#060811]/95 backdrop-blur-md print-modal"
          >
            {/* Toolbar */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-white/10 bg-[#060811] shrink-0 no-print">
              <h2 className="text-white font-headline-md text-xl flex items-center gap-2">
                <Download className="w-5 h-5 text-primary" /> PDF Document Preview
              </h2>
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => navigate("/create")}
                  className="px-4 py-2 bg-white/5 hover:bg-white/10 text-white rounded-lg font-label-caps text-xs tracking-wider transition-colors border border-white/10 flex items-center"
                >
                  <Plus className="w-4 h-4 mr-2" /> New Trip
                </button>
                <button 
                  onClick={handleDownloadPdf}
                  disabled={isPdfGenerating}
                  className={`px-4 py-2 text-white rounded-lg font-label-caps text-xs tracking-wider font-bold transition-all flex items-center ${
                    isPdfGenerating 
                      ? "bg-white/10 cursor-not-allowed opacity-70" 
                      : "bg-gradient-to-r from-primary to-tertiary shadow-[0_0_15px_rgba(37,99,235,0.3)] hover:scale-105"
                  }`}
                >
                  {isPdfGenerating ? (
                    <>
                      <span className="material-symbols-outlined animate-spin text-lg mr-2">sync</span>
                      GENERATING...
                    </>
                  ) : (
                    <>
                      <Download className="w-4 h-4 mr-2" /> 
                      DOWNLOAD PDF
                    </>
                  )}
                </button>
                <button 
                  onClick={() => setShowPdfPreview(false)}
                  className="p-2 text-white/50 hover:text-white hover:bg-red-500/20 rounded-full transition-colors ml-2"
                >
                  <X className="w-6 h-6" />
                </button>
              </div>
            </div>

            {/* Document Container */}
            <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-black/50 print-container">
              <div 
                id="printable-pdf"
                ref={pdfRef}
                className="bg-[#fcfbf7] text-[#2c3e50] w-full mx-auto shadow-2xl relative"
                style={{ minHeight: '1123px', maxWidth: '1000px' }}
              >
                {/* Print Styles for Pagination and Fonts */}
                <style>{`
                  @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;1,400&family=Montserrat:wght@300;400;500;600&display=swap');
                  
                  #printable-pdf {
                    font-family: 'Montserrat', sans-serif;
                  }
                  .font-serif-classic {
                    font-family: 'Playfair Display', serif;
                  }
                  .print-avoid-break {
                    page-break-inside: avoid;
                    break-inside: avoid;
                  }
                  @media print {
                    @page {
                      margin: 0;
                      size: A4 portrait;
                    }
                    #printable-pdf {
                      box-shadow: none !important;
                      max-width: 100% !important;
                    }
                  }
                `}</style>

                <div className="flex flex-col h-full p-12">
                  {/* Header */}
                  <div className="mb-16 mt-4 text-center border-b pb-12 border-[#2c3e50]/10">
                    <p className="text-[#4a6b8c] tracking-[0.3em] uppercase text-xs font-bold mb-4">{destination} • {days} DAYS</p>
                    <h1 className="text-5xl tracking-[0.1em] text-[#2c3e50] uppercase flex items-baseline justify-center gap-4">
                      <span className="font-light">TRAVEL</span>
                      <span className="font-serif-classic italic text-[#4a6b8c] text-6xl capitalize tracking-normal">Itinerary</span>
                    </h1>
                  </div>

                  {/* Itinerary Section */}
                  <div className="space-y-16">
                    {finalPlan.day_wise_itinerary?.map((day: string, idx: number) => {
                      const colonIndex = day.indexOf(':');
                      let description = day;
                      if (colonIndex !== -1 && colonIndex < 15) {
                        description = day.substring(colonIndex + 1).trim();
                      }
                      
                      // Split the description by commas to create a timeline grid
                      const activities = description.split(',').map(s => s.trim()).filter(s => s);
                      const labels = ["Morning", "Afternoon", "Evening", "Night"];
                      
                      // Identify the main activity for the image prompt (skip boring travel logistics)
                      const interestingActivities = activities.filter(a => !/arrival|check-in|check out|hotel|departure|breakfast|lunch|dinner|airport/i.test(a));
                      const mainActivity = interestingActivities.length > 0 ? interestingActivities[0] : (activities.length > 1 ? activities[1] : activities[0]);
                      
                      // Strip punctuation to prevent URL routing errors (like 404s caused by periods)
                      const cleanActivity = mainActivity.replace(/[^a-zA-Z0-9\s]/g, '').trim();
                      const imagePrompt = encodeURIComponent(`Beautiful cinematic travel photography of ${cleanActivity} in ${destination}, high quality, highly detailed, photorealistic`);
                      // Using the new stable Pollinations API endpoint
                      const imageUrl = `https://pollinations.ai/p/${imagePrompt}?width=500&height=700&nologo=true&seed=${idx * 42}`;
                      
                      return (
                        <div key={idx} className="flex gap-10 print-avoid-break items-stretch">
                          {/* Day Number */}
                          <div className="shrink-0 w-16 text-[#2c3e50] pt-2">
                            <div className="font-bold tracking-[0.2em] text-xs uppercase leading-relaxed">
                              DAY<br/>
                              <span className="text-2xl text-[#4a6b8c] font-serif-classic italic">{String(idx + 1).padStart(2, '0')}</span>
                            </div>
                          </div>
                          
                          {/* Day Content */}
                          <div className="flex-1 pt-1 pr-6">
                            <h3 className="font-serif-classic text-2xl uppercase tracking-widest text-[#2c3e50] mb-8">
                              Explore {mainActivity.substring(0, 25).replace(/\.$/, '')}
                            </h3>
                            
                            <div className="grid grid-cols-2 gap-x-8 gap-y-10">
                              {activities.slice(0, 4).map((activity, aIdx) => (
                                <div key={aIdx} className="relative">
                                  <div className="absolute -left-3 top-1.5 w-1 h-1 rounded-full bg-[#4a6b8c]"></div>
                                  <h4 className="font-bold text-[#4a6b8c] mb-2 uppercase tracking-wider text-xs">{labels[aIdx] || "Later"}</h4>
                                  <p className="text-[#34495e] text-sm leading-relaxed capitalize font-medium">{activity}</p>
                                </div>
                              ))}
                              {activities.length === 1 && (
                                <div className="col-span-2">
                                   <p className="text-[#34495e] text-sm leading-relaxed">{description}</p>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Day Image */}
                          <div className="shrink-0 w-[240px] h-[320px] overflow-hidden shadow-md bg-[#f4f6f8] flex items-center justify-center relative border border-[#2c3e50]/5">
                            <PlaceImage placeName={cleanActivity} destination={destination} />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Divider */}
                  <div className="w-full h-px bg-[#4a6b8c]/20 my-16 print-avoid-break"></div>

                  {/* Summary & Details */}
                  <div className="grid grid-cols-2 gap-16 print-avoid-break">
                    <div className="space-y-10">
                      <div>
                        <h3 className="font-serif-classic text-2xl uppercase tracking-widest text-[#2c3e50] mb-6">Budget</h3>
                        <p className="text-[#34495e] text-sm leading-relaxed font-medium">{finalPlan.overall_budget_summary}</p>
                      </div>
                    </div>
                    
                    <div className="space-y-10">
                      <div>
                        <h3 className="font-serif-classic text-2xl uppercase tracking-widest text-[#2c3e50] mb-6">Packing & Tips</h3>
                        <ul className="list-none space-y-3 mb-6">
                          {finalPlan.packing_summary?.slice(0, 4).map((item: string, idx: number) => (
                            <li key={idx} className="text-[#34495e] text-sm flex items-start gap-3">
                              <span className="text-[#4a6b8c] font-serif-classic italic text-lg leading-none">*</span> <span className="capitalize font-medium">{item}</span>
                            </li>
                          ))}
                        </ul>
                        <ul className="list-none space-y-3">
                          {finalPlan.travel_tips?.slice(0, 3).map((tip: string, idx: number) => (
                            <li key={idx} className="text-[#34495e] text-sm flex items-start gap-3">
                              <span className="text-[#4a6b8c] font-serif-classic italic text-lg leading-none">*</span> <span className="font-medium">{tip}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
