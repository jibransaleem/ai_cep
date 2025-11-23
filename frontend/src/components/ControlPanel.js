import React from 'react';
import { Play, RotateCcw, Shuffle } from 'lucide-react';

const ControlPanel = ({ 
  boardSize, 
  setBoardSize, 
  onSolve, 
  onReset, 
  onRandomize,
  isLoading,
  disabled = false 
}) => {
  return (
    <div className="bg-white rounded-xl p-6 shadow-lg" data-testid="control-panel">
      <div className="space-y-4">
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Board Size: {boardSize}x{boardSize}
          </label>
          <input
            type="range"
            min="4"
            max="12"
            value={boardSize}
            onChange={(e) => setBoardSize(parseInt(e.target.value))}
            disabled={isLoading || disabled}
            data-testid="board-size-slider"
            className="w-full h-2 bg-gradient-to-r from-purple-200 to-blue-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
          />
          <div className="flex justify-between text-xs text-gray-500 mt-1">
            <span>4</span>
            <span>8</span>
            <span>12</span>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <button
            onClick={onSolve}
            disabled={isLoading || disabled}
            data-testid="solve-button"
            className="flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-blue-600 text-white rounded-lg hover:from-purple-700 hover:to-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
          >
            <Play className="w-4 h-4" />
            Solve
          </button>
          
          <button
            onClick={onRandomize}
            disabled={isLoading || disabled}
            data-testid="randomize-button"
            className="flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-green-600 to-teal-600 text-white rounded-lg hover:from-green-700 hover:to-teal-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
          >
            <Shuffle className="w-4 h-4" />
            Random
          </button>

          <button
            onClick={onReset}
            disabled={isLoading || disabled}
            data-testid="reset-button"
            className="flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-gray-600 to-gray-700 text-white rounded-lg hover:from-gray-700 hover:to-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </button>
        </div>
      </div>
    </div>
  );
};

export default ControlPanel;