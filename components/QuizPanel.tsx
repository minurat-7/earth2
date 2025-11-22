import React, { useState } from 'react';
import { QuizChallenge } from '../types';
import { HelpCircle, RefreshCw, Trophy, AlertCircle, CheckCircle2 } from 'lucide-react';

interface QuizPanelProps {
  challenge: QuizChallenge | null;
  loading: boolean;
  onNextChallenge: () => void;
  score: number;
  lastResult: 'correct' | 'incorrect' | null;
}

const QuizPanel: React.FC<QuizPanelProps> = ({ challenge, loading, onNextChallenge, score, lastResult }) => {
  const [showHint, setShowHint] = useState(false);
  const [showExplanation, setShowExplanation] = useState(false);

  // Reset explanation when challenge changes
  React.useEffect(() => {
    setShowExplanation(false);
    setShowHint(false);
  }, [challenge]);

  // Show explanation when correct answer is given
  React.useEffect(() => {
    if (lastResult === 'correct') {
      setShowExplanation(true);
    }
  }, [lastResult]);

  return (
    <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 w-full max-w-2xl px-4 z-20">
      <div className="bg-black/80 backdrop-blur-xl border border-purple-500/30 rounded-3xl p-6 shadow-[0_0_50px_rgba(168,85,247,0.2)]">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-600 p-2 rounded-lg shadow-lg shadow-purple-500/20">
              <Trophy className="w-5 h-5 text-white" />
            </div>
            <div>
              <p className="text-xs text-purple-300 uppercase tracking-wider font-bold">세계지리 점수</p>
              <p className="text-2xl font-black font-space text-white">{score}</p>
            </div>
          </div>
          <button 
            onClick={() => {
                onNextChallenge();
            }}
            disabled={loading}
            className="flex items-center px-4 py-2 bg-white/10 hover:bg-white/20 rounded-full text-sm transition-all disabled:opacity-50 font-medium text-white"
          >
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            {loading ? '출제 중...' : '다음 문제'}
          </button>
        </div>

        {/* Content */}
        {challenge && !loading && (
          <div className="text-center space-y-4">
             <div className="relative">
                <div className="bg-white/5 rounded-xl p-6 border border-white/10">
                    <h3 className="text-xl md:text-2xl font-bold text-white leading-relaxed">
                    "{challenge.riddle}"
                    </h3>
                </div>
                
                {/* Feedback Overlay */}
                {lastResult && (
                    <div className={`absolute inset-0 flex items-center justify-center backdrop-blur-md rounded-xl transition-all z-10 ${lastResult === 'correct' ? 'bg-green-900/80' : 'bg-red-900/80'}`}>
                        <span className={`text-3xl font-black flex items-center ${lastResult === 'correct' ? 'text-green-300' : 'text-red-300'}`}>
                            {lastResult === 'correct' ? <CheckCircle2 className="w-8 h-8 mr-2"/> : null}
                            {lastResult === 'correct' ? '정답입니다!' : '다시 찾아보세요!'}
                        </span>
                    </div>
                )}
             </div>

            {showExplanation ? (
                 <div className="bg-green-900/20 border border-green-500/30 px-5 py-4 rounded-xl text-left animate-in fade-in slide-in-from-bottom-2">
                    <p className="text-green-400 font-bold text-sm mb-1">해설</p>
                    <p className="text-gray-200 text-sm leading-relaxed">
                        {challenge.explanation}
                    </p>
                 </div>
            ) : (
                <div className="flex justify-center space-x-4">
                {!showHint ? (
                    <button 
                    onClick={() => setShowHint(true)}
                    className="text-sm text-gray-400 hover:text-purple-400 flex items-center transition-colors px-4 py-2 rounded-full hover:bg-white/5"
                    >
                    <HelpCircle className="w-4 h-4 mr-2" />
                    힌트 보기
                    </button>
                ) : (
                    <div className="bg-purple-900/20 border border-purple-500/30 px-4 py-2 rounded-lg inline-flex items-center">
                    <AlertCircle className="w-4 h-4 mr-2 text-purple-400" />
                    <p className="text-purple-200 text-sm">
                        {challenge.hint}
                    </p>
                    </div>
                )}
                </div>
            )}
            
            {!showExplanation && (
                <p className="text-xs text-gray-500 mt-4 uppercase tracking-widest">지구본에서 정답 국가를 클릭하세요</p>
            )}
          </div>
        )}

        {loading && !challenge && (
            <div className="text-center py-12">
                <div className="inline-block w-2 h-2 bg-purple-500 rounded-full animate-bounce mr-1"></div>
                <div className="inline-block w-2 h-2 bg-purple-500 rounded-full animate-bounce mr-1 delay-75"></div>
                <div className="inline-block w-2 h-2 bg-purple-500 rounded-full animate-bounce delay-150"></div>
                <p className="text-purple-300 mt-4 font-medium">수능특강 DB를 분석하여 문제를 출제 중입니다...</p>
            </div>
        )}
      </div>
    </div>
  );
};

export default QuizPanel;