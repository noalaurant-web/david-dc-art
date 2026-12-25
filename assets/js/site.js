/* David DC Art. Aucune bibliothèque, aucun cookie. */
(() => {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const calme = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const grand = matchMedia('(min-width:900px)');
  const racine = document.documentElement;
  const borne = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));

  /* ─── Barre de menu ─── */
  const barre = $('[data-barre]'), marque = $('.marque', barre), bMenu = $('.b-menu'), mobile = $('#menu-mobile');
  const onglets = $$('[data-onglet]');
  let tOuvre, tFerme;
  const deplier = o => {
    clearTimeout(tOuvre); clearTimeout(tFerme);
    onglets.forEach(x => x.classList.toggle('ouvert', x === o));
    barre.classList.toggle('deplie', !!o);
  };
  onglets.forEach(o => {
    o.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(tFerme); clearTimeout(tOuvre);
      tOuvre = setTimeout(deplier, barre.classList.contains('deplie') ? 70 : 140, o);
    });
    o.addEventListener('pointerleave', e => {
      if (e.pointerType !== 'mouse') return;
      clearTimeout(tOuvre); tFerme = setTimeout(deplier, 240, null);
    });
    o.addEventListener('focusin', () => { if (o.contains(document.activeElement) && document.activeElement.matches(':focus-visible')) deplier(o); });
    o.addEventListener('focusout', e => { if (!o.contains(e.relatedTarget)) deplier(null); });
  });

  const basculer = ouvrir => {
    if (ouvrir === !mobile.hidden) return;
    mobile.hidden = !ouvrir;
    bMenu.setAttribute('aria-expanded', ouvrir);
    document.body.style.overflow = ouvrir ? 'hidden' : '';
    marque.style.setProperty('--pupille', ouvrir ? 3 : 1);
    $$('main,.pied').forEach(x => { x.inert = ouvrir; });
  };
  bMenu.addEventListener('click', () => basculer(mobile.hidden));
  if (!grand.matches && !navigator.connection?.saveData) addEventListener('load', () => setTimeout(() => $$('img', mobile).forEach(i => { i.loading = 'eager'; }), 1200));
  mobile.addEventListener('click', e => { if (e.target.closest('a')) basculer(false); });
  grand.addEventListener('change', () => { basculer(false); deplier(null); });
  addEventListener('keydown', e => { if (e.key === 'Escape') { deplier(null); if (!mobile.hidden) { basculer(false); bMenu.focus(); } } });

  /* Le logo suit le curseur du regard. */
  if (!calme && matchMedia('(hover:hover)').matches) {
    let attend = false;
    addEventListener('pointermove', e => {
      if (attend) return; attend = true;
      requestAnimationFrame(() => {
        attend = false;
        const r = $('.oeil', marque).getBoundingClientRect();
        marque.style.setProperty('--ix', (Math.tanh((e.clientX - r.left - r.width / 2) / 320) * 11).toFixed(2));
        marque.style.setProperty('--iy', (Math.tanh((e.clientY - r.top - r.height / 2) / 320) * 7).toFixed(2));
      });
    }, { passive: true });
    racine.addEventListener('pointerleave', () => { marque.style.setProperty('--ix', 0); marque.style.setProperty('--iy', 0); });
  }

  /* ─── Tout ce qui suit le défilement ─── */
  const scene = $('[data-ouverture]'), claps = $$('[data-clap] .clap-r');
  let avant = scrollY, prevu = false;
  const suivre = () => {
    prevu = false;
    const y = Math.max(0, scrollY), d = y - avant; avant = y;
    let fin = 40;
    if (scene && grand.matches && !calme) {
      const course = scene.offsetHeight - innerHeight, k = borne(y / (course * .74));
      scene.style.setProperty('--k', (k < .5 ? 2 * k * k : 1 - (2 - 2 * k) ** 2 / 2).toFixed(4));
      scene.classList.toggle('ferme', k > .01); scene.classList.toggle('clos', k > .97);
      fin = course + 40;
    } else if (scene) { scene.style.removeProperty('--k'); scene.classList.remove('ferme', 'clos'); }
    if (!barre.classList.contains('deplie') && mobile.hidden) {
      if (y <= fin) barre.classList.remove('cachee', 'reduite');
      else if (d > 1) barre.classList.add('cachee', 'reduite');
      else if (d < -1) barre.classList.remove('cachee');
      racine.style.setProperty('--sous-barre', y > fin && !barre.classList.contains('cachee') ? barre.offsetHeight + 'px' : '0px');
    }
    if (!calme) claps.forEach(c => {
      const r = c.getBoundingClientRect(), t = borne((innerHeight * .96 - r.top) / (innerHeight * .46 + r.height * .2));
      c.style.setProperty('--o', (1 - (1 - t) ** 2.4).toFixed(4));
    });
  };
  const demander = () => { if (!prevu) { prevu = true; requestAnimationFrame(suivre); } };
  addEventListener('scroll', demander, { passive: true }); addEventListener('resize', demander); addEventListener('load', demander);
  suivre();

  /* Première visite : les yeux d'abord, les visages ensuite. */
  if (racine.classList.contains('eveil')) {
    const im = $$('.volant img'), lancer = () => { if (racine.classList.contains('eveil')) racine.classList.add('pret'); };
    Promise.all(im.map(i => i.decode().catch(() => { }))).then(lancer); setTimeout(lancer, 3500);
    im[im.length - 1]?.addEventListener('animationend', () => racine.classList.remove('eveil', 'pret'));
    try { sessionStorage.setItem('ddc-vu', 1); } catch { }
  }

  /* ─── Le mur que l'on fait défiler ─── */
  $$('[data-cimaise]').forEach(c => {
    const [av, ap] = $$('.fleches button', c.closest('section'));
    const etat = () => { av.disabled = c.scrollLeft < 6; ap.disabled = c.scrollLeft > c.scrollWidth - c.clientWidth - 6; };
    /* Une flèche s'arrête toujours sur une toile, calée sur la marge de la page. */
    [av, ap].forEach(b => b.addEventListener('click', () => {
      const ul = $('ul', c), marge = parseFloat(getComputedStyle(ul).paddingLeft), depart = ul.getBoundingClientRect().left;
      const bornes = $$('li', c).map(l => l.getBoundingClientRect().left - depart - marge), s = +b.dataset.sens, vise = c.scrollLeft + s * c.clientWidth * .62;
      const choix = bornes.filter(p => s * (p - c.scrollLeft) > 8);
      const left = choix.length ? choix.reduce((m, p) => Math.abs(p - vise) < Math.abs(m - vise) ? p : m) : c.scrollLeft + s * c.clientWidth;
      c.scrollTo({ left, behavior: calme ? 'auto' : 'smooth' });
    }));
    c.addEventListener('scroll', etat, { passive: true }); addEventListener('resize', etat); etat();
    let x0 = 0, s0 = 0, v = 0, tenu = false, bouge = false, raf;
    c.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || e.button) return; tenu = true; bouge = false; x0 = e.clientX; s0 = c.scrollLeft; v = 0; cancelAnimationFrame(raf); });
    addEventListener('pointermove', e => {
      if (!tenu) return;
      const dx = e.clientX - x0;
      if (!bouge && Math.abs(dx) > 6) { bouge = true; c.classList.add('tire'); }
      if (bouge) { const a = c.scrollLeft; c.scrollLeft = s0 - dx; v = v * .7 + (c.scrollLeft - a) * .3; }
    });
    addEventListener('pointerup', () => {
      if (!tenu) return; tenu = false;
      if (!bouge) return;
      const glisse = () => { v *= .945; c.scrollLeft += v; if (Math.abs(v) > .5) raf = requestAnimationFrame(glisse); };
      if (!calme) glisse();
      setTimeout(() => c.classList.remove('tire'));
    });
    c.addEventListener('click', e => { if (bouge) { e.preventDefault(); e.stopPropagation(); bouge = false; } }, true);
  });

  /* ─── Vidéos d'atelier ─── */
  $$('[data-film]').forEach(f => {
    const v = $('video', f), b = $('.pause', f), etapes = $$('.etapes li', f.closest('section'));
    let voulu = !calme, raf;
    const marquer = () => {
      etapes.forEach(li => {
        const q = $('button', li), a = +q.dataset.de, z = +q.dataset.a, t = v.currentTime;
        li.classList.toggle('actif', t >= a && t < z);
        q.style.setProperty('--f', t >= z ? 0 : borne((t - a) / (z - a)).toFixed(4));
      });
      if (!v.paused) raf = requestAnimationFrame(marquer);
    };
    const jouer = () => { v.preload = 'auto'; v.play().catch(() => { }); };
    v.addEventListener('play', () => { b.classList.add('joue'); b.setAttribute('aria-label', b.dataset.pause); cancelAnimationFrame(raf); marquer(); });
    v.addEventListener('pause', () => { b.classList.remove('joue'); b.setAttribute('aria-label', b.dataset.lire); });
    v.addEventListener('seeked', () => { if (v.paused) marquer(); });
    b.addEventListener('click', () => { voulu = v.paused; voulu ? jouer() : v.pause(); });
    etapes.forEach(li => $('button', li).addEventListener('click', e => { voulu = true; v.currentTime = +e.currentTarget.dataset.de + .02; jouer(); if (!grand.matches) f.scrollIntoView({ block: 'center', behavior: calme ? 'auto' : 'smooth' }); }));
    new IntersectionObserver(([e]) => { if (e.isIntersecting) { if (voulu) jouer(); } else v.pause(); }, { threshold: .3 }).observe(f);
  });

  /* ─── Filtres de la galerie ─── */
  const galerie = $('[data-galerie]');
  if (galerie) {
    const boutons = $$('[data-filtre]'), li = $$('li', galerie), annonce = $('[data-annonce]');
    const ranger = window.ranger;
    addEventListener('resize', ranger);
    const appliquer = k => {
      boutons.forEach(b => b.setAttribute('aria-pressed', b.dataset.filtre === k));
      let n = 0;
      li.forEach(x => { const ok = k === 'toutes' || x.dataset.tags.split(' ').includes(k); x.hidden = !ok; n += ok; });
      ranger(); annonce.textContent = n + ' œuvres affichées';
      boutons.find(b => b.dataset.filtre === k)?.scrollIntoView({ block: 'nearest', inline: 'center' });
      demander();
    };
    let passage;
    const choisir = (k, anime) => {
      const barreF = $('.filtres'), y = galerie.getBoundingClientRect().top + scrollY - barreF.offsetHeight - 40;
      const f = () => { appliquer(k); if (scrollY > y) scrollTo({ top: y, behavior: 'instant' }); };
      if (!anime || !document.startViewTransition || calme) return f();
      /* Seule la galerie se fond : les filtres restent cliquables pendant le passage. */
      racine.classList.add('filtre');
      const t = passage = document.startViewTransition(f);
      t.finished.finally(() => { if (passage === t) racine.classList.remove('filtre'); });
    };
    const duLien = () => { const k = location.hash.slice(1); if (boutons.some(b => b.dataset.filtre === k)) choisir(k, false); };
    boutons.forEach(b => b.addEventListener('click', () => { if (b.getAttribute('aria-pressed') === 'true') return; history.replaceState(null, '', b.dataset.filtre === 'toutes' ? location.pathname : '#' + b.dataset.filtre); choisir(b.dataset.filtre, true); }));
    addEventListener('hashchange', duLien); ranger(); duLien();
  }

  /* La toile choisie glisse de la galerie vers sa fiche. */
  addEventListener('pageswap', e => {
    if (!e.viewTransition || !e.activation) return;
    const cible = new URL(e.activation.entry.url).pathname;
    const im = $$('.galerie a,.cimaise a').filter(a => a.pathname === cible).map(a => $('.pend img', a))[0];
    if (im) im.style.viewTransitionName = 'toile';
  });

  /* ─── Loupe : la toile en grand, jusqu'au grain ─── */
  $$('[data-loupe]').forEach(b => b.addEventListener('click', () => {
    const d = document.createElement('dialog'), w = +b.dataset.lw, h = +b.dataset.lh, src = $('img', b);
    d.className = 'loupe'; d.setAttribute('aria-label', src.alt);
    d.innerHTML = '<img alt="" draggable="false"><button type="button">Fermer</button>';
    const im = $('img', d); im.style.cssText = `left:0;top:0;width:${w}px;height:${h}px`; im.src = src.currentSrc || src.src; im.alt = src.alt;
    const hd = new Image(); hd.src = b.dataset.loupe; hd.decode().then(() => { im.src = hd.src; }).catch(() => { });
    document.body.append(d); d.showModal(); document.body.style.overflow = 'hidden';
    let e = 1, x = 0, y = 0, mini = 1, maxi = 1;
    const poser = doux => {
      const W = innerWidth, H = innerHeight, lw = w * e, lh = h * e;
      x = lw <= W ? (W - lw) / 2 : borne(x, W - lw, 0); y = lh <= H ? (H - lh) / 2 : borne(y, H - lh, 0);
      im.style.transition = doux && !calme ? 'transform .55s cubic-bezier(.22,.7,.2,1)' : 'none';
      im.style.transform = `translate(${x}px,${y}px) scale(${e})`;
      d.classList.toggle('proche', e > mini * 1.02);
    };
    const cadrer = () => { mini = Math.min(innerWidth / w, innerHeight / h) * .96; maxi = Math.max(mini * 2.4, 1); e = mini; poser(); };
    const zoomer = (n, px, py, doux) => { n = borne(n, mini, maxi); x = px - (px - x) * n / e; y = py - (py - y) * n / e; e = n; poser(doux); };
    cadrer();
    const doigts = new Map(); let bouge = 0, ecart = 0;
    d.addEventListener('pointerdown', p => { if (p.target.closest('button')) return; d.setPointerCapture(p.pointerId); doigts.set(p.pointerId, p); if (doigts.size === 1) bouge = 0; ecart = 0; });
    d.addEventListener('pointermove', p => {
      const a = doigts.get(p.pointerId); if (!a) return;
      if (doigts.size === 1) { const dx = p.clientX - a.clientX, dy = p.clientY - a.clientY; bouge += Math.abs(dx) + Math.abs(dy); x += dx; y += dy; poser(); }
      doigts.set(p.pointerId, p);
      if (doigts.size === 2) { const [m, n] = [...doigts.values()], l = Math.hypot(m.clientX - n.clientX, m.clientY - n.clientY); if (ecart) zoomer(e * l / ecart, (m.clientX + n.clientX) / 2, (m.clientY + n.clientY) / 2); ecart = l; bouge = 99; }
    });
    const lacher = p => { if (!doigts.delete(p.pointerId)) return; ecart = 0; if (p.type === 'pointerup' && !doigts.size && bouge < 8) zoomer(e > mini * 1.02 ? mini : maxi, p.clientX, p.clientY, true); };
    d.addEventListener('pointerup', lacher); d.addEventListener('pointercancel', lacher);
    d.addEventListener('wheel', p => { p.preventDefault(); zoomer(e * Math.exp(-p.deltaY * .0022), p.clientX, p.clientY); }, { passive: false });
    d.addEventListener('keydown', k => { const f = { '+': 1.5, '=': 1.5, '-': 1 / 1.5 }[k.key], m = { ArrowLeft: [90, 0], ArrowRight: [-90, 0], ArrowUp: [0, 90], ArrowDown: [0, -90] }[k.key]; if (f) zoomer(e * f, innerWidth / 2, innerHeight / 2, true); if (m) { x += m[0]; y += m[1]; poser(true); } });
    $('button', d).addEventListener('click', () => d.close());
    addEventListener('resize', cadrer);
    d.addEventListener('close', () => { removeEventListener('resize', cadrer); document.body.style.overflow = ''; d.remove(); b.focus({ preventScroll: true }); });
  }));

  /* ─── Écrire à David : le message se prépare tout seul ─── */
  const form = $('[data-ecrire]');
  if (form) {
    const q = new URLSearchParams(location.search), zone = form.message, note = $('[data-note]'), champ = $('[data-champ-oeuvre]');
    const titre = s => [...form.oeuvre.options].find(o => o.value === s)?.dataset.titre;
    let touche = false;
    const corps = () => {
      const s = form.sujet.value, o = titre(form.oeuvre.value), proche = q.get('proche') === form.oeuvre.value && o;
      return 'Bonjour David,\n\n' + ({
        oeuvre: proche ? `J’aime beaucoup « ${o} », qui n’est plus disponible. Avez-vous une toile proche, ou pourriez-vous en peindre une dans le même esprit ?`
          : o ? `Je m’intéresse à « ${o} ». Est-elle toujours disponible ? Pouvez-vous me donner son prix et m’envoyer d’autres photos ?`
            : 'Je cherche une de vos toiles. Lesquelles sont disponibles en ce moment, et à quel prix ?',
        commande: 'J’aimerais vous confier le portrait d’un animal. Je vous envoie ses photos à la suite. Quel format me conseillez-vous, avec quel délai et pour quel prix ?',
        pro: 'J’aimerais parler avec vous de vos œuvres, pour une exposition ou pour l’aménagement d’un lieu.',
        autre: ''
      })[s] + (form.nom.value.trim() ? `\n\n${form.nom.value.trim()}` : '');
    };
    const maj = () => { champ.hidden = form.sujet.value !== 'oeuvre'; if (!touche) zone.value = corps(); };
    const s = q.get('sujet'), o = q.get('oeuvre') || q.get('proche');
    if (o && titre(o)) { form.oeuvre.value = o; form.sujet.value = 'oeuvre'; } else if (['oeuvre', 'commande', 'pro', 'autre'].includes(s)) form.sujet.value = s;
    form.addEventListener('input', e => { if (e.target === zone) touche = zone.value.trim() !== ''; else maj(); });
    form.addEventListener('change', e => { if (e.target !== zone) maj(); }); maj();
    const copier = () => {
      const t = document.createElement('textarea'); t.value = zone.value; t.style.cssText = 'position:fixed;opacity:0'; document.body.append(t); t.select();
      let ok = false; try { ok = document.execCommand('copy'); } catch { } t.remove();
      return ok ? Promise.resolve() : navigator.clipboard?.writeText(zone.value) ?? Promise.reject();
    };
    const dire = suite => copier().then(() => { note.textContent = 'Message copié.' + suite; note.classList.add('fait'); },
      () => { note.textContent = 'La copie n’a pas marché. Sélectionnez le message, puis copiez-le.'; note.classList.add('fait'); zone.focus(); zone.select(); });
    $('[data-copier]', form).addEventListener('click', () => dire(''));
    form.addEventListener('submit', e => {
      e.preventDefault();
      if (form.dataset.email) { location.href = `mailto:${form.dataset.email}?subject=${encodeURIComponent('Message depuis le site')}&body=${encodeURIComponent(zone.value)}`; return; }
      dire(' Collez-le dans la conversation Instagram qui vient de s’ouvrir.');
      open(`https://ig.me/m/${form.dataset.insta}`, '_blank', 'noopener');
    });
  }
})();
