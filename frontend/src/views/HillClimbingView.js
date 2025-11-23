import React, { useState, useCallback } from 'react';
import axios from 'axios';
import ChessBoard from '../components/ChessBoard';
import MetricsCard from '../components/MetricsCard';
import ControlPanel from '../components/ControlPanel';
import HistoryPlayer from '../components/HistoryPlayer';
import { Loader2, Info } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const HillClimbingView = () => {
  const [boardSize, setBoardSize] = useState(8);
  const [result, setResult] = useState(null);
  const [currentState, setCurrentState] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [initialState, setInitialState] = useState(null);

  const handleSolve = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${API}/solve/hill-climbing`, {
        board_size: boardSize,
        initial_state: initialState,
        max_restarts: 50,
        max_iterations: 500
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

  const handleRandomize = async () => {
    try {
      const response = await axios.get(`${API}/generate-random-state/${boardSize}`);
      setInitialState(response.data.state);
      setCurrentState(response.data.state);
      setResult(null);
    } catch (error) {
      console.error('Error generating random state:', error);
    }
  };

  const handleReset = () => {
    setResult(null);
    setCurrentState(null);
    setInitialState(null);
  };

  const handleStepChange = useCallback((state) => {
    setCurrentState(state);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-100 via-purple-100 to-pink-100 p-4 md:p-8" data-testid="hill-climbing-view">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            🏔️ Hill Climbing Solver
          </h1>
          <p className="text-gray-700 max-w-2xl mx-auto font-medium">
            Iterative improvement with random restart. Explores neighbors and always moves to better states.
          </p>
        </div>

        {/* Info Banner */}
        <div className="bg-gradient-to-r from-indigo-50 to-purple-50 border-2 border-indigo-300 rounded-xl p-4 flex items-start gap-3 shadow-md">
          <Info className="w-5 h-5 text-indigo-600 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-indigo-900">
            <strong>How it works:</strong> Starts with a random configuration, evaluates all neighbors, 
            and moves to the best neighbor. If stuck in local maximum, restarts with a new random state.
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
              onRandomize={handleRandomize}
              isLoading={isLoading}
            />

            {result && (
              <div className="bg-white rounded-xl p-6 shadow-lg border-2 border-indigo-200">
                <h3 className="text-lg font-semibold mb-3 text-indigo-900">Algorithm Stats</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Method:</span>
                    <span className="font-semibold text-indigo-600">{result.method}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">History Steps:</span>
                    <span className="font-semibold">{result.history?.length || 0}</span>
                  </div>
                  {result.initial_state && (
                    <div className="mt-3 pt-3 border-t">
                      <div className="text-gray-600 mb-1">Initial State:</div>
                      <div className="font-mono text-xs bg-indigo-50 p-2 rounded border border-indigo-200">
                        [{result.initial_state.join(', ')}]
                      </div>
                    </div>
                  )}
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
                  <Loader2 className="w-12 h-12 animate-spin text-indigo-600 mx-auto" />
                  <p className="text-gray-700 font-medium">Solving puzzle...</p>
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
              <div className="bg-white rounded-xl p-12 text-center shadow-lg border-2 border-indigo-200">
                <div className="text-gray-400 mb-4">
                  <div className="text-6xl mb-4">♛</div>
                  <p className="text-lg text-gray-600">No puzzle loaded</p>
                  <p className="text-sm mt-2">Click "Random" to generate a puzzle or "Solve" to start with a random state</p>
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

export default HillClimbingView;