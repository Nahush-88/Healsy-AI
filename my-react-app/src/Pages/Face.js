
import React, { useState, useRef, useEffect } from 'react';
import { Camera, Upload, Loader2, Sparkles, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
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

export default function Face() {
  const [uploadedImage, setUploadedImage] = useState(null);
  const [analysis, setAnalysis] = useState(null);
  const [showCamera, setShowCamera] = useState(false);
  const [stream, setStream] = useState(null);
  const { analyzeFace, isLoading } = useAI();
  const fileInputRef = useRef(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const [isCameraSupported, setIsCameraSupported] = useState(false);

  useEffect(() => {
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
    } else {
      // mediaDevices or enumerateDevices not supported
      setIsCameraSupported(false);
    }
  }, []);

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload an image file');
      return;
    }

    // Check file size (limit to 10MB)
    if (file.size > 10 * 1024 * 1024) {
      toast.error('Image size should be less than 10MB');
      return;
    }

    try {
      toast.info('Uploading selfie...');
      const { file_url } = await UploadFile({ file });
      setUploadedImage(file_url);
      toast.success('Selfie uploaded successfully!');
      
      // Clear any existing analysis when new image is uploaded
      setAnalysis(null);
    } catch (error) {
      toast.error('Failed to upload image. Please try again.');
      console.error('Upload error:', error);
    }
  };

  const startCamera = async () => {
    if (!isCameraSupported) {
      toast.error('No camera found on this device.');
      return;
    }
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          facingMode: 'user',
          width: { ideal: 1280 },
          height: { ideal: 720 }
        } 
      });
      
      setStream(mediaStream);
      setShowCamera(true);
      
      // Wait for video element to be ready
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.play();
        }
      }, 100);
      
    } catch (error) {
      console.error('Camera error:', error);
      if (error.name === 'NotAllowedError') {
        toast.error('Camera permission denied. Please allow camera access and try again.');
      } else if (error.name === 'NotFoundError' || (error.message && error.message.includes('not found'))) {
        toast.error('No camera found on this device.');
      } else {
        toast.error('Could not access camera. Please use the upload option instead.');
      }
    }
  };

  const capturePhoto = async () => {
    if (!videoRef.current || !canvasRef.current) return;

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');

    // Set canvas dimensions to match video
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    // Draw video frame to canvas
    context.drawImage(video, 0, 0);

    // Convert canvas to blob
    canvas.toBlob(async (blob) => {
      try {
        toast.info('Processing captured photo...');
        
        // Create a file from the blob
        const file = new File([blob], 'selfie.jpg', { type: 'image/jpeg' });
        const { file_url } = await UploadFile({ file });
        
        setUploadedImage(file_url);
        stopCamera();
        toast.success('Photo captured successfully!');
        
        // Clear any existing analysis
        setAnalysis(null);
        
      } catch (error) {
        toast.error('Failed to process captured photo');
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
    if (!uploadedImage) {
      toast.error('Please upload a selfie first');
      return;
    }

    try {
      toast.info('Analyzing your glow...');
      const result = await analyzeFace(uploadedImage);
      setAnalysis(result);
      toast.success('Glow analysis complete! ✨');
    } catch (error) {
      toast.error('Analysis failed. Please try again.');
      console.error('Analysis error:', error);
    }
  };

  const ScoreCard = ({ title, score, maxScore = 10, color = "bg-amber-500" }) => (
    <div className="text-center p-4 bg-white/50 dark:bg-slate-800/50 rounded-xl">
      <p className="text-sm text-gray-500 dark:text-gray-400 mb-2">{title}</p>
      <div className="flex items-center justify-center gap-2 mb-2">
        <div className={`w-3 h-3 rounded-full ${color}`}></div>
        <span className="text-2xl font-bold text-gray-800 dark:text-white">{score}</span>
        <span className="text-lg text-gray-500">/{maxScore}</span>
      </div>
      <Progress value={(score / maxScore) * 100} className="h-2" />
    </div>
  );

  return (
    <div className="space-y-8">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 bg-clip-text text-transparent dark:from-amber-400 dark:via-orange-400 dark:to-red-400 mb-2">
          Face Glow ✨
        </h1>
        <p className="text-lg text-gray-500 dark:text-gray-400">AI-powered skin analysis and personalized skincare recommendations</p>
      </motion.div>

      {/* Camera Modal */}
      {showCamera && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
        >
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 max-w-md w-full">
            <div className="flex justify-between items-center mb-4">
              <h3 className="text-xl font-bold dark:text-white">Take a Selfie</h3>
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
              <Button onClick={capturePhoto} className="bg-amber-500 hover:bg-amber-600">
                <Camera className="w-4 h-4 mr-2" />
                Capture
              </Button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Upload Section */}
      <GradientCard className="p-6 text-center">
        <div className="space-y-6">
          <div className="w-24 h-24 bg-gradient-to-br from-amber-400 to-orange-500 rounded-full flex items-center justify-center mx-auto shadow-lg">
            <Sparkles className="w-12 h-12 text-white" />
          </div>
          
          <div>
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-2">Upload Your Selfie</h3>
            <p className="text-gray-600 dark:text-gray-300">Take a clear, well-lit photo of your face for the best analysis</p>
          </div>

          {uploadedImage ? (
            <div className="relative inline-block">
              <img 
                src={uploadedImage} 
                alt="Uploaded selfie" 
                className="w-64 h-64 object-cover rounded-2xl shadow-lg mx-auto"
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
          ) : (
            <div className="border-2 border-dashed border-amber-200 dark:border-amber-800 rounded-2xl p-8 bg-amber-50/50 dark:bg-amber-900/20">
              <Camera className="w-16 h-16 text-amber-400 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400 mb-4">No selfie uploaded yet</p>
            </div>
          )}

          <div className="flex gap-4 justify-center flex-wrap">
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,image/heic,image/heif"
                onChange={handleImageUpload}
                className="hidden"
              />
              <Button 
                variant="outline" 
                className="cursor-pointer dark:text-white dark:border-slate-700 dark:hover:bg-slate-800"
                disabled={isLoading}
                onClick={() => fileInputRef.current.click()}
              >
                <Upload className="w-4 h-4 mr-2" />
                Upload Photo
              </Button>
            </div>

            <TooltipProvider>
              <Tooltip>
                <TooltipTrigger asChild>
                  {/* Wrapper for disabled button tooltip */}
                  <div className="inline-block"> 
                    <Button
                      onClick={startCamera}
                      variant="outline"
                      className="dark:text-white dark:border-slate-700 dark:hover:bg-slate-800"
                      disabled={isLoading || !isCameraSupported}
                    >
                      <Camera className="w-4 h-4 mr-2" />
                      Take Selfie
                    </Button>
                  </div>
                </TooltipTrigger>
                {!isCameraSupported && (
                  <TooltipContent>
                    <p>No camera detected on your device</p>
                  </TooltipContent>
                )}
              </Tooltip>
            </TooltipProvider>

            <Button
              onClick={handleAnalysis}
              disabled={isLoading || !uploadedImage}
              className="bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Analyze My Glow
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
          {/* Glow Scores */}
          <GradientCard className="p-6">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-6">Your Glow Scores</h3>
            
            <div className="space-y-4">
              <ScoreCard 
                title="Overall Glow" 
                score={analysis.glow_score} 
                color="bg-amber-500" 
              />
              <ScoreCard 
                title="Skin Hydration" 
                score={analysis.hydration_score} 
                color="bg-blue-500" 
              />
              <ScoreCard 
                title="Skin Clarity" 
                score={analysis.clarity_score} 
                color="bg-green-500" 
              />
            </div>

            <div className="mt-6 p-4 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/50 dark:to-orange-900/50 rounded-xl border border-amber-200 dark:border-amber-800">
              <p className="text-center">
                <span className="text-2xl font-bold bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent dark:from-amber-400 dark:to-orange-400">
                  {Math.round((analysis.glow_score + analysis.hydration_score + analysis.clarity_score) / 3 * 10)}
                </span>
                <span className="text-gray-600 dark:text-gray-300 ml-2">Overall Wellness Score</span>
              </p>
            </div>
          </GradientCard>

          {/* Skincare Routine */}
          <GradientCard className="p-6">
            <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-4">Personalized Skincare</h3>
            
            {analysis.skincare_routine && (
              <div className="space-y-4">
                <h4 className="font-semibold text-gray-700 dark:text-gray-200">Recommended Routine:</h4>
                <div className="space-y-3">
                  {analysis.skincare_routine.map((step, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 bg-white/50 dark:bg-slate-800/50 rounded-lg">
                      <div className="w-8 h-8 bg-amber-500 text-white rounded-full flex items-center justify-center shrink-0 text-sm font-bold">
                        {index + 1}
                      </div>
                      <span className="text-gray-700 dark:text-gray-300 flex-1">{step}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {analysis.tips && (
              <div className="mt-6">
                <h4 className="font-semibold text-gray-700 dark:text-gray-200 mb-3">Pro Tips:</h4>
                <ul className="space-y-2">
                  {analysis.tips.map((tip, index) => (
                    <li key={index} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <span className="text-amber-500 mt-1">✨</span>
                      {tip}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </GradientCard>
        </div>
      )}

      {/* Tips for Better Photos */}
      <GradientCard className="p-6 bg-gradient-to-r from-amber-50 to-orange-50 dark:from-amber-900/30 dark:to-orange-900/30">
        <h3 className="text-lg font-bold text-amber-800 dark:text-amber-300 mb-4">📸 Tips for Better Analysis</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-amber-700 dark:text-amber-400">
          <ul className="space-y-2">
            <li className="flex items-center gap-2">
              <span className="text-amber-500">•</span>
              Use natural lighting when possible
            </li>
            <li className="flex items-center gap-2">
              <span className="text-amber-500">•</span>
              Face the camera directly
            </li>
          </ul>
          <ul className="space-y-2">
            <li className="flex items-center gap-2">
              <span className="text-amber-500">•</span>
              Remove makeup for accurate analysis
            </li>
            <li className="flex items-center gap-2">
              <span className="text-amber-500">•</span>
              Ensure your face is clearly visible
            </li>
          </ul>
        </div>
      </GradientCard>
    </div>
  );
}