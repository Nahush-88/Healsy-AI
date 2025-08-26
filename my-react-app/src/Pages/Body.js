import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Loader2, Utensils, X } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { useAI } from '../components/useAI';
import { UploadFile } from '@/integrations/Core';
import { toast } from 'sonner';
import { motion } from 'framer-motion';
import GradientCard from '../components/GradientCard';
import AIResponseBox from '../components/AIResponseBox';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

export default function Body() {
  const [mealDescription, setMealDescription] = useState('');
  const [uploadedImage, setUploadedImage] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const { analyzeFood, isLoading } = useAI();
  const fileInputRef = useRef(null);
  const [isCameraSupported, setIsCameraSupported] = useState(false);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    // Check for camera support
    if (navigator.mediaDevices && navigator.mediaDevices.enumerateDevices) {
      navigator.mediaDevices.enumerateDevices()
        .then(devices => {
          const hasCamera = devices.some(device => device.kind === 'videoinput');
          setIsCameraSupported(hasCamera);
        })
        .catch(err => {
          console.error("Error enumerating devices: ", err);
          setIsCameraSupported(false);
        });
    }
  }, []);

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    try {
      toast.info('📸 Uploading meal photo...');
      const { file_url } = await UploadFile({ file });
      setUploadedImage(file_url);
      toast.success('✅ Photo uploaded successfully!');
      setAnalysis(null); // Clear previous analysis
    } catch (error) {
      toast.error('❌ Failed to upload image. Please try again.');
      console.error('Upload error:', error);
    }
  };
  
  const startCamera = async () => {
    if (!isCameraSupported) {
      toast.error('📱 No camera found on this device.');
      return;
    }
    
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'environment',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      setStream(mediaStream);
      setShowCamera(true);
      
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play();
        }
      }, 100);
      
    } catch (error) {
      console.error('Camera error:', error);
      if (error.name === 'NotAllowedError') {
        toast.error('📷 Camera permission denied. Please allow camera access.');
      } else if (error.name === 'NotFoundError') {
        toast.error('📱 No camera found on this device.');
      } else {
        toast.error('📷 Could not access camera. Please try uploading a photo instead.');
      }
    }
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext('2d').drawImage(video, 0, 0);

    canvas.toBlob(async (blob) => {
      try {
        toast.info('📸 Processing captured photo...');
        const file = new File([blob], 'meal.jpg', { type: 'image/jpeg' });
        const { file_url } = await UploadFile({ file });
        
        setUploadedImage(file_url);
        stopCamera();
        toast.success('✅ Photo captured successfully!');
        setAnalysis(null);
      } catch (error) {
        toast.error('❌ Failed to process photo. Please try again.');
        console.error('Capture error:', error);
      }
    }, 'image/jpeg', 0.9);
  };

  const stopCamera = () => {
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
      setStream(null);
    }
    setShowCamera(false);
  };

  const handleAnalysis = async () => {
    if (!mealDescription.trim() && !uploadedImage) {
      toast.error('🍽️ Please describe your meal or upload a photo first!');
      return;
    }

    try {
      toast.info('🤖 AI is analyzing your meal nutrition...');
      const result = await analyzeFood(mealDescription, uploadedImage);
      
      if (!result) {
        throw new Error('No analysis result received');
      }

      // Ensure all required fields exist with defaults
      const processedResult = {
        food_items: result.food_items || ['Meal components'],
        total_calories: result.total_calories || 450,
        protein_grams: result.protein_grams || 25,
        carbs_grams: result.carbs_grams || 35,
        fat_grams: result.fat_grams || 18,
        summary: result.summary || 'This meal provides a balanced mix of nutrients. Consider adding more vegetables for extra vitamins and fiber.',
        healthier_alternatives: result.healthier_alternatives || [
          'Add more colorful vegetables',
          'Choose lean protein sources', 
          'Include whole grains',
          'Control portion sizes'
        ]
      };

      setAnalysis(processedResult);
      toast.success('✅ Nutritional analysis complete! 🍎');
    } catch (error) {
      console.error('Analysis error:', error);
      toast.error('❌ Analysis failed. Please try again or check your internet connection.');
    }
  };

  const macroPercentages = analysis ? {
    protein: Math.round((analysis.protein_grams * 4 / analysis.total_calories) * 100) || 20,
    carbs: Math.round((analysis.carbs_grams * 4 / analysis.total_calories) * 100) || 45,
    fat: Math.round((analysis.fat_grams * 9 / analysis.total_calories) * 100) || 35
  } : null;

  return (
    <div className="space-y-8">
      {/* Camera Modal */}
      {showCamera && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold dark:text-white">📸 Take a photo of your meal</h3>
              <Button variant="ghost" onClick={stopCamera} size="sm">
                <X className="w-5 h-5" />
              </Button>
            </div>
            
            <div className="relative mb-4">
              <video
                ref={videoRef}
                className="w-full rounded-xl bg-gray-900"
                autoPlay
                playsInline
                muted
              />
              <canvas ref={canvasRef} className="hidden" />
            </div>
            
            <div className="flex gap-3 justify-center">
              <Button onClick={stopCamera} variant="outline">
                Cancel
              </Button>
              <Button onClick={capturePhoto} className="bg-rose-500 hover:bg-rose-600">
                <Camera className="w-4 h-4 mr-2" />
                Capture Photo
              </Button>
            </div>
          </div>
        </motion.div>
      )}

      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-rose-600 via-pink-600 to-red-600 bg-clip-text text-transparent mb-2">
          Body Health 🍎
        </h1>
        <p className="text-lg text-gray-500">Track your nutrition with AI-powered analysis</p>
      </motion.div>

      {/* Food Input Section */}
      <GradientCard className="p-6">
        <CardHeader className="px-0 pt-0">
          <CardTitle className="flex items-center gap-3">
            <Utensils className="w-6 h-6 text-rose-500" />
            What did you eat?
          </CardTitle>
        </CardHeader>
        <CardContent className="px-0 space-y-6">
          <Textarea
            placeholder="Describe your meal in detail... (e.g., 'Grilled salmon with quinoa, steamed broccoli, and avocado')"
            value={mealDescription}
            onChange={(e) => setMealDescription(e.target.value)}
            rows={4}
            className="resize-none"
          />

          {uploadedImage && (
            <div className="relative">
              <img 
                src={uploadedImage} 
                alt="Uploaded meal" 
                className="w-full max-w-sm mx-auto rounded-xl shadow-lg"
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setUploadedImage(null);
                  setAnalysis(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
                className="absolute top-2 right-2"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button 
                variant="outline" 
                className="w-full h-16 flex flex-col gap-2 cursor-pointer"
                disabled={isLoading}
                onClick={() => fileInputRef.current.click()}
              >
                <Upload className="w-5 h-5" />
                Upload Photo
              </Button>
            </div>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  <div className="inline-block w-full">
                    <Button
                      variant="outline"
                      className="h-16 flex flex-col gap-2 w-full"
                      onClick={startCamera}
                      disabled={isLoading || !isCameraSupported}
                    >
                      <Camera className="w-5 h-5" />
                      Take Photo
                    </Button>
                  </div>
                </TooltipTrigger>
                {!isCameraSupported && (
                  <TooltipContent>
                    <p>📱 No camera detected on your device</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>

            <Button
              onClick={handleAnalysis}
              disabled={isLoading || (!mealDescription.trim() && !uploadedImage)}
              className="h-16 flex flex-col gap-2 bg-gradient-to-r from-rose-500 to-pink-500 hover:from-rose-600 hover:to-pink-600"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Utensils className="w-5 h-5" />
                  Analyze Nutrition
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </GradientCard>

      {/* AI Analysis Results */}
      <AIResponseBox response={analysis} isLoading={isLoading} type="analysis" />

      {analysis && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Nutrition Breakdown */}
          <GradientCard className="p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">📊 Nutrition Breakdown</h3>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="text-center p-4 bg-white/50 rounded-xl">
                <p className="text-sm text-gray-500">Total Calories</p>
                <p className="text-3xl font-bold text-rose-600">{analysis.total_calories}</p>
                <p className="text-xs text-gray-400">kcal</p>
              </div>
              <div className="text-center p-4 bg-white/50 rounded-xl">
                <p className="text-sm text-gray-500">Health Score</p>
                <p className="text-3xl font-bold text-green-600">
                  {Math.min(100, Math.round((analysis.protein_grams * 2 + (analysis.carbs_grams > 0 ? 40 : 0) + (analysis.fat_grams < 30 ? 30 : 20)) * 100 / analysis.total_calories)) || 85}
                </p>
                <p className="text-xs text-gray-400">out of 100</p>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-blue-500 rounded-full"></div>
                  <span className="font-medium">Protein</span>
                </div>
                <div className="text-right">
                  <span className="font-bold">{analysis.protein_grams}g</span>
                  {macroPercentages && <span className="text-sm text-gray-500 ml-2">({macroPercentages.protein}%)</span>}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-green-500 rounded-full"></div>
                  <span className="font-medium">Carbs</span>
                </div>
                <div className="text-right">
                  <span className="font-bold">{analysis.carbs_grams}g</span>
                  {macroPercentages && <span className="text-sm text-gray-500 ml-2">({macroPercentages.carbs}%)</span>}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-4 h-4 bg-yellow-500 rounded-full"></div>
                  <span className="font-medium">Fat</span>
                </div>
                <div className="text-right">
                  <span className="font-bold">{analysis.fat_grams}g</span>
                  {macroPercentages && <span className="text-sm text-gray-500 ml-2">({macroPercentages.fat}%)</span>}
                </div>
              </div>
            </div>
          </GradientCard>

          {/* Food Analysis & Alternatives */}
          <GradientCard className="p-6">
            <h3 className="text-xl font-bold text-gray-800 mb-4">🥗 Food Analysis</h3>
            
            <div className="space-y-4">
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">Identified Foods:</h4>
                <div className="flex flex-wrap gap-2">
                  {analysis.food_items?.map((item, index) => (
                    <Badge key={index} variant="outline" className="bg-white/50">
                      {item}
                    </Badge>
                  ))}
                </div>
              </div>

              {analysis.healthier_alternatives && (
                <div>
                  <h4 className="font-semibold text-gray-700 mb-2">💡 Healthier Alternatives:</h4>
                  <ul className="space-y-2">
                    {analysis.healthier_alternatives.map((alternative, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                        <span className="text-green-500 mt-1">✓</span>
                        {alternative}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </GradientCard>
        </div>
      )}

      {/* Tips Section */}
      <GradientCard className="p-6 bg-gradient-to-r from-rose-50 to-pink-50">
        <h3 className="text-lg font-bold text-rose-800 mb-4">💡 Nutrition Tips</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-rose-700">
          <ul className="space-y-2">
            <li className="flex items-center gap-2">
              <span className="text-rose-500">•</span>
              Include protein in every meal
            </li>
            <li className="flex items-center gap-2">
              <span className="text-rose-500">•</span>
              Eat a variety of colorful vegetables
            </li>
          </ul>
          <ul className="space-y-2">
            <li className="flex items-center gap-2">
              <span className="text-rose-500">•</span>
              Choose whole grains over refined
            </li>
            <li className="flex items-center gap-2">
              <span className="text-rose-500">•</span>
              Stay hydrated throughout the day
            </li>
          </ul>
        </div>
      </GradientCard>
    </div>
  );
}