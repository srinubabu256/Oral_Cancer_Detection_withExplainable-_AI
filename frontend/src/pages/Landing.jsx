
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, ArrowRight, Activity, FileText, CheckCircle, ShieldCheck } from "lucide-react";
import { motion } from "framer-motion";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0">
        <div className="absolute -top-[20%] -right-[10%] w-[50%] h-[50%] rounded-full bg-blue-100/50 blur-3xl"></div>
        <div className="absolute top-[40%] -left-[10%] w-[40%] h-[40%] rounded-full bg-cyan-100/50 blur-3xl"></div>
      </div>

      <div className="relative z-10 container mx-auto px-4 py-8">
        {/* Header */}
        <header className="flex justify-between items-center mb-16">
          <div className="flex items-center gap-2">
            <div className="bg-primary p-2 rounded-lg">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <span className="text-xl font-bold text-slate-900 tracking-tight">OncoDetect AI</span>
          </div>
          <Button variant="ghost" onClick={() => navigate('/login')}>Admin Login</Button>
        </header>

        {/* Hero Section */}
        <div className="max-w-4xl mx-auto text-center mb-20">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <span className="inline-block py-1 px-3 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mb-6">
              Academic Deep Learning Project
            </span>
            <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 leading-tight">
              Web-Based Deep Learning System for <span className="text-blue-600">Oral Cancer Detection</span> with Explainable AI
            </h1>
            <p className="text-xl text-slate-600 mb-8 leading-relaxed max-w-2xl mx-auto">
              Early detection saves lives. Utilizing advanced Convolutional Neural Networks (CNN) and XAI heatmaps to provide transparent, accurate, and rapid diagnosis support.
            </p>
            
            <div className="flex justify-center gap-4">
              <Button 
                size="lg" 
                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-6 text-lg rounded-full shadow-lg shadow-blue-200"
                onClick={() => navigate('/dashboard')}
                data-testid="start-diagnosis-btn"
              >
                Start Diagnosis <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
              <Button 
                variant="outline" 
                size="lg" 
                className="px-8 py-6 text-lg rounded-full border-slate-300"
                onClick={() => window.open('/cnn_model.py', '_blank')}
              >
                View Model Architecture
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Features Grid */}
        <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
          {[
            {
              icon: <ShieldCheck className="h-8 w-8 text-blue-600" />,
              title: "Deep Learning Model",
              desc: "Powered by a custom CNN architecture trained on medical datasets for high accuracy classification."
            },
            {
              icon: <FileText className="h-8 w-8 text-cyan-600" />,
              title: "Explainable AI (XAI)",
              desc: "Visual heatmaps highlight suspicious regions, providing transparency into the model's decision."
            },
            {
              icon: <CheckCircle className="h-8 w-8 text-indigo-600" />,
              title: "Instant Analysis",
              desc: "Get real-time predictions and confidence scores to assist medical professionals."
            }
          ].map((feature, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 + (i * 0.1) }}
            >
              <Card className="border-none shadow-md hover:shadow-xl transition-shadow duration-300 bg-white/80 backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="mb-4 p-3 bg-slate-50 rounded-xl w-fit">{feature.icon}</div>
                  <h3 className="text-xl font-semibold mb-2 text-slate-800">{feature.title}</h3>
                  <p className="text-slate-600">{feature.desc}</p>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}
