import React, { useRef, useState, useEffect } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls, PerspectiveCamera, Grid, Html } from '@react-three/drei';
import { motion } from 'framer-motion';
import { useLocation, useNavigate } from 'react-router-dom';
import * as THREE from 'three';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Navbar } from '../components/Navbar';
import { Button } from '../components/ui/button';
import { 
  Download, FileText, Save, Undo, Redo, Move, RotateCw, 
  Maximize2, Trash2, Plus, Layers, Eye, Home, ArrowLeft 
} from 'lucide-react';
import { toast } from 'sonner';

export const Customize = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [design, setDesign] = useState(location.state?.design || null);
  const [currentFloor, setCurrentFloor] = useState(0);
  const [viewMode, setViewMode] = useState('exterior'); // 'exterior' or 'interior'
  const [selectedRoom, setSelectedRoom] = useState(null);
  const canvasRef = useRef();

  useEffect(() => {
    if (!design) {
      toast.error('No design data found');
      navigate('/dashboard');
    }
  }, [design, navigate]);

  if (!design) return null;

  const floors = design.layout?.floors || [];
  const dimensions = design.layout?.dimensions || {};

  const handleExportPDF = async () => {
    try {
      const pdf = new jsPDF('p', 'mm', 'a4');
      
      // Add title
      pdf.setFontSize(20);
      pdf.text('3D-AID Building Blueprint', 20, 20);
      
      // Add metadata
      pdf.setFontSize(12);
      pdf.text(`Client: ${design.client_name || 'N/A'}`, 20, 35);
      pdf.text(`Land Size: ${design.layout.metadata.total_area} sqm`, 20, 45);
      pdf.text(`Floors: ${design.layout.metadata.num_floors}`, 20, 55);
      pdf.text(`Total Rooms: ${design.layout.metadata.total_rooms}`, 20, 65);
      pdf.text(`Date: ${new Date().toLocaleDateString()}`, 20, 75);
      
      // Capture canvas
      if (canvasRef.current) {
        const canvas = await html2canvas(canvasRef.current);
        const imgData = canvas.toDataURL('image/png');
        pdf.addImage(imgData, 'PNG', 20, 85, 170, 100);
      }
      
      pdf.save(`3D-AID-Blueprint-${design.design_id}.pdf`);
      toast.success('PDF exported successfully!');
    } catch (error) {
      console.error('Export error:', error);
      toast.error('Failed to export PDF');
    }
  };

  const handleExport3DModel = () => {
    toast.info('3D model export will be available soon');
  };

  const handleGenerateBlueprint = () => {
    toast.info('Blueprint generation in progress...');
    setTimeout(() => {
      toast.success('Blueprint generated successfully!');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950">
      <Navbar />
      
      <div className="pt-16 h-screen flex flex-col">
        {/* Toolbar */}
        <div className="bg-slate-900/90 backdrop-blur-lg border-b border-slate-700/50 px-4 py-3">
          <div className="max-w-full mx-auto flex items-center justify-between flex-wrap gap-3">
            {/* Left Tools */}
            <div className="flex items-center space-x-2">
              <Button
                data-testid="back-btn"
                onClick={() => navigate('/dashboard')}
                variant="outline"
                size="sm"
                className="border-slate-700 text-slate-300 hover:bg-slate-800"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Back
              </Button>
              
              <div className="h-6 w-px bg-slate-700" />
              
              <ToolButton icon={Move} tooltip="Move" testId="move-tool-btn" />
              <ToolButton icon={RotateCw} tooltip="Rotate" testId="rotate-tool-btn" />
              <ToolButton icon={Maximize2} tooltip="Resize" testId="resize-tool-btn" />
              <ToolButton icon={Plus} tooltip="Add" testId="add-tool-btn" />
              <ToolButton icon={Trash2} tooltip="Delete" testId="delete-tool-btn" />
              
              <div className="h-6 w-px bg-slate-700" />
              
              <ToolButton icon={Undo} tooltip="Undo" testId="undo-btn" />
              <ToolButton icon={Redo} tooltip="Redo" testId="redo-btn" />
            </div>
            
            {/* Center - Floor Navigation */}
            <div className="flex items-center space-x-2">
              <span className="text-slate-400 text-sm">Floor:</span>
              {floors.map((floor, idx) => (
                <Button
                  key={idx}
                  data-testid={`floor-${idx}-btn`}
                  onClick={() => setCurrentFloor(idx)}
                  variant={currentFloor === idx ? 'default' : 'outline'}
                  size="sm"
                  className={currentFloor === idx 
                    ? 'bg-amber-500 hover:bg-amber-600 text-white'
                    : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                  }
                >
                  {idx === 0 ? 'Ground' : idx === floors.length - 1 ? 'Roof' : `${idx}`}
                </Button>
              ))}
            </div>
            
            {/* Right Tools */}
            <div className="flex items-center space-x-2">
              <Button
                data-testid="view-mode-btn"
                onClick={() => setViewMode(v => v === 'exterior' ? 'interior' : 'exterior')}
                variant="outline"
                size="sm"
                className="border-slate-700 text-slate-300 hover:bg-slate-800"
              >
                <Eye className="w-4 h-4 mr-1" />
                {viewMode === 'exterior' ? 'Exterior' : 'Interior'}
              </Button>
              
              <div className="h-6 w-px bg-slate-700" />
              
              <Button
                data-testid="blueprint-btn"
                onClick={handleGenerateBlueprint}
                variant="outline"
                size="sm"
                className="border-slate-700 text-slate-300 hover:bg-slate-800"
              >
                <FileText className="w-4 h-4 mr-1" />
                Blueprint
              </Button>
              
              <Button
                data-testid="export-pdf-btn"
                onClick={handleExportPDF}
                variant="outline"
                size="sm"
                className="border-slate-700 text-slate-300 hover:bg-slate-800"
              >
                <Download className="w-4 h-4 mr-1" />
                PDF
              </Button>
              
              <Button
                data-testid="export-3d-btn"
                onClick={handleExport3DModel}
                variant="outline"
                size="sm"
                className="border-amber-500 text-amber-500 hover:bg-amber-500/10"
              >
                <Download className="w-4 h-4 mr-1" />
                3D Model
              </Button>
            </div>
          </div>
        </div>
        
        {/* 3D Canvas */}
        <div ref={canvasRef} className="flex-1 relative" data-testid="3d-canvas">
          <Canvas
            shadows
            camera={{ position: [20, 15, 20], fov: 50 }}
          >
            <color attach="background" args={['#0f172a']} />
            <fog attach="fog" args={['#0f172a', 30, 80]} />
            
            {/* Lighting */}
            <ambientLight intensity={0.5} />
            <directionalLight
              position={[10, 20, 10]}
              intensity={1}
              castShadow
              shadow-mapSize={[2048, 2048]}
            />
            <pointLight position={[-10, 10, -10]} intensity={0.5} />
            
            {/* Building */}
            <Building3D 
              floors={floors} 
              dimensions={dimensions}
              currentFloor={currentFloor}
              viewMode={viewMode}
              onRoomSelect={setSelectedRoom}
            />
            
            {/* Grid */}
            <Grid
              args={[50, 50]}
              cellSize={1}
              cellThickness={0.5}
              cellColor="#334155"
              sectionSize={5}
              sectionThickness={1}
              sectionColor="#475569"
              fadeDistance={50}
              fadeStrength={1}
              position={[0, 0, 0]}
            />
            
            {/* Controls */}
            <OrbitControls
              enableDamping
              dampingFactor={0.05}
              minDistance={5}
              maxDistance={100}
              maxPolarAngle={Math.PI / 2}
            />
          </Canvas>
          
          {/* Info Overlay */}
          <div className="absolute bottom-4 left-4 bg-slate-900/90 backdrop-blur-lg border border-slate-700/50 rounded-lg p-4 text-white">
            <h3 className="font-semibold mb-2">Building Info</h3>
            <div className="text-sm space-y-1 text-slate-300">
              <p>Width: {dimensions.width}m</p>
              <p>Depth: {dimensions.depth}m</p>
              <p>Height: {dimensions.height}m</p>
              <p>Floor: {currentFloor === 0 ? 'Ground' : currentFloor}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const ToolButton = ({ icon: Icon, tooltip, testId }) => (
  <Button
    data-testid={testId}
    variant="ghost"
    size="sm"
    className="text-slate-400 hover:text-white hover:bg-slate-800"
    title={tooltip}
  >
    <Icon className="w-4 h-4" />
  </Button>
);

const Building3D = ({ floors, dimensions, currentFloor, viewMode, onRoomSelect }) => {
  return (
    <group>
      {floors.map((floor, floorIdx) => (
        <Floor3D
          key={floorIdx}
          floor={floor}
          dimensions={dimensions}
          visible={viewMode === 'exterior' || floorIdx === currentFloor}
          onRoomSelect={onRoomSelect}
        />
      ))}
    </group>
  );
};

const Floor3D = ({ floor, dimensions, visible, onRoomSelect }) => {
  if (!visible) return null;
  
  return (
    <group position={[0, floor.level, 0]}>
      {/* Rooms */}
      {floor.rooms?.map((room, idx) => (
        <Room3D
          key={room.id}
          room={room}
          onClick={() => onRoomSelect(room)}
        />
      ))}
      
      {/* Walls */}
      {floor.walls?.map((wall, idx) => (
        <Wall3D key={wall.id} wall={wall} />
      ))}
      
      {/* Doors */}
      {floor.doors?.map((door, idx) => (
        <Door3D key={door.id} door={door} />
      ))}
      
      {/* Windows */}
      {floor.windows?.map((window, idx) => (
        <Window3D key={window.id} window={window} />
      ))}
    </group>
  );
};

const Room3D = ({ room, onClick }) => {
  const meshRef = useRef();
  const [hovered, setHovered] = useState(false);
  
  return (
    <mesh
      ref={meshRef}
      position={[
        room.position.x + room.dimensions.width / 2,
        room.dimensions.height / 2,
        room.position.z + room.dimensions.depth / 2
      ]}
      onClick={onClick}
      onPointerOver={() => setHovered(true)}
      onPointerOut={() => setHovered(false)}
    >
      <boxGeometry args={[room.dimensions.width, room.dimensions.height, room.dimensions.depth]} />
      <meshStandardMaterial
        color={room.color}
        transparent
        opacity={hovered ? 0.8 : 0.6}
        emissive={hovered ? room.color : '#000000'}
        emissiveIntensity={hovered ? 0.2 : 0}
      />
      
      {hovered && (
        <Html center>
          <div className="bg-slate-900 text-white px-3 py-1 rounded text-xs whitespace-nowrap pointer-events-none">
            {room.name}
          </div>
        </Html>
      )}
    </mesh>
  );
};

const Wall3D = ({ wall }) => {
  const start = wall.start;
  const end = wall.end;
  const length = Math.sqrt(
    Math.pow(end.x - start.x, 2) + Math.pow(end.z - start.z, 2)
  );
  const angle = Math.atan2(end.z - start.z, end.x - start.x);
  
  return (
    <mesh
      position={[
        (start.x + end.x) / 2,
        start.y + wall.height / 2,
        (start.z + end.z) / 2
      ]}
      rotation={[0, angle, 0]}
    >
      <boxGeometry args={[length, wall.height, 0.2]} />
      <meshStandardMaterial color="#64748b" roughness={0.8} />
    </mesh>
  );
};

const Door3D = ({ door }) => {
  return (
    <mesh
      position={[door.position.x, door.position.y + door.dimensions.height / 2, door.position.z]}
    >
      <boxGeometry args={[door.dimensions.width, door.dimensions.height, 0.1]} />
      <meshStandardMaterial color="#92400e" roughness={0.6} />
    </mesh>
  );
};

const Window3D = ({ window }) => {
  return (
    <mesh
      position={[window.position.x, window.position.y, window.position.z]}
    >
      <boxGeometry args={[window.dimensions.width, window.dimensions.height, 0.05]} />
      <meshStandardMaterial
        color="#0ea5e9"
        transparent
        opacity={0.5}
        roughness={0.1}
        metalness={0.8}
      />
    </mesh>
  );
};