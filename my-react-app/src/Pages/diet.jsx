
import React, { useState } from 'react';
import { Utensils, Sparkles, Loader2, Crown } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useAI } from '../Components/useAI';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import GradientCard from '../Components/Gradientcard.jsx';
import AIResponse from '../Components/AIResponse.jsx';
import PremiumPaywall from '../Components/PremiumPaywall.jsx';
import { User } from '@/entities/User';

export default function Diet() {
  const [preferences, setPreferences] = useState('');
  const [goals, setGoals] = useState('');
  const [calories, setCalories] = useState(2000);
  const [mealPlan, setMealPlan] = useState(null);
  const [showPaywall, setShowPaywall] = useState(false);
  const [user, setUser] = useState(null);
  
  const { generateMealPlan, isLoading } = useAI();

  React.useEffect(() => {
    const fetchUser = async () => {
      const currentUser = await User.me();
      setUser(currentUser);
      if (currentUser?.daily_calorie_target) {
        setCalories(currentUser.daily_calorie_target);
      }
    };
    fetchUser();
  }, []);

  const handleGeneratePlan = async () => {
    if (user && !user.is_premium) {
      setShowPaywall(true);
      return;
    }
    
    if (!preferences.trim() || !calories || !goals.trim()) {
      toast.error('Please fill in your goals, preferences, and target calories.');
      return;
    }

    toast.info('Generating your personalized meal plan...');
    try {
      const plan = await generateMealPlan(calories, preferences, goals);
      setMealPlan(plan);
      toast.success('Your meal plan is ready!');
    } catch (error) {
      toast.error('Failed to generate meal plan.');
      console.error(error);
    }
  };

  const handleUpgrade = () => {
    toast.success("Redirecting to payment... (Placeholder)");
    // In a real app, you would redirect to Stripe/Razorpay here
    setShowPaywall(false);
  };
  
  const MealCard = ({ title, meal }) => (
    <GradientCard className="p-4" hover={false}>
      <h4 className="font-bold text-lg text-gray-800 dark:text-white mb-2">{title}</h4>
      <p className="font-semibold dark:text-gray-200">{meal.name}</p>
      <p className="text-sm text-green-600 dark:text-green-400 mb-2">{meal.calories} calories</p>
      <p className="text-sm text-gray-600 dark:text-gray-400">{meal.recipe}</p>
    </GradientCard>
  );

  return (
    <div className="space-y-8">
      {showPaywall && (
        <PremiumPaywall 
          feature="personalized diet plans"
          onUpgrade={handleUpgrade}
          onClose={() => setShowPaywall(false)}
        />
      )}
      
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-green-600 via-emerald-600 to-teal-600 bg-clip-text text-transparent dark:from-green-400 dark:via-emerald-400 dark:to-teal-400 mb-2">
          AI Diet Planner 🥗
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400">Get a personalized meal plan tailored to your goals and tastes.</p>
      </motion.div>

      <GradientCard className="p-6">
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Your Plan Details</h3>
        <div className="space-y-6 mb-6">
          <div>
            <Label htmlFor="goals" className="dark:text-gray-300">Health Goals</Label>
            <Textarea id="goals" value={goals} onChange={(e) => setGoals(e.target.value)} placeholder="e.g., Lose 5kg, build muscle, have more energy" className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="calories" className="dark:text-gray-300">Daily Calorie Target</Label>
              <Input id="calories" type="number" value={calories} onChange={(e) => setCalories(Number(e.target.value))} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
            </div>
            <div>
              <Label htmlFor="preferences" className="dark:text-gray-300">Dietary Preferences & Allergies</Label>
              <Textarea id="preferences" value={preferences} onChange={(e) => setPreferences(e.target.value)} placeholder="e.g., Vegetarian, no nuts, prefer spicy food" className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
            </div>
          </div>
        </div>
        <Button onClick={handleGeneratePlan} disabled={isLoading} className="w-full bg-gradient-to-r from-green-500 to-emerald-500 text-white">
          {isLoading ? <Loader2 className="animate-spin" /> : (user?.is_premium ? 'Generate My Plan' : <span className="flex items-center"><Crown className="w-4 h-4 mr-2" /> Unlock with Premium</span>)}
        </Button>
      </GradientCard>

      {mealPlan && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
          <h3 className="text-2xl font-bold text-gray-800 dark:text-white mb-4">Your Daily Meal Plan</h3>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <MealCard title="Breakfast" meal={mealPlan.meals.breakfast} />
            <MealCard title="Lunch" meal={mealPlan.meals.lunch} />
            <MealCard title="Dinner" meal={mealPlan.meals.dinner} />
          </div>
          {mealPlan.meals.snacks.length > 0 && (
            <div className="mt-6">
              <h4 className="font-bold text-lg text-gray-800 dark:text-white mb-2">Snacks</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {mealPlan.meals.snacks.map((snack, i) => (
                <GradientCard key={i} className="p-4" hover={false}>
                  <p className="font-semibold dark:text-gray-200">{snack.name}</p>
                  <p className="text-sm text-green-600 dark:text-green-400">{snack.calories} calories</p>
                </GradientCard>
              ))}
              </div>
            </div>
          )}
           {mealPlan.tips && mealPlan.tips.length > 0 && (
            <GradientCard className="mt-6 p-6">
               <h4 className="font-bold text-lg text-gray-800 dark:text-white mb-2">Pro Tips for Success</h4>
               <ul className="space-y-2">
                {mealPlan.tips.map((tip, i) => (
                  <li key={i} className="flex items-start gap-2 text-gray-700 dark:text-gray-300">
                    <span className="text-green-500 mt-1">💡</span>
                    <span>{tip}</span>
                  </li>
                ))}
               </ul>
            </GradientCard>
           )}
        </motion.div>
      )}
    </div>
  );
}