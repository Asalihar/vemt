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
            const button = element('button', 'Ielādēt atskaņotāju', 'media-button');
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
        const link = element('a', 'Atvērt saiti ↗', 'project-link');
        link.href = href;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        parent.append(link);
    }

    function renderArchive(data) {
        const list = document.getElementById('project-items');
        const status = document.getElementById('archive-status');
        if (!list || !status) return;
        const entries = Array.isArray(data.projects) ? data.projects.filter(p => p && p.published !== false && typeof p.title === 'string' && p.title.trim()) : [];
        const fragment = document.createDocumentFragment();
        entries.forEach((project) => {
            const article = element('article', undefined, 'project');
            const title = element('h2', project.title);
            article.append(title);
            if (project.category) article.append(element('p', project.category, 'project-category'));
            const imgURL = safeURL(project.image);
            if (imgURL) {
                const img = document.createElement('img');
                img.src = imgURL;
                img.alt = typeof project.image_alt === 'string' ? project.image_alt : '';
                img.loading = 'lazy';
                img.className = 'project-image';
                article.append(img);
            }
            if (project.body) {
                const body = element('div', undefined, 'editorial-content project-body');
                renderRich(body, project.body);
                article.append(body);
            }
            addMedia(article, project.media_url, project.title);
            fragment.append(article);
        });
        list.replaceChildren(fragment);
        status.hidden = entries.length > 0;
        status.textContent = 'Arhīvs vēl top.';
    }

    const page = document.body.dataset.page;
    if (!['home','about','contact','projects'].includes(page)) return;
    fetch('/content/' + page + '.json', { cache: 'no-cache' })
        .then(response => { if (!response.ok) throw Error('Content unavailable'); return response.json(); })
        .then(data => {
            document.querySelectorAll('[data-text]').forEach(node => {
                const value = data[node.dataset.text];
                if (typeof value === 'string') {
                    node.textContent = value;
                    node.hidden = !value.trim();
                }
            });
            document.querySelectorAll('[data-rich]').forEach(node => renderRich(node, data[node.dataset.rich]));
            if (page === 'projects') renderArchive(data);
        })
        .catch(error => {
            // Keep the initial content visible if the network fails.
            console.warn('VEMT: could not load editable content.', error);
            const status = document.getElementById('archive-status');
            if (status) status.textContent = 'Arhīvu pašlaik nevar ielādēt.';
        });
})();
