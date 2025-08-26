import React, { useState } from 'react';
import { User } from '@/entities/User';
import { useNavigate } from 'react-router-dom';
import { createPageUrl } from '@/utils';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { motion, AnimatePresence } from 'framer-motion';
import { toast } from 'sonner';

const goalsOptions = [
  "Lose Weight", "Eat Healthier", "Improve Sleep", "Reduce Stress", 
  "Build Muscle", "Track Nutrition", "Improve Skin", "Stay Hydrated"
];

export default function Onboarding() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    full_name: '',
    age: '',
    goals: [],
    daily_calorie_target: 2000,
    daily_water_target: 2000,
  });

  const handleNext = () => setStep(prev => prev + 1);
  const handlePrev = () => setStep(prev => prev - 1);

  const handleGoalToggle = (goal) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.includes(goal)
        ? prev.goals.filter(g => g !== goal)
        : [...prev.goals, goal]
    }));
  };

  const handleSubmit = async () => {
    try {
      if (!formData.full_name || !formData.age || formData.goals.length === 0) {
        toast.error("Please fill in all required fields.");
        return;
      }
      
      await User.updateMyUserData({
        ...formData,
        age: parseInt(formData.age, 10),
        onboarding_completed: true,
      });

      toast.success("Welcome to Healsy! Your profile is set up.");
      navigate(createPageUrl('Dashboard'));
    } catch (error) {
      toast.error("Failed to save your profile. Please try again.");
      console.error(error);
    }
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return (
          <motion.div key={1} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="text-center">
            <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-cyan-600 bg-clip-text text-transparent mb-4">Welcome to Healsy</h1>
            <p className="text-lg text-gray-600 mb-8">Your personal AI-powered wellness companion. Let's get your profile set up in a few quick steps.</p>
            <Button onClick={handleNext} size="lg">Let's Go</Button>
          </motion.div>
        );
      case 2:
        return (
          <motion.div key={2} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="w-full max-w-md space-y-6">
            <h2 className="text-2xl font-bold text-center">Tell us about yourself</h2>
            <div>
              <Label htmlFor="full_name">Full Name</Label>
              <Input id="full_name" value={formData.full_name} onChange={(e) => setFormData({...formData, full_name: e.target.value})} placeholder="e.g., Alex Doe" />
            </div>
            <div>
              <Label htmlFor="age">Age</Label>
              <Input id="age" type="number" value={formData.age} onChange={(e) => setFormData({...formData, age: e.target.value})} placeholder="e.g., 28" />
            </div>
            <div className="flex justify-between">
              <Button variant="outline" onClick={handlePrev}>Back</Button>
              <Button onClick={handleNext}>Next</Button>
            </div>
          </motion.div>
        );
      case 3:
        return (
          <motion.div key={3} initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -50 }} className="w-full max-w-lg">
            <h2 className="text-2xl font-bold text-center mb-6">What are your main goals?</h2>
            <div className="flex flex-wrap justify-center gap-3">
              {goalsOptions.map(goal => (
                <Badge
                  key={goal}
                  onClick={() => handleGoalToggle(goal)}
                  className={`cursor-pointer px-4 py-2 text-base transition-all ${formData.goals.includes(goal) ? 'bg-emerald-500 text-white' : 'bg-gray-100 text-gray-800'}`}
                >
                  {goal}
                </Badge>
              ))}
            </div>
            <div className="flex justify-between mt-8">
              <Button variant="outline" onClick={handlePrev}>Back</Button>
              <Button onClick={handleSubmit}>Finish Setup</Button>
            </div>
          </motion.div>
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-gradient-to-br from-slate-50 via-white to-emerald-50 p-4">
      <AnimatePresence mode="wait">
        {renderStep()}
      </AnimatePresence>
    </div>
  );
}