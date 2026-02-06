
import React, { useState } from 'react';
import axios from 'axios';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Upload, RefreshCw, AlertCircle, CheckCircle2, FileUp, Activity } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

export default function Dashboard() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFile(e.target.files[0]);
    }
  };

  const handleFile = (file) => {
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setResult(null); // Reset previous result
  };

  const handleSubmit = async () => {
    if (!selectedFile) {
      toast.error("Please upload an image first.");
      return;
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append("file", selectedFile);

    try {
      const response = await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/predict`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(response.data);
      toast.success("Analysis complete!");
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Failed to analyze image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans text-slate-900">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10 flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Diagnosis Dashboard</h1>
              <p className="text-slate-500">Upload oral cavity images for automated cancer screening.</p>
            </div>
            <Button variant="outline" onClick={() => window.location.href = '/'}>
                Back to Home
            </Button>
        </header>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Left Column: Upload */}
          <Card className="bg-white border-none shadow-lg">
            <CardHeader>
              <CardTitle>Image Upload</CardTitle>
              <CardDescription>Supported formats: JPG, PNG, JPEG</CardDescription>
            </CardHeader>
            <CardContent>
              <div 
                className={`border-2 border-dashed rounded-xl h-80 flex flex-col items-center justify-center transition-all duration-200 ${dragActive ? "border-blue-500 bg-blue-50" : "border-slate-300 bg-slate-50"}`}
                onDragEnter={handleDrag}
                onDragLeave={handleDrag}
                onDragOver={handleDrag}
                onDrop={handleDrop}
              >
                 {!previewUrl ? (
                   <>
                    <div className="p-4 bg-white rounded-full mb-4 shadow-sm">
                        <FileUp className="h-8 w-8 text-blue-500" />
                    </div>
                    <p className="text-lg font-medium text-slate-700">Drag & drop image here</p>
                    <p className="text-sm text-slate-500 mb-4">or click to browse</p>
                    <input
                      id="file-upload"
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleChange}
                      data-testid="file-upload-input"
                    />
                    <Button onClick={() => document.getElementById("file-upload").click()} variant="outline" data-testid="upload-trigger-btn">
                      Select File
                    </Button>
                   </>
                 ) : (
                   <div className="relative w-full h-full p-2">
                     <img 
                       src={previewUrl} 
                       alt="Preview" 
                       className="w-full h-full object-contain rounded-lg" 
                     />
                     <Button 
                        size="icon"
                        variant="destructive" 
                        className="absolute top-4 right-4 rounded-full shadow-lg"
                        onClick={() => {
                            setPreviewUrl(null);
                            setSelectedFile(null);
                            setResult(null);
                        }}
                     >
                        <RefreshCw className="h-4 w-4" />
                     </Button>
                   </div>
                 )}
              </div>

              <div className="mt-6">
                <Button 
                  className="w-full h-12 text-lg bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200" 
                  onClick={handleSubmit}
                  disabled={!selectedFile || isLoading}
                  data-testid="analyze-button"
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2">
                        <Activity className="h-5 w-5 animate-spin" /> Analyzing...
                    </div>
                  ) : "Analyze Image"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Right Column: Results */}
          <div className="space-y-6">
            <AnimatePresence>
            {result && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.5 }}
              >
                {/* Result Summary Card */}
                <Card className={`border-l-8 shadow-md mb-6 ${result.prediction === "Cancerous" ? "border-l-red-500" : "border-l-green-500"}`}>
                    <CardHeader>
                        <CardTitle className="flex items-center gap-3 text-2xl">
                            {result.prediction === "Cancerous" ? (
                                <AlertCircle className="h-8 w-8 text-red-500" />
                            ) : (
                                <CheckCircle2 className="h-8 w-8 text-green-500" />
                            )}
                            {result.prediction}
                        </CardTitle>
                        <CardDescription>
                            Confidence Score: <span className="font-bold text-slate-900">{(result.confidence * 100).toFixed(1)}%</span>
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                         <div className="space-y-2">
                             <div className="flex justify-between text-sm text-slate-600">
                                 <span>Confidence Level</span>
                                 <span>{(result.confidence * 100).toFixed(1)}%</span>
                             </div>
                             <Progress value={result.confidence * 100} className={`h-2 ${result.prediction === "Cancerous" ? "bg-red-100" : "bg-green-100"}`} indicatorClassName={result.prediction === "Cancerous" ? "bg-red-500" : "bg-green-500"} />
                         </div>
                         <div className="mt-6 bg-slate-50 p-4 rounded-lg text-sm text-slate-700 leading-relaxed border border-slate-100">
                            <strong>AI Analysis:</strong> {result.explanation}
                         </div>
                    </CardContent>
                </Card>

                {/* XAI Visualization Card */}
                <Card className="shadow-lg overflow-hidden">
                    <CardHeader className="bg-slate-900 text-white">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Activity className="h-5 w-5 text-blue-400" />
                            Explainable AI (XAI) Visualization
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-0">
                        <div className="grid grid-cols-2 h-64">
                            <div className="relative group border-r border-slate-100">
                                <img src={result.original_image} alt="Original" className="w-full h-full object-cover" />
                                <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-2 text-center backdrop-blur-sm">
                                    Original Input
                                </div>
                            </div>
                            <div className="relative group">
                                <img src={result.heatmap_image} alt="XAI Heatmap" className="w-full h-full object-cover" />
                                <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-xs p-2 text-center backdrop-blur-sm">
                                    Grad-CAM Heatmap
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>
              </motion.div>
            )}
            </AnimatePresence>
            
            {!result && !isLoading && (
                <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 min-h-[400px]">
                    <Activity className="h-16 w-16 mb-4 opacity-20" />
                    <p>Results will appear here after analysis</p>
                </div>
            )}
            
            {isLoading && (
                 <div className="h-full flex flex-col items-center justify-center text-blue-600 min-h-[400px]">
                    <div className="relative">
                        <div className="w-16 h-16 border-4 border-blue-200 border-t-blue-600 rounded-full animate-spin"></div>
                    </div>
                    <p className="mt-4 font-medium animate-pulse">Running CNN Inference...</p>
                    <p className="text-xs text-slate-400 mt-2">Generating Grad-CAM Heatmap</p>
                 </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
