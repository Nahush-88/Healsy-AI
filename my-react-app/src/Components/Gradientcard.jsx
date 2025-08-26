import React from 'react';
import { motion } from 'framer-motion';

export default function GradientCard({ 
  children, 
  gradient = "from-white to-gray-50", 
  darkGradient = "dark:from-slate-800/80 dark:to-slate-900/80",
  className = "",
  hover = true,
  ...props 
}) {
  return (
    <motion.div
      whileHover={hover ? { scale: 1.02, y: -4 } : {}}
      transition={{ type: "spring", stiffness: 300, damping: 20 }}
      className={`bg-gradient-to-br ${gradient} ${darkGradient} rounded-2xl shadow-lg shadow-black/5 dark:shadow-black/20 border border-white/50 dark:border-slate-800 backdrop-blur-sm ${className}`}
      {...props}
    >
      {children}
    </motion.div>
  );
}