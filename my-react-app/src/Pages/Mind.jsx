import React, { useState } from 'react';
import { Brain, Sparkles, Edit, Save } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { JournalEntry } from '@/entities/JournalEntry';
import { User } from '@/entities/User';
import { useAI } from '../components/useAI';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import GradientCard from '../Components/Gradientcard.jsx';
import AIResponse from '../Components/AIResponse.jsx';
import MoodSelector from '../Components/Moodselector.jsx';

export default function Mind() {
  const [journalEntry, setJournalEntry] = useState('');
  const [selectedMood, setSelectedMood] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const { analyzeJournal, isLoading } = useAI();

  const handleAnalysis = async () => {
    if (!journalEntry.trim()) {
      toast.error('Please write something in your journal first');
      return;
    }

    try {
      toast.info('AI is analyzing your thoughts...');
      const result = await analyzeJournal(journalEntry);
      setAnalysis(result);
      toast.success('Journal analysis complete! 🧠');
    } catch (error) {
      toast.error('Analysis failed. Please try again.');
      console.error('Analysis error:', error);
    }
  };

  const handleSaveEntry = async () => {
    if (!journalEntry.trim()) {
      toast.error('Please write something to save');
      return;
    }

    setIsSaving(true);
    try {
      const today = new Date().toISOString().split('T')[0];
      
      await JournalEntry.create({
        title: `Journal Entry - ${new Date().toLocaleDateString()}`,
        content: journalEntry,
        mood: selectedMood,
        ai_insights: analysis,
        entry_date: today
      });

      toast.success('Journal entry saved! 📝');
      
      // Clear form
      setJournalEntry('');
      setSelectedMood(null);
      setAnalysis(null);
      
    } catch (error) {
      toast.error('Failed to save journal entry');
      console.error('Save error:', error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-violet-600 via-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
          Mind Journal 🧠
        </h1>
        <p className="text-lg text-gray-500">Reflect on your thoughts and get AI-powered insights</p>
      </motion.div>

      {/* Journal Writing Section */}
      <GradientCard className="p-6">
        <div className="flex items-center gap-3 mb-6">
          <Edit className="w-6 h-6 text-violet-500" />
          <h3 className="text-xl font-bold text-gray-800">Today's Journal Entry</h3>
        </div>

        <div className="space-y-6">
          <Textarea
            placeholder="How was your day? What's on your mind? Write freely about your thoughts, feelings, or experiences..."
            value={journalEntry}
            onChange={(e) => setJournalEntry(e.target.value)}
            rows={8}
            className="resize-none text-base leading-relaxed"
          />

          <div>
            <h4 className="font-medium text-gray-700 mb-3">How are you feeling right now?</h4>
            <MoodSelector 
              selectedMood={selectedMood}
              onMoodSelect={setSelectedMood}
              size="sm"
            />
          </div>

          <div className="flex gap-4 justify-between">
            <div className="flex gap-3">
              <Button
                onClick={handleAnalysis}
                disabled={isLoading || !journalEntry.trim()}
                className="bg-gradient-to-r from-violet-500 to-purple-500 hover:from-violet-600 hover:to-purple-600"
              >
                {isLoading ? (
                  <>
                    <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                    Analyzing...
                  </>
                ) : (
                  <>
                    <Brain className="w-4 h-4 mr-2" />
                    Get AI Insights
                  </>
                )}
              </Button>

              <Button
                variant="outline"
                onClick={handleSaveEntry}
                disabled={isSaving || !journalEntry.trim()}
              >
                {isSaving ? (
                  <>
                    <Save className="w-4 h-4 mr-2 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Entry
                  </>
                )}
              </Button>
            </div>

            <div className="text-sm text-gray-500">
              {journalEntry.length} characters
            </div>
          </div>
        </div>
      </GradientCard>

      {/* AI Analysis Results */}
      <AIResponse response={analysis} isLoading={isLoading} type="insight" />

      {analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Emotional Analysis */}
          <GradientCard className="p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">Emotional Analysis</h3>
            
            <div className="space-y-4">
              {analysis.primary_emotions && (
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Primary Emotions</h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.primary_emotions.map((emotion, index) => (
                      <Badge key={index} className="bg-violet-100 text-violet-800">
                        {emotion}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}

              {analysis.mood_score && (
                <div className="bg-white/50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-700">Mood Score</span>
                    <span className="text-2xl font-bold text-violet-600">
                      {analysis.mood_score}/5
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-gradient-to-r from-violet-400 to-purple-500 h-2 rounded-full transition-all duration-500"
                      style={{ width: `${(analysis.mood_score / 5) * 100}%` }}
                    ></div>
                  </div>
                </div>
              )}

              {analysis.key_themes && (
                <div>
                  <h4 className="font-medium text-gray-700 mb-2">Key Themes</h4>
                  <ul className="space-y-2">
                    {analysis.key_themes.map((theme, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-gray-600">
                        <span className="text-violet-500">•</span>
                        {theme}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </GradientCard>

          {/* AI Insights & Suggestions */}
          <GradientCard className="p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">AI Insights</h3>
            
            <div className="space-y-4">
              {analysis.insights && (
                <div className="bg-violet-50 rounded-lg p-4 border border-violet-200">
                  <h4 className="font-medium text-violet-800 mb-2">Personal Insight</h4>
                  <p className="text-gray-700 leading-relaxed">{analysis.insights}</p>
                </div>
              )}

              {analysis.suggestions && (
                <div>
                  <h4 className="font-medium text-gray-700 mb-3">Suggestions for You</h4>
                  <div className="space-y-3">
                    {analysis.suggestions.map((suggestion, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-white/50 rounded-lg">
                        <div className="w-6 h-6 bg-violet-500 text-white rounded-full flex items-center justify-center text-xs font-bold mt-0.5">
                          {index + 1}
                        </div>
                        <span className="text-gray-700 flex-1">{suggestion}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </GradientCard>
        </div>
      )}

      {/* Journal Prompt Ideas */}
      <GradientCard className="p-6 bg-gradient-to-r from-violet-50 to-purple-50">
        <h3 className="text-lg font-bold text-violet-800 mb-4">💡 Journal Prompt Ideas</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-violet-700">
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-violet-500 mt-1">•</span>
              What made me smile today?
            </li>
            <li className="flex items-start gap-2">
              <span className="text-violet-500 mt-1">•</span>
              What challenge did I overcome?
            </li>
            <li className="flex items-start gap-2">
              <span className="text-violet-500 mt-1">•</span>
              What am I grateful for?
            </li>
          </ul>
          <ul className="space-y-2">
            <li className="flex items-start gap-2">
              <span className="text-violet-500 mt-1">•</span>
              How did I grow today?
            </li>
            <li className="flex items-start gap-2">
              <span className="text-violet-500 mt-1">•</span>
              What's on my mind lately?
            </li>
            <li className="flex items-start gap-2">
              <span className="text-violet-500 mt-1">•</span>
              What do I hope for tomorrow?
            </li>
          </ul>
        </div>
      </GradientCard>
    </div>
  );
}

