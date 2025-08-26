
import React, { useState, useEffect } from 'react';
import { Trophy, Star, Zap } from 'lucide-react';
import { Challenge } from '@/entities/Challenge';
import { ChallengeProgress } from '@/entities/ChallengeProgress';
import { User } from '@/entities/User';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import GradientCard from '../components/GradientCard';
import ChallengeCard from '../components/ChallengeCard';
import PremiumPaywall from '../components/PremiumPaywall';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function Challenges() {
  const [challenges, setChallenges] = useState([]);
  const [progress, setProgress] = useState([]);
  const [user, setUser] = useState(null);
  const [showPaywall, setShowPaywall] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [allChallenges, userProgress, currentUser] = await Promise.all([
          Challenge.list(),
          ChallengeProgress.list(),
          User.me()
        ]);
        setChallenges(allChallenges);
        setProgress(userProgress);
        setUser(currentUser);
      } catch (error) {
        toast.error("Failed to load challenges.");
        console.error(error);
      }
    };
    loadData();
  }, []);

  const handleStartChallenge = async (challenge) => {
    if (challenge.is_premium && !user?.is_premium) {
      setShowPaywall(true);
      return;
    }

    try {
      await ChallengeProgress.create({
        challenge_id: challenge.id,
        start_date: new Date().toISOString().split('T')[0],
        current_day: 1,
        completed_days: [],
        streak: 0,
        is_completed: false, // Added is_completed field
      });
      toast.success(`Started "${challenge.title}"!`);
      // Refresh progress
      const userProgress = await ChallengeProgress.list();
      setProgress(userProgress);
    } catch (error) {
      toast.error("Failed to start challenge.");
      console.error(error);
    }
  };

  const handleUpgrade = () => {
    toast.info("Redirecting to payment... (Placeholder)");
    setShowPaywall(false);
  };
  
  const activeProgress = progress.filter(p => !p.is_completed);
  const completedProgress = progress.filter(p => p.is_completed); // Filter for completed progress

  const activeChallengeIds = activeProgress.map(p => p.challenge_id);
  const completedChallengeIds = completedProgress.map(p => p.challenge_id);
  const startedChallengeIds = [...activeChallengeIds, ...completedChallengeIds]; // Include completed challenges in started list

  const availableChallenges = challenges.filter(c => !startedChallengeIds.includes(c.id));
  const activeChallenges = challenges.filter(c => activeChallengeIds.includes(c.id));
  const completedChallenges = challenges.filter(c => completedChallengeIds.includes(c.id)); // New filter for completed challenges

  return (
    <div className="space-y-8">
      {showPaywall && (
        <PremiumPaywall 
          feature="premium challenges"
          onUpgrade={handleUpgrade}
          onClose={() => setShowPaywall(false)}
        />
      )}

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-yellow-600 via-orange-600 to-red-600 bg-clip-text text-transparent dark:from-yellow-400 dark:via-orange-400 dark:to-red-400 mb-2">
          Wellness Challenges 🏆
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400">Push your limits and build healthy habits.</p>
      </motion.div>
      
      <Tabs defaultValue="available" className="w-full">
        <TabsList className="grid w-full grid-cols-3"> {/* Changed grid-cols-2 to grid-cols-3 */}
          <TabsTrigger value="active">Active</TabsTrigger>
          <TabsTrigger value="available">Available</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger> {/* New tab trigger for completed challenges */}
        </TabsList>
        <TabsContent value="active">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {activeChallenges.length > 0 ? activeChallenges.map(challenge => {
                const challengeProgress = activeProgress.find(p => p.challenge_id === challenge.id);
                return (
                  <ChallengeCard 
                    key={challenge.id}
                    challenge={challenge}
                    progress={challengeProgress}
                    onContinue={() => toast.info("Continue feature coming soon!")}
                    isStarted={true}
                  />
                );
              }) : (
                <p className="col-span-full text-center text-gray-500 dark:text-gray-400 py-10">You have no active challenges. Start one from the "Available" tab!</p>
              )
            }
          </div>
        </TabsContent>
        <TabsContent value="available">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {availableChallenges.map(challenge => (
              <ChallengeCard 
                key={challenge.id}
                challenge={challenge}
                onStart={() => handleStartChallenge(challenge)}
                isStarted={false}
              />
            ))}
             {availableChallenges.length === 0 && <p className="col-span-full text-center text-gray-500 dark:text-gray-400 py-10">No new challenges available right now. Check back later!</p>}
          </div>
        </TabsContent>
        <TabsContent value="completed"> {/* New tab content for completed challenges */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-6">
            {completedChallenges.length > 0 ? completedChallenges.map(challenge => {
                const challengeProgress = completedProgress.find(p => p.challenge_id === challenge.id);
                return (
                  <ChallengeCard 
                    key={challenge.id}
                    challenge={challenge}
                    progress={challengeProgress}
                    isStarted={true} // Completed challenges are also "started" in a sense
                  />
                );
              }) : (
                <p className="col-span-full text-center text-gray-500 dark:text-gray-400 py-10">You haven't completed any challenges yet.</p>
              )
            }
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
