import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";

export default function LandingPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const navigate = useNavigate();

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

    const vs = `attribute vec2 a_position;
varying vec2 v_texCoord;
void main() {
  v_texCoord = a_position * 0.5 + 0.5;
  gl_Position = vec4(a_position, 0.0, 1.0);
}`;
    const fs = `precision highp float;
varying vec2 v_texCoord;
uniform float u_time;
uniform vec2 u_resolution;
uniform vec2 u_mouse;

// Noise function for organic movement
float noise(vec2 p) {
    return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453);
}

void main() {
    vec2 uv = v_texCoord;
    vec2 p = (gl_FragCoord.xy * 2.0 - u_resolution.xy) / min(u_resolution.x, u_resolution.y);
    
    // Create flowing, organic gradient movement
    float t = u_time * 0.2;
    vec3 color1 = vec3(0.145, 0.388, 0.921); // #2563EB
    vec3 color2 = vec3(0.31, 0.275, 0.898);  // #4F46E5
    vec3 color3 = vec3(0.486, 0.227, 0.929); // #7C3AED
    
    float n1 = noise(uv * 3.0 + t);
    float n2 = noise(uv * 5.0 - t * 1.5);
    
    vec3 color = mix(color1, color2, 0.5 + 0.5 * sin(p.x + p.y + t));
    color = mix(color, color3, 0.5 + 0.5 * cos(p.x - p.y + t * 0.5));
    
    // Add subtle 'intelligence' pulse
    float pulse = 0.05 * sin(u_time * 2.0);
    color += pulse;
    
    // Vignette for focus
    float dist = length(uv - 0.5);
    color *= smoothstep(1.2, 0.2, dist);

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
    const uMouse = gl.getUniformLocation(prog, 'u_mouse');

    let mouse = { x: canvas.width / 2, y: canvas.height / 2 };
    
    const handleMouseMove = (event: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width && rect.height) {
        const nx = (event.clientX - rect.left) / rect.width;
        const ny = 1.0 - (event.clientY - rect.top) / rect.height;
        mouse.x = nx * canvas.width;
        mouse.y = ny * canvas.height;
      }
    };
    
    window.addEventListener('mousemove', handleMouseMove);
    
    let animationFrameId: number;
    
    function render(t: number) {
      if (!gl) return;
      gl.viewport(0, 0, canvas.width, canvas.height);
      if (uTime) gl.uniform1f(uTime, t * 0.001);
      if (uRes) gl.uniform2f(uRes, canvas.width, canvas.height);
      if (uMouse) gl.uniform2f(uMouse, mouse.x, mouse.y);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      animationFrameId = requestAnimationFrame(render);
    }
    
    render(0);

    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      cancelAnimationFrame(animationFrameId);
      resizeObserver.disconnect();
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#060811] relative overflow-x-hidden flex flex-col text-white">
      {/* Absolute Background Canvas */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <canvas ref={canvasRef} className="block w-full h-full opacity-40 mix-blend-screen"></canvas>
      </div>

      {/* Decorative Blur Orbs */}
      <div className="fixed top-0 left-0 w-[800px] h-[800px] bg-primary/10 rounded-full blur-[150px] -z-10 pointer-events-none"></div>
      <div className="fixed bottom-0 right-0 w-[600px] h-[600px] bg-tertiary/10 rounded-full blur-[150px] -z-10 pointer-events-none [animation-delay:2s]"></div>

      {/* Top Navigation */}
      <motion.header 
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="fixed top-4 left-1/2 -translate-x-1/2 w-[95%] max-w-container-max z-50 bg-[#0f111a]/70 backdrop-blur-3xl rounded-full border border-white/10 shadow-[0_10px_30px_-10px_rgba(0,0,0,0.5)] flex justify-between items-center px-sm py-xs"
      >
        <div className="flex items-center gap-xs ml-4 cursor-pointer" onClick={() => navigate("/")}>
          <img alt="TripGenei AI Logo" className="h-10 w-10 object-cover rounded-full shadow-[0_0_10px_rgba(37,99,235,0.4)]" src="/chatgpt-logo.png" />
          <span className="font-headline-md font-bold text-white tracking-wide ml-2">TripGenei AI</span>
        </div>
        <nav className="hidden md:flex items-center gap-md">
          <a className="font-body-md text-white font-semibold border-b-2 border-primary pb-1" href="#">Discover</a>
          <a className="font-body-md text-white/60 hover:text-white transition-colors" href="#">Itinerary</a>
          <a className="font-body-md text-white/60 hover:text-white transition-colors" href="#">Bookings</a>
          <a className="font-body-md text-white/60 hover:text-white transition-colors" href="#">History</a>
        </nav>
        <div className="flex items-center gap-sm mr-2">
          <button className="p-2 text-white/60 hover:text-white hover:bg-white/10 rounded-full transition-all active:scale-95">
            <span className="material-symbols-outlined">spark</span>
          </button>
          <button 
            onClick={() => navigate("/create")}
            className="bg-gradient-to-r from-primary to-tertiary text-white px-sm py-2 rounded-full font-label-caps tracking-wider transition-all hover:shadow-[0_0_15px_rgba(79,70,229,0.5)] active:scale-95 border border-white/10"
          >
            START PLANNING
          </button>
        </div>
      </motion.header>

      <main className="relative z-10">
        {/* Hero Section */}
        <section className="relative min-h-screen pt-32 pb-xl px-gutter overflow-hidden flex items-center">
          
          <div className="max-w-container-max mx-auto grid lg:grid-cols-2 gap-xl items-center">
            <motion.div 
              initial={{ opacity: 0, x: -50 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 1, delay: 0.2 }}
              className="space-y-md"
            >
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-2">
                <span className="w-2 h-2 rounded-full bg-secondary animate-pulse shadow-[0_0_10px_#4F46E5]"></span>
                <span className="font-label-caps text-[11px] text-white/80 tracking-widest uppercase">v2.0 CONCIERGE ACTIVE</span>
              </div>
              <h1 className="font-display-lg text-[56px] md:text-[72px] text-white leading-tight font-bold tracking-tight max-w-[576px] drop-shadow-2xl">
                Plan <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-tertiary">Smart.</span><br />Travel Better.
              </h1>
              <p className="font-body-lg text-lg text-white/60 max-w-[512px] font-light">
                The world's first travel operating system powered by specialized AI agents. Effortless planning, real-time local insights, and 1-click optimization for your next journey.
              </p>
              
              {/* AI Prompt Input Box */}
              <motion.div 
                whileHover={{ scale: 1.02 }}
                className="relative max-w-[448px] group mt-8"
              >
                <div className="absolute -inset-1 bg-gradient-to-r from-primary to-tertiary rounded-2xl blur opacity-30 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                <div className="relative flex items-center bg-[#0f111a]/80 backdrop-blur-xl rounded-xl shadow-xl p-xs border border-white/10">
                  <span className="material-symbols-outlined ml-3 text-white/40">search</span>
                  <input 
                    className="flex-1 border-none outline-none focus:ring-0 font-body-md text-white px-4 py-3 bg-transparent placeholder:text-white/30" 
                    id="ai-input" 
                    placeholder="Where to next?" 
                    type="text" 
                  />
                  <button 
                    onClick={() => navigate("/create")}
                    className="bg-primary text-white px-6 py-3 rounded-lg font-label-caps tracking-widest hover:bg-opacity-90 transition-all active:scale-95 cursor-pointer z-10 flex items-center gap-2 shadow-[0_0_15px_rgba(37,99,235,0.4)]"
                  >
                    GENERATE
                    <span className="material-symbols-outlined text-sm">auto_awesome</span>
                  </button>
                </div>
              </motion.div>
            </motion.div>
            
            {/* Futuristic Visuals */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 1.2, delay: 0.4 }}
              className="relative flex justify-center items-center"
            >
              <div className="absolute w-[120%] aspect-square bg-gradient-to-tr from-primary/10 to-tertiary/20 rounded-full blur-3xl -z-10 mix-blend-screen"></div>
              <div className="relative w-full max-w-[500px] aspect-square bg-[#0f111a]/50 backdrop-blur-3xl rounded-[48px] overflow-hidden shadow-[0_20px_50px_rgba(0,0,0,0.5)] border border-white/10 flex items-center justify-center p-md group">
                
                {/* Abstract Globe Visual Concept */}
                <div className="w-full h-full relative flex items-center justify-center">
                  <div className="absolute w-64 h-64 border-2 border-primary/20 rounded-full animate-spin [animation-duration:20s]"></div>
                  <div className="absolute w-48 h-48 border border-tertiary/30 rounded-full animate-spin [animation-duration:15s] [animation-direction:reverse]"></div>
                  <div className="absolute w-80 h-80 border-dashed border border-white/10 rounded-full animate-pulse-soft"></div>
                  
                  {/* Centered Image representing the AI Engine */}
                  <motion.img 
                    animate={{ y: [0, -10, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="w-64 h-64 object-contain drop-shadow-[0_0_30px_rgba(79,70,229,0.5)] rounded-full group-hover:scale-110 transition-transform duration-700" 
                    alt="TripGenei AI Core" 
                    src="/chatgpt-logo.png" 
                  />
                </div>
                
                {/* Floating Data Badges */}
                <motion.div 
                  animate={{ y: [0, -15, 0] }}
                  transition={{ repeat: Infinity, duration: 5, ease: "easeInOut" }}
                  className="absolute top-8 left-8 bg-white/5 backdrop-blur-xl px-4 py-2 rounded-xl shadow-2xl border border-white/10"
                >
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-sm">flight</span>
                    <span className="font-label-caps text-[10px] tracking-wider text-white">Flight Optimized</span>
                  </div>
                </motion.div>
                
                <motion.div 
                  animate={{ y: [0, 15, 0] }}
                  transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                  className="absolute bottom-12 right-8 bg-white/5 backdrop-blur-xl px-4 py-2 rounded-xl shadow-2xl border border-white/10"
                >
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-tertiary text-sm">verified_user</span>
                    <span className="font-label-caps text-[10px] tracking-wider text-white">Insured by AI</span>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Feature Bento Grid */}
        <section className="py-24 px-gutter max-w-container-max mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="font-display-lg text-[40px] md:text-[48px] text-white font-bold">The Intelligence Layer</h2>
            <p className="font-body-md text-lg text-white/50 mt-2 font-light">Built for the modern traveler who demands precision and peace of mind.</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Card 1 */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="md:col-span-2 group relative overflow-hidden bg-[#0f111a]/80 backdrop-blur-xl rounded-[32px] p-10 border border-white/10 hover:border-primary/50 transition-colors duration-500 min-h-[300px]"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="flex flex-col h-full justify-between gap-md relative z-10">
                <div className="space-y-4">
                  <span className="material-symbols-outlined text-primary text-4xl drop-shadow-[0_0_15px_rgba(37,99,235,0.5)]">group_work</span>
                  <h3 className="font-headline-md text-2xl text-white">AI Agent Collaboration</h3>
                  <p className="font-body-md text-white/60 max-w-[448px] leading-relaxed">
                    Your trip isn't managed by one bot, but a network of specialists. While our <b className="text-white/80">Planner Agent</b> finds the best route, our <b className="text-white/80">Budget Agent</b> negotiates dynamic rates in real-time.
                  </p>
                </div>
                <div className="flex gap-4">
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                    <span className="material-symbols-outlined text-primary text-sm">rocket_launch</span>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                    <span className="material-symbols-outlined text-secondary text-sm">payments</span>
                  </div>
                  <div className="w-12 h-12 rounded-full bg-white/5 flex items-center justify-center border border-white/10">
                    <span className="material-symbols-outlined text-tertiary text-sm">map</span>
                  </div>
                </div>
              </div>
            </motion.div>
            
            {/* Card 2 */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="group relative bg-[#0f111a]/80 backdrop-blur-xl rounded-[32px] p-10 flex flex-col justify-between border border-white/10 hover:border-tertiary/50 transition-colors duration-500"
            >
              <div className="absolute inset-0 bg-gradient-to-br from-tertiary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="space-y-4 relative z-10">
                <span className="material-symbols-outlined text-tertiary text-4xl drop-shadow-[0_0_15px_rgba(124,58,237,0.5)]">bolt</span>
                <h3 className="font-headline-md text-2xl text-white">1-Click Optimization</h3>
                <p className="font-body-md text-white/60 leading-relaxed">Instantly reroute and rebook during delays. Our engine runs 1,000 simulations per second to keep you moving.</p>
              </div>
              <div className="mt-8 h-2 bg-black/50 rounded-full overflow-hidden border border-white/5">
                <div className="h-full bg-gradient-to-r from-primary to-tertiary w-3/4 animate-pulse"></div>
              </div>
            </motion.div>
            
            {/* Card 3 */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="group relative bg-[#0f111a]/80 backdrop-blur-xl rounded-[32px] p-8 flex flex-col gap-6 border border-white/10 hover:border-secondary/50 transition-colors duration-500"
            >
               <div className="absolute inset-0 bg-gradient-to-br from-secondary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="h-48 rounded-2xl overflow-hidden relative shadow-inner">
                <div 
                  className="w-full h-full bg-cover bg-center transition-transform duration-1000 group-hover:scale-110" 
                  style={{ backgroundImage: "url('https://images.unsplash.com/photo-1517006883713-39ee64947c61?q=80&w=2070&auto=format&fit=crop')" }}
                ></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex items-end p-4">
                  <span className="text-white font-label-caps text-xs tracking-wider">Real-time Data Stream</span>
                </div>
              </div>
              <div className="space-y-2 relative z-10">
                <h3 className="font-headline-md text-2xl text-white">Local Intelligence</h3>
                <p className="font-body-md text-white/60 leading-relaxed">Go beyond tourist traps. Our AI parses local social signals to find hidden gems.</p>
              </div>
            </motion.div>
            
            {/* Card 4 (Large) */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.3 }}
              className="md:col-span-2 group relative bg-[#0f111a]/80 backdrop-blur-xl rounded-[32px] p-10 overflow-hidden border border-white/10 hover:border-primary/50 transition-colors duration-500"
            >
              <div className="absolute inset-0 bg-gradient-to-r from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
              <div className="grid md:grid-cols-2 gap-8 h-full items-center relative z-10">
                <div className="space-y-6">
                  <h3 className="font-headline-md text-2xl text-white">Predictive Budgeting</h3>
                  <p className="font-body-md text-white/60 leading-relaxed">Stop guessing. We predict price fluctuations for hotels and flights 6 months out with 94% accuracy.</p>
                  <button className="flex items-center gap-2 font-label-caps tracking-wider text-primary group-hover:gap-4 transition-all uppercase text-sm font-bold">
                    VIEW ANALYTICS <span className="material-symbols-outlined text-base">arrow_forward</span>
                  </button>
                </div>
                <div className="relative h-full min-h-[200px]">
                  <div className="absolute inset-0 flex items-center justify-center">
                    {/* Minimalist Line Graph Visualization */}
                    <svg className="w-full h-32 opacity-70 group-hover:opacity-100 transition-opacity" viewBox="0 0 400 100">
                      <path d="M0 80 Q 50 20, 100 60 T 200 40 T 300 70 T 400 10" fill="none" stroke="#4F46E5" strokeWidth="4"></path>
                      <path d="M0 80 Q 50 20, 100 60 T 200 40 T 300 70 T 400 10 L 400 100 L 0 100 Z" fill="rgba(79, 70, 229, 0.1)"></path>
                    </svg>
                    <div className="absolute right-10 top-5 bg-white/10 backdrop-blur-md shadow-2xl p-4 rounded-xl border border-white/20">
                      <p className="font-label-caps text-[10px] text-white/50 tracking-wider">PRICE PREDICTION</p>
                      <p className="font-number-xl text-3xl font-bold text-white mt-1">$420 <span className="text-sm text-green-400 font-body-md font-normal">(-12%)</span></p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </section>

        {/* Agent Showcase Section */}
        <section className="py-24 mt-12 bg-white/5 backdrop-blur-lg border-y border-white/10">
          <div className="max-w-container-max mx-auto px-gutter">
            <div className="flex flex-col md:flex-row justify-between items-end mb-16 gap-8">
              <motion.div 
                initial={{ opacity: 0, x: -30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="max-w-[576px]"
              >
                <h2 className="font-display-lg text-[40px] md:text-[48px] text-white font-bold leading-tight">Meet Your Specialized <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary to-tertiary">Agents</span></h2>
                <p className="font-body-lg text-lg text-white/50 mt-4 font-light">A multi-agent architecture designed to handle every facet of your travel operating system.</p>
              </motion.div>
              <motion.button 
                initial={{ opacity: 0, x: 30 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="bg-white/5 text-white/80 px-6 py-3 rounded-full font-label-caps tracking-wider border border-white/10 hover:bg-white/10 hover:text-white transition-all cursor-pointer text-sm"
              >
                EXPLORE AGENT STORE
              </motion.button>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Agent Card 1: Planner */}
              <motion.div whileHover={{ y: -10 }} className="bg-[#0f111a]/80 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-lg group">
                <div className="w-14 h-14 bg-primary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-primary text-2xl drop-shadow-[0_0_10px_rgba(37,99,235,0.5)]">rocket_launch</span>
                </div>
                <h4 className="font-headline-md text-xl text-white mb-2">The Planner</h4>
                <p className="font-body-md text-white/50 mb-8 h-16">Masters logic-based routing and logistical efficiency.</p>
                <div className="flex items-center gap-3">
                  <div className="h-1.5 flex-1 bg-black/40 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-primary w-[98%] shadow-[0_0_10px_rgba(37,99,235,0.8)]"></div>
                  </div>
                  <span className="font-label-caps text-[10px] tracking-wider text-primary">LVL 98</span>
                </div>
              </motion.div>
              
              {/* Agent Card 2: Budget */}
              <motion.div whileHover={{ y: -10 }} className="bg-[#0f111a]/80 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-lg group">
                <div className="w-14 h-14 bg-secondary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-secondary text-2xl drop-shadow-[0_0_10px_rgba(79,70,229,0.5)]">payments</span>
                </div>
                <h4 className="font-headline-md text-xl text-white mb-2">The Auditor</h4>
                <p className="font-body-md text-white/50 mb-8 h-16">Analyzes historical data to find the lowest possible rates.</p>
                <div className="flex items-center gap-3">
                  <div className="h-1.5 flex-1 bg-black/40 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-secondary w-[85%] shadow-[0_0_10px_rgba(79,70,229,0.8)]"></div>
                  </div>
                  <span className="font-label-caps text-[10px] tracking-wider text-secondary">LVL 85</span>
                </div>
              </motion.div>
              
              {/* Agent Card 3: Map */}
              <motion.div whileHover={{ y: -10 }} className="bg-[#0f111a]/80 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-lg group">
                <div className="w-14 h-14 bg-tertiary/20 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-tertiary text-2xl drop-shadow-[0_0_10px_rgba(124,58,237,0.5)]">map</span>
                </div>
                <h4 className="font-headline-md text-xl text-white mb-2">The Cartographer</h4>
                <p className="font-body-md text-white/50 mb-8 h-16">Specializes in geographic context and local navigation.</p>
                <div className="flex items-center gap-3">
                  <div className="h-1.5 flex-1 bg-black/40 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-tertiary w-[92%] shadow-[0_0_10px_rgba(124,58,237,0.8)]"></div>
                  </div>
                  <span className="font-label-caps text-[10px] tracking-wider text-tertiary">LVL 92</span>
                </div>
              </motion.div>
              
              {/* Agent Card 4: Concierge */}
              <motion.div whileHover={{ y: -10 }} className="bg-[#0f111a]/80 backdrop-blur-xl p-6 rounded-3xl border border-white/10 shadow-lg group">
                <div className="w-14 h-14 bg-white/10 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-outlined text-white text-2xl drop-shadow-[0_0_10px_rgba(255,255,255,0.5)]">support_agent</span>
                </div>
                <h4 className="font-headline-md text-xl text-white mb-2">The Liaison</h4>
                <p className="font-body-md text-white/50 mb-8 h-16">24/7 dedicated human-like support for emergency rebooking.</p>
                <div className="flex items-center gap-3">
                  <div className="h-1.5 flex-1 bg-black/40 rounded-full overflow-hidden border border-white/5">
                    <div className="h-full bg-white w-[99%] shadow-[0_0_10px_rgba(255,255,255,0.8)]"></div>
                  </div>
                  <span className="font-label-caps text-[10px] tracking-wider text-white">ACTIVE</span>
                </div>
              </motion.div>
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-32 px-gutter max-w-container-max mx-auto text-center relative overflow-hidden">
          <div className="absolute inset-0 flex items-center justify-center -z-10">
            <div className="w-full max-w-3xl aspect-video bg-gradient-to-r from-primary/20 to-tertiary/20 rounded-full blur-[120px] mix-blend-screen"></div>
          </div>
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            whileInView={{ scale: 1, opacity: 1 }}
            viewport={{ once: true }}
            className="bg-[#0f111a]/60 backdrop-blur-3xl rounded-[48px] p-16 md:p-24 border border-white/10 shadow-[0_20px_50px_rgba(0,0,0,0.5)]"
          >
            <h2 className="font-display-lg text-[48px] md:text-[64px] text-white font-bold mb-6 leading-tight drop-shadow-xl">Ready for the Future of Travel?</h2>
            <p className="font-body-lg text-xl text-white/60 max-w-[672px] mx-auto font-light mb-12">Join 50,000+ elite travelers using TripGenei AI to optimize their global adventures.</p>
            <div className="flex flex-col sm:flex-row justify-center gap-6">
              <button 
                onClick={() => navigate("/create")}
                className="bg-gradient-to-r from-primary to-tertiary text-white px-10 py-5 rounded-full font-label-caps tracking-widest shadow-[0_0_30px_rgba(79,70,229,0.4)] hover:shadow-[0_0_40px_rgba(79,70,229,0.6)] hover:-translate-y-1 transition-all cursor-pointer font-bold border border-white/20"
              >
                GET STARTED FREE
              </button>
              <button className="bg-white/5 border border-white/20 text-white px-10 py-5 rounded-full font-label-caps tracking-widest hover:bg-white/10 transition-all cursor-pointer font-bold">
                BOOK A DEMO
              </button>
            </div>
            <p className="font-label-caps text-[11px] text-white/40 tracking-widest mt-8 uppercase">No credit card required • Cancel anytime</p>
          </motion.div>
        </section>
      </main>

      {/* Footer */}
      <footer className="relative z-10 bg-[#060811] py-16 border-t border-white/10 px-gutter">
        <div className="max-w-container-max mx-auto grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <img alt="TripGenei AI Logo" className="h-10 w-10 object-cover rounded-full shadow-[0_0_10px_rgba(255,255,255,0.2)]" src="/chatgpt-logo.png" />
              <span className="font-headline-md font-bold text-white tracking-wide">TripGenei AI</span>
            </div>
            <p className="font-body-md text-[15px] text-white/50 leading-relaxed max-w-[250px]">The intelligent operating system for premium global travel experiences.</p>
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer border border-white/10">
                <span className="material-symbols-outlined text-sm text-white/70">language</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center hover:bg-white/20 transition-colors cursor-pointer border border-white/10">
                <span className="material-symbols-outlined text-sm text-white/70">share</span>
              </div>
            </div>
          </div>
          <div className="space-y-6">
            <h5 className="font-label-caps tracking-widest text-white/80">PRODUCT</h5>
            <nav className="flex flex-col gap-4">
              <a className="font-body-md text-white/50 hover:text-primary transition-colors" href="#">AI Agents</a>
              <a className="font-body-md text-white/50 hover:text-primary transition-colors" href="#">Pricing</a>
              <a className="font-body-md text-white/50 hover:text-primary transition-colors" href="#">API Access</a>
              <a className="font-body-md text-white/50 hover:text-primary transition-colors" href="#">Enterprise</a>
            </nav>
          </div>
          <div className="space-y-6">
            <h5 className="font-label-caps tracking-widest text-white/80">RESOURCES</h5>
            <nav className="flex flex-col gap-4">
              <a className="font-body-md text-white/50 hover:text-primary transition-colors" href="#">Documentation</a>
              <a className="font-body-md text-white/50 hover:text-primary transition-colors" href="#">Travel Guides</a>
              <a className="font-body-md text-white/50 hover:text-primary transition-colors" href="#">Community</a>
              <a className="font-body-md text-white/50 hover:text-primary transition-colors" href="#">Support</a>
            </nav>
          </div>
          <div className="space-y-6">
            <h5 className="font-label-caps tracking-widest text-white/80">NEWSLETTER</h5>
            <p className="font-body-md text-[15px] text-white/50 leading-relaxed">Weekly AI travel insights delivered to your inbox.</p>
            <div className="flex gap-2 p-1 bg-white/5 rounded-xl border border-white/10 focus-within:border-primary/50 transition-colors">
              <input className="bg-transparent border-none outline-none focus:ring-0 flex-1 px-4 font-body-md text-white placeholder:text-white/30" placeholder="Email address" type="email" />
              <button className="bg-gradient-to-r from-primary to-tertiary text-white px-6 py-2.5 rounded-lg font-label-caps tracking-widest border border-white/20">JOIN</button>
            </div>
          </div>
        </div>
        <div className="max-w-container-max mx-auto mt-16 pt-8 border-t border-white/10 flex flex-col md:flex-row justify-between items-center gap-6">
          <p className="font-label-caps text-[11px] tracking-widest text-white/30">© 2024 TRIPGENEI AI INC. ALL RIGHTS RESERVED.</p>
          <div className="flex gap-6 font-label-caps text-[11px] tracking-widest text-white/30">
            <a className="hover:text-white transition-colors" href="#">PRIVACY</a>
            <a className="hover:text-white transition-colors" href="#">TERMS</a>
            <a className="hover:text-white transition-colors" href="#">SECURITY</a>
          </div>
        </div>
      </footer>
    </div>
  );
}
