import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Navbar } from '../components/Navbar';
import { Footer } from '../components/Footer';
import { Building2, Loader2, ArrowRight } from 'lucide-react';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export const Dashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    land_size: 10,
    floors: 2,
    bedroom: 3,
    kitchen: 1,
    bathroom: 2,
    living_room: 1,
    dining_room: 1,
    garage: 1,
    client_name: ''
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'client_name' ? value : parseFloat(value) || 0
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const response = await axios.post(`${API}/design/generate_layout`, {
        land_size: formData.land_size,
        floors: formData.floors,
        rooms: {
          bedroom: formData.bedroom,
          kitchen: formData.kitchen,
          bathroom: formData.bathroom,
          living_room: formData.living_room,
          dining_room: formData.dining_room,
          garage: formData.garage
        },
        client_name: formData.client_name || null
      });
      
      toast.success('Layout generated successfully!');
      
      // Navigate to 3D builder with design data
      navigate('/customize', { state: { design: response.data } });
    } catch (error) {
      console.error('Error generating layout:', error);
      toast.error('Failed to generate layout. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Navbar />
      
      <div className="pt-24 pb-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {/* Header */}
            <div className="text-center mb-12">
              <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-2xl mb-4">
                <Building2 className="w-8 h-8 text-amber-500" />
              </div>
              <h1 className="text-4xl font-bold text-white mb-3">Design Your Building</h1>
              <p className="text-lg text-slate-400">Enter specifications to generate AI-powered layout</p>
            </div>
            
            {/* Form */}
            <div className="bg-slate-800/50 backdrop-blur-xl border border-slate-700/50 rounded-2xl p-8 shadow-2xl">
              <form onSubmit={handleSubmit} className="space-y-6" data-testid="design-form">
                {/* Client Name */}
                <div>
                  <Label htmlFor="client_name" className="text-slate-300 mb-2">Client Name (Optional)</Label>
                  <Input
                    id="client_name"
                    name="client_name"
                    data-testid="client-name-input"
                    value={formData.client_name}
                    onChange={handleInputChange}
                    placeholder="Enter client name"
                    className="bg-slate-900/50 border-slate-700 text-white placeholder:text-slate-500"
                  />
                </div>
                
                {/* Land Size & Floors */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="land_size" className="text-slate-300 mb-2">Land Size (Marlas) *</Label>
                    <Input
                      id="land_size"
                      name="land_size"
                      type="number"
                      data-testid="land-size-input"
                      value={formData.land_size}
                      onChange={handleInputChange}
                      min="1"
                      required
                      className="bg-slate-900/50 border-slate-700 text-white"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="floors" className="text-slate-300 mb-2">Number of Floors *</Label>
                    <Input
                      id="floors"
                      name="floors"
                      type="number"
                      data-testid="floors-input"
                      value={formData.floors}
                      onChange={handleInputChange}
                      min="1"
                      max="10"
                      required
                      className="bg-slate-900/50 border-slate-700 text-white"
                    />
                  </div>
                </div>
                
                {/* Rooms */}
                <div>
                  <h3 className="text-lg font-semibold text-white mb-4">Room Specifications</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    <RoomInput label="Bedrooms" name="bedroom" value={formData.bedroom} onChange={handleInputChange} />
                    <RoomInput label="Kitchens" name="kitchen" value={formData.kitchen} onChange={handleInputChange} />
                    <RoomInput label="Bathrooms" name="bathroom" value={formData.bathroom} onChange={handleInputChange} />
                    <RoomInput label="Living Rooms" name="living_room" value={formData.living_room} onChange={handleInputChange} />
                    <RoomInput label="Dining Rooms" name="dining_room" value={formData.dining_room} onChange={handleInputChange} />
                    <RoomInput label="Garages" name="garage" value={formData.garage} onChange={handleInputChange} />
                  </div>
                </div>
                
                {/* Submit Button */}
                <Button
                  type="submit"
                  data-testid="generate-design-btn"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-semibold py-6 rounded-xl shadow-lg transition-all hover:scale-105 disabled:opacity-50 disabled:hover:scale-100"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Generating Layout...
                    </>
                  ) : (
                    <>
                      Generate 3D Design
                      <ArrowRight className="ml-2 w-5 h-5" />
                    </>
                  )}
                </Button>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
      
      <Footer />
    </div>
  );
};

const RoomInput = ({ label, name, value, onChange }) => (
  <div>
    <Label htmlFor={name} className="text-slate-400 text-sm mb-1">{label}</Label>
    <Input
      id={name}
      name={name}
      type="number"
      data-testid={`${name}-input`}
      value={value}
      onChange={onChange}
      min="0"
      className="bg-slate-900/50 border-slate-700 text-white"
    />
  </div>
);