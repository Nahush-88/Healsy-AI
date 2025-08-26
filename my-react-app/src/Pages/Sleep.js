import React, { useState } from 'react';
import { Moon, Star, Clock, Loader2, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { SleepLog } from '@/entities/SleepLog';
import { useAI } from '../components/useAI';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import GradientCard from '../components/GradientCard';
import AIResponseBox from '../components/AIResponseBox';

export default function Sleep() {
  const [bedTime, setBedTime] = useState('');
  const [wakeTime, setWakeTime] = useState('');
  const [sleepQuality, setSleepQuality] = useState(0);
  const [dreamDescription, setDreamDescription] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const { analyzeSleep, isLoading } = useAI();

  const handleAnalysis = async () => {
    if (!bedTime || !wakeTime || sleepQuality === 0) {
      toast.error('Please fill in your sleep times and quality rating');
      return;
    }

    try {
      toast.info('Analyzing your sleep patterns...');
      const result = await analyzeSleep(bedTime, wakeTime, sleepQuality, dreamDescription);
      setAnalysis(result);
      toast.success('Sleep analysis complete! 🌙');
    } catch (error) {
      toast.error('Analysis failed. Please try again.');
      console.error('Analysis error:', error);
    }
  };

  const handleSaveLog = async () => {
    if (!bedTime || !wakeTime || sleepQuality === 0) {
      toast.error('Please fill in required fields');
      return;
    }

    setIsSaving(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      
      const bedDateTime = new Date(`${today}T${bedTime}`);
      let wakeDateTime = new Date(`${today}T${wakeTime}`);
      
      if (wakeDateTime <= bedDateTime) {
        wakeDateTime.setDate(wakeDateTime.getDate() + 1);
      }
      
      const sleepDuration = (wakeDateTime - bedDateTime) / (1000 * 60 * 60);

      await SleepLog.create({
        bed_time: bedTime,
        wake_time: wakeTime,
        sleep_quality: sleepQuality,
        dream_description: dreamDescription || '',
        sleep_duration: sleepDuration,
        sleep_score: analysis?.sleep_score || null,
        ai_analysis: analysis,
        log_date: today
      });

      toast.success('Sleep log saved! 💤');
      
      setBedTime('');
      setWakeTime('');
      setSleepQuality(0);
      setDreamDescription('');
      setAnalysis(null);
      
    } catch (error) {
      toast.error('Failed to save sleep log');
      console.error('Save error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const StarRating = ({ rating, onRatingChange, size = "w-8 h-8" }) => (
    <div className="flex gap-2">
      {[1, 2, 3, 4, 5].map((star) => (
        <motion.button
          key={star}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => onRatingChange(star)}
          className={`cursor-pointer transition-colors duration-200 ${
            rating >= star 
              ? 'text-yellow-400' 
              : 'text-gray-300 hover:text-yellow-300'
          }`}
        >
          <Star className={`${size} ${rating >= star ? 'fill-yellow-400' : ''}`} />
        </motion.button>
      ))}
    </div>
  );

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 via-cyan-600 to-purple-600 bg-clip-text text-transparent mb-2">
          Sleep Tracker 🌙
        </h1>
        <p className="text-lg text-gray-500">Track your sleep patterns and get AI-powered insights</p>
      </motion.div>

      {/* Sleep Log Form */}
      <GradientCard className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Moon className="w-6 h-6 text-blue-500" />
          <h3 className="text-xl font-bold text-gray-800">Log Last Night's Sleep</h3>
        </div>

        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div>
              <Label className="text-base font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Moon className="w-4 h-4" />
                Bed Time
              </Label>
              <Input
                type="time"
                value={bedTime}
                onChange={(e) => setBedTime(e.target.value)}
                className="text-lg"
              />
            </div>
            <div>
              <Label className="text-base font-medium text-gray-700 mb-2 flex items-center gap-2">
                <Clock className="w-4 h-4" />
                Wake Time
              </Label>
              <Input
                type="time"
                value={wakeTime}
                onChange={(e) => setWakeTime(e.target.value)}
                className="text-lg"
              />
            </div>
          </div>

          <div>
            <Label className="text-base font-medium text-gray-700 mb-3">
              How was your sleep quality?
            </Label>
            <div className="flex items-center gap-4">
              <StarRating 
                rating={sleepQuality} 
                onRatingChange={setSleepQuality}
              />
              <span className="text-sm text-gray-500">
                {sleepQuality === 0 ? 'Rate your sleep' : `${sleepQuality}/5 stars`}
              </span>
            </div>
          </div>

          <div>
            <Label className="text-base font-medium text-gray-700 mb-2">
              Dream Journal (Optional)
            </Label>
            <Textarea
              placeholder="Did you have any interesting dreams? Describe them here..."
              value={dreamDescription}
              onChange={(e) => setDreamDescription(e.target.value)}
              rows={4}
              className="resize-none"
            />
          </div>

          <div className="flex gap-4">
            <Button
              onClick={handleAnalysis}
              disabled={isLoading || !bedTime || !wakeTime || sleepQuality === 0}
              className="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Moon className="w-4 h-4 mr-2" />
                  Analyze Sleep
                </>
              )}
            </Button>

            <Button
              variant="outline"
              onClick={handleSaveLog}
              disabled={isSaving || !bedTime || !wakeTime || sleepQuality === 0}
            >
              {isSaving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Calendar className="w-4 h-4 mr-2" />
                  Save Sleep Log
                </>
              )}
            </Button>
          </div>
        </div>
      </GradientCard>

      {/* AI Analysis Results */}
      <AIResponseBox response={analysis} isLoading={isLoading} type="insight" />

      {analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <GradientCard className="p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Sleep Metrics</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-4 bg-white/50 rounded-xl">
                <p className="text-sm text-gray-500">Sleep Score</p>
                <p className="text-3xl font-bold text-blue-600">{analysis.sleep_score}</p>
                <p className="text-xs text-gray-400">out of 100</p>
              </div>
              <div className="text-center p-4 bg-white/50 rounded-xl">
                <p className="text-sm text-gray-500">Duration</p>
                <p className="text-3xl font-bold text-blue-600">
                  {analysis.sleep_duration_hours?.toFixed(1)}
                </p>
                <p className="text-xs text-gray-400">hours</p>
              </div>
            </div>

            <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
              <h4 className="font-medium text-blue-800 mb-2">Sleep Quality</h4>
              <p className="text-gray-700">{analysis.sleep_quality}</p>
            </div>

            {analysis.dream_analysis && dreamDescription && (
              <div className="mt-4 bg-purple-50 rounded-lg p-4 border border-purple-200">
                <h4 className="font-medium text-purple-800 mb-2">Dream Analysis</h4>
                <p className="text-gray-700">{analysis.dream_analysis}</p>
              </div>
            )}
          </GradientCard>

          <GradientCard className="p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Sleep Improvement Tips</h3>
            
            {analysis.tips && (
              <div className="space-y-3">
                {analysis.tips.map((tip, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-white/50 rounded-lg">
                    <div className="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {index + 1}
                    </div>
                    <span className="text-gray-700 flex-1">{tip}</span>
                  </div>
                ))}
              </div>
            )}

            <div className="mt-6 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg p-4 border border-blue-200">
              <p className="text-center text-blue-800 font-medium">
                💡 Consistent sleep schedule improves overall health and wellbeing
              </p>
            </div>
          </GradientCard>
        </div>
      )}

      <GradientCard className="p-6 bg-gradient-to-r from-blue-50 to-purple-50">
        <h3 className="text-lg font-bold text-blue-800 mb-4">💤 Better Sleep Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-blue-700">
          <ul className="space-y-2">
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              Keep a consistent sleep schedule
            </li>
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              Create a relaxing bedtime routine
            </li>
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              Keep your bedroom cool and dark
            </li>
          </ul>
          <ul className="space-y-2">
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              Avoid screens 1 hour before bed
            </li>
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              Limit caffeine after 2 PM
            </li>
            <li className="flex items-center gap-2">
              <span className="text-blue-500">•</span>
              Exercise regularly, but not before bed
            </li>
          </ul>
        </div>
      </GradientCard>
    </div>
  );
}