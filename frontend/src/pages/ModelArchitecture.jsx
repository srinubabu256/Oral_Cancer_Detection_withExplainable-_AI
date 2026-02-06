
import React from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Code, FileText, Download, Box } from "lucide-react";
import { useNavigate } from 'react-router-dom';
import { toast } from "sonner";

const MODEL_CODE = `import tensorflow as tf
from tensorflow.keras import layers, models

def build_cnn_model(input_shape=(224, 224, 3)):
    """
    Defines the Convolutional Neural Network (CNN) architecture
    for Oral Cancer Detection.
    """
    model = models.Sequential()

    # 1. Convolutional Layer 1
    # Extracts low-level features like edges and textures
    model.add(layers.Conv2D(32, (3, 3), activation='relu', input_shape=input_shape))
    model.add(layers.MaxPooling2D((2, 2)))

    # 2. Convolutional Layer 2
    # Extracts more complex features
    model.add(layers.Conv2D(64, (3, 3), activation='relu'))
    model.add(layers.MaxPooling2D((2, 2)))

    # 3. Convolutional Layer 3
    # Extracts high-level features
    model.add(layers.Conv2D(128, (3, 3), activation='relu'))
    model.add(layers.MaxPooling2D((2, 2)))

    # 4. Convolutional Layer 4
    model.add(layers.Conv2D(128, (3, 3), activation='relu'))
    model.add(layers.MaxPooling2D((2, 2)))

    # 5. Flatten Layer
    # Converts 2D feature maps to 1D vector
    model.add(layers.Flatten())

    # 6. Fully Connected Layers (Dense)
    model.add(layers.Dense(512, activation='relu'))
    model.add(layers.Dropout(0.5)) # Dropout to prevent overfitting

    # 7. Output Layer
    # Sigmoid for binary classification (Cancerous vs Non-Cancerous)
    model.add(layers.Dense(1, activation='sigmoid'))

    return model
`;

export default function ModelArchitecture() {
  const navigate = useNavigate();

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
        <div className="mb-8 flex items-center justify-between">
            <Button variant="ghost" onClick={() => navigate('/')} className="gap-2">
                <ArrowLeft className="h-4 w-4" /> Back to Home
            </Button>
            <div className="flex gap-2">
                <Button variant="outline" onClick={() => window.print()}>
                    <FileText className="h-4 w-4 mr-2" /> Print Page
                </Button>
                <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleDownloadModel}>
                    <Download className="h-4 w-4 mr-2" /> Download Model Code (.py)
                </Button>
            </div>
        </div>

        <Card className="shadow-lg overflow-hidden">
            <CardHeader className="bg-slate-900 text-white">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <Code className="h-6 w-6 text-blue-400" />
                        <div>
                            <CardTitle className="text-xl">CNN Model Architecture</CardTitle>
                            <p className="text-slate-400 text-sm font-normal">Step 6: Model Design Specification</p>
                        </div>
                    </div>
                    <div className="flex items-center gap-2 text-xs bg-slate-800 px-3 py-1 rounded-full">
                        <Box className="h-3 w-3 text-green-400" /> 
                        <span className="text-slate-300">Ready for Training</span>
                    </div>
                </div>
            </CardHeader>
            <CardContent className="p-0 bg-[#1e1e1e]">
                <div className="p-6 overflow-x-auto">
                    <pre className="text-sm font-mono text-green-400 leading-relaxed">
                        {MODEL_CODE}
                    </pre>
                </div>
            </CardContent>
            <div className="p-6 bg-slate-50 border-t">
                <h3 className="font-semibold mb-2">Architecture Highlights:</h3>
                <ul className="list-disc list-inside space-y-1 text-slate-600 text-sm">
                    <li><strong>4 Convolutional Layers:</strong> For progressive feature extraction (edges → shapes → textures).</li>
                    <li><strong>MaxPooling:</strong> Reduces dimensionality and computation.</li>
                    <li><strong>Dropout (0.5):</strong> Prevents overfitting during training.</li>
                    <li><strong>Binary Output:</strong> Sigmoid activation for Cancerous vs Non-Cancerous classification.</li>
                </ul>
            </div>
        </Card>
      </div>
    </div>
  );
}
