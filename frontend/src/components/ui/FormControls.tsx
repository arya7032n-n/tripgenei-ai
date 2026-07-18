import React from "react";

export function SelectPills({ options, value, onChange, error }: { options: string[], value: string, onChange: (val: string) => void, error?: string }) {
  return (
    <div className="space-y-1">
      <div className="flex flex-wrap gap-3">
        {options.map((opt) => (
          <button
            key={opt}
            type="button"
            onClick={() => onChange(opt)}
            className={`px-5 py-2.5 rounded-full font-label-md text-label-md transition-all duration-300 border ${
              value === opt 
                ? "bg-secondary text-white border-secondary shadow-[0_0_15px_rgba(79,70,229,0.5)]" 
                : "bg-white/5 text-white/70 border-white/10 hover:border-white/30 hover:bg-white/10"
            }`}
          >
            {opt}
          </button>
        ))}
      </div>
      {error && <p className="text-error text-xs ml-2">{error}</p>}
    </div>
  );
}

export function MultiSelectChips({ options, values, onChange, error }: { options: string[], values: string[], onChange: (val: string[]) => void, error?: string }) {
  const toggle = (opt: string) => {
    if (values.includes(opt)) {
      onChange(values.filter(v => v !== opt));
    } else {
      onChange([...values, opt]);
    }
  };

  return (
    <div className="space-y-1">
      <div className="flex flex-wrap gap-3">
        {options.map((opt) => {
          const isSelected = values.includes(opt);
          return (
            <button
              key={opt}
              type="button"
              onClick={() => toggle(opt)}
              className={`flex items-center gap-2 px-5 py-2.5 rounded-full font-label-md text-label-md transition-all duration-300 border ${
                isSelected 
                  ? "bg-blue-600 text-white border-blue-500 shadow-[0_0_15px_rgba(37,99,235,0.4)]" 
                  : "bg-white/5 text-white/70 border-white/10 hover:border-white/30 hover:bg-white/10"
              }`}
            >
              <span className="material-symbols-outlined text-sm">{isSelected ? "check_circle" : "add_circle"}</span>
              {opt}
            </button>
          );
        })}
      </div>
      {error && <p className="text-error text-xs ml-2">{error}</p>}
    </div>
  );
}

export function SelectableCards({ options, value, onChange, error }: { options: {label: string, icon: string, desc: string}[], value: string, onChange: (val: string) => void, error?: string }) {
  return (
    <div className="space-y-1">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {options.map((opt) => (
          <button
            key={opt.label}
            type="button"
            onClick={() => onChange(opt.label)}
            className={`flex flex-col items-start p-5 rounded-[24px] border transition-all duration-300 text-left group overflow-hidden relative ${
              value === opt.label 
                ? "bg-secondary/20 border-secondary shadow-[0_0_20px_rgba(79,70,229,0.2)] scale-[1.02]" 
                : "bg-white/5 border-white/10 hover:border-white/30 hover:bg-white/10"
            }`}
          >
            {value === opt.label && <div className="absolute inset-0 bg-gradient-to-br from-secondary/20 to-transparent pointer-events-none"></div>}
            <div className={`w-10 h-10 rounded-full flex items-center justify-center mb-3 transition-colors ${
              value === opt.label ? "bg-secondary text-white shadow-[0_0_10px_rgba(79,70,229,0.5)]" : "bg-white/10 text-white/70 group-hover:bg-white/20"
            }`}>
              <span className="material-symbols-outlined text-xl">{opt.icon}</span>
            </div>
            <span className={`font-headline-md text-headline-md mb-1 transition-colors ${value === opt.label ? "text-white" : "text-white/90"}`}>{opt.label}</span>
            <span className={`font-body-sm text-body-sm transition-colors ${value === opt.label ? "text-white/80" : "text-white/50"}`}>{opt.desc}</span>
          </button>
        ))}
      </div>
      {error && <p className="text-error text-xs ml-2">{error}</p>}
    </div>
  );
}

export function BudgetSlider({ value, onChange, currency, error }: { value: number, onChange: (val: number) => void, currency: string, error?: string }) {
  const currencySymbol = currency.includes("€") ? "€" : currency.includes("£") ? "£" : currency.includes("¥") ? "¥" : "$";
  
  return (
    <div className="space-y-4">
      <div className="relative pt-6 pb-2">
        <input 
          type="range" 
          min="500" 
          max="15000" 
          step="100" 
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-tertiary focus:outline-none"
        />
        <div className="absolute left-0 right-0 flex justify-between mt-2">
          <span className="text-xs text-white/50">{currencySymbol}500</span>
          <span className="text-xs text-white/50">{currencySymbol}15,000+</span>
        </div>
      </div>
      <div className="relative">
        <span className="absolute left-5 top-1/2 -translate-y-1/2 text-tertiary font-bold text-xl">{currencySymbol}</span>
        <input 
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full bg-tertiary/10 border border-tertiary/30 focus:border-tertiary focus:ring-2 focus:ring-tertiary/50 rounded-[24px] py-4 pl-12 pr-5 text-white font-headline-md font-bold transition-all outline-none"
        />
      </div>
      {error && <p className="text-error text-xs ml-2">{error}</p>}
    </div>
  );
}
