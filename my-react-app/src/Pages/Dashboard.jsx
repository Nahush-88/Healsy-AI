import React, { useState, useEffect } from 'react';
import { User } from '@/entities/User';
import { MoodLog } from '@/entities/MoodLog';
import { SleepLog } from '@/entities/SleepLog';
import { WaterLog } from '@/entities/WaterLog';
import { ChallengeProgress } from '@/entities/ChallengeProgress';
import { Challenge } from '@/entities/Challenge';
import { createPageUrl } from '@/utils';
import { motion } from 'framer-motion';
import { 
  Heart, 
  Sparkles, 
  Brain, 
  Moon, 
  Smile, 
  Droplet, 
  Trophy,
  Calendar,
  TrendingUp
} from 'lucide-react';
import StatCard from '../Components/StatCard.jsx';
import GradientCard from '../Components/Gradientcard.jsx';
import MoodSelector from '../Components/Moodselector.jsx';
import WaterBottleAnimation from '../Components/WaterBottleAnimation.jsx';
import { toast } from 'sonner';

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

export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [todayStats, setTodayStats] = useState({
    calories: 0,
    glowScore: 0,
    moodScore: 0,
    sleepHours: 0,
    waterIntake: 0,
    waterTarget: 2000
  });
  const [activeChallenges, setActiveChallenges] = useState([]);
  const [quickMood, setQuickMood] = useState(null);
  const [greeting, setGreeting] = useState('');

  useEffect(() => {
    loadDashboardData();
    setGreeting(getGreeting());
  }, []);

  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good Morning';
    if (hour < 18) return 'Good Afternoon';
    return 'Good Evening';
  };

  const loadDashboardData = async () => {
    try {
      const currentUser = await User.me();
      setUser(currentUser);

      const today = new Date().toISOString().split('T')[0];
      
      // Load today's mood
      const moods = await MoodLog.filter({ log_date: today }, '-created_date', 1);
      if (moods.length > 0) {
        setTodayStats(prev => ({ ...prev, moodScore: moods[0].mood_score }));
      }

      // Load today's sleep
      const sleeps = await SleepLog.filter({ log_date: today }, '-created_date', 1);
      if (sleeps.length > 0) {
        setTodayStats(prev => ({ ...prev, sleepHours: sleeps[0].sleep_duration }));
      }

      // Load today's water intake
      const waters = await WaterLog.filter({ log_date: today });
      const totalWater = waters.reduce((sum, log) => sum + log.amount_ml, 0);
      setTodayStats(prev => ({ 
        ...prev, 
        waterIntake: totalWater,
        waterTarget: currentUser?.daily_water_target || 2000 
      }));

      // Load active challenges
      const challengeProgress = await ChallengeProgress.filter({ is_completed: false });
      if (challengeProgress.length > 0) {
        const challenges = await Challenge.list();
        const activeChallengeData = challengeProgress.map(progress => {
          const challenge = challenges.find(c => c.id === progress.challenge_id);
          return { ...challenge, progress };
        }).filter(Boolean);
        setActiveChallenges(activeChallengeData.slice(0, 3));
      }

    } catch (error) {
      console.error('Error loading dashboard data:', error);
      toast.error("Could not load your dashboard data.");
    }
  };

  const handleQuickMoodLog = async (mood) => {
    try {
      const moodValues = { radiant: 5, good: 4, okay: 3, sad: 2, stressed: 1 };
      const today = new Date().toISOString().split('T')[0];
      
      await MoodLog.create({
        mood,
        mood_score: moodValues[mood],
        log_date: today,
        notes: 'Quick mood check-in'
      });

      setQuickMood(mood);
      setTodayStats(prev => ({ ...prev, moodScore: moodValues[mood] }));
      toast.success(`Mood logged: ${mood}! 😊`);
    } catch (error) {
      toast.error('Failed to log mood');
    }
  };

  const addWater = async (amount = 250) => {
    try {
      const today = new Date().toISOString().split('T')[0];
      
      await WaterLog.create({
        amount_ml: amount,
        log_date: today,
        target_ml: todayStats.waterTarget
      });

      setTodayStats(prev => ({ 
        ...prev, 
        waterIntake: prev.waterIntake + amount 
      }));
      
      toast.success(`💧 Added ${amount}ml of water!`);
    } catch (error) {
      toast.error('Failed to log water');
    }
  };

  const waterProgress = (todayStats.waterIntake / todayStats.waterTarget) * 100;
  
  if (!user) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-teal-500 rounded-2xl animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 md:space-y-8">
      {/* Welcome Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center lg:text-left"
      >
        <h1 className="text-4xl lg:text-5xl font-bold bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 bg-clip-text text-transparent dark:from-emerald-400 dark:via-teal-400 dark:to-cyan-400 mb-2">
          {greeting}, {user?.full_name?.split(' ')[0] || 'There'}! 👋
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400">Here's your wellness snapshot for today</p>
      </motion.div>

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 lg:gap-6">
        <StatCard 
          icon={Heart} 
          title="Calories Today" 
          value={todayStats.calories || "0"} 
          color="bg-rose-500" 
          link={createPageUrl("Body")}
          subtitle="Track meals"
        />
        <StatCard 
          icon={Sparkles} 
          title="Glow Score" 
          value={todayStats.glowScore || "N/A"} 
          color="bg-amber-500" 
          link={createPageUrl("Face")}
          subtitle="Skin analysis"
        />
        <StatCard 
          icon={Brain} 
          title="Mood Score" 
          value={todayStats.moodScore ? `${todayStats.moodScore}/5` : "N/A"} 
          color="bg-violet-500" 
          link={createPageUrl("Mind")}
          subtitle="Journal today"
        />
        <StatCard 
          icon={Moon} 
          title="Sleep" 
          value={todayStats.sleepHours ? `${todayStats.sleepHours.toFixed(1)}h` : "N/A"} 
          color="bg-blue-500" 
          link={createPageUrl("Sleep")}
          subtitle="Last night"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quick Mood Check-in */}
        <GradientCard className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Smile className="w-6 h-6 text-pink-500" />
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">Quick Mood Check-in</h3>
          </div>
          {quickMood ? (
            <div className="text-center">
              <p className="text-lg text-gray-600 dark:text-gray-300 mb-2">Today's mood logged!</p>
              <Badge className="bg-green-100 text-green-800 text-lg px-4 py-2 dark:bg-green-900 dark:text-green-200">
                Feeling {quickMood} 😊
              </Badge>
            </div>
          ) : (
            <MoodSelector 
              selectedMood={quickMood} 
              onMoodSelect={handleQuickMoodLog}
              size="sm"
            />
          )}
        </GradientCard>

        {/* Water Tracker */}
        <GradientCard className="p-6">
          <div className="flex items-center gap-3 mb-4">
            <Droplet className="w-6 h-6 text-blue-500" />
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">Water Intake</h3>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex-1">
              <WaterBottleAnimation progress={waterProgress / 100} />
            </div>
            <div className="flex-1 space-y-4 w-full">
              <div className="text-center">
                <p className="text-3xl font-bold text-blue-600 dark:text-blue-400">
                  {todayStats.waterIntake} <span className="text-lg">ml</span>
                </p>
                <p className="text-gray-500 dark:text-gray-400">of {todayStats.waterTarget}ml goal</p>
              </div>
              <div className="flex gap-2">
                <Button 
                  size="sm" 
                  onClick={() => addWater(250)}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
                >
                  +250ml
                </Button>
                <Button 
                  size="sm" 
                  onClick={() => addWater(500)}
                  className="flex-1 bg-blue-500 hover:bg-blue-600 text-white"
                >
                  +500ml
                </Button>
              </div>
            </div>
          </div>
        </GradientCard>
      </div>

      {/* Active Challenges */}
      {activeChallenges.length > 0 && (
        <GradientCard className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <Trophy className="w-6 h-6 text-yellow-500" />
            <h3 className="text-xl font-bold text-gray-800 dark:text-white">Active Challenges</h3>
            <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200">
              {activeChallenges.length} ongoing
            </Badge>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {activeChallenges.map((challenge) => (
              <div key={challenge.id} className="bg-white/50 dark:bg-slate-800/50 rounded-xl p-4">
                <h4 className="font-bold text-gray-800 dark:text-white mb-2">{challenge.title}</h4>
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">{challenge.description}</p>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium dark:text-gray-200">
                    Day {challenge.progress.current_day}/{challenge.duration_days}
                  </span>
                  <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                    🔥 {challenge.progress.streak}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </GradientCard>
      )}

      {/* Quick Actions */}
      <GradientCard className="p-6">
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Quick Actions</h3>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Button 
            variant="outline" 
            className="h-16 flex-col gap-2 dark:text-white dark:border-slate-700 dark:hover:bg-slate-800"
            onClick={() => window.location.href = createPageUrl("Body")}
          >
            <Heart className="w-5 h-5" />
            Log Meal
          </Button>
          <Button 
            variant="outline" 
            className="h-16 flex-col gap-2 dark:text-white dark:border-slate-700 dark:hover:bg-slate-800"
            onClick={() => window.location.href = createPageUrl("Mind")}
          >
            <Brain className="w-5 h-5" />
            Write Journal
          </Button>
          <Button 
            variant="outline" 
            className="h-16 flex-col gap-2 dark:text-white dark:border-slate-700 dark:hover:bg-slate-800"
            onClick={() => window.location.href = createPageUrl("Sleep")}
          >
            <Moon className="w-5 h-5" />
            Log Sleep
          </Button>
          <Button 
            variant="outline" 
            className="h-16 flex-col gap-2 dark:text-white dark:border-slate-700 dark:hover:bg-slate-800"
            onClick={() => window.location.href = createPageUrl("Challenges")}
          >
            <Trophy className="w-5 h-5" />
            View Challenges
          </Button>
        </div>
      </GradientCard>
    </div>
  );
}