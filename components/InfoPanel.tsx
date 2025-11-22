import React from 'react';
import { CountryData } from '../types';
import { X, MapPin, Users, CloudRain, BookOpen, Sprout, Pickaxe, Info } from 'lucide-react';

interface InfoPanelProps {
  data: CountryData | null;
  loading: boolean;
  onClose: () => void;
}

const InfoPanel: React.FC<InfoPanelProps> = ({ data, loading, onClose }) => {
  if (!data && !loading) return null;

  return (
    <div className="absolute top-4 right-4 w-full max-w-md bg-black/90 backdrop-blur-xl border border-gray-700 rounded-2xl p-6 text-white shadow-2xl z-20 transition-all duration-300 max-h-[90vh] overflow-y-auto font-sans">
      {loading ? (
        <div className="flex flex-col items-center justify-center py-12 space-y-4">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-cyan-300 font-space animate-pulse font-medium">지리 데이터 분석 중...</p>
        </div>
      ) : data ? (
        <>
          <div className="flex justify-between items-start mb-4 border-b border-gray-700 pb-4">
            <div>
              <h2 className="text-3xl font-bold text-white tracking-tight">
                {data.name}
              </h2>
              <div className="flex items-center text-cyan-400 mt-1 text-sm font-medium">
                <MapPin className="w-4 h-4 mr-1" />
                {data.capital}
              </div>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-400 hover:text-white">
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700">
               <div className="flex items-center text-gray-400 mb-1 text-xs uppercase font-bold">
                  <Users className="w-3 h-3 mr-1" /> 인구
               </div>
               <p className="font-semibold text-sm">{data.population}</p>
            </div>
             <div className="bg-gray-800/50 p-3 rounded-lg border border-gray-700">
               <div className="flex items-center text-gray-400 mb-1 text-xs uppercase font-bold">
                  <Info className="w-3 h-3 mr-1" /> 언어
               </div>
               <p className="font-semibold text-sm">{data.language}</p>
            </div>
          </div>

          <div className="space-y-5">
            {/* Climate & Religion - Key Geography Concepts */}
            <div className="grid grid-cols-1 gap-3">
               <div className="flex items-start p-3 rounded-lg bg-blue-900/20 border border-blue-500/30">
                  <CloudRain className="w-5 h-5 mr-3 text-blue-400 mt-0.5 shrink-0" />
                  <div>
                      <h4 className="font-bold text-sm text-blue-300 mb-1">기후 (Climate)</h4>
                      <p className="text-sm text-gray-200">{data.climate}</p>
                  </div>
               </div>
               
               <div className="flex items-start p-3 rounded-lg bg-purple-900/20 border border-purple-500/30">
                  <BookOpen className="w-5 h-5 mr-3 text-purple-400 mt-0.5 shrink-0" />
                  <div>
                      <h4 className="font-bold text-sm text-purple-300 mb-1">종교 및 문화</h4>
                      <p className="text-sm text-gray-200">{data.religion}</p>
                  </div>
               </div>
            </div>

            {/* Economy / Resources */}
            <div className="space-y-3">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-wider border-l-2 border-green-500 pl-2">산업 및 자원</h3>
                
                <div className="flex items-start group">
                    <Sprout className="w-5 h-5 mr-3 text-green-400 mt-0.5 shrink-0 group-hover:text-green-300 transition-colors" />
                    <div>
                        <h4 className="font-bold text-sm text-gray-300">농목업</h4>
                        <p className="text-sm text-gray-400">{data.agriculture}</p>
                    </div>
                </div>

                <div className="flex items-start group">
                    <Pickaxe className="w-5 h-5 mr-3 text-amber-400 mt-0.5 shrink-0 group-hover:text-amber-300 transition-colors" />
                    <div>
                        <h4 className="font-bold text-sm text-gray-300">주요 자원</h4>
                        <p className="text-sm text-gray-400">{data.resources}</p>
                    </div>
                </div>
            </div>

            <div className="pt-4 border-t border-gray-700">
              <p className="text-sm text-gray-300 leading-relaxed italic">
                "{data.description}"
              </p>
               <div className="mt-3 text-xs text-gray-500 bg-gray-900 p-2 rounded border border-gray-800">
                 💡 {data.funFact}
               </div>
            </div>
          </div>
        </>
      ) : null}
    </div>
  );
};

export default InfoPanel;