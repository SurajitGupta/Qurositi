'use strict';
const C=QurositiCMS;
const $=id=>document.getElementById(id);
const views={journal:{title:'Explore the journal',label:'THE COLLECTION',description:'Discover published ideas, learning notes, experiments and projects.'},home:{title:'Explore the journal',label:'THE COLLECTION',description:'Discover published ideas, learning notes, experiments and projects.'},perspectives:{title:'Perspectives',label:'BUSINESS & TECHNOLOGY',description:'Questions, observations and original thinking at the intersection of business and technology.',type:'Perspective'},knowledge:{title:'Knowledge Library',label:'LEARN & CONNECT',description:'Technical concepts, learning series and practical methodologies.',type:'Knowledge Article'},solutions:{title:'Applied Solutions',label:'BUILD & VALIDATE',description:'Collaborative case studies, working prototypes and practical decision systems.',type:'Applied Solution'},experiments:{title:'Experimentation Lab',label:'TEST & EXPLORE',description:'Interactive tools and analytical experiments. Explore assumptions, scenarios and trade-offs.',type:'Experiment'},about:{title:'About'}};
const params=new URLSearchParams(location.search),requested=params.get('view');
const view=Object.hasOwn(views,requested)?requested:(params.has('domain')||location.hash==='#entries'?'journal':'home'), config=views[view];
let domain=C.domains.includes(params.get('domain'))?params.get('domain'):'All',type=config.type||'All',loadNote='';
const legacy=(window.entries||[]).map(C.normalize);
let entries=[...legacy];
const topicDescriptions={'Pricing & RGM':'Commercial decision science','Supply Chain & Operations':'Forecasting and optimization','Data Science & ML':'Models and methodologies','GenAI & Agentic AI':'Intelligent applications','Leadership & Strategy':'People and transformation','General':'Ideas and broader learning'};
function el(tag,cls,txt){const x=document.createElement(tag);if(cls)x.className=cls;if(txt!==undefined)x.textContent=txt;return x;}
function urlFor(e){return C.url(e.href,true);}
function card(e){const a=el('article','card');const cover=C.url(e.cover);if(cover){const img=el('img','card-cover');img.src=cover;img.alt='';img.loading='lazy';a.append(img);}const meta=[e.content_type,e.domain,e.project_status&&e.project_status!=='Not Applicable'?e.project_status:''].filter(Boolean).join(' · ');a.append(el('span','category',meta),el('h3','',e.title),el('p','',e.summary||''),el('p','card-byline','By '+e.author),el('div','meta',e.tags.join(' · ')));const href=urlFor(e);if(href){const link=el('a','primary open',e.content_type==='Applied Solution'?'Read project →':e.content_type==='Experiment'?'Explore experiment →':'Read entry →');link.href=href;a.append(link);}return a;}
function filters(root,options,current,onChange){root.replaceChildren();for(const value of options){const b=el('button',value===current?'active':'',value);b.type='button';b.setAttribute('aria-pressed',String(value===current));b.onclick=()=>{onChange(value);render();b.blur();const next=[...root.children].find(x=>x.textContent===value);if(next)next.focus();};root.append(b);}}
function render(){if(view==='about'||view==='home')return;const base=entries.filter(e=>type==='All'||e.content_type===type);const q=$('search').value.trim().toLowerCase();const list=base.filter(e=>(domain==='All'||e.domain===domain)&&[e.title,e.summary,e.category,e.content_type,e.domain,e.module,e.author,...e.tags].join(' ').toLowerCase().includes(q));if(view==='journal')filters($('type-filters'),['All',...C.types],type,x=>type=x);filters($('filters'),['All',...C.domains],domain,x=>domain=x);$('count').textContent=list.length+(list.length===1?' entry':' entries')+loadNote;const root=$('cards');root.replaceChildren();root.classList.toggle('module-list',view==='knowledge');if(!list.length){root.append(el('p','empty-state',loadNote.includes('unavailable')?'Content is temporarily unavailable. Please try again.':'No matching published entries yet. New content will appear here when published.'));return;}if(view==='knowledge'){const groups=new Map();for(const e of list){const key=e.module||'Other learning notes';if(!groups.has(key))groups.set(key,[]);groups.get(key).push(e);}const keys=[...groups.keys()].sort((a,b)=>(C.modules.includes(a)?C.modules.indexOf(a):99)-(C.modules.includes(b)?C.modules.indexOf(b):99)||a.localeCompare(b));for(const key of keys){const group=el('section','module-group'), grid=el('div','cards');group.append(el('h3','module-heading',key));for(const e of groups.get(key))grid.append(card(e));group.append(grid);root.append(group);}}else for(const e of list)root.append(card(e));}
function renderFeatured(){if(view!=='home')return;const root=$('featured-cards');root.replaceChildren();const list=entries.filter(e=>e.featured).slice(0,3);for(const e of list)root.append(card(e));if(!list.length)root.append(el('p','empty-state','Featured articles and projects will appear here.'));}

function sortRGMTools(items) {
    const getNumber = e => {
        if (
            e.domain !== 'Pricing & RGM' ||
            e.content_type !== 'Experiment'
        ) return null;

        const match = e.title.match(/^\s*(\d+)\.\s*/);
        return match ? Number(match[1]) : null;
    };

    const sorted = items
        .filter(e => getNumber(e) !== null)
        .sort((a, b) => getNumber(a) - getNumber(b));

    let index = 0;

    return items.map(e =>
        getNumber(e) !== null ? sorted[index++] : e
    );
}

function merge(articles) {
    const mapped = articles.map(a =>
        C.normalize({
            ...a,
            href: 'article.html?entry=' + encodeURIComponent(a.slug)
        })
    );

    const seen = new Set(mapped.map(a => a.slug));
    const titles = new Set(
        mapped.map(a => a.title.trim().toLowerCase())
    );

    const combined = [
        ...mapped,
        ...legacy.filter(e =>
            !(e.href === 'travel-assistant.html' &&
              seen.has(C.projectSlug)) &&
            !titles.has(e.title.trim().toLowerCase())
        )
    ];

    return sortRGMTools(combined);
}

for(const a of document.querySelectorAll('nav [data-view]'))if(a.dataset.view===view)a.setAttribute('aria-current','page');
for(const id of ['hero','discover','featured'])$(id).hidden=view!=='home';$('entries').hidden=view==='about'||view==='home';$('about').hidden=view!=='about';$('type-filters').hidden=view!=='journal';
document.body.dataset.pageView=view; if(view!=='home')document.title=config.title+' | Qurositi';
if(view!=='about'){$('collection-title').textContent=config.title;$('collection-label').textContent=config.label;$('collection-description').textContent=config.description;}
if(view==='home'){for(const d of C.domains){const a=el('a','topic-card');a.href='index.html?view=journal&domain='+encodeURIComponent(d);const text=el('div','topic-text');text.append(el('strong','',d),el('span','',topicDescriptions[d]));const arrow=el('span','topic-arrow','→');arrow.setAttribute('aria-hidden','true');a.append(text,arrow);$('topic-cards').append(a);}}
$('search').addEventListener('input',render);render();renderFeatured();
if(view!=='about')C.load().then(({articles,incomplete})=>{entries=merge(articles);loadNote=incomplete?' · Some entries could not load.':'';render();renderFeatured();}).catch(()=>{loadNote=' · Content updates temporarily unavailable.';render();renderFeatured();});
