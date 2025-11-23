import React, { useState } from 'react';
import axios from 'axios';
import ChessBoard from '../components/ChessBoard';
import { Loader2, Trophy, Zap, Target, Clock, Info } from 'lucide-react';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const ComparisonView = () => {
  const [boardSize, setBoardSize] = useState(8);
  const [results, setResults] = useState(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleCompare = async () => {
    setIsLoading(true);
    try {
      const response = await axios.post(`${API}/solve/compare`, {
        board_size: boardSize,
        max_restarts: 50
      });
      
      setResults(response.data);
    } catch (error) {
      console.error('Error comparing algorithms:', error);
      alert('Failed to compare algorithms. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleReset = () => {
    setResults(null);
  };

  const getMethodColor = (method) => {
    if (method.includes('Hill')) return 'from-indigo-600 via-purple-600 to-pink-600';
    if (method.includes('Enhanced')) return 'from-violet-600 via-fuchsia-600 to-rose-600';
    return 'from-emerald-600 via-teal-600 to-cyan-600';
  };

  const getMethodBgColor = (method) => {
    if (method.includes('Hill')) return 'bg-gradient-to-br from-indigo-50 to-purple-50 border-2 border-indigo-200';
    if (method.includes('Enhanced')) return 'bg-gradient-to-br from-violet-50 to-fuchsia-50 border-2 border-violet-200';
    return 'bg-gradient-to-br from-emerald-50 to-teal-50 border-2 border-emerald-200';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-100 via-orange-100 to-red-100 p-4 md:p-8" data-testid="comparison-view">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="flex items-center justify-center gap-3">
            <Trophy className="w-12 h-12 text-amber-500 animate-bounce" />
            <h1 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-amber-600 via-orange-600 to-red-600 bg-clip-text text-transparent">
              🏆 Algorithm Comparison
            </h1>
          </div>
          <p className="text-gray-700 max-w-2xl mx-auto font-medium">
            Compare all three algorithms side-by-side with the same puzzle configuration.
          </p>
        </div>

        {/* Info Banner */}
        <div className="bg-gradient-to-r from-amber-50 to-orange-50 border-2 border-amber-300 rounded-xl p-4 flex items-start gap-3 shadow-md">
          <Info className="w-5 h-5 text-amber-700 mt-0.5 flex-shrink-0" />
          <div className="text-sm text-amber-900">
            Run all three algorithms simultaneously to see which performs best in terms of speed, 
            efficiency, and success rate for the same initial conditions.
          </div>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-xl p-6 shadow-lg border-2 border-amber-200">
          <div className="flex flex-col md:flex-row items-center gap-4">
            <div className="flex-1">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Board Size: {boardSize}x{boardSize}
              </label>
              <input
                type="range"
                min="4"
                max="12"
                value={boardSize}
                onChange={(e) => setBoardSize(parseInt(e.target.value))}
                disabled={isLoading}
                data-testid="comparison-board-size"
                className="w-full h-2 bg-gradient-to-r from-amber-200 to-orange-200 rounded-lg appearance-none cursor-pointer disabled:opacity-50"
              />
            </div>
            
            <div className="flex gap-2">
              <button
                onClick={handleCompare}
                disabled={isLoading}
                data-testid="compare-button"
                className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-lg hover:from-amber-700 hover:to-orange-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-md hover:shadow-lg font-semibold"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Comparing...
                  </>
                ) : (
                  <>
                    <Trophy className="w-5 h-5" />
                    Compare All
                  </>
                )}
              </button>

              {results && (
                <button
                  onClick={handleReset}
                  disabled={isLoading}
                  data-testid="comparison-reset-button"
                  className="px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-all shadow-md font-semibold"
                >
                  Reset
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <div className="text-center space-y-4">
              <Loader2 className="w-16 h-16 animate-spin text-orange-600 mx-auto" />
              <p className="text-gray-600 text-lg">Running all algorithms...</p>
              <p className="text-sm text-gray-500">This may take a moment</p>
            </div>
          </div>
        )}

        {/* Results */}
        {results && !isLoading && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-amber-400 via-orange-500 to-red-500 rounded-xl p-6 text-white shadow-2xl hover:scale-105 transition-transform border-2 border-amber-300">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-6 h-6" />
                  <span className="text-sm font-bold opacity-95">⚡ Fastest Method</span>
                </div>
                <div className="text-3xl font-bold drop-shadow-lg">{results.summary.fastest_method}</div>
                <div className="text-sm font-semibold opacity-95 mt-1">
                  {(results.summary.fastest_time * 1000).toFixed(2)}ms
                </div>
              </div>

              <div className="bg-gradient-to-br from-indigo-400 via-purple-500 to-pink-500 rounded-xl p-6 text-white shadow-2xl hover:scale-105 transition-transform border-2 border-indigo-300">
                <div className="flex items-center gap-2 mb-2">
                  <Target className="w-6 h-6" />
                  <span className="text-sm font-bold opacity-95">🎯 Most Efficient</span>
                </div>
                <div className="text-3xl font-bold drop-shadow-lg">{results.summary.most_efficient_method}</div>
                <div className="text-sm font-semibold opacity-95 mt-1">
                  {results.summary.most_efficient_iterations.toLocaleString()} iterations
                </div>
              </div>

              <div className="bg-gradient-to-br from-emerald-400 via-teal-500 to-cyan-500 rounded-xl p-6 text-white shadow-2xl hover:scale-105 transition-transform border-2 border-emerald-300">
                <div className="flex items-center gap-2 mb-2">
                  <Trophy className="w-6 h-6" />
                  <span className="text-sm font-bold opacity-95">✓ Success Rate</span>
                </div>
                <div className="text-3xl font-bold drop-shadow-lg">{results.summary.success_rate}</div>
                <div className="text-sm font-semibold opacity-95 mt-1">
                  {((parseInt(results.summary.success_rate.split('/')[0]) / 3) * 100).toFixed(0)}% success
                </div>
              </div>
            </div>

            {/* Detailed Comparison */}
            <div className="grid md:grid-cols-3 gap-6">
              {Object.entries(results.results).map(([method, result]) => {
                const isFastest = method === results.summary.fastest_method;
                const isMostEfficient = method === results.summary.most_efficient_method;
                
                return (
                  <div key={method} className="space-y-4">
                    {/* Method Header */}
                    <div className={`${getMethodBgColor(method)} border rounded-xl p-4`}>
                      <div className="flex items-start justify-between mb-2">
                        <h3 className={`text-lg font-bold bg-gradient-to-r ${getMethodColor(method)} bg-clip-text text-transparent`}>
                          {method}
                        </h3>
                        <div className="flex gap-1">
                          {isFastest && (
                            <div className="bg-yellow-100 text-yellow-700 px-2 py-1 rounded text-xs font-semibold flex items-center gap-1">
                              <Zap className="w-3 h-3" />
                              Fastest
                            </div>
                          )}
                          {isMostEfficient && (
                            <div className="bg-blue-100 text-blue-700 px-2 py-1 rounded text-xs font-semibold flex items-center gap-1">
                              <Target className="w-3 h-3" />
                              Efficient
                            </div>
                          )}
                        </div>
                      </div>
                      
                      {/* Metrics */}
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Status:</span>
                          <span className={`font-semibold ${result.success ? 'text-green-600' : 'text-red-600'}`}>
                            {result.success ? '✓ Success' : '✗ Failed'}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Iterations:</span>
                          <span className="font-semibold">{result.iterations.toLocaleString()}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Runtime:</span>
                          <span className="font-semibold">{(result.runtime * 1000).toFixed(2)}ms</span>
                        </div>
                        {result.restarts !== undefined && (
                          <div className="flex justify-between">
                            <span className="text-gray-600">Restarts:</span>
                            <span className="font-semibold">{result.restarts}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Board */}
                    {result.solution && (
                      <div className="bg-white rounded-xl p-4 shadow-lg">
                        <ChessBoard 
                          state={result.solution} 
                          boardSize={boardSize}
                          showAttacks={false}
                        />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Comparison Table */}
            <div className="bg-white rounded-xl shadow-lg overflow-hidden border-2 border-amber-200">
              <div className="bg-gradient-to-r from-amber-100 via-orange-100 to-red-100 px-6 py-4 border-b-2 border-amber-200">
                <h3 className="text-xl font-bold text-gray-800">📊 Detailed Comparison Table</h3>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full" data-testid="comparison-table">
                  <thead className="bg-gradient-to-r from-amber-50 to-orange-50">
                    <tr>
                      <th className="px-6 py-4 text-left text-sm font-bold text-gray-800">Algorithm</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-gray-800">Success</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-gray-800">Iterations</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-gray-800">Runtime (ms)</th>
                      <th className="px-6 py-4 text-center text-sm font-bold text-gray-800">Restarts</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {Object.entries(results.results).map(([method, result]) => (
                      <tr key={method} className="hover:bg-amber-50 transition-colors">
                        <td className="px-6 py-4 font-bold text-gray-900">{method}</td>
                        <td className="px-6 py-4 text-center">
                          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold shadow-sm ${
                            result.success ? 'bg-green-100 text-green-700 border-2 border-green-300' : 'bg-red-100 text-red-700 border-2 border-red-300'
                          }`}>
                            {result.success ? '✓' : '✗'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-center font-semibold text-gray-900">
                          {result.iterations.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 text-center font-semibold text-gray-900">
                          {(result.runtime * 1000).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-center font-semibold text-gray-900">
                          {result.restarts !== undefined ? result.restarts : '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!results && !isLoading && (
          <div className="bg-white rounded-xl p-12 text-center shadow-lg">
            <div className="text-gray-400 mb-4">
              <Trophy className="w-16 h-16 mx-auto mb-4" />
              <p className="text-lg">No comparison results yet</p>
              <p className="text-sm mt-2">Click "Compare All" to run all three algorithms and see which performs best</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ComparisonView;
