class SudokuSolver {
    constructor() {
        this.grid = Array(9).fill().map(() => Array(9).fill(0));
        this.initialGrid = Array(9).fill().map(() => Array(9).fill(0));
        this.cells = [];
        this.counterCells = [];
        this.currentCell = null;
        this.isSolving = false;
        this.history = [];
        this.historyIndex = -1;
        this.redoHistory = [];
        
        this.initializeGrid();
        this.initializeCounter();
        this.setupEventListeners();
    }

    initializeGrid() {
        const gridContainer = document.getElementById('sudoku-grid');
        gridContainer.innerHTML = '';

        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const cell = document.createElement('div');
                cell.className = 'cell';
                cell.dataset.row = row;
                cell.dataset.col = col;
                cell.tabIndex = 0;
                cell.textContent = '';
                
                this.cells.push(cell);
                gridContainer.appendChild(cell);
            }
        }
        
        // Initialize undo and redo button states
        this.updateUndoButton();
        this.updateRedoButton();
    }

    initializeCounter() {
        const counterContainer = document.getElementById('digit-counter');
        counterContainer.innerHTML = '';

        for (let digit = 1; digit <= 9; digit++) {
            const counterCell = document.createElement('div');
            counterCell.className = 'counter-cell';
            counterCell.dataset.digit = digit;
            
            const numberSpan = document.createElement('span');
            numberSpan.className = 'counter-number';
            numberSpan.textContent = digit;
            
            const countSpan = document.createElement('span');
            countSpan.className = 'counter-count';
            countSpan.textContent = '0';
            
            counterCell.appendChild(numberSpan);
            counterCell.appendChild(countSpan);
            
            this.counterCells.push(counterCell);
            counterContainer.appendChild(counterCell);
        }
        
        this.updateCounter();
    }

    setupEventListeners() {
        // Cell click and keyboard events
        this.cells.forEach(cell => {
            cell.addEventListener('click', () => this.handleCellClick(cell));
            cell.addEventListener('keydown', (e) => this.handleCellKeydown(e, cell));
        });

        // Button events
        document.getElementById('solve-btn').addEventListener('click', () => this.solve());
        document.getElementById('undo-btn').addEventListener('click', () => this.undo());
        document.getElementById('redo-btn').addEventListener('click', () => this.redo());
        document.getElementById('clear-btn').addEventListener('click', () => this.clear());
        document.getElementById('puzzle-btn').addEventListener('click', () => this.loadPuzzleFromWeb());

        // Global keyboard events
        document.addEventListener('keydown', (e) => this.handleGlobalKeydown(e));
    }

    handleCellClick(cell) {
        if (this.isSolving) return;
        
        this.currentCell = cell;
        cell.focus();
    }

    handleCellKeydown(event, cell) {
        if (this.isSolving) return;

        const key = event.key;
        
        if (key >= '1' && key <= '9') {
            this.setCellValue(cell, parseInt(key));
            event.preventDefault();
        } else if (key === 'Backspace' || key === 'Delete' || key === '0') {
            this.setCellValue(cell, 0);
            event.preventDefault();
        } else if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
            this.navigateCell(event, cell);
            event.preventDefault();
        }
    }

    handleGlobalKeydown(event) {
        if (this.isSolving) return;

        const key = event.key.toLowerCase();
        
        if (key === 'z' && event.shiftKey) {
            // Shift+Z for redo
            this.redo();
            event.preventDefault();
        } else if (key === 'z' && (event.ctrlKey || event.metaKey)) {
            // Ctrl+Z or Cmd+Z for undo
            this.undo();
            event.preventDefault();
        } else if (key === 'z' && !event.ctrlKey && !event.metaKey && !event.shiftKey) {
            // Just 'z' for undo
            this.undo();
            event.preventDefault();
        }
    }

    navigateCell(event, currentCell) {
        const row = parseInt(currentCell.dataset.row);
        const col = parseInt(currentCell.dataset.col);
        let newRow = row;
        let newCol = col;

        switch (event.key) {
            case 'ArrowUp':
                newRow = Math.max(0, row - 1);
                break;
            case 'ArrowDown':
                newRow = Math.min(8, row + 1);
                break;
            case 'ArrowLeft':
                newCol = Math.max(0, col - 1);
                break;
            case 'ArrowRight':
                newCol = Math.min(8, col + 1);
                break;
        }

        const newCell = this.cells.find(cell => 
            parseInt(cell.dataset.row) === newRow && 
            parseInt(cell.dataset.col) === newCol
        );
        
        if (newCell) {
            newCell.focus();
        }
    }

    setCellValue(cell, value) {
        const row = parseInt(cell.dataset.row);
        const col = parseInt(cell.dataset.col);
        const oldValue = this.grid[row][col];
        
        // Only add to history if the value actually changed
        if (oldValue !== value) {
            this.addToHistory(row, col, oldValue, value);
        }
        
        this.grid[row][col] = value;
        this.initialGrid[row][col] = value;
        
        if (value === 0) {
            cell.textContent = '';
            cell.classList.remove('initial', 'solved', 'error', 'violation');
        } else {
            cell.textContent = value;
            cell.classList.add('initial');
            cell.classList.remove('solved', 'error', 'violation');
        }
        
        // Check for violations after setting the value
        this.checkForViolations();
        this.updateCounter();
        this.clearMessage();
        this.updateUndoButton();
        this.updateRedoButton();
    }

    async solve() {
        if (this.isSolving) return;
        
        this.isSolving = true;
        this.showMessage('Solving...', 'info');
        
        // Validate the current puzzle
        if (!this.isValidPuzzle()) {
            this.showMessage('Invalid puzzle! Please check your input.', 'error');
            this.isSolving = false;
            return;
        }

        // Create a copy of the grid for solving
        const gridCopy = this.grid.map(row => [...row]);
        
        // Try to solve
        const solved = await this.solveSudoku(gridCopy);
        
        if (solved) {
            this.displaySolution(gridCopy);
            this.showMessage('Puzzle solved successfully!', 'success');
        } else {
            this.showMessage('Unsolvable puzzle!', 'error');
        }
        
        this.isSolving = false;
    }

    isValidPuzzle() {
        // Check if the current grid is valid
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.grid[row][col] !== 0) {
                    const value = this.grid[row][col];
                    this.grid[row][col] = 0;
                    
                    if (!this.isValidMove(row, col, value)) {
                        this.grid[row][col] = value;
                        return false;
                    }
                    
                    this.grid[row][col] = value;
                }
            }
        }
        return true;
    }

    async solveSudoku(grid) {
        // Find empty cell
        const emptyCell = this.findEmptyCell(grid);
        
        if (!emptyCell) {
            return true; // Puzzle is solved
        }
        
        const [row, col] = emptyCell;
        
        // Try numbers 1-9
        for (let num = 1; num <= 9; num++) {
            if (this.isValidMove(row, col, num, grid)) {
                grid[row][col] = num;
                
                // Add a small delay for visualization
                await new Promise(resolve => setTimeout(resolve, 10));
                
                if (await this.solveSudoku(grid)) {
                    return true;
                }
                
                grid[row][col] = 0; // Backtrack
            }
        }
        
        return false; // No solution found
    }

    findEmptyCell(grid) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (grid[row][col] === 0) {
                    return [row, col];
                }
            }
        }
        return null;
    }

    isValidMove(row, col, num, grid = this.grid) {
        // Check row
        for (let x = 0; x < 9; x++) {
            if (grid[row][x] === num) {
                return false;
            }
        }
        
        // Check column
        for (let x = 0; x < 9; x++) {
            if (grid[x][col] === num) {
                return false;
            }
        }
        
        // Check 3x3 box
        const startRow = Math.floor(row / 3) * 3;
        const startCol = Math.floor(col / 3) * 3;
        
        for (let i = 0; i < 3; i++) {
            for (let j = 0; j < 3; j++) {
                if (grid[startRow + i][startCol + j] === num) {
                    return false;
                }
            }
        }
        
        return true;
    }

    displaySolution(solution) {
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const cell = this.cells.find(c => 
                    parseInt(c.dataset.row) === row && 
                    parseInt(c.dataset.col) === col
                );
                
                if (cell) {
                    const value = solution[row][col];
                    cell.textContent = value;
                    
                    // Mark as solved if it wasn't an initial value
                    if (this.initialGrid[row][col] === 0) {
                        cell.classList.add('solved');
                        cell.classList.remove('initial', 'error', 'violation');
                    }
                }
            }
        }
        this.updateCounter();
    }

    clear() {
        this.grid = Array(9).fill().map(() => Array(9).fill(0));
        this.initialGrid = Array(9).fill().map(() => Array(9).fill(0));
        
        this.cells.forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('initial', 'solved', 'error', 'violation');
        });
        
        this.updateCounter();
        this.clearHistory();
        this.clearMessage();
    }

    async loadPuzzleFromWeb() {
        this.showMessage('Loading puzzle from web...', 'info');
        
        try {
            // Try to fetch from a free Sudoku API
            const puzzle = await this.fetchSudokuPuzzle();
            
            if (puzzle) {
                this.grid = puzzle.map(row => [...row]);
                this.initialGrid = puzzle.map(row => [...row]);
                
                this.cells.forEach((cell, index) => {
                    const row = Math.floor(index / 9);
                    const col = index % 9;
                    const value = puzzle[row][col];
                    
                    if (value === 0) {
                        cell.textContent = '';
                        cell.classList.remove('initial', 'solved', 'error', 'violation');
                    } else {
                        cell.textContent = value;
                        cell.classList.add('initial');
                        cell.classList.remove('solved', 'error', 'violation');
                    }
                });
                
                this.checkForViolations();
                this.updateCounter();
                this.clearHistory();
                this.showMessage('Puzzle loaded successfully!', 'success');
            } else {
                // Fallback to a predefined puzzle if API fails
                this.loadFallbackPuzzle();
                this.showMessage('Loaded fallback puzzle', 'info');
            }
        } catch (error) {
            console.error('Error loading puzzle:', error);
            this.loadFallbackPuzzle();
            this.showMessage('Loaded fallback puzzle due to network error', 'info');
        }
    }

    async fetchSudokuPuzzle() {
        try {
            // Try multiple free Sudoku APIs
            const apis = [
                'https://sugoku.herokuapp.com/board?difficulty=random',
                'https://sudoku-api.vercel.app/api/dosuku',
                'https://sudoku-generator1.p.rapidapi.com/sudoku/generate'
            ];
            
            for (const api of apis) {
                try {
                    const response = await fetch(api, {
                        method: 'GET',
                        headers: {
                            'Accept': 'application/json',
                            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
                        }
                    });
                    
                    if (response.ok) {
                        const data = await response.json();
                        return this.parseSudokuData(data, api);
                    }
                } catch (error) {
                    console.log(`API ${api} failed:`, error);
                    continue;
                }
            }
            
            return null;
        } catch (error) {
            console.error('All APIs failed:', error);
            return null;
        }
    }

    parseSudokuData(data, apiUrl) {
        try {
            let puzzle = null;
            
            if (apiUrl.includes('sugoku.herokuapp.com')) {
                // Sugoku API format
                puzzle = data.board;
            } else if (apiUrl.includes('sudoku-api.vercel.app')) {
                // DoSudoku API format
                puzzle = data.newboard.grids[0].value;
            } else if (apiUrl.includes('sudoku-generator1.p.rapidapi.com')) {
                // RapidAPI Sudoku Generator format
                puzzle = data.solution.map(row => 
                    row.map(cell => cell === null ? 0 : cell)
                );
            }
            
            // Validate the puzzle
            if (puzzle && this.isValidPuzzleFormat(puzzle)) {
                return puzzle;
            }
            
            return null;
        } catch (error) {
            console.error('Error parsing puzzle data:', error);
            return null;
        }
    }

    isValidPuzzleFormat(puzzle) {
        if (!Array.isArray(puzzle) || puzzle.length !== 9) {
            return false;
        }
        
        for (let row = 0; row < 9; row++) {
            if (!Array.isArray(puzzle[row]) || puzzle[row].length !== 9) {
                return false;
            }
            
            for (let col = 0; col < 9; col++) {
                const value = puzzle[row][col];
                if (typeof value !== 'number' || value < 0 || value > 9) {
                    return false;
                }
            }
        }
        
        return true;
    }

    loadFallbackPuzzle() {
        // Fallback puzzle if all APIs fail
        const fallbackPuzzle = [
            [5, 3, 0, 0, 7, 0, 0, 0, 0],
            [6, 0, 0, 1, 9, 5, 0, 0, 0],
            [0, 9, 8, 0, 0, 0, 0, 6, 0],
            [8, 0, 0, 0, 6, 0, 0, 0, 3],
            [4, 0, 0, 8, 0, 3, 0, 0, 1],
            [7, 0, 0, 0, 2, 0, 0, 0, 6],
            [0, 6, 0, 0, 0, 0, 2, 8, 0],
            [0, 0, 0, 4, 1, 9, 0, 0, 5],
            [0, 0, 0, 0, 8, 0, 0, 7, 9]
        ];
        
        this.grid = fallbackPuzzle.map(row => [...row]);
        this.initialGrid = fallbackPuzzle.map(row => [...row]);
        
        this.cells.forEach((cell, index) => {
            const row = Math.floor(index / 9);
            const col = index % 9;
            const value = fallbackPuzzle[row][col];
            
            if (value === 0) {
                cell.textContent = '';
                cell.classList.remove('initial', 'solved', 'error', 'violation');
            } else {
                cell.textContent = value;
                cell.classList.add('initial');
                cell.classList.remove('solved', 'error', 'violation');
            }
        });
        
        this.checkForViolations();
        this.updateCounter();
        this.clearHistory();
    }

    showMessage(text, type) {
        const messageEl = document.getElementById('message');
        messageEl.textContent = text;
        messageEl.className = `message ${type}`;
    }

    checkForViolations() {
        // Clear all violation highlights first
        this.cells.forEach(cell => {
            cell.classList.remove('violation');
        });

        // Check each non-empty cell for violations
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                if (this.grid[row][col] !== 0) {
                    const value = this.grid[row][col];
                    this.grid[row][col] = 0; // Temporarily remove the value
                    
                    if (!this.isValidMove(row, col, value)) {
                        // Find the cell and highlight it
                        const cell = this.cells.find(c => 
                            parseInt(c.dataset.row) === row && 
                            parseInt(c.dataset.col) === col
                        );
                        if (cell) {
                            cell.classList.add('violation');
                        }
                    }
                    
                    this.grid[row][col] = value; // Restore the value
                }
            }
        }
    }

    addToHistory(row, col, oldValue, newValue) {
        // Remove any history entries after the current index (for when we undo and then make a new change)
        this.history = this.history.slice(0, this.historyIndex + 1);
        
        // Clear redo history when a new action is performed
        this.redoHistory = [];
        
        // Add the new action to history
        this.history.push({
            row: row,
            col: col,
            oldValue: oldValue,
            newValue: newValue,
            timestamp: Date.now()
        });
        
        this.historyIndex++;
    }

    undo() {
        if (this.historyIndex < 0 || this.isSolving) {
            return;
        }

        const lastAction = this.history[this.historyIndex];
        if (!lastAction) {
            return;
        }

        // Save the action to redo history
        this.redoHistory.push({
            row: lastAction.row,
            col: lastAction.col,
            oldValue: lastAction.oldValue,
            newValue: lastAction.newValue,
            timestamp: Date.now()
        });

        // Restore the old value
        this.grid[lastAction.row][lastAction.col] = lastAction.oldValue;
        this.initialGrid[lastAction.row][lastAction.col] = lastAction.oldValue;

        // Update the cell display
        const cell = this.cells.find(c => 
            parseInt(c.dataset.row) === lastAction.row && 
            parseInt(c.dataset.col) === lastAction.col
        );

        if (cell) {
            if (lastAction.oldValue === 0) {
                cell.textContent = '';
                cell.classList.remove('initial', 'solved', 'error', 'violation');
            } else {
                cell.textContent = lastAction.oldValue;
                cell.classList.add('initial');
                cell.classList.remove('solved', 'error', 'violation');
            }
        }

        // Remove the action from history
        this.historyIndex--;
        
        // Check for violations after undo
        this.checkForViolations();
        this.updateCounter();
        this.updateUndoButton();
        this.updateRedoButton();
    }

    redo() {
        if (this.redoHistory.length === 0 || this.isSolving) {
            return;
        }

        const redoAction = this.redoHistory.pop();
        if (!redoAction) {
            return;
        }

        // Apply the redo action
        this.grid[redoAction.row][redoAction.col] = redoAction.newValue;
        this.initialGrid[redoAction.row][redoAction.col] = redoAction.newValue;

        // Update the cell display
        const cell = this.cells.find(c => 
            parseInt(c.dataset.row) === redoAction.row && 
            parseInt(c.dataset.col) === redoAction.col
        );

        if (cell) {
            if (redoAction.newValue === 0) {
                cell.textContent = '';
                cell.classList.remove('initial', 'solved', 'error', 'violation');
            } else {
                cell.textContent = redoAction.newValue;
                cell.classList.add('initial');
                cell.classList.remove('solved', 'error', 'violation');
            }
        }

        // Add the action back to history
        this.history.push({
            row: redoAction.row,
            col: redoAction.col,
            oldValue: redoAction.oldValue,
            newValue: redoAction.newValue,
            timestamp: Date.now()
        });
        this.historyIndex++;

        // Check for violations after redo
        this.checkForViolations();
        this.updateCounter();
        this.updateUndoButton();
        this.updateRedoButton();
    }

    updateUndoButton() {
        const undoBtn = document.getElementById('undo-btn');
        if (undoBtn) {
            undoBtn.disabled = this.historyIndex < 0;
        }
    }

    updateRedoButton() {
        const redoBtn = document.getElementById('redo-btn');
        if (redoBtn) {
            redoBtn.disabled = this.redoHistory.length === 0;
        }
    }

    clearHistory() {
        this.history = [];
        this.historyIndex = -1;
        this.redoHistory = [];
        this.updateUndoButton();
        this.updateRedoButton();
    }

    updateCounter() {
        // Count occurrences of each digit in the grid
        const counts = Array(10).fill(0); // Index 0-9, but we only use 1-9
        
        for (let row = 0; row < 9; row++) {
            for (let col = 0; col < 9; col++) {
                const value = this.grid[row][col];
                if (value >= 1 && value <= 9) {
                    counts[value]++;
                }
            }
        }
        
        // Update counter cells
        this.counterCells.forEach((counterCell, index) => {
            const digit = index + 1;
            const count = counts[digit];
            const countSpan = counterCell.querySelector('.counter-count');
            
            countSpan.textContent = count;
            
            // Change background to light blue when count reaches 9
            if (count === 9) {
                counterCell.classList.add('complete');
            } else {
                counterCell.classList.remove('complete');
            }
        });
    }

    clearMessage() {
        const messageEl = document.getElementById('message');
        messageEl.textContent = '';
        messageEl.className = 'message';
    }
}

// Initialize the Sudoku solver when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new SudokuSolver();
}); 