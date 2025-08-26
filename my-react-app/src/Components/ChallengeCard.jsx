import React from 'react';
import { motion } from 'framer-motion';
import { Crown, Play, CheckCircle } from 'lucide-react';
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

// Simple Progress component
const Progress = ({ value, max = 100, className }) => (
  <div className={`h-2 w-full bg-gray-200 rounded-full overflow-hidden ${className}`}>
    <div 
      className="h-full bg-blue-500 rounded-full" 
      style={{ width: `${value}%` }}
    />
  </div>
);

export default function ChallengeCard({ challenge, progress, onStart, onContinue, isStarted = false }) {
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200';
      case 'hard': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200';
    }
  };

  const getCategoryColor = (category) => {
    switch (category) {
      case 'mind': return 'from-violet-400 to-purple-500';
      case 'body': return 'from-rose-400 to-pink-500';
      case 'nutrition': return 'from-green-400 to-emerald-500';
      case 'sleep': return 'from-blue-400 to-cyan-500';
      case 'skin': return 'from-amber-400 to-orange-500';
      default: return 'from-gray-400 to-gray-500';
    }
  };

  const progressPercentage = progress ? (progress.current_day / challenge.duration_days) * 100 : 0;
  const isCompleted = progress?.is_completed || false;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <GradientCard className="p-6 h-full">
        <div className="flex items-start justify-between mb-4">
          <div className={`w-12 h-12 rounded-xl bg-gradient-to-r ${getCategoryColor(challenge.category)} flex items-center justify-center shadow-lg`}>
            <span className="text-2xl">{challenge.icon || '🎯'}</span>
          </div>
          <div className="flex gap-2">
            {challenge.is_premium && (
              <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
                <Crown className="w-3 h-3 mr-1" />
                Premium
              </Badge>
            )}
            <Badge className={getDifficultyColor(challenge.difficulty)}>
              {challenge.difficulty}
            </Badge>
          </div>
        </div>

        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">
          {challenge.title}
        </h3>
        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4 leading-relaxed">
          {challenge.description}
        </p>

        {isStarted && progress && (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Progress
              </span>
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Day {progress.current_day}/{challenge.duration_days}
              </span>
            </div>
            <Progress value={progressPercentage} className="h-2 mb-2" />
            {progress.streak > 0 && (
              <div className="flex items-center gap-1 text-sm">
                <span className="text-orange-500">🔥</span>
                <span className="text-gray-600 dark:text-gray-300">
                  {progress.streak} day streak
                </span>
              </div>
            )}
          </div>
        )}

        <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400 mb-4">
          <span>{challenge.duration_days} days</span>
          <span className="capitalize">{challenge.category}</span>
        </div>

        <div className="mt-auto">
          {isCompleted ? (
            <Button disabled className="w-full bg-green-500 text-white">
              <CheckCircle className="w-4 h-4 mr-2" />
              Completed!
            </Button>
          ) : isStarted ? (
            <Button 
              onClick={onContinue}
              className="w-full bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white"
            >
              <Play className="w-4 h-4 mr-2" />
              Continue
            </Button>
          ) : (
            <Button 
              onClick={onStart}
              className={`w-full ${
                challenge.is_premium 
                  ? 'bg-gradient-to-r from-yellow-400 to-orange-500 hover:from-yellow-500 hover:to-orange-600' 
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600'
              } text-white`}
            >
              {challenge.is_premium && <Crown className="w-4 h-4 mr-2" />}
              Start Challenge
            </Button>
          )}
        </div>
      </GradientCard>
    </motion.div>
  );
}