import React, { useState, useEffect } from 'react';
import { Smile, Loader2 } from 'lucide-react';
import { MoodLog } from '@/entities/MoodLog';
import { useAI } from '../components/useAI';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import GradientCard from '../components/GradientCard';
import MoodSelector from '../components/MoodSelector';
import AIResponseBox from '../components/AIResponseBox';

export default function Mood() {
  const [selectedMood, setSelectedMood] = useState(null);
  const [aiSuggestion, setAiSuggestion] = useState(null);
  const [moodHistory, setMoodHistory] = useState([]);
  const { getMoodSuggestion, isLoading } = useAI();

  useEffect(() => {
    fetchMoodHistory();
  }, []);

  const fetchMoodHistory = async () => {
    try {
      const today = new Date();
      const last7Days = new Date(today.setDate(today.getDate() - 7)).toISOString().split('T')[0];
      const logs = await MoodLog.filter({ log_date: { '$gte': last7Days } }, '-log_date');
      
      // Aggregate data by date
      const aggregated = logs.reduce((acc, log) => {
        const date = new Date(log.log_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
        if (!acc[date]) {
          acc[date] = { date, score: [], count: 0 };
        }
        acc[date].score.push(log.mood_score);
        acc[date].count++;
        return acc;
      }, {});

      const chartData = Object.values(aggregated).map(d => ({
        date: d.date,
        avg_score: d.score.reduce((a, b) => a + b, 0) / d.count,
      })).reverse();
      
      setMoodHistory(chartData);
    } catch (error) {
      console.error('Error fetching mood history:', error);
    }
  };

  const handleMoodSelect = async (mood) => {
    setSelectedMood(mood);
    setAiSuggestion(null);

    const moodValues = { radiant: 5, good: 4, okay: 3, sad: 2, stressed: 1 };
    const today = new Date().toISOString().split('T')[0];

    try {
      // Save mood log first
      await MoodLog.create({
        mood,
        mood_score: moodValues[mood],
        log_date: today,
        notes: 'Daily mood check-in'
      });
      toast.success(`Logged your mood as: ${mood}! 😊`);
      fetchMoodHistory(); // Refresh history

      // Get AI suggestion
      console.log('Getting AI suggestion for mood:', mood);
      const suggestion = await getMoodSuggestion(mood);
      console.log('AI suggestion received:', suggestion);
      setAiSuggestion(suggestion);

    } catch (error) {
      toast.error('Failed to log mood or get suggestion.');
      console.error('Mood logging error:', error);
    }
  };

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-pink-600 via-rose-600 to-red-600 bg-clip-text text-transparent mb-2">
          Mood Tracker 😊
        </h1>
        <p className="text-lg text-gray-500">Check in with your feelings and get supportive insights</p>
      </motion.div>

      <GradientCard className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Smile className="w-6 h-6 text-pink-500" />
          <h3 className="text-xl font-bold text-gray-800">How are you feeling today?</h3>
        </div>
        <MoodSelector selectedMood={selectedMood} onMoodSelect={handleMoodSelect} />
      </GradientCard>
      
      {/* AI Suggestion Display */}
      {isLoading && (
        <GradientCard className="p-6 bg-gradient-to-r from-violet-50 to-purple-50">
          <div className="flex items-center gap-3">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            >
              <Loader2 className="w-6 h-6 text-violet-500" />
            </motion.div>
            <div className="flex-1">
              <h3 className="text-lg font-semibold text-violet-800 mb-2">AI is analyzing your mood...</h3>
              <div className="space-y-2">
                <div className="h-2 bg-violet-200 rounded animate-pulse"></div>
                <div className="h-2 bg-violet-200 rounded w-3/4 animate-pulse"></div>
              </div>
            </div>
          </div>
        </GradientCard>
      )}

      {aiSuggestion && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5 }}
        >
          <GradientCard className="p-6 bg-gradient-to-r from-violet-50 to-purple-50 border border-violet-200">
            <div className="flex items-start gap-3">
              <Smile className="w-6 h-6 text-violet-500 mt-1" />
              <div className="flex-1">
                <h3 className="text-lg font-semibold text-violet-800 mb-3">
                  AI Suggestion for your {selectedMood} mood
                </h3>
                
                {aiSuggestion.suggestion && (
                  <div className="mb-4">
                    <p className="text-gray-700 leading-relaxed">{aiSuggestion.suggestion}</p>
                  </div>
                )}

                {aiSuggestion.affirmation && (
                  <div className="bg-violet-100 rounded-lg p-4 mb-4 border border-violet-200">
                    <h4 className="font-semibold text-violet-800 mb-2">Daily Affirmation</h4>
                    <p className="text-violet-700 italic">"{aiSuggestion.affirmation}"</p>
                  </div>
                )}

                {aiSuggestion.activities && aiSuggestion.activities.length > 0 && (
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Recommended Activities</h4>
                    <div className="space-y-2">
                      {aiSuggestion.activities.map((activity, index) => (
                        <div key={index} className="flex items-start gap-2 p-2 bg-white/50 rounded-lg">
                          <span className="text-violet-500 mt-1">•</span>
                          <span className="text-gray-700">{activity}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </GradientCard>
        </motion.div>
      )}

      <GradientCard className="p-6">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Your 7-Day Mood Trend</h3>
        {moodHistory.length > 0 ? (
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={moodHistory}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="date" tick={{ fill: '#6B7280' }} />
              <YAxis domain={[0, 5]} tick={{ fill: '#6B7280' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(255, 255, 255, 0.8)',
                  backdropFilter: 'blur(5px)',
                  borderRadius: '0.75rem',
                  border: 'none',
                }}
              />
              <Bar dataKey="avg_score" name="Average Score" fill="url(#moodGradient)" barSize={40} radius={[10, 10, 0, 0]} />
              <defs>
                <linearGradient id="moodGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ec4899" stopOpacity={0.8}/>
                  <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.9}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        ) : (
          <div className="text-center py-10 text-gray-500">Log your mood to see your trend here.</div>
        )}
      </GradientCard>
    </div>
  );
}