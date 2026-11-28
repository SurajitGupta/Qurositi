'use strict';
window.QurositiCMS = (() => {
  const projectSlug = 'building-an-ai-travel-sales-assistant';
  const text = x => typeof x === 'string' ? x : '';
  function url(value, localOnly=false) {
    try { if (!text(value).trim()) return ''; const u = new URL(value, document.baseURI); if (!['http:', 'https:'].includes(u.protocol) || (localOnly && u.origin !== location.origin)) return ''; return u.href; } catch { return ''; }
  }
  function slug(path) { return decodeURIComponent(new URL(path, document.baseURI).pathname.split('/').pop()).replace(/\.json$/i,''); }
  async function load() {
    const res = await fetch('article-index.json', {cache:'no-cache'}); if (!res.ok) throw Error('Content index unavailable');
    const paths = await res.json(); if (!Array.isArray(paths)) throw Error('Invalid content index');
    const result = await Promise.allSettled(paths.map(async path => {
      const address = url(path,true); if (!address) throw Error('Invalid article path');
      const r = await fetch(address,{cache:'no-cache'}); if (!r.ok) throw Error('Article unavailable');
      const a = await r.json(); if (text(a.status).trim().toLowerCase() !== 'published' || !text(a.title).trim()) return null;
      return {...a, slug:slug(address), tags:Array.isArray(a.tags)?a.tags.filter(t=>typeof t==='string'):text(a.tags).split(',').map(t=>t.trim()).filter(Boolean)};
    }));
    return {articles:result.filter(r=>r.status==='fulfilled'&&r.value).map(r=>r.value), incomplete:result.some(r=>r.status==='rejected')};
  }
  function rich(value) {
    const result=document.createDocumentFragment(); const parsed=new DOMParser().parseFromString(text(value),'text/html');
    const allowed=new Set(['P','H1','H2','H3','H4','H5','H6','UL','OL','LI','STRONG','B','EM','I','U','S','BLOCKQUOTE','PRE','CODE','BR','HR','A','IMG','TABLE','THEAD','TBODY','TR','TH','TD','DIV','SPAN','FIGURE','FIGCAPTION']);
    const blocked=new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','SVG','MATH','FORM','INPUT','BUTTON','TEMPLATE','LINK','META']);
    function visit(n,parent) { if(n.nodeType===3){parent.append(document.createTextNode(n.textContent));return;} if(n.nodeType!==1||blocked.has(n.tagName))return;
      if(!allowed.has(n.tagName)){for(const c of n.childNodes)visit(c,parent);return;}
      const out=document.createElement(n.tagName.toLowerCase()); if(n.tagName==='A'){const href=url(n.getAttribute('href'));if(href){out.href=href;out.rel='noopener noreferrer';}} if(n.tagName==='IMG'){const src=url(n.getAttribute('src'));if(!src)return;out.src=src;out.alt=n.getAttribute('alt')||'';out.loading='lazy';} for(const c of n.childNodes)visit(c,out);parent.append(out);
    }
    for(const n of parsed.body.childNodes)visit(n,result);return result;
  }
  return {load,rich,url,text,projectSlug};
})();
