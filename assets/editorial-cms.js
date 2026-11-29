/* VEMT: content is editable in Pages CMS; no framework or theme required. */
(() => {
    'use strict';

    const allowedTags = new Set(['P','H2','H3','H4','H5','H6','STRONG','B','EM','I','U','S','DEL','UL','OL','LI','BLOCKQUOTE','A','IMG','FIGURE','FIGCAPTION','HR','BR','PRE','CODE','SPAN','TABLE','THEAD','TBODY','TR','TH','TD']);
    const blockedTags = new Set(['SCRIPT','STYLE','IFRAME','OBJECT','EMBED','FORM','INPUT','TEXTAREA','BUTTON','TEMPLATE','SVG','MATH','META','LINK']);

    function element(tag, text, className) {
        const node = document.createElement(tag);
        if (text !== undefined) node.textContent = text;
        if (className) node.className = className;
        return node;
    }

    function safeURL(value, mailAllowed = false) {
        if (typeof value !== 'string' || !value.trim()) return null;
        try {
            const url = new URL(value.trim(), document.baseURI);
            return ['https:', 'http:'].includes(url.protocol) || (mailAllowed && url.protocol === 'mailto:') ? url.href : null;
        } catch {
            return null;
        }
    }

    function appendSafe(source, target) {
        for (const child of source.childNodes) {
            if (child.nodeType === Node.TEXT_NODE) {
                target.append(document.createTextNode(child.textContent));
                continue;
            }
            if (child.nodeType !== Node.ELEMENT_NODE || blockedTags.has(child.tagName)) continue;
            if (!allowedTags.has(child.tagName)) {
                appendSafe(child, target);
                continue;
            }
            const copy = document.createElement(child.tagName.toLowerCase());
            if (child.tagName === 'IMG') {
                const src = safeURL(child.getAttribute('src'));
                if (!src) continue;
                copy.src = src;
                copy.alt = child.getAttribute('alt') || '';
                copy.loading = 'lazy';
            } else if (child.tagName === 'A') {
                const href = safeURL(child.getAttribute('href'), true);
                if (!href) {
                    appendSafe(child, target);
                    continue;
                }
                copy.href = href;
                if (!href.startsWith('mailto:') && new URL(href).origin !== location.origin) {
                    copy.target = '_blank';
                    copy.rel = 'noopener noreferrer';
                }
            }
            appendSafe(child, copy);
            target.append(copy);
        }
    }

    function renderRich(target, html) {
        if (typeof html !== 'string') return;
        const template = document.createElement('template');
        template.innerHTML = html;
        const fragment = document.createDocumentFragment();
        appendSafe(template.content, fragment);
        target.replaceChildren(fragment);
    }

    function providerEmbed(href) {
        const url = new URL(href);
        const host = url.hostname.toLowerCase();
        let id;
        if (host === 'youtu.be') id = url.pathname.split('/')[1];
        if (['youtube.com', 'www.youtube.com', 'm.youtube.com', 'www.youtube-nocookie.com'].includes(host)) {
            id = url.searchParams.get('v') || url.pathname.match(/^\/(?:shorts|embed)\/([A-Za-z0-9_-]+)/)?.[1];
        }
        if (id && /^[A-Za-z0-9_-]{11}$/.test(id)) return { src:'https://www.youtube-nocookie.com/embed/' + id, kind:'video' };
        if (host === 'vimeo.com' || host === 'player.vimeo.com') {
            const match = url.pathname.match(/^\/(?:video\/)?(\d+)\/?$/);
            if (match) return { src:'https://player.vimeo.com/video/' + match[1], kind:'video' };
        }
        if (host === 'open.spotify.com') {
            const match = url.pathname.match(/^\/(?:intl-[a-z-]+\/)?(?:embed\/)?(track|album|playlist|episode|show|artist)\/([A-Za-z0-9]+)\/?$/);
            if (match) return {src:'https://open.spotify.com/embed/' + match[1] + '/' + match[2], kind:'audio'};
        }
        return null;
    }

    function addMedia(parent, value, title) {
        const href = safeURL(value);
        if (!href) return;
        const media = providerEmbed(href);
        if (media) {
            // Load third-party frames only when the visitor chooses to.
            const button = element('button', lng==='lv'?'Ielādēt atskaņotāju':'Load player', 'media-button');
            button.type = 'button';
            button.addEventListener('click', () => {
                const frame = document.createElement('iframe');
                frame.src = media.src;
                frame.title = title + ' — atskaņotājs';
                frame.className = 'media-frame ' + media.kind;
                frame.loading = 'lazy';
                frame.allow = 'encrypted-media; fullscreen; picture-in-picture';
                frame.allowFullscreen = true;
                button.replaceWith(frame);
            }, { once:true });
            parent.append(button);
        }
        const link = element('a', lng==='lv'?'Atvērt saiti ↗':'Open link ↗', 'project-link');
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        parent.append(link);
    }

    let lng='lv',category='all',opened=null;
    const $=id=>document.getElementById(id);
    const sections=['home','about','contact','projects'];
    const data={...defaults};
    const cats=['all','society','music','art','environment'];
    const line=(p,k)=>typeof p[k+'_'+lng]==='string' && (lng==='lv'||p[k+'_'+lng].trim()) ? p[k+'_'+lng] : (p[k+'_lv'] || '');
    const set=(key,value)=>document.querySelector('[data-i="'+key+'"]').textContent=value;
    const label=p=>p.kind==='project'?(lng==='lv'?'Projekts':'Project'):(lng==='lv'?'Iecere':'Concept');
    const categories=p=>(Array.isArray(p.categories)?p.categories:[]).filter(k=>cats.includes(k)&&k!=='all').map(k=>translations[lng][k]).join(' + ');
    function projects(){
        return (Array.isArray(data.projects.projects)?data.projects.projects:[]).filter(p=>p&&p.published!==false&&p.title_lv?.trim()).map((p,i)=>({...p,number:String(i+1).padStart(2,'0')}));
    }
    function svgFor(k,uid){
        return art[k].replace(/id="([^"]+)"/g,(_,id)=>'id="'+uid+id+'"').replace(/url\(#([^)]+)\)/g,(_,id)=>'url(#'+uid+id+')');
    }
    function artwork(target,p,uid){
        target.replaceChildren();
        const src=safeURL(p.cover_image);
        if(src){
            const image=element('img');
            image.src=src; image.alt=p.image_alt||''; image.loading='lazy';
            target.append(image);
        } else if(Object.prototype.hasOwnProperty.call(art,p.illustration)){
            target.innerHTML=svgFor(p.illustration,uid);
        } else {
            target.append(element('div','VEMT','generic-art'));
        }
    }
    function featured(){
        const all=projects();
        return all.find(p=>p.featured===true)||all[0];
    }
    function render(){
        const t=translations[lng],h=data.home,a=data.about,c=data.contact,archive=data.projects;
        document.documentElement.lang=lng;
        document.title=lng==='lv'?'VEMT — lietas, ko vērts pamanīt':'VEMT — things worth noticing';
        for(const k of ['nav1','nav2','nav3','aboutLabel','contactLink'])set(k,t[k]);
        document.querySelector('[data-i="topnote"]').innerHTML=t.topnote;
        $('lang').innerHTML=(lng==='lv'?'LV / EN':'EN / LV')+'<i class="arrow-icon small" aria-hidden="true"></i>';
        $('lang').setAttribute('aria-label',lng==='lv'?'Switch to English':'Pārslēgt uz latviešu valodu');
        set('kicker',line(h,'kicker')); set('intro',line(h,'intro')); set('old',line(h,'joke'));
        const head=document.querySelector('[data-i="headline"]');
        head.replaceChildren(document.createTextNode(line(h,'headline_start')+' '),element('em',line(h,'headline_emphasis')));
        renderRich($('homepageExtra'),line(h,'extra'));
        set('archiveHead',line(archive,'heading'));set('archiveNote',line(archive,'note'));renderRich($('archiveIntro'),line(archive,'intro'));
        set('aboutTitle',line(a,'title')); renderRich($('aboutBody'),line(a,'body'));
        $('contactJoke').textContent=line(c,'joke');
        $('contactDisclaimer').textContent=lng==='lv'?'Joks — 112 tikai ārkārtas situācijām.':'A joke — 112 is for emergencies only.';
        $('contactDisclaimer').hidden=!line(c,'joke').includes('112');
        renderRich($('contactDetails'),line(c,'details'));
        const all=projects(), hero=featured();
        set('footer',all.some(p=>p.kind==='project')?(lng==='lv'?'Neatkarīga telpa':'Independent space'):t.footer);
        $('featured').hidden=!hero;
        if(hero){
            artwork($('featuredArt'),hero,'hero');
            if(hero.kind!=='project')$('featuredArt').append(element('span',t.concept,'fig-note'));
            set('featureIndex',hero.number+' / '+label(hero));set('featureType',categories(hero));
            set('featureTitle',line(hero,'title'));set('featureDescription',line(hero,'summary'));
            set('more',hero.kind==='project'?(lng==='lv'?'Apskatīt projektu':'Explore the project'):t.more);
        }
        const list=all.filter(p=>category==='all'||(Array.isArray(p.categories)&&p.categories.includes(category)));
        $('filters').replaceChildren();
        for(const k of cats){
            const b=element('button',t[k],'tag');b.type='button';b.dataset.cat=k;b.setAttribute('aria-pressed',String(k===category));
            b.addEventListener('click',()=>{category=k;render();document.querySelector('[data-cat="'+k+'"]').focus();});
            $('filters').append(b);
        }
        const concepts=list.every(p=>p.kind!=='project');
        const countLabel=concepts?(list.length===1?(lng==='lv'?'iecere':'concept'):t.entries):(list.length===1?(lng==='lv'?'ieraksts':'entry'):(lng==='lv'?'ieraksti':'entries'));
        $('filters').append(element('span',list.length+' '+countLabel,'count'));
        $('projects').replaceChildren();
        for(const p of list){
            const b=element('button',undefined,'project'); b.type='button';
            const artbox=element('div',undefined,'card-art');artwork(artbox,p,'card'+p.number);
            const meta=element('div',undefined,'meta');meta.append(element('span',p.number+' / '+categories(p)),element('span',label(p)));
            const title=element('h3');title.append(element('span',line(p,'title')));
            const arr=element('span',undefined,'arr');arr.setAttribute('aria-hidden','true');arr.append(element('i',undefined,'arrow-icon'));title.append(arr);
            b.append(artbox,meta,title,element('p',line(p,'summary')));b.addEventListener('click',()=>openDetail(p.number));
            $('projects').append(b);
        }
        if(!list.length)$('projects').append(element('p',lng==='lv'?'Šeit vēl nekas nav publicēts.':'Nothing published here yet.','subtle'));
        if(opened)fillDetail(opened);
    }
    function fillDetail(id){
        const p=projects().find(p=>p.number===id); if(!p)return;
        $('detailLabel').textContent=p.number+' / '+categories(p);
        artwork($('detailArt'),p,'detail'+p.number);
        $('detailTitle').textContent=line(p,'title');
        renderRich($('detailDescription'),line(p,'story'));
        $('detailMedia').replaceChildren();addMedia($('detailMedia'),p.media_url,line(p,'title'));
        $('detailNote').textContent=p.kind==='project'?'':translations[lng].note;
        $('detailNote').hidden=p.kind==='project';
    }
    function openDetail(id){opened=id;fillDetail(id);$('dialog').showModal();$('close').focus();}
    $('featureOpen').addEventListener('click',()=>{const p=featured();if(p)openDetail(p.number);});
    $('lang').addEventListener('click',()=>{lng=lng==='lv'?'en':'lv';render();});
    $('close').addEventListener('click',()=>$('dialog').close());
    $('dialog').addEventListener('close',()=>{opened=null;$('detailMedia').replaceChildren();});
    $('dialog').addEventListener('click',e=>{if(e.target===$('dialog'))$('dialog').close();});
    render();
    Promise.all(sections.map(async page=>{
        try{
            const response=await fetch('/content/'+page+'.json',{cache:'no-cache'});
            if(!response.ok)throw Error('Content unavailable');
            const json=await response.json();
            if(json&&typeof json==='object')data[page]={...defaults[page],...json};
        }catch(error){console.warn('VEMT: could not load '+page+' content.',error);}
    })).then(render);
})();
