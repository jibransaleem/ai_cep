import React from 'react';

const ChessBoard = ({ state, boardSize = 8, showAttacks = false, attackingPairs = [] }) => {
  const renderSquare = (row, col) => {
    const isLight = (row + col) % 2 === 0;
    const hasQueen = state && state[col] === (boardSize - 1 - row);
    const isAttacking = attackingPairs.some(
      pair => (pair[0] === col && state[pair[0]] === (boardSize - 1 - row)) ||
              (pair[1] === col && state[pair[1]] === (boardSize - 1 - row))
    );
    
    return (
      <div
        key={`${row}-${col}`}
        data-testid={`square-${row}-${col}`}
        className={`
          aspect-square flex items-center justify-center text-2xl sm:text-3xl md:text-4xl lg:text-5xl
          transition-all duration-300
          ${isLight ? 'bg-amber-100' : 'bg-amber-800'}
          ${hasQueen ? 'scale-110' : ''}
          ${isAttacking && showAttacks ? 'ring-4 ring-red-500 ring-inset' : ''}
        `}
      >
        {hasQueen && (
          <span className={`${isAttacking && showAttacks ? 'text-red-600' : 'text-gray-800'} drop-shadow-lg animate-fadeIn`}>
            ♛
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-2xl mx-auto p-4">
      <div 
        className="grid gap-0 border-4 border-amber-900 rounded-lg overflow-hidden shadow-2xl"
        style={{ gridTemplateColumns: `repeat(${boardSize}, minmax(0, 1fr))` }}
        data-testid="chess-board"
      >
        {Array.from({ length: boardSize }, (_, row) =>
          Array.from({ length: boardSize }, (_, col) => renderSquare(row, col))
        )}
      </div>
    </div>
  );
};

export default ChessBoard;