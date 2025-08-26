import React from 'react';
import { motion } from 'framer-motion';
import { Loader2, Brain, Sparkles } from 'lucide-react';
import GradientCard from './GradientCard';

export default function AIResponseBox({ response, isLoading, type = "analysis" }) {
  if (!isLoading && !response) return null;

  const getIcon = () => {
    switch (type) {
      case 'insight': return Brain;
      case 'analysis': return Sparkles;
      default: return Brain;
    }
  };

  const Icon = getIcon();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <GradientCard className="p-6 bg-gradient-to-r from-violet-50 to-purple-50 dark:from-violet-900/30 dark:to-purple-900/30 border border-violet-200 dark:border-violet-800">
        <div className="flex items-start gap-3">
          {isLoading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <Loader2 className="w-6 h-6 text-violet-500" />
            </motion.div>
          ) : (
            <Icon className="w-6 h-6 text-violet-500 mt-1" />
          )}
          
          <div className="flex-1">
            {isLoading ? (
              <div>
                <h3 className="text-lg font-semibold text-violet-800 dark:text-violet-300 mb-3">
                  🤖 AI is analyzing...
                </h3>
                <div className="space-y-2">
                  <div className="h-2 bg-violet-200 dark:bg-violet-800 rounded animate-pulse"></div>
                  <div className="h-2 bg-violet-200 dark:bg-violet-800 rounded w-3/4 animate-pulse"></div>
                  <div className="h-2 bg-violet-200 dark:bg-violet-800 rounded w-1/2 animate-pulse"></div>
                </div>
              </div>
            ) : (
              <div>
                <h3 className="text-lg font-semibold text-violet-800 dark:text-violet-300 mb-3">
                  ✨ AI {type} Complete!
                </h3>
                
                {response.summary && (
                  <div className="bg-white/50 dark:bg-slate-800/50 rounded-lg p-4 mb-4">
                    <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                      {response.summary}
                    </p>
                  </div>
                )}

                {response.insights && (
                  <div className="bg-violet-100 dark:bg-violet-900/50 rounded-lg p-4 border border-violet-200 dark:border-violet-800">
                    <h4 className="font-semibold text-violet-800 dark:text-violet-300 mb-2">💡 Key Insights</h4>
                    <p className="text-violet-700 dark:text-violet-300">{response.insights}</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </GradientCard>
    </motion.div>
  );
}