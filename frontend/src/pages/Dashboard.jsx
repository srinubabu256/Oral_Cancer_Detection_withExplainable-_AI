
import React, { useState, useRef } from 'react';
import axios from 'axios';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Upload, RefreshCw, AlertCircle, CheckCircle2, FileUp, Activity, Download, Eye, Layers } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";
import { useReactToPrint } from 'react-to-print';

export default function Dashboard() {
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(true);

  // Print Ref
  const componentRef = useRef();
  
  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: "Oral_Cancer_Detection_Report",
    onAfterPrint: () => toast.success("Report downloaded successfully!")
  });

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
    setResult(null); 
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
        <header className="mb-10 flex items-center justify-between no-print">
            <div>
              <h1 className="text-3xl font-bold text-slate-900">Diagnosis Dashboard</h1>
              <p className="text-slate-500">Upload oral cavity images for automated cancer screening.</p>
            </div>
            <Button variant="outline" onClick={() => window.location.href = '/'}>
                Back to Home
            </Button>
        </header>

        <div className="grid lg:grid-cols-2 gap-8 no-print">
          {/* Left Column: Upload */}
          <Card className="bg-white border-none shadow-lg h-fit">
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
                    <input id="file-upload" type="file" className="hidden" accept="image/*" onChange={handleChange} />
                    <Button onClick={() => document.getElementById("file-upload").click()} variant="outline">
                      Select File
                    </Button>
                   </>
                 ) : (
                   <div className="relative w-full h-full p-2">
                     <img src={previewUrl} alt="Preview" className="w-full h-full object-contain rounded-lg" />
                     <Button 
                        size="icon" variant="destructive" 
                        className="absolute top-4 right-4 rounded-full shadow-lg"
                        onClick={() => { setPreviewUrl(null); setSelectedFile(null); setResult(null); }}
                     >
                        <RefreshCw className="h-4 w-4" />
                     </Button>
                   </div>
                 )}
              </div>

              <div className="mt-6">
                <Button 
                  className="w-full h-12 text-lg bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200" 
                  onClick={handleSubmit} disabled={!selectedFile || isLoading}
                >
                  {isLoading ? (
                    <div className="flex items-center gap-2"><Activity className="h-5 w-5 animate-spin" /> Analyzing...</div>
                  ) : "Analyze Image"}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Right Column: Results - Interactive View */}
          <div className="space-y-6">
            <AnimatePresence>
            {result && (
              <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>
                
                {/* Result Status */}
                <Card className={`border-l-8 shadow-md mb-6 ${result.prediction === "Cancerous" ? "border-l-red-500" : "border-l-green-500"}`}>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between text-2xl">
                            <div className="flex items-center gap-3">
                                {result.prediction === "Cancerous" ? <AlertCircle className="h-8 w-8 text-red-500" /> : <CheckCircle2 className="h-8 w-8 text-green-500" />}
                                {result.prediction}
                            </div>
                            <Button onClick={handlePrint} variant="outline" className="gap-2 text-sm">
                                <Download className="h-4 w-4" /> Download Report
                            </Button>
                        </CardTitle>
                        <CardDescription>
                             Severity: <span className="font-semibold text-slate-900">{result.severity}</span>
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                         <div className="space-y-2 mb-4">
                             <div className="flex justify-between text-sm text-slate-600">
                                 <span>Confidence Score</span>
                                 <span>{(result.confidence * 100).toFixed(1)}%</span>
                             </div>
                             <Progress value={result.confidence * 100} className={`h-2 ${result.prediction === "Cancerous" ? "bg-red-100" : "bg-green-100"}`} indicatorClassName={result.prediction === "Cancerous" ? "bg-red-500" : "bg-green-500"} />
                         </div>
                         <div className="bg-slate-50 p-4 rounded-lg text-sm text-slate-700 leading-relaxed border border-slate-100">
                            <strong>Recommendation:</strong> {result.recommendation}
                         </div>
                    </CardContent>
                </Card>

                {/* Interactive Visualization */}
                <Card className="shadow-lg overflow-hidden">
                    <CardHeader className="bg-slate-900 text-white py-3 flex flex-row items-center justify-between">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Activity className="h-5 w-5 text-blue-400" /> XAI Heatmap Analysis
                        </CardTitle>
                        <Button 
                            variant="ghost" size="sm" className="text-white hover:text-white hover:bg-slate-800 gap-2"
                            onClick={() => setShowHeatmap(!showHeatmap)}
                        >
                            {showHeatmap ? <Eye className="h-4 w-4" /> : <Layers className="h-4 w-4" />}
                            {showHeatmap ? "View Original" : "View Heatmap"}
                        </Button>
                    </CardHeader>
                    <CardContent className="p-0 relative h-80 bg-black">
                        <img 
                            src={result.original_image} alt="Original" 
                            className="absolute inset-0 w-full h-full object-contain transition-opacity duration-300"
                        />
                        <img 
                            src={result.heatmap_image} alt="Heatmap" 
                            className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-300 ${showHeatmap ? 'opacity-100' : 'opacity-0'}`}
                        />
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
                    <p className="mt-4 font-medium animate-pulse">Processing Image Layers...</p>
                    <p className="text-xs text-slate-400 mt-2">Running Gradient-weighted Class Activation Mapping (Grad-CAM)</p>
                 </div>
            )}
          </div>
        </div>
      </div>

      {/* HIDDEN PRINTABLE REPORT TEMPLATE */}
      <div className="hidden">
        <div ref={componentRef} className="p-12 max-w-[800px] mx-auto bg-white text-slate-900">
            {result && (
                <div className="space-y-8">
                    {/* Header */}
                    <div className="border-b pb-6 flex justify-between items-end">
                        <div>
                            <h1 className="text-3xl font-bold text-blue-900">Medical Diagnosis Report</h1>
                            <p className="text-sm text-slate-500 mt-1">Generated by OncoDetect AI System</p>
                        </div>
                        <div className="text-right">
                            <p className="text-sm font-semibold">Date: {new Date().toLocaleDateString()}</p>
                            <p className="text-sm text-slate-500">ID: {Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                        </div>
                    </div>

                    {/* Patient / Image Info */}
                    <div className="bg-slate-50 p-6 rounded-lg border border-slate-100">
                        <h2 className="text-lg font-semibold mb-4 text-slate-800 border-b pb-2">Analysis Summary</h2>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <p className="text-sm text-slate-500">Prediction</p>
                                <p className={`text-xl font-bold ${result.prediction === "Cancerous" ? "text-red-600" : "text-green-600"}`}>{result.prediction}</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Confidence</p>
                                <p className="text-xl font-bold">{(result.confidence * 100).toFixed(2)}%</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Severity Stage</p>
                                <p className="text-base font-medium">{result.severity}</p>
                            </div>
                            <div>
                                <p className="text-sm text-slate-500">Detected Location</p>
                                <p className="text-base font-medium">{result.location}</p>
                            </div>
                        </div>
                    </div>

                    {/* Detailed Findings */}
                    <div>
                        <h2 className="text-lg font-semibold mb-3 text-slate-800">Detailed Findings</h2>
                        <p className="text-slate-700 leading-relaxed text-justify">{result.explanation}</p>
                        
                        <div className="mt-4 grid grid-cols-3 gap-4">
                            {Object.entries(result.details).map(([key, value]) => (
                                <div key={key} className="bg-white border p-3 rounded">
                                    <p className="text-xs text-slate-500 uppercase">{key}</p>
                                    <p className="font-medium text-slate-800">{value}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Visuals */}
                    <div>
                        <h2 className="text-lg font-semibold mb-4 text-slate-800">XAI Visual Evidence</h2>
                        <div className="flex gap-4 h-64">
                            <div className="flex-1 border rounded-lg overflow-hidden relative">
                                <img src={result.original_image} className="w-full h-full object-cover" alt="Original" />
                                <span className="absolute bottom-0 left-0 bg-black/50 text-white text-xs px-2 py-1">Original</span>
                            </div>
                            <div className="flex-1 border rounded-lg overflow-hidden relative">
                                <img src={result.heatmap_image} className="w-full h-full object-cover" alt="Heatmap" />
                                <span className="absolute bottom-0 left-0 bg-black/50 text-white text-xs px-2 py-1">Grad-CAM Heatmap</span>
                            </div>
                        </div>
                    </div>

                    {/* Recommendation */}
                    <div className="bg-blue-50 border border-blue-100 p-4 rounded-lg">
                        <h3 className="font-semibold text-blue-900 mb-1">Clinical Recommendation</h3>
                        <p className="text-blue-800 text-sm">{result.recommendation}</p>
                    </div>

                    {/* Footer */}
                    <div className="border-t pt-6 text-center text-xs text-slate-400 mt-12">
                        <p>This report is generated by an AI support system and should not be treated as a final medical diagnosis. Please consult a specialist.</p>
                        <p className="mt-1">OncoDetect AI v1.0.0 • Academic Research Project</p>
                    </div>
                </div>
            )}
        </div>
      </div>
    </div>
  );
}
