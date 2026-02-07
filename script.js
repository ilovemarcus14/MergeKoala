const size = 4;
let board = [];
const game = document.getElementById("game");
const overlay = document.getElementById("overlay");
const restartBtn = document.getElementById("restart");

const mergeSound = document.getElementById("mergeSound");
const spawnSound = document.getElementById("spawnSound");

function init() {
  overlay.classList.add("hidden");
  board = Array.from({length: size}, () => Array(size).fill(0));
  addTile();
  addTile();
  draw();
}

// Draw the board
function draw() {
  game.innerHTML = "";
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      const tile = document.createElement("div");
      tile.className = "tile";
      const v = board[r][c];
      if (v) {
        tile.classList.add(`power-${v}`);
        tile.innerHTML = `<img src="koala.png" alt="koala"><span class="value">${v}</span>`;
      }
      game.appendChild(tile);
    }
  }
}

// Add a random tile
function addTile() {
  const empty = [];
  for (let r=0;r<size;r++)
    for(let c=0;c<size;c++)
      if(board[r][c]===0) empty.push([r,c]);

  if(empty.length===0) return;
  const [r,c] = empty[Math.floor(Math.random()*empty.length)];
  board[r][c] = Math.random()<0.9 ? 2 : 4;
  spawnSound?.play();
}

// Slide & merge helper
function slide(row){
  let newRow = row.filter(v=>v!==0);
  for(let i=0;i<newRow.length-1;i++){
    if(newRow[i]===newRow[i+1]){
      newRow[i]*=2;
      newRow[i+1]=0;
      mergeSound?.play();
    }
  }
  newRow = newRow.filter(v=>v!==0);
  while(newRow.length<size) newRow.push(0);
  return newRow;
}

// Move functions
function moveLeft(){
  let changed=false;
  for(let r=0;r<size;r++){
    const newRow=slide(board[r]);
    if(!arraysEqual(newRow,board[r])) changed=true;
    board[r]=newRow;
  }
  return changed;
}

function moveRight(){
  let changed=false;
  for(let r=0;r<size;r++){
    const newRow=slide([...board[r]].reverse()).reverse();
    if(!arraysEqual(newRow,board[r])) changed=true;
    board[r]=newRow;
  }
  return changed;
}

function moveUp(){
  let changed=false;
  for(let c=0;c<size;c++){
    let col=[];
    for(let r=0;r<size;r++) col.push(board[r][c]);
    const newCol=slide(col);
    for(let r=0;r<size;r++){
      if(board[r][c]!==newCol[r]) changed=true;
      board[r][c]=newCol[r];
    }
  }
  return changed;
}

function moveDown(){
  let changed=false;
  for(let c=0;c<size;c++){
    let col=[];
    for(let r=0;r<size;r++) col.push(board[r][c]);
    const newCol=slide(col.reverse()).reverse();
    for(let r=0;r<size;r++){
      if(board[r][c]!==newCol[r]) changed=true;
      board[r][c]=newCol[r];
    }
  }
  return changed;
}

function arraysEqual(a,b){return a.every((v,i)=>v===b[i]);}

// Handle moves
function handleMove(dir){
  let changed=false;
  if(dir==="left") changed=moveLeft();
  if(dir==="right") changed=moveRight();
  if(dir==="up") changed=moveUp();
  if(dir==="down") changed=moveDown();
  if(changed){
    addTile();
    draw();
    if(isGameOver()) overlay.classList.remove("hidden");
  }
}

// Check game over
function isGameOver(){
  for(let r=0;r<size;r++)
    for(let c=0;c<size;c++)
      if(board[r][c]===0) return false;

  for(let r=0;r<size;r++)
    for(let c=0;c<size-1;c++)
      if(board[r][c]===board[r][c+1]) return false;

  for(let c=0;c<size;c++)
    for(let r=0;r<size-1;r++)
      if(board[r][c]===board[r+1][c]) return false;

  return true;
}

/* Keyboard */
document.addEventListener("keydown",e=>{
  if(e.key==="ArrowLeft") handleMove("left");
  if(e.key==="ArrowRight") handleMove("right");
  if(e.key==="ArrowUp") handleMove("up");
  if(e.key==="ArrowDown") handleMove("down");
});

/* Swipe */
let sx,sy;
document.addEventListener("touchstart",e=>{sx=e.touches[0].clientX;sy=e.touches[0].clientY;});
document.addEventListener("touchend",e=>{
  const dx=e.changedTouches[0].clientX-sx;
  const dy=e.changedTouches[0].clientY-sy;
  if(Math.abs(dx)>Math.abs(dy)){dx>0?handleMove("right"):handleMove("left");}
  else{dy>0?handleMove("down"):handleMove("up");}
});

/* Restart */
restartBtn.addEventListener("click", init);

init();
