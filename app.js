const STORAGE_KEY = "cherries.games.v1";
const FAVORITES_KEY = "cherries.favorites.v1";

const starterGames = [
  {id:"neon-drift",title:"NEON DRIFT",category:"Racing",description:"Slide through a glowing city and chase the perfect run.",image:"",url:"https://example.com",featured:true},
  {id:"pixel-panic",title:"PIXEL PANIC",category:"Arcade",description:"A fast-paced arcade challenge with a retro heartbeat.",image:"",url:"https://example.com",featured:true},
  {id:"shadow-arena",title:"SHADOW ARENA",category:"Action",description:"Enter the arena and test your timing and strategy.",image:"",url:"https://example.com",featured:true},
  {id:"orbit-breaker",title:"ORBIT BREAKER",category:"Puzzle",description:"Connect the pieces and solve the orbital sequence.",image:"",url:"https://example.com",featured:false},
  {id:"chroma-run",title:"CHROMA RUN",category:"Platformer",description:"Jump, dodge, and move through a shifting world.",image:"",url:"https://example.com",featured:false},
  {id:"night-shift",title:"NIGHT SHIFT",category:"Strategy",description:"Plan each move carefully in this tactical challenge.",image:"",url:"https://example.com",featured:false}
];

let games = loadGames();
let favorites = loadFavorites();
let toastTimer;

function loadGames(){
  try { const saved = localStorage.getItem(STORAGE_KEY); return saved ? JSON.parse(saved) : starterGames; }
  catch { return starterGames; }
}
function loadFavorites(){
  try { return JSON.parse(localStorage.getItem(FAVORITES_KEY) || "[]"); }
  catch { return []; }
}
function saveGames(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(games)); }
function saveFavorites(){ localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites)); }
function escapeHTML(value=""){
  return String(value).replace(/[&<>"']/g, char => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[char]));
}
function showToast(message){
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(()=>toast.classList.remove("show"),2400);
}
function gameCard(game){
  const favorite = favorites.includes(game.id);
  const image = game.image ? `<img src="${escapeHTML(game.image)}" alt="" loading="lazy" onerror="this.remove()">` : "";
  return `<article class="game-card">
    <div class="game-thumb">${image}<span class="game-placeholder">${escapeHTML(game.title.slice(0,2))}</span>
      <span class="category-tag">${escapeHTML(game.category)}</span>
      <button class="favorite-btn ${favorite?"is-favorite":""}" data-favorite="${escapeHTML(game.id)}" aria-label="${favorite?"Remove from":"Add to"} favorites">${favorite?"♥":"♡"}</button>
    </div>
    <div class="game-info"><h3>${escapeHTML(game.title)}</h3><p>${escapeHTML(game.description || "No description added yet.")}</p>
      <div class="game-card-footer"><small>CH / ${escapeHTML(game.id.slice(0,8).toUpperCase())}</small>
      <button class="play-link" data-play="${escapeHTML(game.id)}">OPEN GAME ↗</button></div>
    </div>
  </article>`;
}
function renderCards(){
  const featured = games.filter(g=>g.featured).slice(0,3);
  document.getElementById("featuredGrid").innerHTML = featured.map(gameCard).join("");
  const term = (document.getElementById("gameSearch")?.value || "").toLowerCase();
  const category = document.getElementById("categoryFilter")?.value || "All";
  const filtered = games.filter(g=>(g.title+" "+g.category+" "+g.description).toLowerCase().includes(term) && (category==="All" || g.category===category));
  document.getElementById("gamesGrid").innerHTML = filtered.map(gameCard).join("");
  document.getElementById("emptyGames").classList.toggle("hidden", filtered.length>0);
  const saved = games.filter(g=>favorites.includes(g.id));
  document.getElementById("favoritesGrid").innerHTML = saved.map(gameCard).join("");
  document.getElementById("emptyFavorites").classList.toggle("hidden", saved.length>0);
  renderCategories();
  renderAdmin();
}
function renderCategories(){
  const select=document.getElementById("categoryFilter");
  if(!select) return;
  const current=select.value || "All";
  const categories=[...new Set(games.map(g=>g.category).filter(Boolean))].sort();
  select.innerHTML='<option value="All">All categories</option>'+categories.map(c=>`<option value="${escapeHTML(c)}">${escapeHTML(c)}</option>`).join("");
  select.value=categories.includes(current)?current:"All";
}
function renderAdmin(){
  const list=document.getElementById("adminList");
  if(!list) return;
  list.innerHTML=games.map(g=>`<div class="admin-row"><div><strong>${escapeHTML(g.title)}</strong><small>${escapeHTML(g.category)}</small></div><div class="admin-row-actions"><button class="mini-btn" data-edit="${escapeHTML(g.id)}">EDIT</button><button class="mini-btn delete" data-delete="${escapeHTML(g.id)}">DEL</button></div></div>`).join("") || '<div class="empty-state">NO GAMES IN DIRECTORY.</div>';
}
function navigate(view){
  document.querySelectorAll(".view").forEach(el=>el.classList.toggle("active",el.id===`view-${view}`));
  document.querySelectorAll(".nav-link").forEach(el=>el.classList.toggle("active",el.dataset.view===view));
  const names={home:"OVERVIEW",games:"GAME LIBRARY",favorites:"FAVORITES",admin:"ADMIN CONSOLE"};
  document.getElementById("pageName").textContent=names[view]||"OVERVIEW";
  document.getElementById("sidebar").classList.remove("open");
  window.scrollTo({top:0,behavior:"smooth"});
  if(view==="games" || view==="favorites" || view==="admin") renderCards();
}
function resetForm(){
  document.getElementById("gameForm").reset();
  document.getElementById("gameId").value="";
  document.getElementById("formTitle").textContent="ADD A GAME";
  document.getElementById("saveGame").textContent="SAVE GAME";
}
document.addEventListener("click", event=>{
  const nav=event.target.closest("[data-view]");
  if(nav){event.preventDefault();navigate(nav.dataset.view);return;}
  const fav=event.target.closest("[data-favorite]");
  if(fav){
    const id=fav.dataset.favorite;
    favorites=favorites.includes(id)?favorites.filter(x=>x!==id):[...favorites,id];
    saveFavorites();renderCards();showToast(favorites.includes(id)?"ADDED TO FAVORITES":"REMOVED FROM FAVORITES");return;
  }
  const play=event.target.closest("[data-play]");
  if(play){
    const game=games.find(g=>g.id===play.dataset.play);
    if(game && game.url && game.url!=="https://example.com"){
      window.open(game.url,"_blank","noopener,noreferrer");
    }else showToast("ADD A REAL GAME LINK IN THE ADMIN CONSOLE");
    return;
  }
  const edit=event.target.closest("[data-edit]");
  if(edit){
    const g=games.find(x=>x.id===edit.dataset.edit);if(!g)return;
    document.getElementById("gameId").value=g.id;
    document.getElementById("gameTitle").value=g.title;
    document.getElementById("gameCategory").value=g.category;
    document.getElementById("gameImage").value=g.image||"";
    document.getElementById("gameUrl").value=g.url;
    document.getElementById("gameDescription").value=g.description||"";
    document.getElementById("formTitle").textContent="EDIT GAME";
    document.getElementById("saveGame").textContent="UPDATE GAME";
    navigate("admin");return;
  }
  const del=event.target.closest("[data-delete]");
  if(del){
    const id=del.dataset.delete;
    const game=games.find(g=>g.id===id);
    if(game && confirm(`Remove "${game.title}" from the directory?`)){
      games=games.filter(g=>g.id!==id);favorites=favorites.filter(x=>x!==id);
      saveGames();saveFavorites();renderCards();showToast("GAME REMOVED");
    }
  }
});
document.getElementById("gameForm").addEventListener("submit",event=>{
  event.preventDefault();
  const id=document.getElementById("gameId").value;
  const title=document.getElementById("gameTitle").value.trim();
  const category=document.getElementById("gameCategory").value.trim();
  const url=document.getElementById("gameUrl").value.trim();
  if(!/^https?:\/\//i.test(url)){showToast("USE A VALID HTTP OR HTTPS GAME LINK");return;}
  const record={id:id||`game-${Date.now()}`,title,category,url,image:document.getElementById("gameImage").value.trim(),description:document.getElementById("gameDescription").value.trim(),featured:false};
  if(id){games=games.map(g=>g.id===id?{...g,...record}:g);showToast("GAME UPDATED");}
  else{games.unshift(record);showToast("GAME ADDED");}
  saveGames();resetForm();renderCards();
});
document.getElementById("cancelEdit").addEventListener("click",resetForm);
document.getElementById("gameSearch").addEventListener("input",renderCards);
document.getElementById("categoryFilter").addEventListener("change",renderCards);
document.getElementById("mobileMenu").addEventListener("click",()=>document.getElementById("sidebar").classList.toggle("open"));
document.getElementById("themeButton").addEventListener("click",()=>{document.body.classList.toggle("reduced-glow");showToast(document.body.classList.contains("reduced-glow")?"GLOW REDUCED":"GLOW RESTORED");});

renderCards();
