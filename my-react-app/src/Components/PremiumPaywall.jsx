import React from 'react';
import { Crown, Check, X } from 'lucide-react';
import { motion } from 'framer-motion';
import GradientCard from './Gradientcard.jsx';

// Simple Button component
const Button = ({ children, variant, size, onClick, className }) => (
  <button 
    onClick={onClick} 
    className={className}
  >
    {children}
  </button>
);

// Simple Badge component
const Badge = ({ children, variant, className }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${className}`}>
    {children}
  </span>
);

export default function PremiumPaywall({ feature, onUpgrade, onClose }) {
  const premiumFeatures = [
    "Unlimited AI analyses",
    "Advanced diet plans & recipes",
    "Premium challenges & streaks", 
    "Detailed sleep & mood insights",
    "Priority customer support",
    "Export health reports"
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="w-full max-w-md"
      >
        <GradientCard className="p-8 bg-gradient-to-br from-yellow-50 via-amber-50 to-orange-50">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-4 shadow-lg">
              <Crown className="w-8 h-8 text-white" />
            </div>
            <h2 className="text-2xl font-bold bg-gradient-to-r from-yellow-600 to-orange-600 bg-clip-text text-transparent mb-2">
              Upgrade to Premium
            </h2>
            <p className="text-gray-600">
              Unlock unlimited {feature} and more powerful AI insights
            </p>
          </div>

          <div className="space-y-4 mb-8">
            {premiumFeatures.map((feature, index) => (
              <div key={index} className="flex items-center gap-3">
                <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                  <Check className="w-4 h-4 text-white" />
                </div>
                <span className="text-gray-700">{feature}</span>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="text-center p-4 border-2 border-gray-200 rounded-xl">
              <Badge className="bg-gray-100 text-gray-600 mb-2">Monthly</Badge>
              <p className="text-2xl font-bold text-gray-800">₹99</p>
              <p className="text-sm text-gray-500">per month</p>
            </div>
            <div className="text-center p-4 border-2 border-yellow-400 rounded-xl bg-yellow-50">
              <Badge className="bg-yellow-400 text-yellow-800 mb-2">Popular</Badge>
              <p className="text-2xl font-bold text-gray-800">₹299</p>
              <p className="text-sm text-gray-500">per year</p>
              <p className="text-xs text-green-600 font-medium">Save 75%</p>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
            >
              Maybe Later
            </Button>
            <Button
              onClick={onUpgrade}
              className="flex-1 bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600 text-white"
            >
              Upgrade Now
            </Button>
          </div>
        </GradientCard>
      </motion.div>
    </motion.div>
  );
}