import React, { useState, useCallback } from 'react';
import axios from 'axios';
import ChessBoard from '../components/ChessBoard';
import MetricsCard from '../components/MetricsCard';
import ControlPanel from '../components/ControlPanel';
import HistoryPlayer from '../components/HistoryPlayer';
import { Loader2, Info, Zap } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const CSPEnhancedView = () => {
  const [boardSize, setBoardSize] = useState(8);
  const [result, setResult] = useState(null);
  const [currentState, setCurrentState] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSolve = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${API}/solve/csp-enhanced`, {
        board_size: boardSize
      });
      
      setResult(response.data);
      if (response.data.solution) {
        setCurrentState(response.data.solution);
      }
    } catch (error) {
      console.error('Error solving:', error);
      alert('Failed to solve. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResult(null);
    setCurrentState(null);
  };

  const handleStepChange = useCallback((state) => {
    setCurrentState(state);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-violet-100 via-fuchsia-100 to-rose-100 p-4 md:p-8" data-testid="csp-enhanced-view">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3">
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-violet-600 via-fuchsia-600 to-rose-600 bg-clip-text text-transparent">
              ⚡ Enhanced CSP Solver
            </h1>
            <Zap className="w-10 h-10 text-amber-500 animate-pulse" />
          </div>
          <p className="text-gray-700 max-w-2xl mx-auto font-medium">
            Advanced CSP with Forward Checking and MRV heuristic for optimal performance.
          </p>
        </div>

        {/* Info Banner */}
        <div className="bg-gradient-to-r from-violet-50 to-fuchsia-50 border-2 border-violet-300 rounded-xl p-4 flex items-start gap-3 shadow-md">
          <Info className="w-5 h-5 text-violet-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-violet-900">
            <strong>How it works:</strong> Uses Forward Checking to prune the search space early and 
            Minimum Remaining Values (MRV) heuristic to choose the most constrained variable first, 
            resulting in significantly fewer iterations.
          </div>
        </div>

        {/* Main Content */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left Column - Controls */}
          <div className="space-y-6">
            <ControlPanel
              boardSize={boardSize}
              setBoardSize={setBoardSize}
              onSolve={handleSolve}
              onReset={handleReset}
              onRandomize={() => {}} // Enhanced CSP doesn't use initial state
              isLoading={isLoading}
              disabled={false}
            />

            {result && (
              <div className="bg-white rounded-xl p-6 shadow-lg border-2 border-violet-200">
                <h3 className="text-lg font-semibold mb-3 text-violet-900">Algorithm Stats</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Method:</span>
                    <span className="font-semibold text-violet-600">{result.method}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">History Steps:</span>
                    <span className="font-semibold">{result.history?.length || 0}</span>
                  </div>
                  <div className="mt-3 pt-3 border-t">
                    <div className="flex items-center gap-2 text-xs text-green-600 font-semibold">
                      <Zap className="w-3 h-3" />
                      Optimized with FC + MRV
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Center Column - Board */}
          <div className="lg:col-span-2 space-y-6">
            {/* Metrics */}
            <MetricsCard result={result} isLoading={isLoading} />

            {/* Loading State */}
            {isLoading && (
              <div className="flex items-center justify-center py-12">
                <div className="text-center space-y-4">
                  <Loader2 className="w-12 h-12 animate-spin text-violet-600 mx-auto" />
                  <p className="text-gray-700 font-medium">Solving puzzle with enhanced algorithm...</p>
                </div>
              </div>
            )}

            {/* Chess Board */}
            {!isLoading && currentState && (
              <ChessBoard 
                state={currentState} 
                boardSize={boardSize}
                showAttacks={false}
              />
            )}

            {/* Empty State */}
            {!isLoading && !currentState && (
              <div className="bg-white rounded-xl p-12 text-center shadow-lg border-2 border-violet-200">
                <div className="text-gray-400 mb-4">
                  <div className="text-6xl mb-4">♛</div>
                  <p className="text-lg text-gray-600">No puzzle loaded</p>
                  <p className="text-sm mt-2">Click "Solve" to start solving with Enhanced CSP</p>
                </div>
              </div>
            )}

            {/* History Player */}
            {result && result.history && result.history.length > 0 && (
              <HistoryPlayer
                history={result.history}
                attackHistory={result.attack_history}
                onStepChange={handleStepChange}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CSPEnhancedView;