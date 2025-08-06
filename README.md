# Sudoku Solver

A modern, interactive web-based Sudoku solver that can solve any valid 9x9 Sudoku puzzle using an efficient backtracking algorithm.

## Features

- **Interactive 9x9 Grid**: Click on any cell to enter numbers (1-9)
- **Keyboard Navigation**: Use arrow keys to navigate between cells
- **Smart Input**: Only accepts valid numbers (1-9) and allows clearing with backspace/delete
- **Efficient Solver**: Uses backtracking algorithm to find solutions quickly
- **Visual Feedback**: Different colors for initial numbers, solved numbers, and errors
- **Responsive Design**: Works on desktop and mobile devices
- **Example Puzzles**: Load sample puzzles to test the solver

## How to Use

1. **Open the Application**: Open `index.html` in any modern web browser
2. **Enter a Puzzle**: 
   - Click on any cell to select it
   - Type a number (1-9) to enter it
   - Use backspace/delete to clear a cell
   - Use arrow keys to navigate between cells
3. **Solve the Puzzle**: Click the "Solve" button to find the solution
4. **Clear the Grid**: Click "Clear" to reset the entire grid
5. **Load Example**: Click "Load Example" to try a sample puzzle

## Controls

- **Mouse**: Click on cells to select them
- **Keyboard**: 
  - Numbers 1-9: Enter values
  - Backspace/Delete/0: Clear cell
  - Arrow keys: Navigate between cells
- **Buttons**:
  - **Solve**: Attempts to solve the current puzzle
  - **Clear**: Resets the entire grid
  - **Load Example**: Loads a sample puzzle

## Algorithm

The solver uses a **backtracking algorithm** with the following steps:

1. **Find Empty Cell**: Locate the next empty cell in the grid
2. **Try Numbers**: Attempt to place numbers 1-9 in the empty cell
3. **Validate Move**: Check if the number is valid (no conflicts in row, column, or 3x3 box)
4. **Recurse**: If valid, recursively try to solve the rest of the puzzle
5. **Backtrack**: If no solution is found, backtrack and try the next number
6. **Complete**: Return true if the entire puzzle is solved

## Validation

The solver includes comprehensive validation:

- **Input Validation**: Only accepts numbers 1-9
- **Puzzle Validation**: Checks if the initial puzzle is valid before solving
- **Move Validation**: Ensures each move follows Sudoku rules
- **Solution Verification**: Confirms the final solution is correct

## File Structure

```
sudoku-solver/
├── index.html      # Main HTML file
├── styles.css      # CSS styling
├── script.js       # JavaScript logic
└── README.md       # This file
```

## Browser Compatibility

- Chrome (recommended)
- Firefox
- Safari
- Edge

## Performance

- **Fast Solving**: Most puzzles solve in under 1 second
- **Efficient Algorithm**: Uses optimized backtracking
- **Visual Feedback**: Real-time updates during solving process
- **Memory Efficient**: Minimal memory usage

## Example Puzzles

The application includes a sample puzzle that demonstrates the solver's capabilities. You can also enter your own puzzles or find Sudoku puzzles online to test.

## Troubleshooting

- **"Invalid puzzle"**: Check that your input follows Sudoku rules
- **"Unsolvable puzzle"**: The puzzle may have no valid solution
- **Slow solving**: Very complex puzzles may take longer to solve

## Future Enhancements

- Multiple difficulty levels
- Puzzle generation
- Step-by-step solving hints
- Save/load puzzle functionality
- Timer and statistics

---

**Enjoy solving Sudoku puzzles!** 🧩 