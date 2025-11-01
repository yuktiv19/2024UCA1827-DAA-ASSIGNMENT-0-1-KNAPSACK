// Enhanced 0-1 Knapsack visualizer with cell-by-cell stepping and play/pause
const $ = id => document.getElementById(id);

const state = {
  capacity: 10,
  items: [], // {name,w,v}
  dp: [],
  row: 0,      // current item row processed (0..n)
  cap: 0,      // current capacity index inside inner loop (0..C)
  running: false,
  timer: null,
  speed: 300,
};

function escapeHtml(s){ return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;'); }

function renderItems(){
  const ul = $('item-list');
  ul.innerHTML = '';
  state.items.forEach((it, idx)=>{
    const li = document.createElement('li');
    const left = document.createElement('div');
    left.innerHTML = `<strong>${idx+1}</strong> <span class="muted">w:${it.w} v:${it.v}</span>`;
    const right = document.createElement('div');
    const rem = document.createElement('button'); rem.textContent = 'Remove'; rem.className='small'; rem.dataset.idx=idx;
    right.appendChild(rem);
    li.appendChild(left); li.appendChild(right);
    ul.appendChild(li);
  });
  ul.querySelectorAll('button.small').forEach(btn=>btn.addEventListener('click', e=>{
    const idx = +e.target.dataset.idx;
    state.items.splice(idx,1);
    resetComputation(); renderItems();
  }));
}

function createTable(){
  const n = state.items.length;
  const C = state.capacity;
  state.dp = Array.from({length: n+1}, ()=>Array(C+1).fill(0));
  state.row = 0; state.cap = 0;
  renderTable();
}

function renderTable(active){
  const container = $('table-container');
  container.innerHTML = '';
  const n = state.items.length;
  const C = state.capacity;
  const table = document.createElement('table');
  const thead = document.createElement('thead');
  const headRow = document.createElement('tr');
  const th0 = document.createElement('th'); th0.textContent='i\\w'; headRow.appendChild(th0);
  for(let cap=0; cap<=C; cap++){
    const th = document.createElement('th'); th.textContent = cap; headRow.appendChild(th);
  }
  thead.appendChild(headRow); table.appendChild(thead);

  const tbody = document.createElement('tbody');
  for(let i=0;i<=n;i++){
    const tr = document.createElement('tr');
    const th = document.createElement('th');
    th.textContent = i===0? 'i=0' : `i=${i} (${state.items[i-1].w},${state.items[i-1].v})`;
    tr.appendChild(th);
    for(let cap=0;cap<=C;cap++){
      const td = document.createElement('td');
      td.textContent = state.dp[i][cap];
      td.dataset.i = i; td.dataset.cap = cap;
      if(active && active.i===i && active.cap===cap) td.classList.add('cell-active');
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }
  table.appendChild(tbody);
  container.appendChild(table);
}

function stepCell(){
  const n = state.items.length;
  const C = state.capacity;
  if(state.row >= n) return false; // finished

  const i = state.row; // processing item i (0-based), we write into dp[i+1][cap]
  const w = state.items[i].w;
  const v = state.items[i].v;

  // process one capacity cell
  const cap = state.cap;
  const without = state.dp[i][cap];
  const withItem = cap>=w ? state.dp[i][cap-w] + v : -Infinity;
  state.dp[i+1][cap] = Math.max(without, withItem);

  // mark cell active then advance
  renderTable({i: i+1, cap});

  state.cap += 1;
  if(state.cap > C){
    // finished this row
    state.cap = 0;
    state.row += 1;
  }

  // if finished all rows, return false to indicate completion
  if(state.row >= n) return false;
  return true;
}

function play(){
  if(state.running) return;
  state.running = true; $('play').disabled=true; $('pause').disabled=false;
  state.timer = setInterval(()=>{
    const alive = stepCell();
    if(!alive){
      pause();
      finalizeResult();
    }
  }, state.speed);
}

function pause(){
  state.running = false; $('play').disabled=false; $('pause').disabled=true;
  if(state.timer) clearInterval(state.timer); state.timer = null;
}

function step(){
  const alive = stepCell();
  if(!alive) finalizeResult();
}

function resetComputation(){
  pause();
  createTable();
  $('result').textContent=''; $('chosen-list').innerHTML='';
}

function finalizeResult(){
  // show final max and backtrack
  const n = state.items.length; const C = state.capacity;
  const res = state.dp[n][C];
  $('result').textContent = `Max value: ${res}`;
  // backtrack
  let cap = C; const chosen = [];
  for(let i=n;i>0;i--){
    if(state.dp[i][cap] !== state.dp[i-1][cap]){
      chosen.push(i-1);
      cap -= state.items[i-1].w;
    }
  }
  renderChosen(chosen.reverse());
}

function renderChosen(indices){
  const container = $('chosen-list'); container.innerHTML='';
  indices.forEach(idx=>{
    const it = state.items[idx];
    const div = document.createElement('div'); div.className='chosen-item';
    div.textContent = `${idx+1}. w:${it.w} v:${it.v}`;
    container.appendChild(div);
  });
  // highlight chosen rows in table
  const table = document.querySelector('#table-container table'); if(!table) return;
  const rows = table.querySelectorAll('tbody tr');
  indices.forEach(idx=>{
    const row = rows[idx+1]; if(!row) return;
    for(let c=1;c<row.cells.length;c++) row.cells[c].classList.add('cell-chosen');
  });
}

// wiring
document.addEventListener('DOMContentLoaded', ()=>{
  // basic handlers
  $('capacity').addEventListener('change', e=> state.capacity = Math.max(1, +e.target.value || 1));
  $('set-capacity').addEventListener('click', ()=>{ state.capacity = Math.max(1, +$('capacity').value || 1); resetComputation(); });

  $('add-item').addEventListener('click', ()=>{
    const w = Math.max(1, +$('item-weight').value || 1);
    const v = Math.max(0, +$('item-value').value || 0);
    state.items.push({w,v}); renderItems(); resetComputation();
  });

  $('clear-items').addEventListener('click', ()=>{ state.items = []; renderItems(); resetComputation(); });

  $('play').addEventListener('click', ()=>{ play(); });
  $('pause').addEventListener('click', ()=>{ pause(); });
  $('step').addEventListener('click', ()=>{ step(); });
  $('reset').addEventListener('click', ()=>{ resetComputation(); });

  $('speed').addEventListener('input', e=>{ state.speed = +e.target.value; if(state.running){ pause(); play(); } });

  // allow pressing Enter in value to add item
  [$('item-weight'), $('item-value')].forEach(el=>{
    el.addEventListener('keydown', e=>{
      if(e.key === 'Enter'){
        e.preventDefault(); $('add-item').click();
      }
    });
  });

  // initialize
  renderItems(); createTable();
});

