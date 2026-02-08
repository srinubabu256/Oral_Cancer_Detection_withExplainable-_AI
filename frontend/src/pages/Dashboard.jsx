import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Upload, RefreshCw, AlertCircle, CheckCircle2, FileUp, Activity, Download, Eye, Layers, FileText, UserCircle, Camera, History, X } from "lucide-react";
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

  // History State
  const [historyRecords, setHistoryRecords] = useState([]);

  // Camera State
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const streamRef = useRef(null);

  // Patient State
  const [patient, setPatient] = useState({
    name: "",
    age: "",
    gender: "",
    history: "", // Smoking/Alcohol
    history: "", // Smoking/Alcohol
    symptoms: ""
  });

  // Model Selection State
  const [selectedModel, setSelectedModel] = useState("ProposedCNN");

  // Print Ref
  const componentRef = useRef();

  const handlePrint = useReactToPrint({
    contentRef: componentRef,
    documentTitle: `Oral_Cancer_Report_${patient.name || 'Patient'}`,
    onAfterPrint: () => toast.success("Report downloaded successfully!")
  });

  // Fetch History on Mount
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const res = await axios.get(`${process.env.REACT_APP_BACKEND_URL}/api/history`);
      setHistoryRecords(res.data);
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  // --- Camera Functions ---
  const startCamera = async () => {
    setIsCameraOpen(true);
    setPreviewUrl(null);
    setSelectedFile(null);
    setResult(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        streamRef.current = stream;
      }
    } catch (err) {
      toast.error("Could not access camera");
      setIsCameraOpen(false);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const captureImage = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;

      const context = canvas.getContext('2d');
      context.drawImage(video, 0, 0, canvas.width, canvas.height);

      canvas.toBlob((blob) => {
        const file = new File([blob], "camera_capture.jpg", { type: "image/jpeg" });
        setSelectedFile(file);
        setPreviewUrl(URL.createObjectURL(file));
        stopCamera();
      }, 'image/jpeg');
    }
  };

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

    // Basic validation
    if (!patient.age || !patient.gender) {
      toast.warning("Please fill in basic patient details (Age/Gender) for better accuracy.");
    }

    setIsLoading(true);
    const formData = new FormData();
    formData.append("file", selectedFile);
    formData.append("name", patient.name || "Anonymous");
    formData.append("age", patient.age || "30");
    formData.append("gender", patient.gender || "Unknown");
    formData.append("history", patient.history || "None");
    formData.append("symptoms", patient.symptoms || "None");
    formData.append("model_choice", selectedModel);

    try {
      const response = await axios.post(`${process.env.REACT_APP_BACKEND_URL}/api/predict`, formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setResult(response.data);
      toast.success("Analysis complete!");
      fetchHistory(); // Refresh history
    } catch (error) {
      console.error("Error uploading file:", error);
      toast.error("Failed to analyze image. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-6 md:p-12 font-sans text-slate-900">
      <div className="max-w-7xl mx-auto">
        <header className="mb-10 flex items-center justify-between no-print">
          <div>
            <h1 className="text-3xl font-bold text-slate-900 flex items-center gap-3">
              <Activity className="h-8 w-8 text-blue-600" /> OralScope AI Dashboard
            </h1>
            <p className="text-slate-500 mt-1">Advanced AI-Powered Oral Cancer Screening & Diagnostics System</p>
          </div>
          <Button variant="outline" onClick={() => window.location.href = '/'}>
            Back to Home
          </Button>
        </header>

        <div className="grid lg:grid-cols-12 gap-8 no-print">

          {/* Left Column: Patient Form & Upload (4 cols) */}
          <div className="lg:col-span-5 space-y-6">

            {/* Step 1: Patient Details */}
            <Card className="border-none shadow-md bg-white">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <UserCircle className="h-5 w-5 text-blue-500" /> Patient Screening Form
                </CardTitle>
                <CardDescription>Enter patient metadata to improve AI accuracy.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="age">Age</Label>
                    <Input
                      id="age" type="number" placeholder="e.g. 45"
                      value={patient.age} onChange={(e) => setPatient({ ...patient, age: e.target.value })}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="gender">Gender</Label>
                    <Select onValueChange={(val) => setPatient({ ...patient, gender: val })}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="history">Risk Factors / Habits</Label>
                  <Input
                    id="history" placeholder="Smoking, Alcohol, Betel Nut..."
                    value={patient.history} onChange={(e) => setPatient({ ...patient, history: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="symptoms">Reported Symptoms</Label>
                  <Textarea
                    id="symptoms" placeholder="Pain, Bleeding, Loosening teeth..." className="h-20"
                    value={patient.symptoms} onChange={(e) => setPatient({ ...patient, symptoms: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Step 2: Upload */}
            <Card className="bg-white border-none shadow-md h-fit">
              <CardHeader className="pb-3 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <FileUp className="h-5 w-5 text-blue-500" /> Image Acquisition
                  </CardTitle>
                  <CardDescription>Upload or capture intraoral image.</CardDescription>
                </div>
                {!isCameraOpen && !previewUrl && (
                  <Button variant="outline" size="sm" className="gap-2" onClick={startCamera}>
                    <Camera className="h-4 w-4" /> Use Camera
                  </Button>
                )}
              </CardHeader>
              <CardContent>
                <div className="mb-4">
                  <Label htmlFor="model-select" className="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1.5 block">AI Model Architecture</Label>
                  <Select value={selectedModel} onValueChange={setSelectedModel}>
                    <SelectTrigger id="model-select" className="w-full">
                      <SelectValue placeholder="Select Model" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ProposedCNN">Proposed Custom CNN (Recommended)</SelectItem>
                      <SelectItem value="EfficientNetB0">EfficientNetB0 (Balanced)</SelectItem>
                      <SelectItem value="ResNet152V2">ResNet152V2 (High Accuracy)</SelectItem>
                      <SelectItem value="MobileNet">MobileNet (Fast)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Visual Content Area */}
                <div
                  className={`relative border-2 border-dashed rounded-xl h-64 flex flex-col items-center justify-center transition-all duration-200 overflow-hidden ${dragActive ? "border-blue-500 bg-blue-50" : "border-slate-300 bg-slate-50"}`}
                  onDragEnter={handleDrag}
                  onDragLeave={handleDrag}
                  onDragOver={handleDrag}
                  onDrop={handleDrop}
                >
                  {isCameraOpen ? (
                    <div className="w-full h-full relative bg-black">
                      <video ref={videoRef} autoPlay className="w-full h-full object-cover" />
                      <canvas ref={canvasRef} className="hidden" />
                      <div className="absolute bottom-4 left-0 w-full flex justify-center gap-4">
                        <Button onClick={captureImage} className="bg-white text-black hover:bg-slate-200 rounded-full">Capture</Button>
                        <Button onClick={stopCamera} variant="destructive" size="icon" className="rounded-full"><X className="h-4 w-4" /></Button>
                      </div>
                    </div>
                  ) : !previewUrl ? (
                    <>
                      <div className="p-3 bg-white rounded-full mb-3 shadow-sm">
                        <FileUp className="h-6 w-6 text-blue-500" />
                      </div>
                      <p className="text-sm font-medium text-slate-700">Drag & drop or use camera</p>
                      <input id="file-upload" type="file" className="hidden" accept="image/*" onChange={handleChange} />
                      <Button onClick={() => document.getElementById("file-upload").click()} variant="ghost" size="sm" className="mt-2 underline">
                        Browse Files
                      </Button>
                    </>
                  ) : (
                    <div className="relative w-full h-full p-2 group">
                      <img src={previewUrl} alt="Preview" className="w-full h-full object-contain rounded-lg" />
                      <div className="absolute inset-0 bg-black/40 hidden group-hover:flex items-center justify-center rounded-lg transition-all gap-2">
                        <Button
                          size="sm" variant="destructive"
                          onClick={() => { setPreviewUrl(null); setSelectedFile(null); setResult(null); }}
                        >
                          Remove
                        </Button>
                      </div>
                    </div>
                  )}
                </div>

                <div className="mt-6">
                  <Button
                    className="w-full h-12 text-lg bg-blue-600 hover:bg-blue-700 shadow-md shadow-blue-200 transition-all hover:scale-[1.02]"
                    onClick={handleSubmit} disabled={!selectedFile || isLoading || isCameraOpen}
                  >
                    {isLoading ? (
                      <div className="flex items-center gap-2"><Activity className="h-5 w-5 animate-spin" /> Processing with AI...</div>
                    ) : (
                      <div className="flex items-center gap-2">Run Diagnostics <CheckCircle2 className="h-5 w-5" /></div>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Step 3: Recent History (New Feature) */}
            <Card className="border-none shadow-sm bg-slate-50/50">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-semibold flex items-center gap-2 text-slate-500 uppercase tracking-wider">
                  <History className="h-4 w-4" /> Recent Cases
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {historyRecords.length === 0 ? (
                  <p className="text-sm text-slate-400 italic">No recent history.</p>
                ) : (
                  historyRecords.map((rec) => (
                    <div key={rec._id} className="bg-white p-3 rounded border flex justify-between items-center text-sm shadow-sm">
                      <div>
                        <p className="font-semibold text-slate-800">{rec.prediction}</p>
                        <p className="text-xs text-slate-500">{new Date(rec.timestamp).toLocaleDateString()} • {rec.patient_age}yrs</p>
                      </div>
                      <div className={`text-xs font-bold px-2 py-1 rounded ${rec.prediction === 'Suspicious' ? 'bg-red-100 text-red-700' : 'bg-green-100 text-green-700'}`}>
                        {rec.severity}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>

          </div>

          {/* Right Column: Results - Interactive View (8 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <AnimatePresence>
              {result && (
                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.5 }}>

                  {/* Top Bar: Status & Action */}
                  <div className="flex items-center justify-between mb-4 bg-white p-4 rounded-lg shadow-sm border">
                    <div>
                      <h3 className="text-sm text-slate-500 font-medium uppercase tracking-wider">AI Classification</h3>
                      <div className={`text-2xl font-bold flex items-center gap-2 ${result.prediction === "Suspicious" ? "text-red-600" : "text-green-600"}`}>
                        {result.prediction === "Suspicious" ? <AlertCircle className="h-6 w-6" /> : <CheckCircle2 className="h-6 w-6" />}
                        {result.prediction}
                      </div>
                    </div>
                    <Button onClick={handlePrint} className="gap-2 bg-slate-900 text-white hover:bg-slate-800">
                      <Download className="h-4 w-4" /> Download Full Report
                    </Button>
                  </div>

                  {/* Main Analysis Card */}
                  <div className="grid md:grid-cols-2 gap-6 mb-6">
                    {/* Interactive Visualization */}
                    <Card className="shadow-lg overflow-hidden border-0 ring-1 ring-slate-200">
                      <CardHeader className="bg-slate-50 py-3 border-b flex flex-row items-center justify-between">
                        <CardTitle className="text-sm font-semibold text-slate-700 flex items-center gap-2">
                          <Layers className="h-4 w-4 text-blue-500" /> Explainable AI (Grad-CAM)
                        </CardTitle>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-slate-500">{showHeatmap ? "Heatmap On" : "Original"}</span>
                          <div
                            className={`w-10 h-5 rounded-full p-1 cursor-pointer transition-colors ${showHeatmap ? 'bg-blue-600' : 'bg-slate-300'}`}
                            onClick={() => setShowHeatmap(!showHeatmap)}
                          >
                            <div className={`w-3 h-3 bg-white rounded-full shadow-sm transform transition-transform ${showHeatmap ? 'translate-x-5' : 'translate-x-0'}`} />
                          </div>
                        </div>
                      </CardHeader>
                      <CardContent className="p-0 relative h-[300px] bg-black group">
                        <img
                          src={result.original_image} alt="Original"
                          className="absolute inset-0 w-full h-full object-contain"
                        />
                        <img
                          src={result.heatmap_image} alt="Heatmap"
                          className={`absolute inset-0 w-full h-full object-contain transition-opacity duration-300 ${showHeatmap ? 'opacity-90' : 'opacity-0'}`}
                        />
                        <div className="absolute bottom-2 left-2 bg-black/60 text-white text-[10px] px-2 py-1 rounded backdrop-blur-sm">
                          EfficientNetB0 Activation Map
                        </div>
                      </CardContent>
                    </Card>

                    {/* Metrics */}
                    <Card className="shadow-sm border-0 ring-1 ring-slate-200 h-full">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg">Detailed Metrics</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6 pt-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm font-medium text-slate-700">
                            <span>Confidence Score</span>
                            <span className="text-blue-600">{(result.confidence * 100).toFixed(1)}%</span>
                          </div>
                          <Progress value={result.confidence * 100} className="h-2.5" indicatorClassName="bg-blue-600" />
                        </div>

                        <div className="space-y-2">
                          <div className="flex justify-between text-sm font-medium text-slate-700">
                            <span>Tissue Damage Risk</span>
                            <span className={result.damage_score > 50 ? "text-red-600" : "text-orange-500"}>{result.damage_score}%</span>
                          </div>
                          <Progress value={result.damage_score} className="h-2.5 bg-slate-100" indicatorClassName={result.damage_score > 50 ? "bg-red-500" : "bg-orange-500"} />
                        </div>

                        <div className="pt-4 space-y-3">
                          <div className="flex justify-between items-center py-2 border-b border-slate-100">
                            <span className="text-sm text-slate-500">Severity</span>
                            <span className="font-semibold text-slate-900">{result.severity}</span>
                          </div>
                          <div className="flex justify-between items-center py-2 border-b border-slate-100">
                            <span className="text-sm text-slate-500">Location</span>
                            <span className="font-semibold text-slate-900">{result.location}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  {/* Recommendation Card */}
                  <Card className="bg-blue-50/50 border-blue-100">
                    <CardContent className="p-6">
                      <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                        <FileText className="h-4 w-4" /> Clinical Recommendation
                      </h3>
                      <p className="text-blue-800 text-sm leading-relaxed">
                        {result.recommendation}
                      </p>
                    </CardContent>
                  </Card>

                </motion.div>
              )}
            </AnimatePresence>

            {!result && !isLoading && (
              <div className="h-full flex flex-col items-center justify-center text-slate-400 border-2 border-dashed border-slate-200 rounded-xl bg-slate-50/50 min-h-[500px]">
                <Activity className="h-16 w-16 mb-4 opacity-10" />
                <p className="text-lg font-medium text-slate-500">Awaiting Analysis</p>
                <p className="text-sm text-slate-400 mt-1 max-w-xs text-center">Complete the patient form and upload an image to start the diagnostic screening.</p>
              </div>
            )}

            {isLoading && (
              <div className="h-full flex flex-col items-center justify-center text-blue-600 min-h-[500px]">
                {/* Modern Loader */}
                <div className="relative w-24 h-24">
                  <div className="absolute inset-0 border-4 border-slate-200 rounded-full"></div>
                  <div className="absolute inset-0 border-4 border-blue-600 rounded-full border-t-transparent animate-spin"></div>
                  <Activity className="absolute inset-0 m-auto h-8 w-8 text-blue-600 animate-pulse" />
                </div>
                <p className="mt-6 text-xl font-medium animate-pulse text-slate-700">Analyzing Tissue Patterns...</p>
                <div className="mt-4 space-y-1 text-center">
                  <p className="text-xs text-slate-400">Step 1: Pre-processing & Normalization... Done</p>
                  <p className="text-xs text-slate-400 animate-pulse delay-75">Step 2: {selectedModel} Feature Extraction... Running</p>
                  <p className="text-xs text-slate-400 animate-pulse delay-150">Step 3: Generating Explainable Heatmaps...</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* -------------------- PRINTABLE REPORT TEMPLATE (ENHANCED) -------------------- */}
      <div className="hidden">
        <div ref={componentRef} className="p-12 max-w-[850px] mx-auto bg-white text-slate-900 font-serif relative">
          {result && (
            <div className="space-y-8 relative z-10">

              {/* Header */}
              <div className="border-b-2 border-blue-900 pb-6 flex justify-between items-center">
                <div className="flex items-center gap-4">
                  <div className="h-16 w-16 bg-blue-900 text-white flex items-center justify-center rounded-lg text-2xl font-bold">OS</div>
                  <div>
                    <h1 className="text-3xl font-bold text-slate-900 tracking-tight">OralScope AI</h1>
                    <p className="text-sm text-slate-500 font-sans uppercase tracking-widest mt-1">Diagnostic Report</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-400 uppercase">Report ID</p>
                  <p className="font-mono font-bold text-lg">{Math.random().toString(36).substr(2, 9).toUpperCase()}</p>
                  <p className="text-xs text-slate-400 mt-2 uppercase">Date</p>
                  <p className="font-medium">{new Date().toLocaleDateString()}</p>
                </div>
              </div>

              {/* Patient Profile Section */}
              <div className="grid grid-cols-2 gap-8 border-b border-slate-200 pb-8">
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase mb-3">Patient Information</h3>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Age / Gender</span>
                      <span className="font-semibold">{patient.age || 'N/A'} / {patient.gender || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Risk Factors</span>
                      <span className="font-semibold">{patient.history || 'None Reported'}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-slate-100">
                      <span className="text-slate-500">Symptoms</span>
                      <span className="font-semibold">{patient.symptoms || 'None Reported'}</span>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="text-xs font-bold text-slate-400 uppercase mb-3">Diagnostic Summary</h3>
                  <div className="bg-slate-50 p-4 rounded border border-slate-100">
                    <p className="text-xs text-slate-500 uppercase mb-1">AI Prediction</p>
                    <p className={`text-2xl font-bold ${result.prediction === "Suspicious" ? "text-red-700" : "text-green-700"}`}>
                      {result.prediction.toUpperCase()}
                    </p>
                    <div className="mt-2 flex items-center gap-3 text-sm">
                      <span className="bg-white px-2 py-1 rounded border shadow-sm">Conf: {(result.confidence * 100).toFixed(1)}%</span>
                      <span className="bg-white px-2 py-1 rounded border shadow-sm">Risk Score: {result.damage_score}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Findings */}
              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-3 border-l-4 border-blue-600 pl-3">Clinical Findings</h2>
                <div className="bg-white text-slate-700 text-sm leading-relaxed text-justify space-y-2">
                  <p>{result.explanation}</p>
                  <p className="font-medium mt-2">Detected Location: {result.location}</p>
                </div>

                <div className="mt-6 grid grid-cols-4 gap-4">
                  {Object.entries(result.details).map(([key, value]) => (
                    <div key={key} className="bg-slate-50 border border-slate-200 p-3 rounded text-center">
                      <p className="text-[10px] text-slate-500 uppercase tracking-wide mb-1 opacity-70">{key}</p>
                      <p className="font-bold text-slate-800 text-sm">{value}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Visual Evidence with Watermark */}
              <div>
                <h2 className="text-lg font-bold text-slate-900 mb-4 border-l-4 border-blue-600 pl-3">Visual Analysis (XAI)</h2>
                <div className="flex gap-4 h-56">
                  <div className="flex-1 border-2 border-slate-100 rounded-lg overflow-hidden relative bg-slate-50">
                    <img src={result.original_image} className="w-full h-full object-contain" alt="Original" />
                    <div className="absolute bottom-0 left-0 w-full bg-slate-900/10 backdrop-blur-sm p-1 text-center text-xs font-medium">Original Specimen</div>
                  </div>
                  <div className="flex-1 border-2 border-slate-100 rounded-lg overflow-hidden relative bg-slate-50">
                    <img src={result.heatmap_image} className="w-full h-full object-contain" alt="Heatmap" />
                    <div className="absolute bottom-0 left-0 w-full bg-red-900/10 backdrop-blur-sm p-1 text-center text-xs font-medium text-red-900">Lesion Heatmap</div>
                  </div>
                </div>
              </div>

              {/* Recommendation */}
              <div className="mt-6 border-2 border-dashed border-slate-300 p-4 rounded-lg bg-orange-50/30">
                <h3 className="font-bold text-slate-900 mb-1 uppercase text-xs tracking-wider">AI Recommendation</h3>
                <p className="text-slate-800 text-sm italic">"{result.recommendation}"</p>
              </div>

              {/* Signoff / Stamp Simulation */}
              <div className="pt-12 flex justify-between items-end">
                <div className="text-xs text-slate-400">
                  <p>Generated by OralScope AI v2.1</p>
                  <p>Technically validated for academic demonstration.</p>
                </div>
                <div className="text-center opacity-80">
                  {/* Simulated Stamp */}
                  <div className="border-4 border-blue-900/20 text-blue-900/40 font-bold p-2 px-6 rotate-[-10deg] rounded-sm text-xl uppercase tracking-widest stamp-font">
                    AI ANALYZED
                  </div>
                </div>
              </div>

              {/* Disclaimer Footer */}
              <div className="absolute bottom-[-40px] left-0 w-full text-center text-[10px] text-slate-300">
                CONFIDENTIAL MEDICAL RECORD - DO NOT DISTRIBUTE WITHOUT AUTHORIZATION
              </div>

            </div>
          )}
        </div>
      </div>
    </div>
  );
}
