"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";

export const Hero = () => {
  const router = useRouter();
  return (
    <div className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden">
      {/* Mesh Gradient Background */}
      <div 
        className="absolute inset-0"
        style={{
          background: `
            radial-gradient(ellipse at 20% 30%, #7D2AE8 0%, transparent 60%),
            radial-gradient(ellipse at 80% 70%, #FFB88C 0%, transparent 60%),
            radial-gradient(ellipse at 50% 50%, #FFF8E7 0%, transparent 80%),
            radial-gradient(ellipse at 70% 20%, #7D2AE8 0%, transparent 40%),
            linear-gradient(135deg, #7D2AE8 0%, #FFB88C 50%, #FFF8E7 100%)
          `,
        }}
      />
      
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center gap-4 sm:gap-6 md:gap-8 px-4 sm:px-6 md:px-8 py-8 sm:py-12 max-w-6xl mx-auto w-full">
        {/* Headline */}
        <h1 
          className="font-heading text-3xl sm:text-5xl md:text-6xl lg:text-8xl font-black text-center drop-shadow-2xl leading-tight px-2"
          style={{
            background: 'linear-gradient(135deg, white 0%, white 50%, #0E1318 50%, #0E1318 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}
        >
          YOUR VISION. ON AUTOPILOT.
        </h1>
        
        {/* Subtext */}
        <p className="font-sans text-base sm:text-lg md:text-xl lg:text-2xl text-text/90 text-center max-w-2xl px-4">
          Turn your photos into professional brand assets in one tap.
        </p>
        
        {/* 1-2-3 Flow */}
        <div className="flex items-center gap-2 sm:gap-3 md:gap-4 lg:gap-8 mt-4 sm:mt-6 md:mt-8 flex-wrap justify-center">
          {/* Step 1: Camera */}
          <div className="relative">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-6 shadow-xl">
              <svg className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-primary" viewBox="0 0 24 24" fill="none">
                <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="13" r="4" stroke="currentColor" strokeWidth="2"/>
              </svg>
            </div>
          </div>
          
          {/* Arrow 1 - Hand-drawn style */}
          <svg className="w-8 h-6 sm:w-10 sm:h-7 md:w-14 md:h-10 lg:w-16 lg:h-12 text-white drop-shadow-lg flex-shrink-0" viewBox="0 0 60 40" preserveAspectRatio="xMidYMid meet">
            <path d="M5 22 Q12 18, 20 20 Q28 22, 35 20 Q42 18, 48 20" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M43 16 L48 20 L43 24" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          
          {/* Step 2: Pulsing Logo */}
          <div className="relative">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-6 shadow-xl">
              <Image src="/icon.svg" alt="Lenga" width={48} height={48} className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 animate-pulse" />
            </div>
          </div>
          
          {/* Arrow 2 - Hand-drawn style */}
          <svg className="w-8 h-6 sm:w-10 sm:h-7 md:w-14 md:h-10 lg:w-16 lg:h-12 text-white drop-shadow-lg flex-shrink-0" viewBox="0 0 60 40" preserveAspectRatio="xMidYMid meet">
            <path d="M5 22 Q12 18, 20 20 Q28 22, 35 20 Q42 18, 48 20" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M43 16 L48 20 L43 24" stroke="currentColor" strokeWidth="5" fill="none" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          
          {/* Step 3: Magic */}
          <div className="relative">
            <div className="bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl p-3 sm:p-4 md:p-6 shadow-xl">
              <svg className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 text-primary" viewBox="0 0 24 24" fill="none">
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <circle cx="12" cy="12" r="2" fill="currentColor" className="animate-pulse"/>
              </svg>
            </div>
          </div>
        </div>
        
        {/* CTA Button */}
        <button 
          onClick={() => router.push("/dashboard")}
          className="mt-6 sm:mt-8 md:mt-12 px-6 sm:px-8 md:px-12 py-3 sm:py-3.5 md:py-4 bg-primary text-white rounded-full text-base sm:text-lg font-semibold shadow-2xl transition-all duration-300 hover:scale-110 active:scale-95 w-full sm:w-auto"
        >
          Start Creating
        </button>
      </div>
    </div>
  );
};
