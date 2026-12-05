(() => {
  const root=document.documentElement, toggle=document.getElementById('themeToggle');
  const themeColor=document.querySelector('meta[name="theme-color"]');
  function applyTheme(theme, persist=true){
    root.dataset.theme=theme;
    if(persist) localStorage.setItem('learning-hub-theme',theme);
    const isDark=theme==='dark';
    toggle.setAttribute('aria-label',`Tema atual: ${isDark?'escuro':'claro'}. Clique para alternar.`);
    toggle.setAttribute('title',`Tema: ${isDark?'Escuro':'Claro'}`);
    themeColor.setAttribute('content',isDark?'#14161b':'#f4f3f0');
  }
  const savedTheme=localStorage.getItem('learning-hub-theme');
  const initialTheme=savedTheme==='light'?'light':'dark';
  applyTheme(initialTheme,savedTheme!==null&&savedTheme!==initialTheme);
  toggle.addEventListener('click',()=>applyTheme(root.dataset.theme==='dark'?'light':'dark'));
  const cards=[...document.querySelectorAll('.course-card[data-topics]')], host=document.getElementById('introTopics');
  const topics=new Set(); let pinned=null, hovered=null;
  cards.forEach(card=>JSON.parse(card.dataset.topics).forEach(topic=>topics.add(topic)));
  function render(){const active=hovered||pinned;cards.forEach(card=>{const match=active&&JSON.parse(card.dataset.topics).includes(active);card.classList.toggle('is-dimmed',Boolean(active)&&!match);card.classList.toggle('is-match',Boolean(active)&&Boolean(match));});
    host.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===pinned)));
  }
  [...topics].sort((a,b)=>a.localeCompare(b,'pt-BR')).forEach(topic=>{const b=document.createElement('button');b.type='button';b.textContent=topic;b.dataset.topic=topic;b.setAttribute('aria-pressed','false');
    b.addEventListener('mouseenter',()=>{hovered=topic;render();});b.addEventListener('mouseleave',()=>{hovered=null;render();});
    b.addEventListener('focus',()=>{hovered=topic;render();});b.addEventListener('blur',()=>{hovered=null;render();});
    b.addEventListener('click',()=>{pinned=pinned===topic?null:topic;hovered=null;render();});host.appendChild(b);});
  render();
})();
