import React, { useState, useEffect } from 'react';
import { User } from '@/entities/User';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import GradientCard from '../components/GradientCard';
import { Save, LogOut, Crown } from 'lucide-react';

export default function Settings() {
  const [user, setUser] = useState(null);
  const [formData, setFormData] = useState({
    full_name: '',
    age: '',
    daily_calorie_target: 2000,
    daily_water_target: 2000,
    theme: 'light',
  });
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const currentUser = await User.me();
        setUser(currentUser);
        setFormData({
          full_name: currentUser.full_name || '',
          age: currentUser.age || '',
          daily_calorie_target: currentUser.daily_calorie_target || 2000,
          daily_water_target: currentUser.daily_water_target || 2000,
          theme: currentUser.theme || 'light',
        });
      } catch (error) {
        toast.error("Could not load user settings.");
      }
    };
    fetchUser();
  }, []);

  const handleInputChange = (e) => {
    const { id, value } = e.target;
    setFormData(prev => ({ ...prev, [id]: value }));
  };
  
  const handleThemeToggle = (isDark) => {
    setFormData(prev => ({ ...prev, theme: isDark ? 'dark' : 'light' }));
  };

  const handleSaveChanges = async () => {
    setIsLoading(true);
    try {
      await User.updateMyUserData({
        ...formData,
        age: parseInt(formData.age, 10),
        daily_calorie_target: parseInt(formData.daily_calorie_target, 10),
        daily_water_target: parseInt(formData.daily_water_target, 10),
      });
      toast.success("Settings saved successfully!");
      // The layout will automatically pick up the theme change on next navigation
      // or we can force a reload for immediate effect.
      window.location.reload();
    } catch (error) {
      toast.error("Failed to save settings.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    await User.logout();
    window.location.href = '/';
  };

  if (!user) return <div className="text-center p-8 dark:text-white">Loading settings...</div>;

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-600 via-slate-600 to-black bg-clip-text text-transparent dark:from-gray-200 dark:via-slate-300 dark:to-white mb-2">
          Settings
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400">Manage your profile and preferences.</p>
      </motion.div>

      <GradientCard className="p-6">
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6">Profile Information</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <Label htmlFor="full_name" className="dark:text-gray-300">Full Name</Label>
            <Input id="full_name" value={formData.full_name} onChange={handleInputChange} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
          </div>
          <div>
            <Label htmlFor="age" className="dark:text-gray-300">Age</Label>
            <Input id="age" type="number" value={formData.age} onChange={handleInputChange} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
          </div>
          <div>
            <Label htmlFor="daily_calorie_target" className="dark:text-gray-300">Daily Calorie Target</Label>
            <Input id="daily_calorie_target" type="number" value={formData.daily_calorie_target} onChange={handleInputChange} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
          </div>
          <div>
            <Label htmlFor="daily_water_target" className="dark:text-gray-300">Daily Water Target (ml)</Label>
            <Input id="daily_water_target" type="number" value={formData.daily_water_target} onChange={handleInputChange} className="dark:bg-slate-800 dark:border-slate-700 dark:text-white" />
          </div>
        </div>
      </GradientCard>
      
      <GradientCard className="p-6">
        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6">Preferences</h3>
        <div className="flex items-center justify-between">
          <Label htmlFor="theme-switch" className="text-base dark:text-gray-300">Dark Mode</Label>
          <Switch 
            id="theme-switch" 
            checked={formData.theme === 'dark'}
            onCheckedChange={handleThemeToggle}
          />
        </div>
      </GradientCard>
      
      {user && !user.is_premium && (
        <GradientCard className="p-6 bg-gradient-to-r from-yellow-50 to-orange-50 dark:from-yellow-900/40 dark:to-orange-900/40">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div>
              <h3 className="text-xl font-bold text-yellow-800 dark:text-yellow-300">Upgrade to Premium</h3>
              <p className="text-yellow-700 dark:text-yellow-400">Unlock all features and get unlimited insights.</p>
            </div>
            <Button className="bg-gradient-to-r from-yellow-400 to-orange-500 text-white">
              <Crown className="mr-2" /> Upgrade Now
            </Button>
          </div>
        </GradientCard>
      )}

      <div className="flex justify-between items-center pt-4">
        <Button onClick={handleSaveChanges} disabled={isLoading} className="bg-emerald-500 hover:bg-emerald-600 text-white">
          <Save className="mr-2" /> {isLoading ? 'Saving...' : 'Save Changes'}
        </Button>
        <Button variant="destructive" onClick={handleLogout}>
          <LogOut className="mr-2" /> Logout
        </Button>
      </div>
    </div>
  );
}