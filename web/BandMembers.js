(function () {
  'use strict';
  let current='', members=[], bands=[], pageType='', generation=0;
  function refresh(){
    current='';
    generation++;
    document.getElementById('jf-band-members')?.remove();
    update();
  }
  const key = 'jf-band-members';
  if (document.getElementById(key+'-css')) return;
  function make(tag,cls,text) {
    const n = document.createElement(tag);
    n.className = cls;
    if (text) n.textContent = text;
    return n;
  }
  const css = make('style','');
  css.id = key+'-css';
  css.textContent = `
    .jf-band-members{margin:1.4em 0 2em}
    .jf-band-members .bm-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,14em),1fr));gap:.85em;max-width:80em}
    .jf-band-members .bm-person,.jf-band-members .bm-band{display:flex;align-items:center;gap:.9em;padding:.85em;border:1px solid #ffffff24;border-radius:1.15em;color:inherit;text-decoration:none;background:linear-gradient(115deg,color-mix(in srgb,var(--bm-color) 15%,transparent),#ffffff08);transition:border-color .2s,background-color .2s}
    .jf-band-members .bm-person:is(:hover,:focus-visible),.jf-band-members .bm-band:is(:hover,:focus-visible){border-color:var(--bm-color);background-color:#ffffff12}
    .jf-band-members .bm-face{position:relative;flex:none;display:grid;place-items:center;width:4em;height:4em;border-radius:50%;overflow:hidden;border:2px solid var(--bm-color);color:var(--bm-color);background:#222735}
    .jf-band-members .bm-image{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 30%}
    .jf-band-members .bm-role{display:block;opacity:.78;font-size:.88em;margin-top:.28em}
  `;
  document.head.append(css);
  const normalize = s => (s || '').replace(/-/g,'').toLowerCase();
  function render() {
    const params = new URLSearchParams(location.hash.split('?')[1] || location.search);
    const id = normalize(params.get('id'));
    const page = /^[a-f0-9]{32}$/.test(id) && Array.from(document.querySelectorAll('.detailPageSecondaryContainer')).find(n => n.getClientRects().length);
    const old = document.getElementById(key);
    if (old && old.parentElement === page && old.dataset.item === id) return;
    if (old) old.remove();
    if(!page || !window.ApiClient) return;
    if (current!==id) {
      current=id; members=[]; bands=[]; pageType='';
      const token=++generation;
      ApiClient.getJSON(ApiClient.getUrl('Items/'+id)).then(item=>{
        if(token!==generation)return;
        pageType=item.Type==='Person'?'Person':'Artist';
        const path=pageType==='Person'?'BandMembers/Person/'+id:'BandMembers/'+id;
        return ApiClient.getJSON(ApiClient.getUrl(path)).then(rows=>{
          if(token===generation){
            if(pageType==='Person')bands=rows;
            else members=rows;
            update();
          }
        });
      }).catch(()=>console.warn('Band Members unavailable'));
      return;
    }
    if(pageType==='Person'?!bands.length:!members.length)return;
    const section = make('section',key+' verticalSection detailVerticalSection padded-right');
    section.id = key;
    section.dataset.item = id;
    section.append(make('h2','sectionTitle sectionTitle-cards',pageType==='Person'?'Bands':'Band Members'));
    const grid = make('div','bm-grid');
    const server = params.get('serverId');
    if(pageType==='Person'){
      for(const band of bands){
        const link=make('a','bm-band');
        link.href='#/details?id='+normalize(band.Id)+(server?'&serverId='+encodeURIComponent(server):'');
        link.style.setProperty('--bm-color','#9ecfff');
        link.append(make('strong','bm-band-name',band.Name));
        grid.append(link);
      }
    } else for (const m of members) {
      const {Name:name,Person:person,Color:color}=m;
      const role=[m.Role,m.Former?'Former member':'',m.Dates].filter(Boolean).join(' · ');
      const pid = normalize(person);
      const link = make(pid?'a':'div','bm-person');
      if(pid) link.href = '#/details?id='+pid+(server ? '&serverId='+encodeURIComponent(server) : '');
      link.style.setProperty('--bm-color',color || '#9ecfff');
      const face = make('span','bm-face',name.split(' ').map(w=>w[0]).join(''));
      face.setAttribute('aria-hidden','true');
      const img = make('img','bm-image');
      img.alt = '';
      img.loading = 'lazy';
      img.onerror = () => img.remove();
      img.referrerPolicy='no-referrer';
      if (/^https:\/\//i.test(m.Portrait)) img.src=m.Portrait;
      else if(pid) img.src = window.ApiClient.getUrl('Items/'+pid+'/Images/Primary',{maxWidth:240,quality:92});
      if(img.src) face.append(img);
      const label = make('span','bm-label');
      label.append(make('strong','bm-name',name),make('span','bm-role',role));
      link.append(face,label);
      grid.append(link);
    }
    section.append(grid);
    page.prepend(section);
  }
  let pending = false;
  function update() {
    if (pending) return;
    pending = true;
    requestAnimationFrame(() => {pending=false;render();});
  }
  window.addEventListener('hashchange',refresh);
  document.addEventListener('viewshow',refresh,true);
  new MutationObserver(update).observe(document.documentElement,{childList:true,subtree:true});
  update();
})();
