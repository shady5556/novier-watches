import { motion } from "motion/react";
import { ChevronDown, Award } from "lucide-react";

interface HeroProps {
  onExploreClick: () => void;
}

export default function Hero({ onExploreClick }: HeroProps) {
  return (
    <section className="relative min-h-[85vh] flex items-center justify-center overflow-hidden bg-black text-white px-6 py-20">
      {/* Decorative Radial Vignette Background */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(212,175,55,0.06)_0%,transparent_70%)] pointer-events-none" />
      
      {/* Dynamic particles pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.005)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.005)_1px,transparent_1px)] bg-[size:40px_40px] pointer-events-none opacity-20" />

      <div className="relative max-w-4xl mx-auto text-center flex flex-col items-center">
        {/* Fine gold monogram badge */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8 }}
          className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full border border-[#D4AF37]/25 bg-[#D4AF37]/5 text-xs text-[#D4AF37] tracking-[0.3em] uppercase mb-8"
        >
          <Award className="w-3.5 h-3.5" /> Established Constant Elegance
        </motion.div>

        {/* Cinematic headline */}
        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="font-serif text-4xl sm:text-6xl lg:text-7xl font-light tracking-[0.12em] text-white leading-tight mb-6"
        >
          hey welcome to <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-amber-400 to-amber-100 italic font-normal tracking-[0.06em]">
            NOVIER
          </span>
        </motion.h1>

        {/* Brand narrative description */}
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.4 }}
          className="text-gray-400 font-sans font-light text-sm sm:text-base max-w-2xl leading-relaxed tracking-wide mb-12 text-center"
        >
          Discover a collection of watches that reflects elegance, simplicity, and modern taste.
        </motion.p>

        {/* Call to action with hover micro-movements */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.6 }}
          className="flex flex-col sm:flex-row gap-5 items-center"
        >
          <button
            onClick={onExploreClick}
            className="px-10 py-4 font-sans text-xs tracking-[0.3em] text-black font-semibold bg-gradient-to-r from-amber-300 to-amber-500 rounded-none shadow-[0_4px_20px_rgba(212,175,55,0.25)] hover:from-amber-400 hover:to-amber-600 hover:shadow-[0_4px_30px_rgba(212,175,55,0.4)] transition-all cursor-pointer uppercase flex items-center gap-2"
            id="hero-explore-btn"
          >
            Explore Timepieces
          </button>
          
          <button
            onClick={onExploreClick}
            className="px-10 py-4 font-sans text-xs tracking-[0.3em] text-white font-medium border border-white/10 hover:border-[#D4AF37]/60 hover:text-[#D4AF37] transition-all bg-transparent rounded-none cursor-pointer uppercase"
            id="hero-specials-btn"
          >
            Our Philosophy
          </button>
        </motion.div>

      </div>

      {/* Bounce-down indicator */}
      <div className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center text-gray-500 animate-bounce cursor-pointer" onClick={onExploreClick}>
        <span className="text-[9px] tracking-[0.25em] mb-1 text-gray-400">SCROLL DOWN</span>
        <ChevronDown className="w-4 h-4 text-[#D4AF37]" />
      </div>
    </section>
  );
}
