import React, { useEffect, useRef, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/layout/Navbar";
import { useTrip } from "../hooks/useTrip";
import { SelectPills, MultiSelectChips, SelectableCards, BudgetSlider } from "../components/ui/FormControls";
import { motion, AnimatePresence } from "framer-motion";

const tripSchema = z.object({
  destination: z.string().min(1, "Destination is required"),
  days: z.number().min(1, "Must be at least 1 day"),
  dates: z.string().min(1, "Dates cannot be empty"),
  budget: z.number().min(1, "Budget must be greater than zero"),
  currency: z.string().min(1, "Currency is required"),
  travelers: z.string().min(1, "Travelers info is required"),
  style: z.string().min(1, "Travel style is required"),
  accommodation: z.string().min(1, "Accommodation is required"),
  food: z.string().min(1, "Food preferences are required"),
  interests: z.array(z.string()).min(1, "At least one travel interest should be selected"),
  notes: z.string().optional(),
});

type TripFormValues = z.infer<typeof tripSchema>;

const STYLE_OPTIONS = ["Relaxed", "Active & Adventurous", "Cultural Immersion", "Fast-Paced", "Local Life"];
const INTEREST_OPTIONS = ["Nature", "History", "Art", "Nightlife", "Shopping", "Photography", "Architecture", "Beaches"];
const ACCOMMODATION_OPTIONS = [
  { label: "Boutique Hotels", icon: "storefront", desc: "Unique, localized stays" },
  { label: "Luxury Resorts", icon: "spa", desc: "Premium amenities & service" },
  { label: "Modern Apartments", icon: "apartment", desc: "Feel like a local" },
  { label: "Cozy Bed & Breakfast", icon: "bed", desc: "Intimate and quiet" },
  { label: "Eco-Lodges", icon: "eco", desc: "Sustainable and green" },
];

const steps = [
  { id: 0, title: "The Essentials", icon: "explore", color: "primary" },
  { id: 1, title: "Logistics & Budget", icon: "payments", color: "tertiary" },
  { id: 2, title: "Your Travel Style", icon: "favorite", color: "secondary" },
  { id: 3, title: "Core Interests", icon: "attractions", color: "blue-400" },
  { id: 4, title: "Final Details", icon: "auto_awesome", color: "primary" }
];

export default function CreateTripPage() {
  const { submitTrip, isLoading, error } = useTrip();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  
  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState(1); // 1 for forward, -1 for backward

  const { register, handleSubmit, control, watch, trigger, formState: { errors } } = useForm<TripFormValues>({
    resolver: zodResolver(tripSchema),
    defaultValues: {
      days: 7,
      budget: 3000,
      currency: "USD ($)",
      travelers: "2 People (Couple)",
      style: "Relaxed",
      accommodation: "Boutique Hotels",
      food: "Mixed Variety",
      interests: ["History", "Art", "Beaches"],
    },
    mode: "onChange"
  });

  const currency = watch("currency");

  const nextStep = async () => {
    let fieldsToValidate: (keyof TripFormValues)[] = [];
    if (currentStep === 0) fieldsToValidate = ["destination", "days", "dates"];
    if (currentStep === 1) fieldsToValidate = ["budget", "currency", "travelers", "food"];
    if (currentStep === 2) fieldsToValidate = ["style", "accommodation"];
    if (currentStep === 3) fieldsToValidate = ["interests"];

    const isValid = await trigger(fieldsToValidate);
    if (isValid && currentStep < steps.length - 1) {
      setDirection(1);
      setCurrentStep(prev => prev + 1);
    }
  };

  const prevStep = () => {
    if (currentStep > 0) {
      setDirection(-1);
      setCurrentStep(prev => prev - 1);
    }
  };

  const onSubmit = (data: TripFormValues) => {
    submitTrip(data);
  };

  // WebGL Background Animation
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
    float noise(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main() {
        vec2 uv = v_texCoord;
        vec2 p = (gl_FragCoord.xy * 2.0 - u_resolution.xy) / min(u_resolution.x, u_resolution.y);
        float t = u_time * 0.15;
        vec3 color1 = vec3(0.05, 0.15, 0.3); // Darker blue base
        vec3 color2 = vec3(0.2, 0.1, 0.4);   // Deep purple
        vec3 color3 = vec3(0.3, 0.05, 0.2);  // Rich magenta edge
        
        vec3 color = mix(color1, color2, 0.5 + 0.5 * sin(p.x + p.y * 2.0 + t));
        color = mix(color, color3, 0.5 + 0.5 * cos(p.x - p.y + t * 0.8));
        
        float pulse = 0.03 * sin(u_time * 1.5);
        color += pulse;
        
        float dist = length(uv - 0.5);
        color *= smoothstep(1.3, 0.1, dist); // heavy vignette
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

  const variants = {
    enter: (direction: number) => {
      return {
        x: direction > 0 ? 50 : -50,
        opacity: 0,
        scale: 0.98
      };
    },
    center: {
      zIndex: 1,
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (direction: number) => {
      return {
        zIndex: 0,
        x: direction < 0 ? 50 : -50,
        opacity: 0,
        scale: 0.98
      };
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] relative overflow-hidden flex flex-col">
      <Navbar />
      
      {/* Absolute Background Canvas */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <canvas ref={canvasRef} className="block w-full h-full opacity-60"></canvas>
      </div>
      

      <main className="relative flex-1 pt-32 pb-24 px-6 md:px-0 z-10 flex flex-col items-center">
        
        <div className="text-center mb-10 w-full max-w-4xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 backdrop-blur-md mb-6"
          >
            <span className="w-2 h-2 rounded-full bg-secondary animate-pulse shadow-[0_0_10px_#4F46E5]"></span>
            <span className="font-label-caps text-[11px] text-white/80 tracking-widest uppercase">TripGenei AI Engine</span>
          </motion.div>
          
          <motion.h1 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="font-display-lg text-[40px] md:text-[56px] text-white leading-tight font-bold tracking-tight mb-4 drop-shadow-2xl"
          >
            Create Your Next <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-tertiary">Adventure</span>
          </motion.h1>
        </div>
        
        {error && (
          <div className="mb-8 p-4 bg-error/20 border border-error/50 text-white rounded-2xl flex items-center gap-3 backdrop-blur-md shadow-[0_0_20px_rgba(255,0,0,0.1)] animate-pulse-soft">
            <span className="material-symbols-outlined text-error">error</span>
            <p className="font-body-md">{error}</p>
          </div>
        )}

        {/* Step Indicator */}
        <div className="w-full max-w-2xl mb-8">
          <div className="flex justify-between items-center relative">
            <div className="absolute left-0 right-0 top-1/2 -translate-y-1/2 h-1 bg-white/10 rounded-full -z-10"></div>
            <motion.div 
              className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-primary to-tertiary rounded-full -z-10 transition-all duration-500 ease-in-out"
              style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
            ></motion.div>
            
            {steps.map((step, index) => (
              <div key={step.id} className="flex flex-col items-center gap-2 relative">
                <motion.div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${
                    index <= currentStep 
                      ? 'bg-[#0f111a] border-primary text-primary shadow-[0_0_15px_rgba(37,99,235,0.5)]' 
                      : 'bg-[#0f111a] border-white/20 text-white/40'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">{step.icon}</span>
                </motion.div>
                <span className={`absolute top-12 font-label-caps text-[10px] whitespace-nowrap tracking-wider ${
                  index <= currentStep ? 'text-white' : 'text-white/40'
                }`}>
                  {step.title}
                </span>
              </div>
            ))}
          </div>
        </div>

        <section className="w-full max-w-2xl relative overflow-hidden mt-8">
          <div className="relative">
            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="relative min-h-[400px]">
                <AnimatePresence initial={false} custom={direction} mode="wait">
                  <motion.div
                    key={currentStep}
                    custom={direction}
                    variants={variants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{
                      x: { type: "spring", stiffness: 300, damping: 30 },
                      opacity: { duration: 0.2 }
                    }}
                    className="w-full"
                  >
                    <div className="relative rounded-[36px] p-8 md:p-12 bg-[#0f111a]/80 backdrop-blur-2xl border border-white/10 shadow-inner h-full min-h-[400px] flex flex-col justify-center">
                      
                      {/* Section 1: Basic Info */}
                      {currentStep === 0 && (
                        <div className="space-y-6">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30 shadow-[0_0_15px_rgba(37,99,235,0.2)]">
                              <span className="material-symbols-outlined text-primary">explore</span>
                            </div>
                            <div>
                              <h3 className="text-2xl font-headline-md text-white">The Essentials</h3>
                              <p className="text-white/50 text-sm">Where and when are you traveling?</p>
                            </div>
                          </div>
                          
                          <div className="space-y-6">
                            <div className="space-y-2 group">
                              <label className="text-label-md font-label-md text-white/70 ml-1 transition-colors group-hover:text-primary">Destination *</label>
                              <div className="relative">
                                <span className="material-symbols-outlined absolute left-5 top-1/2 -translate-y-1/2 text-white/50 group-hover:text-primary transition-colors">location_on</span>
                                <input 
                                  {...register("destination")}
                                  className="w-full bg-white/5 border border-white/10 focus:border-primary focus:bg-white/10 focus:ring-2 focus:ring-primary/30 rounded-[24px] py-4 pl-14 pr-5 text-white transition-all outline-none font-body-md placeholder:text-white/30" 
                                  placeholder="E.g., Tokyo, Japan" 
                                />
                              </div>
                              {errors.destination && <p className="text-error text-xs ml-2">{errors.destination.message}</p>}
                            </div>
                            <div className="grid grid-cols-2 gap-md">
                              <div className="space-y-2 group">
                                <label className="text-label-md font-label-md text-white/70 ml-1 transition-colors group-hover:text-primary">Days *</label>
                                <input 
                                  type="number"
                                  {...register("days", { valueAsNumber: true })}
                                  className="w-full bg-white/5 border border-white/10 focus:border-primary focus:bg-white/10 focus:ring-2 focus:ring-primary/30 rounded-[24px] py-4 px-5 text-white transition-all outline-none font-body-md text-center" 
                                  min="1" 
                                />
                                {errors.days && <p className="text-error text-xs ml-2">{errors.days.message}</p>}
                              </div>
                              <div className="space-y-2 group">
                                <label className="text-label-md font-label-md text-white/70 ml-1 transition-colors group-hover:text-primary">Dates *</label>
                                <input 
                                  type="date"
                                  {...register("dates")}
                                  className="w-full bg-white/5 border border-white/10 focus:border-primary focus:bg-white/10 focus:ring-2 focus:ring-primary/30 rounded-[24px] py-4 px-5 text-white transition-all outline-none font-body-md [color-scheme:dark]" 
                                />
                                {errors.dates && <p className="text-error text-xs ml-2">{errors.dates.message}</p>}
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Section 2: Logistics */}
                      {currentStep === 1 && (
                        <div className="space-y-6">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-tertiary/20 flex items-center justify-center border border-tertiary/30 shadow-[0_0_15px_rgba(124,58,237,0.2)]">
                              <span className="material-symbols-outlined text-tertiary">payments</span>
                            </div>
                            <div>
                              <h3 className="text-2xl font-headline-md text-white">Logistics & Budget</h3>
                              <p className="text-white/50 text-sm">How do you plan to spend?</p>
                            </div>
                          </div>

                          <div className="space-y-6">
                            <div className="grid grid-cols-1 gap-6">
                              <div className="space-y-2 group">
                                <label className="text-label-md font-label-md text-white/70 ml-1 transition-colors group-hover:text-tertiary">Currency & Budget *</label>
                                <div className="flex gap-4 items-center">
                                  <select 
                                    {...register("currency")}
                                    className="w-32 bg-white/5 border border-white/10 focus:border-tertiary focus:bg-white/10 focus:ring-2 focus:ring-tertiary/30 rounded-[24px] py-4 px-4 appearance-none text-white outline-none font-body-md transition-all cursor-pointer"
                                  >
                                    <option className="bg-[#0f111a] text-white">USD ($)</option>
                                    <option className="bg-[#0f111a] text-white">EUR (€)</option>
                                    <option className="bg-[#0f111a] text-white">GBP (£)</option>
                                    <option className="bg-[#0f111a] text-white">JPY (¥)</option>
                                  </select>
                                  <div className="flex-1">
                                    <Controller
                                      name="budget"
                                      control={control}
                                      render={({ field }) => (
                                        <BudgetSlider 
                                          value={field.value} 
                                          onChange={field.onChange} 
                                          currency={currency}
                                          error={errors.budget?.message}
                                        />
                                      )}
                                    />
                                  </div>
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              <div className="space-y-2 group">
                                <label className="text-label-md font-label-md text-white/70 ml-1 transition-colors group-hover:text-primary">Travelers</label>
                                <select 
                                  {...register("travelers")}
                                  className="w-full bg-white/5 border border-white/10 focus:border-primary focus:bg-white/10 focus:ring-2 focus:ring-primary/30 rounded-[24px] py-4 px-5 appearance-none text-white outline-none font-body-md transition-all cursor-pointer"
                                >
                                  <option className="bg-[#0f111a] text-white">1 Person (Solo)</option>
                                  <option className="bg-[#0f111a] text-white">2 People (Couple)</option>
                                  <option className="bg-[#0f111a] text-white">3-5 People (Group)</option>
                                  <option className="bg-[#0f111a] text-white">6+ People (Large)</option>
                                </select>
                              </div>
                              <div className="space-y-2 group">
                                <label className="text-label-md font-label-md text-white/70 ml-1 transition-colors group-hover:text-primary">Food Preference</label>
                                <select 
                                  {...register("food")}
                                  className="w-full bg-white/5 border border-white/10 focus:border-primary focus:bg-white/10 focus:ring-2 focus:ring-primary/30 rounded-[24px] py-4 px-5 appearance-none text-white outline-none font-body-md transition-all cursor-pointer"
                                >
                                  <option className="bg-[#0f111a] text-white">Local Street Food</option>
                                  <option className="bg-[#0f111a] text-white">Fine Dining</option>
                                  <option className="bg-[#0f111a] text-white">Vegetarian/Vegan</option>
                                  <option className="bg-[#0f111a] text-white">Hidden Gems</option>
                                  <option className="bg-[#0f111a] text-white">Mixed Variety</option>
                                </select>
                              </div>
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Section 3: Preferences */}
                      {currentStep === 2 && (
                        <div className="space-y-6">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-secondary/20 flex items-center justify-center border border-secondary/30 shadow-[0_0_15px_rgba(79,70,229,0.2)]">
                              <span className="material-symbols-outlined text-secondary">favorite</span>
                            </div>
                            <div>
                              <h3 className="text-2xl font-headline-md text-white">Your Travel Style</h3>
                              <p className="text-white/50 text-sm">What's your ideal vacation vibe?</p>
                            </div>
                          </div>

                          <div className="space-y-6">
                            <div className="space-y-3 group">
                              <label className="text-label-md font-label-md text-white/70 ml-1 transition-colors group-hover:text-secondary">Pace & Style</label>
                              <Controller
                                name="style"
                                control={control}
                                render={({ field }) => (
                                  <SelectPills 
                                    options={STYLE_OPTIONS} 
                                    value={field.value} 
                                    onChange={field.onChange}
                                    error={errors.style?.message}
                                  />
                                )}
                              />
                            </div>

                            <div className="space-y-3 group pt-2">
                              <label className="text-label-md font-label-md text-white/70 ml-1 transition-colors group-hover:text-secondary">Accommodation Preference</label>
                              <Controller
                                name="accommodation"
                                control={control}
                                render={({ field }) => (
                                  <SelectableCards 
                                    options={ACCOMMODATION_OPTIONS} 
                                    value={field.value} 
                                    onChange={field.onChange}
                                    error={errors.accommodation?.message}
                                  />
                                )}
                              />
                            </div>
                          </div>
                        </div>
                      )}

                      {/* Section 4: Interests */}
                      {currentStep === 3 && (
                        <div className="space-y-6">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center border border-blue-500/30 shadow-[0_0_15px_rgba(59,130,246,0.2)]">
                              <span className="material-symbols-outlined text-blue-400">attractions</span>
                            </div>
                            <div>
                              <h3 className="text-2xl font-headline-md text-white">Core Interests</h3>
                              <p className="text-white/50 text-sm">Select multiple interests to personalize your trip.</p>
                            </div>
                          </div>
                          <Controller
                            name="interests"
                            control={control}
                            render={({ field }) => (
                              <MultiSelectChips 
                                options={INTEREST_OPTIONS} 
                                values={field.value} 
                                onChange={field.onChange}
                                error={errors.interests?.message}
                              />
                            )}
                          />
                        </div>
                      )}

                      {/* Section 5: Additional Notes */}
                      {currentStep === 4 && (
                        <div className="space-y-6">
                          <div className="flex items-center gap-3 mb-6">
                            <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center border border-primary/30 shadow-[0_0_15px_rgba(37,99,235,0.2)]">
                              <span className="material-symbols-outlined text-primary">auto_awesome</span>
                            </div>
                            <div>
                              <h3 className="text-2xl font-headline-md text-white">Final Details</h3>
                              <p className="text-white/50 text-sm">Anything else the AI should know?</p>
                            </div>
                          </div>
                          
                          <div className="space-y-3 group">
                            <label className="text-label-md font-label-md text-white/70 ml-1 transition-colors group-hover:text-white">Additional Notes <span className="text-white/40 text-xs font-normal">(Optional)</span></label>
                            <textarea 
                              {...register("notes")}
                              className="w-full bg-white/5 border border-white/10 focus:border-primary focus:bg-white/10 focus:ring-2 focus:ring-primary/30 rounded-[24px] py-4 px-5 text-white resize-none transition-all outline-none font-body-md placeholder:text-white/30" 
                              placeholder="Tell us about your dream trip... Any dietary restrictions, specific landmarks you must see, or pace requirements?" 
                              rows={5}
                            ></textarea>
                          </div>
                        </div>
                      )}

                    </div>
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Navigation Buttons */}
              <div className="flex justify-between items-center mt-6 px-4">
                <button 
                  type="button" 
                  onClick={prevStep}
                  className={`flex items-center gap-2 px-6 py-3 rounded-full font-label-caps tracking-wider transition-all border ${
                    currentStep === 0 
                      ? 'opacity-0 pointer-events-none' 
                      : 'bg-white/5 border-white/10 text-white hover:bg-white/10 hover:border-white/20'
                  }`}
                >
                  <span className="material-symbols-outlined text-sm">arrow_back</span>
                  BACK
                </button>

                {currentStep < steps.length - 1 ? (
                  <button 
                    type="button" 
                    onClick={nextStep}
                    className="flex items-center gap-2 bg-gradient-to-r from-primary to-tertiary text-white px-8 py-3 rounded-full font-label-caps tracking-widest hover:shadow-[0_0_20px_rgba(79,70,229,0.5)] active:scale-95 transition-all border border-white/20 font-bold"
                  >
                    NEXT
                    <span className="material-symbols-outlined text-sm">arrow_forward</span>
                  </button>
                ) : (
                  <button 
                    type="submit" 
                    disabled={isLoading}
                    className="relative group overflow-hidden bg-gradient-to-r from-primary to-tertiary text-white px-8 py-3 rounded-full font-bold tracking-widest shadow-[0_10px_40px_-10px_rgba(37,99,235,0.6)] hover:shadow-[0_0_25px_rgba(124,58,237,0.7)] hover:scale-[1.01] active:scale-[0.99] transition-all duration-500 flex items-center gap-3 disabled:opacity-70 disabled:scale-100 cursor-pointer border border-white/20"
                  >
                    <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500 ease-out"></div>
                    {isLoading ? (
                      <span className="relative z-10 flex items-center gap-2">
                        <span className="material-symbols-outlined animate-spin text-sm">sync</span> 
                        INITIALIZING...
                      </span>
                    ) : (
                      <span className="relative z-10 flex items-center gap-2">
                        GENERATE PLAN
                        <span className="material-symbols-outlined group-hover:rotate-12 transition-transform text-sm">auto_awesome</span>
                      </span>
                    )}
                  </button>
                )}
              </div>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
