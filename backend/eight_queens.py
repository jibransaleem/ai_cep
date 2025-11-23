import numpy as np
import time
from typing import List, Tuple, Optional, Dict

# ============================================================================
# CORE 8-QUEENS CLASSES
# ============================================================================

class EightQueens:
    """Base class for 8-Queens problem."""
    
    def __init__(self, n: int = 8):
        self.n = n
    
    def count_attacks(self, state: List[int]) -> int:
        """Count number of attacking pairs of queens."""
        attacks = 0
        for i in range(len(state)):
            for j in range(i + 1, len(state)):
                if state[i] == state[j]:
                    attacks += 1
                elif abs(state[i] - state[j]) == abs(i - j):
                    attacks += 1
        return attacks
    
    def generate_random_state(self) -> List[int]:
        """Generate random initial state."""
        return [int(x) for x in np.random.randint(0, self.n, self.n)]
    
    def is_solution(self, state: List[int]) -> bool:
        """Check if state is a solution."""
        return self.count_attacks(state) == 0


class HillClimbingSolver(EightQueens):
    """Hill Climbing solver with random restart."""
    
    def __init__(self, n: int = 8, max_restarts: int = 100, max_iterations: int = 1000):
        super().__init__(n)
        self.max_restarts = max_restarts
        self.max_iterations = max_iterations
        self.history = []
        self.attack_history = []
    
    def get_neighbors(self, state: List[int]) -> List[List[int]]:
        """Generate all neighbors."""
        neighbors = []
        for col in range(self.n):
            for row in range(self.n):
                if state[col] != row:
                    neighbor = state.copy()
                    neighbor[col] = row
                    neighbors.append(neighbor)
        return neighbors
    
    def hill_climb_single(self, initial_state: List[int]) -> Tuple[List[int], int, bool]:
        """Single hill climbing attempt."""
        current = initial_state.copy()
        iterations = 0
        self.history = [current.copy()]
        self.attack_history = [self.count_attacks(current)]
        
        while iterations < self.max_iterations:
            iterations += 1
            current_attacks = self.count_attacks(current)
            
            if current_attacks == 0:
                return current, iterations, True
            
            neighbors = self.get_neighbors(current)
            best_neighbor = None
            best_attacks = current_attacks
            
            for neighbor in neighbors:
                neighbor_attacks = self.count_attacks(neighbor)
                if neighbor_attacks < best_attacks:
                    best_attacks = neighbor_attacks
                    best_neighbor = neighbor
            
            if best_neighbor is None:
                return current, iterations, False
            
            current = best_neighbor
            self.history.append(current.copy())
            self.attack_history.append(self.count_attacks(current))
        
        return current, iterations, False
    
    def solve(self, initial_state: Optional[List[int]] = None) -> dict:
        """Solve with random restart."""
        start_time = time.time()
        total_iterations = 0
        restarts = 0
        all_histories = []
        
        if initial_state is None:
            initial_state = self.generate_random_state()
        
        current_state = initial_state.copy()
        original_state = initial_state.copy()
        
        for restart in range(self.max_restarts):
            restarts = restart + 1
            solution, iterations, success = self.hill_climb_single(current_state)
            total_iterations += iterations
            all_histories.append({
                'restart': restart,
                'history': self.history.copy(),
                'attacks': self.attack_history.copy()
            })
            
            if success:
                return {
                    'method': 'Hill Climbing',
                    'solution': solution,
                    'success': True,
                    'restarts': restarts,
                    'iterations': total_iterations,
                    'runtime': time.time() - start_time,
                    'history': self.history,
                    'attack_history': self.attack_history,
                    'all_histories': all_histories,
                    'initial_state': original_state
                }
            
            current_state = self.generate_random_state()
        
        return {
            'method': 'Hill Climbing',
            'solution': solution,
            'success': False,
            'restarts': restarts,
            'iterations': total_iterations,
            'runtime': time.time() - start_time,
            'history': self.history,
            'attack_history': self.attack_history,
            'all_histories': all_histories,
            'initial_state': original_state
        }


class CSPBacktrackingSolver(EightQueens):
    """CSP with basic backtracking."""
    
    def __init__(self, n: int = 8):
        super().__init__(n)
        self.iterations = 0
        self.history = []
        self.attack_history = []
    
    def is_safe(self, state: List[int], col: int, row: int) -> bool:
        """Check if placement is safe."""
        for c in range(col):
            if state[c] == row or abs(state[c] - row) == abs(c - col):
                return False
        return True
    
    def backtrack(self, state: List[int], col: int) -> bool:
        """Backtracking algorithm."""
        self.iterations += 1
        current_state = state.copy()
        display_state = [s if s != -1 else 0 for s in current_state]
        self.history.append(display_state)
        self.attack_history.append(self.count_attacks(display_state))
        
        if col >= self.n:
            return True
        
        for row in range(self.n):
            if self.is_safe(state, col, row):
                state[col] = row
                if self.backtrack(state, col + 1):
                    return True
                state[col] = -1
        
        return False
    
    def solve(self, initial_state: Optional[List[int]] = None) -> dict:
        """Solve using backtracking."""
        start_time = time.time()
        self.iterations = 0
        self.history = []
        self.attack_history = []
        
        state = [-1] * self.n
        success = self.backtrack(state, 0)
        
        return {
            'method': 'CSP Backtracking',
            'solution': state if success else None,
            'success': success,
            'iterations': self.iterations,
            'runtime': time.time() - start_time,
            'history': self.history,
            'attack_history': self.attack_history,
            'initial_state': initial_state
        }


class CSPEnhancedSolver(EightQueens):
    """Enhanced CSP with Forward Checking and MRV."""
    
    def __init__(self, n: int = 8):
        super().__init__(n)
        self.iterations = 0
        self.history = []
        self.attack_history = []
    
    def forward_check(self, domains: List[set], col: int, row: int) -> Optional[List[set]]:
        """Forward checking."""
        new_domains = [d.copy() for d in domains]
        
        for c in range(col + 1, self.n):
            new_domains[c].discard(row)
            diff = c - col
            new_domains[c].discard(row + diff)
            new_domains[c].discard(row - diff)
            
            if len(new_domains[c]) == 0:
                return None
        
        return new_domains
    
    def select_mrv_variable(self, state: List[int], domains: List[set]) -> int:
        """MRV heuristic - select variable with minimum remaining values."""
        min_values = float('inf')
        mrv_col = -1
        
        for col in range(self.n):
            if state[col] == -1:
                if len(domains[col]) < min_values:
                    min_values = len(domains[col])
                    mrv_col = col
        
        return mrv_col
    
    def backtrack_fc(self, state: List[int], domains: List[set]) -> bool:
        """Backtracking with Forward Checking and MRV."""
        self.iterations += 1
        display_state = [s if s != -1 else 0 for s in state]
        self.history.append(display_state)
        self.attack_history.append(self.count_attacks(display_state))
        
        if -1 not in state:
            return True
        
        col = self.select_mrv_variable(state, domains)
        if col == -1:
            return True
        
        for row in list(domains[col]):
            state[col] = row
            new_domains = self.forward_check(domains, col, row)
            
            if new_domains is not None:
                if self.backtrack_fc(state, new_domains):
                    return True
            
            state[col] = -1
        
        return False
    
    def solve(self, initial_state: Optional[List[int]] = None) -> dict:
        """Solve using enhanced CSP."""
        start_time = time.time()
        self.iterations = 0
        self.history = []
        self.attack_history = []
        
        state = [-1] * self.n
        domains = [set(range(self.n)) for _ in range(self.n)]
        success = self.backtrack_fc(state, domains)
        
        return {
            'method': 'CSP Enhanced',
            'solution': state if success else None,
            'success': success,
            'iterations': self.iterations,
            'runtime': time.time() - start_time,
            'history': self.history,
            'attack_history': self.attack_history,
            'initial_state': initial_state
        }


def compare_algorithms(board_size: int = 8, max_restarts: int = 50, initial_state: Optional[List[int]] = None) -> Dict:
    """Compare all three algorithms."""
    base = EightQueens(board_size)
    
    if initial_state is None:
        initial_state = base.generate_random_state()
    
    results = {}
    
    # Hill Climbing
    hc_solver = HillClimbingSolver(board_size, max_restarts, 500)
    results['Hill Climbing'] = hc_solver.solve(initial_state.copy())
    
    # CSP Backtracking
    csp_solver = CSPBacktrackingSolver(board_size)
    results['CSP Backtracking'] = csp_solver.solve(initial_state.copy())
    
    # Enhanced CSP
    cspe_solver = CSPEnhancedSolver(board_size)
    results['CSP Enhanced'] = cspe_solver.solve(initial_state.copy())
    
    # Summary stats
    fastest = min(results.items(), key=lambda x: x[1]['runtime'])
    most_efficient = min(results.items(), key=lambda x: x[1]['iterations'])
    success_count = sum(1 for r in results.values() if r['success'])
    
    return {
        'results': results,
        'summary': {
            'fastest_method': fastest[0],
            'fastest_time': fastest[1]['runtime'],
            'most_efficient_method': most_efficient[0],
            'most_efficient_iterations': most_efficient[1]['iterations'],
            'success_rate': f"{success_count}/3",
            'initial_state': initial_state
        }
    }
