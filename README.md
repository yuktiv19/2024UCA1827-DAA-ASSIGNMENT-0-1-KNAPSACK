# 0-1 Knapsack Visualizer

Simple static website that visualizes the 0-1 knapsack dynamic programming table.

How to open

- Open `index.html` in your browser (double-click or use "Open with" -> your browser).
- Or run a simple local server (recommended) to avoid file-based restrictions:

  - Using Python 3 (PowerShell):

    python -m http.server 8000

  Then open http://localhost:8000 in your browser.

What it does

- Enter items manually using the Weight and Value inputs and click Add Item. Use Clear Items to remove all items.
- Set the capacity and use Run / Step to compute the DP table. The final chosen items are highlighted.

Notes and next steps

- Current implementation is a minimal scaffold. Next improvements: animated step-by-step updates, clearer backtrack visuals, better styling and accessibility, and unit tests for DP correctness.
