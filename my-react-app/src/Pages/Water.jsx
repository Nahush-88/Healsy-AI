import React, { useState, useEffect } from 'react';
import { Droplet, Plus, Minus, Trash2, Loader2 } from 'lucide-react';
import { WaterLog } from '@/entities/WaterLog';
import { User } from '@/entities/User';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import GradientCard from '../Components/Gradientcard.jsx';
import WaterBottleAnimation from '../Components/WaterBottleAnimation.jsx';
// Using a simple button instead of importing from a non-existent path
const Button = ({ children, variant, size, onClick, className }) => (
  <button 
    onClick={onClick} 
    className={className}
  >
    {children}
  </button>
);

export default function Water() {
  const [waterIntake, setWaterIntake] = useState(0);
  const [waterTarget, setWaterTarget] = useState(2000);
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [deletingIds, setDeletingIds] = useState(new Set());

  useEffect(() => {
    loadWaterData();
  }, []);

  const loadWaterData = async () => {
    try {
      const currentUser = await User.me();
      setWaterTarget(currentUser?.daily_water_target || 2000);
      
      const today = new Date().toISOString().split('T')[0];
      const logs = await WaterLog.filter({ log_date: today }, '-log_time');
      const totalIntake = logs.reduce((sum, log) => sum + log.amount_ml, 0);
      
      setWaterIntake(totalIntake);
      setHistory(logs);
    } catch (error) {
      toast.error("Failed to load water data.");
      console.error('Load error:', error);
    }
  };

  const addWater = async (amount) => {
    if (isLoading) return;
    
    setIsLoading(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      const newLog = await WaterLog.create({
        amount_ml: amount,
        log_date: today,
        log_time: new Date().toISOString(),
        target_ml: waterTarget,
      });

      // Refresh data from database to ensure consistency
      await loadWaterData();
      toast.success(`💧 Added ${amount}ml of water!`);
    } catch (error) {
      toast.error('Failed to log water intake.');
      console.error('Add error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteWaterLog = async (log) => {
    if (!log.id) {
      toast.error('Cannot delete this entry - no ID found');
      return;
    }

    // Prevent multiple delete attempts on the same item
    if (deletingIds.has(log.id)) {
      return;
    }

    setDeletingIds(prev => new Set([...prev, log.id]));

    try {
      await WaterLog.delete(log.id);
      
      // Refresh data from database to ensure consistency
      await loadWaterData();
      toast.success(`🗑️ Removed ${log.amount_ml}ml water log`);
    } catch (error) {
      console.error('Delete error:', error);
      
      // Check if it's an "Object not found" error, which means it's already deleted
      if (error.message && (
        error.message.includes('Object not found') || 
        error.message.includes('ObjectNotFoundError') ||
        error.message.includes('status code 500')
      )) {
        // Item was already deleted, just refresh the data
        await loadWaterData();
        toast.success(`🗑️ Water log was already removed`);
      } else {
        toast.error('Failed to delete water log.');
        // Still refresh data to ensure UI consistency
        await loadWaterData();
      }
    } finally {
      setDeletingIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(log.id);
        return newSet;
      });
    }
  };

  const waterProgress = Math.min(1, waterIntake / waterTarget);

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-cyan-600 to-sky-600 bg-clip-text text-transparent mb-2">
          Water Tracker 💧
        </h1>
        <p className="text-lg text-gray-500">Stay hydrated to feel your best.</p>
      </motion.div>

      <GradientCard className="p-6">
        <div className="flex flex-col md:flex-row items-center justify-around gap-8">
          <div className="flex-shrink-0">
            <WaterBottleAnimation progress={waterProgress} />
          </div>
          <div className="flex-1 text-center space-y-4">
            <div>
              <p className="text-5xl font-bold text-blue-600">
                {waterIntake} <span className="text-2xl">ml</span>
              </p>
              <p className="text-gray-500">of {waterTarget}ml goal</p>
            </div>
            <div className="flex justify-center gap-3">
              <Button 
                size="lg" 
                onClick={() => addWater(250)} 
                disabled={isLoading}
                className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="mr-2 w-4 h-4 animate-spin" /> : <Plus className="mr-2" />} 
                250ml
              </Button>
              <Button 
                size="lg" 
                onClick={() => addWater(500)} 
                disabled={isLoading}
                className="bg-blue-500 hover:bg-blue-600 disabled:opacity-50"
              >
                {isLoading ? <Loader2 className="mr-2 w-4 h-4 animate-spin" /> : <Plus className="mr-2" />} 
                500ml
              </Button>
            </div>
          </div>
        </div>
      </GradientCard>

      <GradientCard className="p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Today's Log</h3>
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {history.length > 0 ? (
            history.map((log, index) => (
              <motion.div 
                key={log.id || `temp-${index}`} 
                className="flex justify-between items-center bg-blue-50 p-3 rounded-lg group hover:bg-blue-100 transition-colors"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <div className="flex items-center gap-3">
                  <Droplet className="w-4 h-4 text-blue-500" />
                  <span className="font-medium text-blue-800">{log.amount_ml}ml</span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-500">
                    {log.log_time ? new Date(log.log_time).toLocaleTimeString() : 'Just now'}
                  </span>
                  {log.id && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteWaterLog(log)}
                      disabled={deletingIds.has(log.id)}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-red-500 hover:text-red-700 hover:bg-red-50 p-1 h-8 w-8 disabled:opacity-50"
                    >
                      {deletingIds.has(log.id) ? 
                        <Loader2 className="w-3 h-3 animate-spin" /> : 
                        <Trash2 className="w-3 h-3" />
                      }
                    </Button>
                  )}
                </div>
              </motion.div>
            ))
          ) : (
            <p className="text-center text-gray-500 py-4">No water logged yet today.</p>
          )}
        </div>
      </GradientCard>
    </div>
  );
}