const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const turnsEl = document.getElementById("turns");
const waterEl = document.getElementById("water");
const statusEl = document.getElementById("status");

const gridSize = 12;
const tileSize = canvas.width / gridSize;

let turn = 0;
let water = 3;
let gameOver = false;

const states = ["safe", "fire", "burnt", "water"];
const colors = {
  safe: "#2ecc71",
  fire: "#e74c3c",
  burnt: "#333",
  water: "#3498db"
};

let grid = [];
for (let y = 0; y < gridSize; y++) {
  let row = [];
  for (let x = 0; x < gridSize; x++) {
    let state = "safe";
    if (Math.random() < 0.05) state = "fire";
    if (Math.random() < 0.05) state = "water";
    row.push({ state });
  }
  grid.push(row);
}

const player = {
  x: Math.floor(gridSize / 2),
  y: gridSize - 1
};

// Spread fire each turn
function spreadFire() {
  let newFires = [];
  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      if (grid[y][x].state === "fire") {
        grid[y][x].state = "burnt";
        // Spread to neighbors
        const dirs = [
          [0,1],[0,-1],[1,0],[-1,0]
        ];
        dirs.forEach(([dx,dy]) => {
          let nx = x + dx, ny = y + dy;
          if (nx >= 0 && ny >= 0 && nx < gridSize && ny < gridSize) {
            if (grid[ny][nx].state === "safe") {
              newFires.push([nx, ny]);
            }
          }
        });
      }
    }
  }
  newFires.forEach(([x,y]) => grid[y][x].state = "fire");
}

// Controls
document.addEventListener("keydown", e => {
  if (gameOver) return;

  let moved = false;
  if (e.key === "ArrowUp" && player.y > 0) { player.y--; moved = true; }
  if (e.key === "ArrowDown" && player.y < gridSize - 1) { player.y++; moved = true; }
  if (e.key === "ArrowLeft" && player.x > 0) { player.x--; moved = true; }
  if (e.key === "ArrowRight" && player.x < gridSize - 1) { player.x++; moved = true; }

  if (moved) {
    turn++;
    // Pick up water
    if (grid[player.y][player.x].state === "water") {
      water++;
      grid[player.y][player.x].state = "safe";
    }
    spreadFire();
    checkGameOver();
  }

  // Extinguish fire (space key)
  if (e.code === "Space" && water > 0) {
    water--;
    const dirs = [[0,0],[0,1],[0,-1],[1,0],[-1,0]];
    dirs.forEach(([dx,dy]) => {
      let nx = player.x + dx, ny = player.y + dy;
      if (nx >= 0 && ny >= 0 && nx < gridSize && ny < gridSize) {
        if (grid[ny][nx].state === "fire") {
          grid[ny][nx].state = "safe";
        }
      }
    });
  }
});

// Check win/lose
function checkGameOver() {
  const tile = grid[player.y][player.x].state;
  if (tile === "fire" || tile === "burnt") {
    gameOver = true;
    statusEl.textContent = "💀 You were consumed by fire!";
  } else if (player.y === 0) {
    gameOver = true;
    statusEl.textContent = "🏆 You escaped the forest!";
  }
}

// Draw loop
function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  for (let y = 0; y < gridSize; y++) {
    for (let x = 0; x < gridSize; x++) {
      ctx.fillStyle = colors[grid[y][x].state];
      ctx.fillRect(x * tileSize, y * tileSize, tileSize - 2, tileSize - 2);
    }
  }

  // Player
  ctx.fillStyle = "#fff";
  ctx.fillRect(player.x * tileSize + 5, player.y * tileSize + 5, tileSize - 10, tileSize - 10);

  // HUD
  turnsEl.textContent = turn;
  waterEl.textContent = water;

  requestAnimationFrame(draw);
}

draw();
