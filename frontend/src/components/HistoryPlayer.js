import React, { useState, useEffect } from 'react';
import { Play, Pause, SkipBack, SkipForward, ChevronsLeft, ChevronsRight } from 'lucide-react';

const HistoryPlayer = ({ history, onStepChange, attackHistory }) => {
  const [currentStep, setCurrentStep] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playSpeed, setPlaySpeed] = useState(500);

  useEffect(() => {
    if (!history || history.length === 0) {
      setCurrentStep(0);
      return;
    }
    
    if (currentStep >= history.length) {
      setCurrentStep(history.length - 1);
    }
  }, [history]);

  useEffect(() => {
    if (history && history[currentStep]) {
      onStepChange(history[currentStep], currentStep);
    }
  }, [currentStep, history, onStepChange]);

  useEffect(() => {
    if (!isPlaying || !history || currentStep >= history.length - 1) {
      setIsPlaying(false);
      return;
    }

    const timer = setTimeout(() => {
      setCurrentStep(prev => Math.min(prev + 1, history.length - 1));
    }, playSpeed);

    return () => clearTimeout(timer);
  }, [isPlaying, currentStep, history, playSpeed]);

  if (!history || history.length === 0) return null;

  const handlePlayPause = () => {
    if (currentStep >= history.length - 1) {
      setCurrentStep(0);
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const currentAttacks = attackHistory && attackHistory[currentStep] !== undefined 
    ? attackHistory[currentStep] 
    : 0;

  return (
    <div className="bg-white rounded-xl p-6 shadow-lg" data-testid="history-player">
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-800">
              Step {currentStep + 1} / {history.length}
            </h3>
            <p className="text-sm text-gray-600">
              Conflicts: <span className="font-bold text-red-600">{currentAttacks}</span>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <label className="text-xs text-gray-600">Speed:</label>
            <select
              value={playSpeed}
              onChange={(e) => setPlaySpeed(parseInt(e.target.value))}
              className="px-2 py-1 border border-gray-300 rounded text-sm"
              data-testid="speed-selector"
            >
              <option value="100">Fast</option>
              <option value="500">Normal</option>
              <option value="1000">Slow</option>
            </select>
          </div>
        </div>

        <div className="space-y-2">
          <input
            type="range"
            min="0"
            max={history.length - 1}
            value={currentStep}
            onChange={(e) => setCurrentStep(parseInt(e.target.value))}
            data-testid="history-slider"
            className="w-full h-2 bg-gradient-to-r from-purple-200 to-blue-200 rounded-lg appearance-none cursor-pointer"
          />
          
          <div className="flex justify-center gap-2">
            <button
              onClick={() => setCurrentStep(0)}
              disabled={currentStep === 0}
              data-testid="first-step-button"
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronsLeft className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
              data-testid="prev-step-button"
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <SkipBack className="w-5 h-5" />
            </button>
            
            <button
              onClick={handlePlayPause}
              data-testid="play-pause-button"
              className="p-2 rounded-lg bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700 transition-colors"
            >
              {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
            </button>
            
            <button
              onClick={() => setCurrentStep(Math.min(history.length - 1, currentStep + 1))}
              disabled={currentStep >= history.length - 1}
              data-testid="next-step-button"
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <SkipForward className="w-5 h-5" />
            </button>
            
            <button
              onClick={() => setCurrentStep(history.length - 1)}
              disabled={currentStep >= history.length - 1}
              data-testid="last-step-button"
              className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
            >
              <ChevronsRight className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HistoryPlayer;