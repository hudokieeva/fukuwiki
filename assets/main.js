// QwertyWiki interactions

// Fake stats so the page feels alive
(function(){
  const stats = document.getElementById('stats');
  if (stats) {
    const editors = Math.floor(80000 + Math.random()*40000).toLocaleString();
    const articles = Math.floor(5000000 + Math.random()*3000000).toLocaleString();
    stats.textContent = `${editors} active editors · ${articles} articles`;
  }
})();

// Search filters lists (news, DYK, OTD) and highlights matches
function clearHighlights(root){
  root.querySelectorAll('mark.qw-hit').forEach(m => {
    const t = document.createTextNode(m.textContent);
    m.replaceWith(t);
  });
}
function highlight(el, term){
  const rx = new RegExp(`(${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'ig');
  el.childNodes.forEach(node => {
    if (node.nodeType === Node.TEXT_NODE) {
      const frag = document.createDocumentFragment();
      const parts = node.textContent.split(rx);
      for (let i=0;i<parts.length;i++){
        if (i%2===1){
          const mark = document.createElement('mark');
          mark.className = 'qw-hit';
          mark.textContent = parts[i];
          frag.appendChild(mark);
        } else {
          frag.appendChild(document.createTextNode(parts[i]));
        }
      }
      node.replaceWith(frag);
    } else if (node.nodeType === Node.ELEMENT_NODE) {
      highlight(node, term);
    }
  });
}
document.getElementById('searchForm').addEventListener('submit', (e)=>{
  e.preventDefault();
  const q = document.getElementById('searchInput').value.trim();
  const lists = [document.getElementById('newsList'), document.getElementById('dykList'), document.getElementById('otdList')];
  lists.forEach(list => {
    clearHighlights(list);
    list.querySelectorAll('li').forEach(li => {
      li.hidden = q && !li.textContent.toLowerCase().includes(q.toLowerCase());
      if (q && !li.hidden) highlight(li, q);
    });
  });
  if (!q) location.hash = '#content';
});

// Appearance panel (text size, width, scheme) with persistence
const prefsBtn = document.getElementById('openPrefs');
const panel = document.getElementById('prefsPanel');
const closePrefs = document.getElementById('closePrefs');

function setPref(key, value){
  document.documentElement.setAttribute(`data-${key}`, value);
  localStorage.setItem(`qw-${key}`, value);
}
function initPrefs(){
  const keys = ['scheme','width','text'];
  keys.forEach(k => {
    const saved = localStorage.getItem(`qw-${k}`);
    if (saved) document.documentElement.setAttribute(`data-${k}`, saved);
    const val = saved || document.documentElement.getAttribute(`data-${k}`);
    const input = panel.querySelector(`[name="${k==='text'?'textSize':k}"][value="${val}"]`);
    if (input) input.checked = true;
  });
}
initPrefs();

prefsBtn.addEventListener('click', ()=>{
  const isOpen = !panel.hasAttribute('hidden');
  if (isOpen) { panel.setAttribute('hidden',''); prefsBtn.setAttribute('aria-expanded','false'); }
  else { panel.removeAttribute('hidden'); prefsBtn.setAttribute('aria-expanded','true'); }
});
closePrefs.addEventListener('click', ()=>{ panel.setAttribute('hidden',''); prefsBtn.setAttribute('aria-expanded','false'); });

panel.addEventListener('change', (e)=>{
  const t = e.target;
  if (t.name === 'textSize') setPref('text', t.value);
  if (t.name === 'width') setPref('width', t.value);
  if (t.name === 'scheme') setPref('scheme', t.value);
});

// Simple tab actions
document.querySelectorAll('.page-tabs .tab').forEach(tab => {
  tab.addEventListener('click', (e)=>{
    e.preventDefault();
    document.querySelectorAll('.page-tabs .tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    // Fake actions for demo
    const action = tab.dataset.action;
    if (action==='view-source') alert('This is a static site. View-source shows the HTML of this page in your browser.');
    if (action==='history') alert('This demo has no edit history. Implement a backend if you need revision history.');
  });
});

// "Today" date label
(function(){
  const el = document.getElementById('todayHeading');
  const d = new Date();
  const options = { month:'long', day:'numeric' };
  if (el) el.textContent = d.toLocaleDateString(undefined, options);
})();
