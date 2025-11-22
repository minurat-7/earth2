import React, { useState, useEffect, useRef, useCallback } from 'react';
import Globe, { GlobeMethods } from 'react-globe.gl';
import { AppMode, GeoJsonFeature, QuizChallenge, CountryData } from './types';
import { fetchCountryDetails, generateQuizChallenge } from './services/geminiService';
import InfoPanel from './components/InfoPanel';
import QuizPanel from './components/QuizPanel';
import { Compass, BrainCircuit, Pause, Play, Globe2 } from 'lucide-react';

// Color palette
const COLORS = {
  base: '#0a0a0a',
  ocean: '#001018',
  land: 'rgba(0,0,0,0)', // Transparent to reveal earth texture
  hover: 'rgba(6, 182, 212, 0.2)', // Cyan-500 with low opacity
  quizTarget: '#10b981', 
  selected: 'rgba(59, 130, 246, 0.6)', // Blue-500 with opacity
  atmosphere: '#3b82f6', 
};

const App: React.FC = () => {
  // --- State ---
  const [mode, setMode] = useState<AppMode>(AppMode.EXPLORE);
  const [countries, setCountries] = useState<GeoJsonFeature[]>([]);
  
  // Rotation State
  const [isRotating, setIsRotating] = useState(true);
  
  // Interaction State
  const [hoveredCountry, setHoveredCountry] = useState<string | null>(null);
  
  // Info State
  const [selectedCountry, setSelectedCountry] = useState<string | null>(null);
  const [countryData, setCountryData] = useState<CountryData | null>(null);
  const [loadingInfo, setLoadingInfo] = useState(false);

  // Quiz State
  const [quizChallenge, setQuizChallenge] = useState<QuizChallenge | null>(null);
  const [loadingQuiz, setLoadingQuiz] = useState(false);
  const [score, setScore] = useState(0);
  const [lastQuizResult, setLastQuizResult] = useState<'correct' | 'incorrect' | null>(null);

  const globeEl = useRef<GlobeMethods | undefined>(undefined);
  const bgRef = useRef<HTMLDivElement>(null);
  const bgOffset = useRef(0);

  // --- Effects ---

  // Load GeoJSON data
  useEffect(() => {
    fetch('https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(data => {
        setCountries(data.features);
      });
  }, []);

  // Handle Auto-Rotation and Background Parallax
  useEffect(() => {
    let animationFrameId: number;

    const animate = () => {
      if (globeEl.current) {
        // Update Globe Controls
        globeEl.current.controls().autoRotate = isRotating;
        globeEl.current.controls().autoRotateSpeed = 0.6;
      }

      // Update Background Parallax
      if (isRotating && bgRef.current) {
        // Move background slowly to simulate depth (parallax)
        bgOffset.current -= 0.2; 
        bgRef.current.style.backgroundPosition = `${bgOffset.current}px 0`;
      }

      animationFrameId = requestAnimationFrame(animate);
    };

    animate();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isRotating]);

  // Initialize Quiz Mode
  const startQuiz = useCallback(async () => {
    setMode(AppMode.QUIZ);
    setSelectedCountry(null);
    setCountryData(null);
    setLoadingQuiz(true);
    setLastQuizResult(null);
    
    const challenge = await generateQuizChallenge();
    setQuizChallenge(challenge);
    setLoadingQuiz(false);
  }, []);

  // Switch to Explore Mode
  const startExplore = () => {
    setMode(AppMode.EXPLORE);
    setQuizChallenge(null);
    setLastQuizResult(null);
    setSelectedCountry(null);
  };

  // --- Handlers ---

  const handlePolygonClick = useCallback(async (polygon: object) => {
    const feature = polygon as GeoJsonFeature;
    const clickedName = feature.properties.ADMIN; // e.g., "South Korea"

    // Stop rotation on interaction
    setIsRotating(false);

    if (mode === AppMode.EXPLORE) {
      if (selectedCountry === clickedName) return; // Already selected
      
      setSelectedCountry(clickedName);
      setLoadingInfo(true);
      
      // Fetch data
      const data = await fetchCountryDetails(clickedName);
      setCountryData(data);
      setLoadingInfo(false);
    } 
    else if (mode === AppMode.QUIZ && quizChallenge) {
      // Check answer logic
      const target = quizChallenge.targetCountry.toLowerCase().trim();
      const clicked = clickedName.toLowerCase().trim();
      
      // Flexible matching
      const isCorrect = clicked.includes(target) || target.includes(clicked);

      if (isCorrect) {
        setScore(prev => prev + 100);
        setLastQuizResult('correct');
        // Auto advance delay managed in QuizPanel logic usually, or here
        setTimeout(() => {
          setLastQuizResult(null);
          startQuiz(); // Get next question
        }, 3000); // Longer delay to read explanation
      } else {
        setLastQuizResult(null); // Clear previous correct/incorrect immediately if needed or manage differently
        setLastQuizResult('incorrect');
        setTimeout(() => setLastQuizResult(null), 2000);
      }
    }
  }, [mode, selectedCountry, quizChallenge, startQuiz]);

  // --- Globe Rendering Helpers ---

  const getPolygonColor = useCallback((d: object) => {
    const feature = d as GeoJsonFeature;
    const name = feature.properties.ADMIN;

    // Highlight selected country
    if (name === selectedCountry) return COLORS.selected;
    
    // Highlight hovered country
    if (name === hoveredCountry) return COLORS.hover;

    // Default: Transparent to show the earth texture underneath
    return COLORS.land;
  }, [selectedCountry, hoveredCountry]);

  const getPolygonAltitude = useCallback((d: object) => {
    const feature = d as GeoJsonFeature;
    const name = feature.properties.ADMIN;
    
    if (name === selectedCountry) return 0.12; // High lift for selected
    if (name === hoveredCountry) return 0.04; // Slight lift for hover
    
    return 0.005; // Barely above surface for texture
  }, [selectedCountry, hoveredCountry]);

  const getPolygonSideColor = useCallback((d: object) => {
      const feature = d as GeoJsonFeature;
      const name = feature.properties.ADMIN;

      if (name === selectedCountry) return 'rgba(59, 130, 246, 0.5)'; // Blue glow side
      if (name === hoveredCountry) return 'rgba(6, 182, 212, 0.5)'; // Cyan glow side

      return 'rgba(255, 255, 255, 0.02)'; // Very faint glass edge
  }, [selectedCountry, hoveredCountry]);

  const getPolygonLabel = useCallback((d: object) => {
    const feature = d as GeoJsonFeature;
    const name = feature.properties.ADMIN;

    return `
      <div style="
        background: rgba(0,0,0,0.85); 
        color: #fff; 
        padding: 6px 10px; 
        border-radius: 6px; 
        font-family: sans-serif;
        font-weight: 600;
        font-size: 12px;
        border: 1px solid rgba(255,255,255,0.1);
        box-shadow: 0 4px 12px rgba(0,0,0,0.5);
        backdrop-filter: blur(4px);
      ">
        ${name}
      </div>
    `;
  }, []);

  return (
    <div className="relative w-full h-screen bg-black overflow-hidden font-sans">
      
      {/* Parallax Background Layer */}
      <div className="absolute inset-0 -z-10 bg-black">
        {/* Deep Space Gradient */}
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,_#0f172a_0%,_#000_100%)]" />
        
        {/* Moving Star Field */}
        <div 
          ref={bgRef}
          className="absolute inset-0 opacity-50 mix-blend-screen transition-opacity duration-1000"
          style={{
            backgroundImage: 'url("//unpkg.com/three-globe/example/img/night-sky.png")',
            backgroundRepeat: 'repeat-x',
            backgroundSize: 'auto 100%' // Fit height, repeat width
          }}
        />
      </div>
      
      {/* Globe Canvas */}
      <Globe
        ref={globeEl}
        backgroundColor="rgba(0,0,0,0)" 
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        polygonsData={countries}
        polygonsTransitionDuration={300} // Smooth extrusion animation
        
        // 3D Altitude & Detail Settings
        polygonAltitude={getPolygonAltitude}
        polygonCapColor={getPolygonColor}
        polygonSideColor={getPolygonSideColor}
        polygonStrokeColor={() => 'rgba(255, 255, 255, 0.3)'} // Subtle brighter borders
        
        polygonLabel={getPolygonLabel}
        onPolygonClick={handlePolygonClick}
        onPolygonHover={(d) => {
            const feature = d as GeoJsonFeature | null;
            setHoveredCountry(feature ? feature.properties.ADMIN : null);
        }}
        
        // Cinematic Atmosphere
        atmosphereColor={COLORS.atmosphere}
        atmosphereAltitude={0.25} 
      />

      {/* Top Bar: Mode Switcher */}
      <div className="absolute top-6 left-6 z-20 flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center space-x-2 bg-black/50 backdrop-blur-md p-1.5 rounded-full border border-white/10 shadow-2xl">
          <button
            onClick={startExplore}
            className={`flex items-center px-5 py-2.5 rounded-full transition-all duration-300 ${
              mode === AppMode.EXPLORE
                ? 'bg-cyan-600 text-white shadow-lg shadow-cyan-500/30'
                : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <Compass className="w-4 h-4 mr-2" />
            <span className="font-bold text-sm tracking-wide">세계지리 탐구</span>
          </button>

          <button
            onClick={startQuiz}
            className={`flex items-center px-5 py-2.5 rounded-full transition-all duration-300 ${
              mode === AppMode.QUIZ
                ? 'bg-purple-600 text-white shadow-lg shadow-purple-500/30'
                : 'text-gray-400 hover:text-white hover:bg-white/10'
            }`}
          >
            <BrainCircuit className="w-4 h-4 mr-2" />
            <span className="font-bold text-sm tracking-wide">지리 퀴즈</span>
          </button>
        </div>
      </div>

      {/* Rotation Control Button (Bottom Right) */}
      <div className="absolute bottom-8 right-8 z-20 flex flex-col items-end space-y-4">
        <button 
            onClick={() => setIsRotating(!isRotating)}
            className={`p-4 rounded-full backdrop-blur-xl border transition-all duration-300 group ${
                isRotating 
                ? 'bg-white/10 border-white/20 hover:bg-white/20' 
                : 'bg-cyan-500/20 border-cyan-500 text-cyan-400 shadow-[0_0_20px_rgba(6,182,212,0.3)]'
            }`}
            title={isRotating ? "자전 멈춤" : "자전 시작"}
        >
            {isRotating ? (
                <Pause className="w-6 h-6 text-white group-hover:scale-110 transition-transform" />
            ) : (
                <Play className="w-6 h-6 text-cyan-400 group-hover:scale-110 transition-transform fill-current" />
            )}
        </button>

        {/* Branding */}
        <div className="text-right pointer-events-none select-none opacity-40">
            <div className="flex items-center justify-end space-x-2 mb-1">
                <Globe2 className="w-4 h-4 text-cyan-400" />
                <span className="font-bold text-white text-lg tracking-tighter font-space">GeoMind AI</span>
            </div>
            <p className="text-[10px] text-gray-400">Based on EBS World Geography</p>
        </div>
      </div>

      {/* Panels */}
      {mode === AppMode.EXPLORE && (
        <InfoPanel 
          data={countryData} 
          loading={loadingInfo} 
          onClose={() => {
            setSelectedCountry(null);
            setCountryData(null);
            setIsRotating(true); // Resume rotation on close
          }} 
        />
      )}

      {mode === AppMode.QUIZ && (
        <QuizPanel
          challenge={quizChallenge}
          loading={loadingQuiz}
          onNextChallenge={startQuiz}
          score={score}
          lastResult={lastQuizResult}
        />
      )}
    </div>
  );
};

export default App;