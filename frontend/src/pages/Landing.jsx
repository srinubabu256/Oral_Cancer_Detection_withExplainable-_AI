import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, Activity, FileText, CheckCircle, ShieldCheck, Brain, Zap, Github } from "lucide-react";
import { motion } from "framer-motion";

export default function Landing() {
  const navigate = useNavigate();

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5 } },
  };

  return (
    <div className="min-h-screen bg-white relative overflow-hidden font-sans text-slate-900 selection:bg-blue-100 selection:text-blue-900">
      {/* Clean Professional Background */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden z-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[50%] h-[50%] bg-gradient-to-b from-blue-50/50 to-transparent opacity-60 blur-3xl rounded-bl-full"></div>
        <div className="absolute bottom-0 left-0 w-[40%] h-[40%] bg-gradient-to-t from-slate-50 to-transparent opacity-60 blur-3xl rounded-tr-full"></div>
        {/* Subtle dot pattern for texture */}
        <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]"></div>
      </div>

      <div className="relative z-10 flex flex-col min-h-screen">
        {/* Navbar */}
        <nav className="sticky top-0 w-full z-50 bg-white/90 backdrop-blur-md border-b border-slate-100">
          <div className="container mx-auto px-6 h-16 flex justify-between items-center">
            <div className="flex items-center gap-3 cursor-pointer group" onClick={() => navigate('/')}>
              <div className="bg-gradient-to-tr from-blue-600 to-cyan-500 p-2 rounded-xl shadow-lg shadow-blue-500/20 group-hover:scale-105 transition-transform duration-300">
                <Activity className="h-5 w-5 text-white" />
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-700">
                OralScope AI
              </span>
            </div>
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                className="hidden md:flex text-slate-600 hover:text-blue-600 hover:bg-blue-50"
                onClick={() => navigate('/about')}
              >
                About
              </Button>
              <Button
                variant="default"
                size="sm"
                className="bg-slate-900 hover:bg-slate-800 text-white rounded-full px-6 shadow-md hover:shadow-lg transition-all"
                onClick={() => navigate('/login')}
              >
                Admin Login
              </Button>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <main className="flex-grow">
          <section className="pt-24 pb-20 px-6">
            <div className="container mx-auto max-w-6xl">
              <motion.div
                className="text-center max-w-4xl mx-auto mb-16"
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                <motion.div variants={itemVariants} className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50 border border-blue-100 text-blue-600 text-sm font-medium mb-6">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-500"></span>
                  </span>
                  Next Generation Diagnosis
                </motion.div>

                <motion.h1 variants={itemVariants} className="text-5xl md:text-7xl font-extrabold text-slate-900 leading-[1.1] mb-8 tracking-tight">
                  Precision <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-cyan-500">Oncology</span> meets <br className="hidden md:block" /> Explainable AI
                </motion.h1>

                <motion.p variants={itemVariants} className="text-xl text-slate-600 mb-10 leading-relaxed max-w-2xl mx-auto">
                  An advanced deep learning system designed for the early detection of oral cancer, providing clinicians with instant, transparent, and accurate diagnostic support.
                </motion.p>

                <motion.div variants={itemVariants} className="flex flex-col sm:flex-row justify-center gap-4">
                  <Button
                    size="lg"
                    className="bg-blue-600 hover:bg-blue-700 text-white px-8 h-14 text-lg rounded-full shadow-xl shadow-blue-500/20 transition-all hover:-translate-y-1"
                    onClick={() => navigate('/dashboard')}
                  >
                    Start Diagnosis <ArrowRight className="ml-2 h-5 w-5" />
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    className="px-8 h-14 text-lg rounded-full border-slate-200 bg-white/50 backdrop-blur-sm hover:bg-white text-slate-700 transition-all hover:-translate-y-1"
                    onClick={() => navigate('/model-architecture')}
                  >
                    View Architecture
                  </Button>
                </motion.div>

                {/* Hero Visual */}
                <motion.div
                  className="mt-20 relative w-full h-[400px] md:h-[500px] rounded-2xl overflow-hidden shadow-2xl shadow-blue-500/10 border border-slate-200"
                  initial={{ opacity: 0, y: 40 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5, duration: 0.8 }}
                >
                  <div className="absolute inset-0 bg-gradient-to-tr from-slate-900/5 to-blue-900/5 z-10 transition-colors"></div>
                  {/* Abstract Medical UI Mockup */}
                  <div className="w-full h-full bg-slate-50 relative flex items-center justify-center overflow-hidden">
                    <div className="absolute inset-0 grid grid-cols-12 gap-4 p-4 opacity-50">
                      <div className="col-span-8 bg-white rounded-xl shadow-sm border border-slate-100"></div>
                      <div className="col-span-4 grid grid-rows-3 gap-4">
                        <div className="bg-blue-50/50 rounded-xl border border-blue-100"></div>
                        <div className="bg-white rounded-xl border border-slate-100"></div>
                        <div className="bg-white rounded-xl border border-slate-100"></div>
                      </div>
                    </div>

                    {/* Floating Cards Animation */}
                    <div className="relative z-20 flex gap-6">
                      <motion.div
                        animate={{ y: [0, -20, 0] }}
                        transition={{ repeat: Infinity, duration: 6, ease: "easeInOut" }}
                        className="w-64 h-80 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 flex flex-col"
                      >
                        <div className="w-full h-32 bg-slate-100 rounded-lg mb-4 flex items-center justify-center">
                          <Activity className="h-10 w-10 text-slate-300" />
                        </div>
                        <div className="h-4 w-3/4 bg-slate-100 rounded mb-2"></div>
                        <div className="h-4 w-1/2 bg-slate-100 rounded mb-6"></div>
                        <div className="mt-auto flex gap-2">
                          <div className="h-8 w-20 bg-blue-100 rounded-md"></div>
                          <div className="h-8 w-20 bg-green-100 rounded-md"></div>
                        </div>
                      </motion.div>

                      <motion.div
                        animate={{ y: [0, 20, 0] }}
                        transition={{ repeat: Infinity, duration: 7, ease: "easeInOut", delay: 1 }}
                        className="w-64 h-80 bg-white rounded-2xl shadow-xl border border-slate-100 p-4 flex flex-col hidden md:flex"
                      >
                        <div className="flex items-center gap-3 mb-6">
                          <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                            <CheckCircle className="h-5 w-5 text-green-600" />
                          </div>
                          <div>
                            <div className="h-3 w-20 bg-slate-100 rounded mb-1"></div>
                            <div className="h-3 w-12 bg-slate-100 rounded"></div>
                          </div>
                        </div>
                        <div className="space-y-3">
                          <div className="h-2 w-full bg-slate-100 rounded"></div>
                          <div className="h-2 w-full bg-slate-100 rounded"></div>
                          <div className="h-2 w-5/6 bg-slate-100 rounded"></div>
                        </div>
                        <div className="mt-auto w-full h-24 bg-gradient-to-r from-blue-500 to-cyan-400 rounded-lg text-white p-3 flex flex-col justify-between">
                          <span className="text-xs opacity-75">AI Confidence</span>
                          <span className="text-2xl font-bold">98.5%</span>
                        </div>
                      </motion.div>
                    </div>

                  </div>
                </motion.div>
              </motion.div>
            </div>
          </section>

          {/* Features Section */}
          <section className="py-20 bg-white/40 backdrop-blur-sm border-t border-slate-100">
            <div className="container mx-auto px-6 max-w-6xl">
              <div className="text-center mb-16">
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">Why OralScope AI?</h2>
                <p className="text-lg text-slate-600 max-w-2xl mx-auto">
                  Combining medical expertise with cutting-edge artificial intelligence to revolutionize diagnostic workflows.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-8">
                {[
                  {
                    icon: <Brain className="h-8 w-8 text-blue-600" />,
                    title: "Advanced Deep Learning",
                    desc: "State-of-the-art CNN architecture specifically fine-tuned on diverse medical datasets for superior classification performance."
                  },
                  {
                    icon: <ShieldCheck className="h-8 w-8 text-cyan-600" />,
                    title: "Trustworthy & Secure",
                    desc: "Built with explainability at its core. XAI heatmaps provide transparency, showing exactly where the model is looking."
                  },
                  {
                    icon: <Zap className="h-8 w-8 text-indigo-600" />,
                    title: "Real-time Analysis",
                    desc: "Optimized inference pipeline delivers clinical-grade results in seconds, enabling faster decision-making."
                  }
                ].map((feature, i) => (
                  <motion.div
                    key={i}
                    whileHover={{ y: -5 }}
                    className="group"
                  >
                    <Card className="h-full border-slate-100 shadow-lg shadow-slate-200/50 bg-white hover:shadow-xl hover:shadow-blue-500/5 transition-all duration-300">
                      <CardContent className="p-8">
                        <div className="mb-6 p-4 bg-blue-50/50 rounded-2xl w-fit group-hover:bg-blue-600/10 transition-colors">
                          {feature.icon}
                        </div>
                        <h3 className="text-xl font-bold mb-3 text-slate-900">{feature.title}</h3>
                        <p className="text-slate-600 leading-relaxed">{feature.desc}</p>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </div>
            </div>
          </section>

          {/* New Section: Process / How it Works */}
          <section className="py-20 bg-white">
            <div className="container mx-auto px-6 max-w-6xl">
              <div className="text-center mb-16">
                <h2 className="text-3xl font-bold text-slate-900 mb-4">Streamlined Diagnostic Workflow</h2>
                <p className="text-lg text-slate-600">From upload to detailed diagnosis in three simple steps.</p>
              </div>

              <div className="grid md:grid-cols-3 gap-8 text-center relative">
                {/* Connecting Line */}
                <div className="hidden md:block absolute top-12 left-[16%] right-[16%] h-0.5 bg-blue-100 -z-10"></div>

                {[
                  { step: "01", title: "Upload Image", desc: "Securely upload intraoral images or capture directly via camera.", color: "bg-blue-600" },
                  { step: "02", title: "AI Analysis", desc: "Our Hybrid CNN processes the image to identify malignancy patterns.", color: "bg-cyan-500" },
                  { step: "03", title: "Clinical Report", desc: "Receive immediate results with heatmaps and actionable insights.", color: "bg-indigo-600" }
                ].map((item, i) => (
                  <div key={i} className="flex flex-col items-center bg-white p-4">
                    <div className={`w-24 h-24 rounded-full ${item.color} text-white flex items-center justify-center text-2xl font-bold shadow-lg shadow-blue-500/20 mb-6 border-4 border-white ring-4 ring-blue-50`}>
                      {item.step}
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{item.title}</h3>
                    <p className="text-slate-500 leading-relaxed max-w-xs">{item.desc}</p>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>

        {/* Footer */}
        <footer className="bg-slate-50 border-t border-slate-200 pt-16 pb-8">
          <div className="container mx-auto px-6 max-w-6xl">
            <div className="grid md:grid-cols-4 gap-12 mb-12">
              <div className="col-span-2">
                <div className="flex items-center gap-2 mb-6">
                  <div className="bg-primary p-1.5 rounded-lg">
                    <Activity className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-lg font-bold text-slate-900">OralScope AI</span>
                </div>
                <p className="text-slate-500 max-w-sm">
                  Empowering healthcare professionals with AI-driven insights for early oral cancer detection.
                </p>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 mb-4">Platform</h4>
                <ul className="space-y-2">
                  <li><button onClick={() => navigate('/dashboard')} className="text-slate-500 hover:text-blue-600 transition-colors">Diagnosis</button></li>
                  <li><button onClick={() => navigate('/model-architecture')} className="text-slate-500 hover:text-blue-600 transition-colors">Technology</button></li>
                  <li><button onClick={() => navigate('/login')} className="text-slate-500 hover:text-blue-600 transition-colors">Admin Portal</button></li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-slate-900 mb-4">Connect</h4>
                <div className="flex gap-4">
                  <a href="#" className="text-slate-400 hover:text-slate-900 transition-colors">
                    <Github className="h-5 w-5" />
                  </a>
                </div>
              </div>
            </div>
            <div className="border-t border-slate-200 pt-8 flex flex-col md:flex-row justify-between items-center text-sm text-slate-500">
              <p>&copy; {new Date().getFullYear()} OralScope AI. All rights reserved.</p>
              <div className="flex gap-6 mt-4 md:mt-0">
                <a href="#" className="hover:text-slate-800">Privacy Policy</a>
                <a href="#" className="hover:text-slate-800">Terms of Service</a>
              </div>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}
