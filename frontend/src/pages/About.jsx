import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowLeft, Activity, Users, BookOpen, Target } from "lucide-react";
import { motion } from "framer-motion";

export default function About() {
    const navigate = useNavigate();

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: { staggerChildren: 0.1 }
        }
    };

    const itemVariants = {
        hidden: { opacity: 0, y: 20 },
        visible: { opacity: 1, y: 0 }
    };

    return (
        <div className="min-h-screen bg-slate-50 font-sans text-slate-900">
            {/* Navbar - Simplified for consistency */}
            <nav className="sticky top-0 w-full z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
                <div className="container mx-auto px-6 h-16 flex justify-between items-center">
                    <div className="flex items-center gap-3 cursor-pointer" onClick={() => navigate('/')}>
                        <div className="bg-blue-600 p-2 rounded-lg">
                            <Activity className="h-5 w-5 text-white" />
                        </div>
                        <span className="text-xl font-bold text-slate-900">OncoDetect AI</span>
                    </div>
                    <Button variant="ghost" onClick={() => navigate('/')} className="gap-2">
                        <ArrowLeft className="h-4 w-4" /> Back to Home
                    </Button>
                </div>
            </nav>

            <main className="container mx-auto px-6 py-12 max-w-4xl">
                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                >
                    {/* Header Section */}
                    <motion.div variants={itemVariants} className="text-center mb-16">
                        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">About the Project</h1>
                        <p className="text-xl text-slate-600 leading-relaxed max-w-2xl mx-auto">
                            Bridging the gap between advanced deep learning and clinical application in oral oncology.
                        </p>
                    </motion.div>

                    {/* Mission Content */}
                    <motion.div variants={itemVariants} className="space-y-12">

                        {/* Project Overview */}
                        <section className="bg-white rounded-2xl p-8 shadow-sm border border-slate-100">
                            <div className="flex items-center gap-3 mb-4">
                                <Target className="h-6 w-6 text-blue-600" />
                                <h2 className="text-2xl font-bold text-slate-900">Project Mission</h2>
                            </div>
                            <p className="text-slate-700 leading-7 mb-4">
                                Oral cancer is a major global health issue where early detection significantly improves survival rates.
                                However, manual screening can be subjective and prone to error.
                                <strong> OralScope AI</strong> aims to provide a robust, automated second opinion system for dental professionals.
                            </p>
                            <p className="text-slate-700 leading-7">
                                By leveraging state-of-the-art <strong>Convolutional Neural Networks (CNN)</strong>, our system analyzes histopathological images
                                to classify them into benign or malignant categories with high precision. Furthermore, we integrate
                                <strong> Explainable AI (XAI)</strong> techniques (Grad-CAM) to visualize the regions of interest, ensuring that the model's
                                decisions are transparent and interpretable by medical experts.
                            </p>

                            {/* Key Stats moved from Landing */}
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8 pt-8 border-t border-slate-100">
                                {[
                                    { label: "Accuracy Rate", value: "98.5%" },
                                    { label: "Inference Time", value: "< 2s" },
                                    { label: "Data Points", value: "10k+" },
                                    { label: "Model Type", value: "CNN + XAI" },
                                ].map((stat, i) => (
                                    <div key={i} className="text-center">
                                        <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
                                        <div className="text-xs font-medium text-slate-500 uppercase tracking-wider mt-1">{stat.label}</div>
                                    </div>
                                ))}
                            </div>
                        </section>

                        {/* Technical Approach Grid */}
                        <div className="grid md:grid-cols-2 gap-8">
                            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                <CardContent className="p-6">
                                    <div className="mb-4 bg-blue-50 p-3 rounded-xl w-fit">
                                        <BookOpen className="h-6 w-6 text-blue-600" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-3 text-slate-900">Dataset & Methodology</h3>
                                    <p className="text-slate-600 leading-relaxed">
                                        The system is trained on a comprehensive dataset of histopathological slide images.
                                        We utilize data augmentation and transfer learning techniques to ensure robustness across different imaging conditions.
                                        The model architecture is optimized for both accuracy and inference speed.
                                    </p>
                                </CardContent>
                            </Card>

                            <Card className="border-slate-200 shadow-sm hover:shadow-md transition-shadow">
                                <CardContent className="p-6">
                                    <div className="mb-4 bg-cyan-50 p-3 rounded-xl w-fit">
                                        <Users className="h-6 w-6 text-cyan-600" />
                                    </div>
                                    <h3 className="text-xl font-bold mb-3 text-slate-900">Target Audience</h3>
                                    <div className="text-slate-600 leading-relaxed">
                                        Designed primarily for:
                                        <ul className="list-disc list-inside mt-2 space-y-1 ml-1">
                                            <li>Pathologists and Oncologists</li>
                                            <li>Dental Practitioners</li>
                                            <li>Medical Research Institutions</li>
                                            <li>Tele-pathology Services</li>
                                        </ul>
                                    </div>
                                </CardContent>
                            </Card>
                        </div>

                        {/* Disclaimer */}
                        <div className="mt-12 bg-amber-50 border border-amber-100 rounded-xl p-6 text-sm text-amber-900">
                            <p className="font-semibold mb-1">Disclaimer</p>
                            <p>
                                This system is intended for research and educational purposes. While it achieves high accuracy,
                                it should not be used as the sole basis for medical diagnosis. Always consult with a qualified healthcare professional.
                            </p>
                        </div>

                    </motion.div>
                </motion.div>
            </main>

            {/* Footer */}
            <footer className="bg-white border-t border-slate-200 py-8 mt-12">
                <div className="container mx-auto px-6 text-center text-slate-500 text-sm">
                    <p>&copy; {new Date().getFullYear()} OncoDetect AI Research Project. All rights reserved.</p>
                </div>
            </footer>
        </div>
    );
}
