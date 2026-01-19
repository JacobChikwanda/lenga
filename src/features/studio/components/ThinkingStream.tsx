"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";

interface ThinkingStreamProps {
  thoughts: string[];
  isProcessing: boolean;
  expanded?: boolean;
}

export const ThinkingStream = ({ thoughts, isProcessing, expanded = false }: ThinkingStreamProps) => {
  return (
    <div className={`h-full flex flex-col rounded-2xl border-2 min-h-0 transition-all ${
      expanded 
        ? 'p-6 bg-primary/5 border-primary/20 shadow-lg' 
        : 'p-4 bg-white/60 border-gray-200'
    }`}>
      <div className="flex items-center gap-3 mb-4 flex-shrink-0">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
          expanded ? 'bg-primary/20' : 'bg-primary/10'
        }`}>
          {isProcessing ? (
            <Loader2 className="w-4 h-4 text-primary animate-spin" />
          ) : (
            <div className="w-2 h-2 rounded-full bg-primary" />
          )}
        </div>
        <h4 className={`font-bold text-text ${expanded ? 'text-base' : 'text-sm'}`}>
          AI Thinking Process
        </h4>
      </div>
      
      <div className="flex-1 overflow-y-auto space-y-3 min-h-0 pr-2">
        <AnimatePresence mode="popLayout">
          {thoughts.length === 0 && isProcessing && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="text-center py-8"
            >
              <Loader2 className="w-8 h-8 text-primary animate-spin mx-auto mb-3" />
              <p className="text-sm text-text/60 font-medium">Initializing analysis...</p>
            </motion.div>
          )}
          
          {thoughts.map((thought, index) => (
            <motion.div
              key={`${thought}-${index}`}
              initial={{ opacity: 0, x: -10, scale: 0.98 }}
              animate={{ opacity: 1, x: 0, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              transition={{ duration: 0.2, delay: index * 0.05 }}
              className={`bg-white rounded-xl border shadow-sm ${
                expanded ? 'p-4 text-sm' : 'p-3 text-xs'
              } border-gray-200`}
            >
              <div className="flex items-start gap-3">
                <div className={`flex-shrink-0 w-6 h-6 rounded-lg flex items-center justify-center font-bold text-white ${
                  index === thoughts.length - 1 && isProcessing
                    ? 'bg-primary animate-pulse'
                    : 'bg-primary/80'
                }`}>
                  {String(index + 1).padStart(2, "0")}
                </div>
                <p className="flex-1 leading-relaxed text-text/90 break-words pt-0.5">
                  {thought}
                </p>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {!isProcessing && thoughts.length === 0 && (
          <div className="text-center py-12">
            <p className="text-sm text-text/40 font-medium">
              Processing will begin when you start...
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
