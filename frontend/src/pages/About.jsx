import React from 'react';
import { motion } from 'framer-motion';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Building2, Target, Users, Zap } from 'lucide-react';

export const About = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Navbar />
      
      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-2xl mb-4">
              <Building2 className="w-8 h-8 text-amber-500" />
            </div>
            <h1 className="text-4xl font-bold text-white mb-4">About 3D-AID</h1>
            <p className="text-lg text-slate-400 max-w-2xl mx-auto">
              Revolutionizing architectural design with artificial intelligence
            </p>
          </motion.div>
          
          {/* Mission */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 mb-8"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Our Mission</h2>
            <p className="text-slate-300 leading-relaxed mb-4">
              3D-AID is an AI-powered building design and customization platform that empowers architects, civil engineers, and homeowners to transform their vision into reality. Our mission is to democratize professional architectural design through intelligent automation and intuitive 3D visualization.
            </p>
            <p className="text-slate-300 leading-relaxed">
              We combine cutting-edge machine learning algorithms with interactive 3D modeling to generate optimized floor plans, enable real-time customization, and provide professional-grade blueprints—all in a matter of minutes.
            </p>
          </motion.div>
          
          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
            <FeatureCard
              icon={Target}
              title="Precision"
              description="AI-optimized layouts based on architectural best practices"
            />
            <FeatureCard
              icon={Zap}
              title="Speed"
              description="Generate complete building designs in seconds"
            />
            <FeatureCard
              icon={Users}
              title="Accessibility"
              description="Professional tools for everyone, no expertise required"
            />
          </div>
          
          {/* Technology */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8"
          >
            <h2 className="text-2xl font-bold text-white mb-4">Our Technology</h2>
            <div className="space-y-3 text-slate-300">
              <p><span className="text-amber-500 font-semibold">AI/ML:</span> TensorFlow-powered neural networks for intelligent layout generation</p>
              <p><span className="text-amber-500 font-semibold">3D Engine:</span> Three.js with React Three Fiber for real-time visualization</p>
              <p><span className="text-amber-500 font-semibold">Backend:</span> FastAPI with MongoDB for high-performance data processing</p>
              <p><span className="text-amber-500 font-semibold">Frontend:</span> React with Framer Motion for smooth, interactive experiences</p>
            </div>
          </motion.div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, description }) => (
  <motion.div
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.6 }}
    className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-xl p-6 text-center"
  >
    <div className="w-12 h-12 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-lg flex items-center justify-center mx-auto mb-4">
      <Icon className="w-6 h-6 text-amber-500" />
    </div>
    <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
    <p className="text-sm text-slate-400">{description}</p>
  </motion.div>
);