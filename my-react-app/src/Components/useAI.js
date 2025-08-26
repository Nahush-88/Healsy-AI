import { useState } from 'react';
import { InvokeLLM } from '@/integrations/Core';

export function useAI() {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const analyzeFood = async (description, imageUrl = null) => {
    setIsLoading(true);
    setError(null);
    
    try {
      let prompt;
      let fileUrls = undefined;

      if (imageUrl && description) {
        prompt = `Analyze this food image and the meal description: "${description}". 
        
        Please provide detailed nutritional analysis including:
        1. Total calories estimation
        2. Macronutrients breakdown (protein, carbs, fats in grams)
        3. List of identified food items
        4. Health assessment and summary
        5. 3-4 healthier alternatives or improvements
        
        Be specific and accurate with your nutritional estimates.`;
        fileUrls = [imageUrl];
      } else if (imageUrl) {
        prompt = `Analyze this food image to identify the meal and provide nutritional information.
        
        Please provide:
        1. What food items do you see in the image?
        2. Estimate total calories
        3. Breakdown macronutrients (protein, carbs, fats in grams)
        4. Health assessment and summary
        5. 3-4 healthier alternatives or cooking suggestions
        
        Be as specific as possible with your analysis.`;
        fileUrls = [imageUrl];
      } else {
        prompt = `Analyze this meal description: "${description}".
        
        Please provide comprehensive nutritional analysis:
        1. Estimate total calories for this meal
        2. Breakdown macronutrients (protein grams, carbohydrate grams, fat grams)
        3. List the main food components
        4. Overall health assessment and summary
        5. Suggest 3-4 healthier alternatives or improvements
        
        Base your estimates on typical serving sizes and be as accurate as possible.`;
      }

      const result = await InvokeLLM({
        prompt,
        file_urls: fileUrls,
        response_json_schema: {
          type: "object",
          properties: {
            food_items: { 
              type: "array", 
              items: { type: "string" },
              description: "List of identified food items"
            },
            total_calories: { 
              type: "number",
              description: "Total estimated calories for the meal"
            },
            protein_grams: { 
              type: "number",
              description: "Protein content in grams"
            },
            carbs_grams: { 
              type: "number",
              description: "Carbohydrate content in grams"
            },
            fat_grams: { 
              type: "number",
              description: "Fat content in grams"
            },
            summary: { 
              type: "string",
              description: "Overall health assessment and summary of the meal"
            },
            healthier_alternatives: { 
              type: "array", 
              items: { type: "string" },
              description: "List of healthier alternatives or improvements"
            }
          },
          required: ["food_items", "total_calories", "protein_grams", "carbs_grams", "fat_grams", "summary", "healthier_alternatives"]
        }
      });
      
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeFace = async (imageUrl) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await InvokeLLM({
        prompt: `Analyze this selfie/face photo for skin health and beauty assessment.
        
        Please provide:
        1. Overall glow score (1-10, where 10 is radiant, glowing skin)
        2. Skin hydration level assessment (1-10)
        3. Skin clarity score (1-10, considering blemishes, smoothness)
        4. Comprehensive summary of skin condition
        5. Personalized skincare routine recommendations (3-5 steps)
        6. Additional beauty and skincare tips (3-4 practical tips)
        
        Be encouraging and constructive in your analysis.`,
        file_urls: [imageUrl],
        response_json_schema: {
          type: "object",
          properties: {
            glow_score: { type: "number", minimum: 1, maximum: 10 },
            hydration_score: { type: "number", minimum: 1, maximum: 10 },
            clarity_score: { type: "number", minimum: 1, maximum: 10 },
            summary: { type: "string" },
            skincare_routine: { type: "array", items: { type: "string" } },
            tips: { type: "array", items: { type: "string" } }
          },
          required: ["glow_score", "hydration_score", "clarity_score", "summary", "skincare_routine", "tips"]
        }
      });
      
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeJournal = async (entry) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await InvokeLLM({
        prompt: `Act as an empathetic wellness coach. Analyze this journal entry: "${entry}".
        
        Provide a response with the following structure:
        1. A brief, compassionate summary (1-2 sentences) of the user's entry.
        2. Identify the primary emotions (e.g., happiness, stress, gratitude).
        3. Determine a mood score from 1 (negative) to 5 (positive).
        4. Extract the key themes or topics discussed.
        5. Offer a thoughtful, deep insight or reflection about their entry.
        6. Provide 3 actionable, supportive, and gentle suggestions or activities.`,
        response_json_schema: {
          type: "object",
          properties: {
            summary: { type: "string", description: "A brief, empathetic summary of the journal entry." },
            primary_emotions: { type: "array", items: { type: "string" }, description: "List of primary emotions identified." },
            mood_score: { type: "number", minimum: 1, maximum: 5, description: "A mood score from 1 (negative) to 5 (positive)." },
            key_themes: { type: "array", items: { type: "string" }, description: "Key themes or topics from the entry." },
            insights: { type: "string", description: "A deep, thoughtful insight about the entry." },
            suggestions: { type: "array", items: { type: "string" }, description: "Actionable and supportive suggestions for the user." }
          },
          required: ["summary", "primary_emotions", "mood_score", "key_themes", "insights", "suggestions"]
        }
      });
      
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const analyzeSleep = async (bedTime, wakeTime, quality, dream = '') => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await InvokeLLM({
        prompt: `Analyze this sleep data: Bed time: ${bedTime}, Wake time: ${wakeTime}, Quality: ${quality}/5 stars. Dream: "${dream}". 
        
        Please provide:
        1. Calculate exact sleep duration in hours
        2. Generate a sleep score out of 100 based on duration and quality
        3. Assess overall sleep quality (poor/fair/good/excellent)
        4. Provide a comprehensive summary of their sleep pattern
        5. Give 4-5 specific tips for better sleep
        6. If they described dreams, provide brief dream analysis
        
        Be encouraging and provide actionable advice.`,
        response_json_schema: {
          type: "object",
          properties: {
            sleep_duration_hours: { type: "number" },
            sleep_score: { type: "number", minimum: 0, maximum: 100 },
            sleep_quality: { type: "string" },
            summary: { type: "string" },
            tips: { type: "array", items: { type: "string" } },
            dream_analysis: { type: "string" }
          },
          required: ["sleep_duration_hours", "sleep_score", "sleep_quality", "summary", "tips"]
        }
      });
      
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const getMoodSuggestion = async (mood, notes = '') => {
    setIsLoading(true);
    setError(null);
    
    try {
      console.log('Calling AI for mood suggestion:', mood);
      
      const result = await InvokeLLM({
        prompt: `A user is feeling ${mood} today. ${notes ? `Additional context: "${notes}".` : ''} 
        
        Provide personalized, encouraging support that includes:
        1. A warm, empathetic response to their mood
        2. 3-4 specific activities they can do right now to enhance or maintain their wellbeing
        3. A positive daily affirmation that matches their current emotional state
        
        Be supportive, practical, and uplifting. Tailor your response to their specific mood.`,
        
        response_json_schema: {
          type: "object",
          properties: {
            suggestion: { 
              type: "string",
              description: "Main supportive message about their mood"
            },
            activities: { 
              type: "array", 
              items: { type: "string" },
              description: "3-4 specific actionable activities"
            },
            affirmation: { 
              type: "string",
              description: "A positive affirmation for their current mood"
            }
          },
          required: ["suggestion", "activities", "affirmation"]
        }
      });
      
      console.log('AI mood suggestion result:', result);
      return result;
      
    } catch (err) {
      console.error('Error getting mood suggestion:', err);
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  const generateMealPlan = async (calories, preferences, goals) => {
    setIsLoading(true);
    setError(null);
    
    try {
      const result = await InvokeLLM({
        prompt: `Create a detailed and delicious 1-day meal plan for a target of ${calories} calories.
        
        User's Dietary Preferences: "${preferences}".
        User's Health Goals: "${goals}".
        
        Please provide:
        1. A plan for Breakfast, Lunch, and Dinner.
        2. Two healthy snack options.
        3. For each meal (Breakfast, Lunch, Dinner), include a creative name, estimated calories, and a simple recipe or preparation instructions.
        4. For each snack, include a name and estimated calories.
        5. Three overall tips for sticking to the diet plan and achieving their goals.`,
        response_json_schema: {
          type: "object",
          properties: {
            daily_calories: { type: "number" },
            meals: {
              type: "object",
              properties: {
                breakfast: { type: "object", properties: { name: { type: "string" }, calories: { type: "number" }, recipe: { type: "string" } }, required: ["name", "calories", "recipe"] },
                lunch: { type: "object", properties: { name: { type: "string" }, calories: { type: "number" }, recipe: { type: "string" } }, required: ["name", "calories", "recipe"] },
                dinner: { type: "object", properties: { name: { type: "string" }, calories: { type: "number" }, recipe: { type: "string" } }, required: ["name", "calories", "recipe"] },
                snacks: { type: "array", items: { type: "object", properties: { name: { type: "string" }, calories: { type: "number" } }, required: ["name", "calories"] } }
              },
              required: ["breakfast", "lunch", "dinner", "snacks"]
            },
            tips: { type: "array", items: { type: "string" } }
          },
          required: ["daily_calories", "meals", "tips"]
        }
      });
      
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setIsLoading(false);
    }
  };

  return {
    isLoading,
    error,
    analyzeFood,
    analyzeFace,
    analyzeJournal,
    analyzeSleep,
    getMoodSuggestion,
    generateMealPlan
  };
}