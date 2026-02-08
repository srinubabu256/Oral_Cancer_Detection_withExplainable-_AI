
import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Code, FileText, Download, Box, Eye } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { toast } from "sonner";

const MODEL_CODE = `import tensorflow as tf
from tensorflow.keras import layers, models

def build_proposed_cnn_model(input_shape=(224, 224, 3)):
    """
    Proposed Custom CNN Architecture for Oral Cancer Detection.
    Designed to extract hierarchical features from oral cavity images.
    """
    model = models.Sequential()

    # --- Block 1: Low-Level Feature Extraction ---
    # Captures edges, colors, and basic textures
    model.add(layers.Conv2D(32, (3, 3), padding='same', activation='relu', input_shape=input_shape))
    model.add(layers.Conv2D(32, (3, 3), padding='same', activation='relu'))
    model.add(layers.MaxPooling2D(pool_size=(2, 2)))
    model.add(layers.BatchNormalization())

    # --- Block 2: Mid-Level Feature Extraction ---
    # Captures lesions, spots, and shape irregularities
    model.add(layers.Conv2D(64, (3, 3), padding='same', activation='relu'))
    model.add(layers.Conv2D(64, (3, 3), padding='same', activation='relu'))
    model.add(layers.MaxPooling2D(pool_size=(2, 2)))
    model.add(layers.BatchNormalization())
    model.add(layers.Dropout(0.25))

    # --- Block 3: High-Level Feature Extraction ---
    # Captures complex tissue patterns and anomalies
    model.add(layers.Conv2D(128, (3, 3), padding='same', activation='relu'))
    model.add(layers.Conv2D(128, (3, 3), padding='same', activation='relu'))
    model.add(layers.MaxPooling2D(pool_size=(2, 2)))
    model.add(layers.BatchNormalization())
    model.add(layers.Dropout(0.25))

    # --- Classification Head ---
    model.add(layers.Flatten())
    model.add(layers.Dense(512, activation='relu'))
    model.add(layers.BatchNormalization())
    model.add(layers.Dropout(0.5))
    
    # Output Layer (Binary Classification)
    model.add(layers.Dense(1, activation='sigmoid'))
    
    return model
`;

export default function ModelArchitecture() {
    const navigate = useNavigate();
    const [viewMode, setViewMode] = React.useState('visual'); // 'visual' | 'code'

    const handleDownloadModel = async () => {
        try {
            const response = await fetch(`${process.env.REACT_APP_BACKEND_URL}/api/download-model`);
            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = 'cnn_model_architecture.py';
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                toast.success("Model file downloaded successfully!");
            } else {
                toast.error("Failed to download model.");
            }
        } catch (e) {
            toast.error("Error downloading model.");
        }
    };

    return (
        <div className="min-h-screen bg-slate-50 p-6 md:p-12">
            <div className="max-w-4xl mx-auto">
                <div className="mb-8 flex items-center justify-between flex-wrap gap-4">
                    <Button variant="ghost" onClick={() => navigate('/')} className="gap-2">
                        <ArrowLeft className="h-4 w-4" /> Back to Home
                    </Button>
                    <div className="flex gap-2">
                        <Button
                            variant="outline"
                            className={`${viewMode === 'visual' ? 'bg-blue-50 border-blue-200 text-blue-700' : ''}`}
                            onClick={() => setViewMode(viewMode === 'visual' ? 'code' : 'visual')}
                        >
                            {viewMode === 'visual' ? <Code className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
                            {viewMode === 'visual' ? "View Source Code" : "View Visual Diagram"}
                        </Button>
                        <Button variant="outline" onClick={() => window.print()}>
                            <FileText className="h-4 w-4 mr-2" /> Print Page
                        </Button>
                        <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleDownloadModel}>
                            <Download className="h-4 w-4 mr-2" /> Download Model Code (.py)
                        </Button>
                    </div>
                </div>

                <Card className="shadow-lg overflow-hidden border-0">
                    <CardHeader className="bg-slate-900 text-white">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                {viewMode === 'visual' ? <Box className="h-6 w-6 text-blue-400" /> : <Code className="h-6 w-6 text-blue-400" />}
                                <div>
                                    <CardTitle className="text-xl">Proposed CNN Architecture</CardTitle>
                                    <p className="text-slate-400 text-sm font-normal">Step 6: Model Design Specification</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2 text-xs bg-slate-800 px-3 py-1 rounded-full">
                                <span className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></span>
                                <span className="text-slate-300">Ready for Training</span>
                            </div>
                        </div>
                    </CardHeader>

                    {/* Content Area - Toggles between Visual and Code */}
                    <CardContent className={`p-0 ${viewMode === 'code' ? 'bg-[#1e1e1e]' : 'bg-white'}`}>
                        {viewMode === 'code' ? (
                            <div className="p-6 overflow-x-auto">
                                <pre className="text-sm font-mono text-green-400 leading-relaxed">
                                    {MODEL_CODE}
                                </pre>
                            </div>
                        ) : (
                            /* Visual Architecture Diagram */
                            <div className="p-12 bg-slate-50/50 flex flex-col items-center space-y-2 w-full">

                                {/* Input Layer */}
                                <div className="relative group animate-in fade-in zoom-in duration-500">
                                    <div className="w-48 h-28 bg-white border-2 border-slate-300 rounded-xl flex flex-col items-center justify-center shadow-lg hover:shadow-xl transition-shadow relative z-10">
                                        <div className="w-12 h-12 bg-slate-100 rounded-lg mb-2 flex items-center justify-center">
                                            <span className="text-xs font-mono text-slate-400">IMG</span>
                                        </div>
                                        <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">Input Layer</p>
                                        <p className="font-mono text-xs font-semibold text-slate-700 mt-1">224 x 224 x 3 (RGB)</p>
                                    </div>
                                    <div className="absolute -bottom-8 left-1/2 w-0.5 h-8 bg-slate-300 -translate-x-1/2">
                                        <span className="absolute bottom-0 left-1/2 -translate-x-1/2 translate-y-1/2 text-slate-300">▼</span>
                                    </div>
                                </div>

                                {/* Conv Blocks Pipeline */}
                                <div className="space-y-2 w-full max-w-md pt-6">
                                    {[
                                        { title: "Conv Block 1", subtitle: "Low-Level Features", desc: "32 Filters (3x3)", color: "border-blue-500 bg-blue-50 text-blue-900 shadow-blue-100" },
                                        { title: "Conv Block 2", subtitle: "Mid-Level Features", desc: "64 Filters (3x3) + Dropout", color: "border-indigo-500 bg-indigo-50 text-indigo-900 shadow-indigo-100" },
                                        { title: "Conv Block 3", subtitle: "High-Level Features", desc: "128 Filters (3x3) + Dropout", color: "border-purple-500 bg-purple-50 text-purple-900 shadow-purple-100" },
                                    ].map((layer, i) => (
                                        <div key={i} className="relative group flex flex-col items-center animate-in slide-in-from-bottom-4 duration-500" style={{ animationDelay: `${(i + 1) * 150}ms` }}>
                                            <div className={`w-full py-4 px-6 border bg-opacity-90 backdrop-blur-sm rounded-xl flex items-center justify-between shadow-md ${layer.color} z-10 relative hover:scale-[1.02] transition-transform`}>
                                                <div>
                                                    <p className="font-bold text-sm">{layer.title}</p>
                                                    <p className="text-[10px] uppercase tracking-wide opacity-70">{layer.subtitle}</p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xs font-mono font-semibold">{layer.desc}</p>
                                                    <p className="text-[10px] mt-0.5 opacity-60">ReLU • Norm • MaxPool</p>
                                                </div>
                                            </div>
                                            <div className="h-6 w-0.5 bg-slate-300 relative">
                                                <span className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 text-[8px] text-slate-400">▼</span>
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                {/* Flatten */}
                                <div className="relative w-full max-w-xs flex flex-col items-center animate-in slide-in-from-bottom-4 duration-500 delay-500">
                                    <div className="w-full py-2 border-2 border-dashed border-slate-300 bg-slate-100 rounded-lg flex items-center justify-center shadow-inner z-10">
                                        <span className="text-xs font-mono font-bold text-slate-500">Flatten Vector</span>
                                    </div>
                                    <div className="h-6 w-0.5 bg-slate-300 relative">
                                        <span className="absolute bottom-[-4px] left-1/2 -translate-x-1/2 text-[8px] text-slate-400">▼</span>
                                    </div>
                                </div>

                                {/* Dense */}
                                <div className="relative w-full max-w-xs flex flex-col items-center animate-in slide-in-from-bottom-4 duration-500 delay-600">
                                    <div className="w-full py-3 border-2 border-orange-400 bg-orange-50 rounded-xl flex flex-col items-center justify-center shadow-lg shadow-orange-100 relative z-10">
                                        <p className="font-bold text-sm text-orange-900">Dense Classification Layer</p>
                                        <p className="text-xs text-orange-700">512 Neurons • Dropout 0.5</p>
                                    </div>
                                    <div className="h-8 w-0.5 bg-gradient-to-b from-orange-400 to-green-500 relative"></div>
                                </div>

                                {/* Output */}
                                <div className="w-48 h-28 bg-gradient-to-br from-green-50 to-green-100 border-2 border-green-500 rounded-2xl flex flex-col items-center justify-center shadow-xl shadow-green-200 animate-in zoom-in duration-500 delay-700">
                                    <div className="text-center text-green-900">
                                        <p className="text-[10px] uppercase font-bold tracking-widest text-green-600 mb-1">Final Output</p>
                                        <div className="text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-green-600 to-emerald-600">
                                            SIGMOID
                                        </div>
                                        <p className="text-xs font-medium mt-1 bg-white/50 px-2 py-0.5 rounded-full border border-green-200">Probability (0 - 1)</p>
                                    </div>
                                </div>

                            </div>
                        )}
                    </CardContent>
                    <div className="p-6 bg-slate-50 border-t">
                        <h3 className="font-semibold mb-2">Architecture Highlights:</h3>
                        <ul className="list-disc list-inside space-y-1 text-slate-600 text-sm">
                            <li><strong>Custom 3-Block Architecture:</strong> designed specifically for medical image analysis with increasing depth.</li>
                            <li><strong>Batch Normalization:</strong> Added after convolution blocks to stabilize learning and accelerate convergence.</li>
                            <li><strong>Progressive Dropout:</strong> (0.25 to 0.5) strategically placed to prevent overfitting on small medical datasets.</li>
                            <li><strong>Binary Classification:</strong> Final sigmoid layer outputs a precise probability score for malignancy.</li>
                        </ul>
                    </div>
                </Card>
            </div>
        </div>
    );
}
