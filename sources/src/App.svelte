<script>
  import { onMount } from 'svelte';
  import D from './data.json';
  import { T, dec } from './textes.js';

  /* ------------------------------------------------------------------
     Données : valeur minimale et maximale de la position (millions de dollars)
     et cours de clôture, jour de bourse par jour de bourse.
     ------------------------------------------------------------------ */
  const jour = (s) => new Date(s + 'T12:00:00Z');
  const P = D.serie.map(([d, lo, hi, c]) => ({ d, t: jour(d).getTime(), lo, hi, c }));
  const DERNIERE = D.derniere; // dernière transaction déclarée
  const T0 = jour('2024-12-20').getTime(), T1 = jour('2026-12-10').getTime();
  const YMAX = 100;

  // événements annotés : r = rangée d'étiquette (0 en haut), a = épisode Huang (gras), ac = épisode Huang (simple) ; les rangées sont recalculées automatiquement
  const EVTS = [
    { d: '2025-08-11', r: 0 },
    { d: '2025-12-08', r: 1 },
    { d: '2026-05-18', r: 0 },
    { d: '2026-11-12', r: 2, a: 1 },
    { d: '2026-11-17', r: 1, ac: 1 },
    { d: '2026-11-23', r: 0, a: 1 }
  ].map((e, i) => ({ ...e, i, t: jour(e.d).getTime(), l: T.evts[i] }));

  const dateLongue = (s) => { const x = jour(s); return T.date(x.getUTCDate(), T.mois[x.getUTCMonth()], x.getUTCFullYear()); };

  let cw = 0;
  let survol = null; // indice du jour survolé, null = dernier jour

  /* ------------------------------------------------------------------
     Animation d'apparition : la fourchette se déroule de gauche à droite
     à vitesse constante (DUREE secondes), une seule fois, quand le graphique
     entre à l'écran ; puis elle reste figée. ?t=2.5 fige l'animation à 2,5 s.
     ------------------------------------------------------------------ */
  const DUREE = 4.5;
  let prog = 0;            // 0 → 1
  let anime = true;        // vrai tant que l'animation n'est pas finie
  let scene;
  const lisse = (x) => (x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2);
  onMount(() => {
    const q = new URLSearchParams(location.search).get('t');
    if (q !== null) { prog = Math.min(1, Math.max(0, +q / DUREE)); anime = prog < 1; return; }
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { prog = 1; anime = false; return; }
    let raf, t0;
    const pas = (now) => {
      if (t0 == null) t0 = now;
      const u = Math.min(1, (now - t0) / (DUREE * 1000));
      prog = lisse(u);
      if (u < 1) raf = requestAnimationFrame(pas); else anime = false;
    };
    const io = new IntersectionObserver((ent) => {
      if (ent.some((e) => e.isIntersecting)) { io.disconnect(); raf = requestAnimationFrame(pas); }
    }, { threshold: 0.35 });
    io.observe(scene);
    return () => { io.disconnect(); cancelAnimationFrame(raf); };
  });
  // instant atteint par le déroulé
  $: tRev = P[0].t + prog * (P[P.length - 1].t - P[0].t);
  $: kRev = (() => { let i = 0; while (i < P.length - 1 && P[i + 1].t <= tRev) i++; return i; })();
  $: xRev = X(tRev);
  const T25 = jour(D.ancres[1][0]).getTime(); // 31 décembre 2025
  $: etroit = cw > 0 && cw < 600;
  $: W = cw || 700;
  $: H = Math.round(etroit ? W * 1.05 : W * 0.56);
  $: ml = etroit ? 28 : 36;
  $: mr = etroit ? 6 : 10;
  $: m = { l: ml, r: mr, t: 18 * nRangs + 12, b: 26 };
  $: X = (t) => ml + ((t - T0) / (T1 - T0)) * (W - ml - mr);
  $: Y = (v) => H - m.b - (v / YMAX) * (H - m.t - m.b);

  $: haut = P.map((p) => `${X(p.t).toFixed(1)},${Y(p.hi).toFixed(1)}`).join(' ');
  $: bas = P.map((p) => `${X(p.t).toFixed(1)},${Y(p.lo).toFixed(1)}`).reverse().join(' ');
  $: xDer = X(jour(DERNIERE).getTime());
  $: xFin = X(P[P.length - 1].t);

  $: grille = etroit ? [0, 25, 50, 75, 100] : [0, 20, 40, 60, 80, 100];
  $: reperes = (etroit ? ['2025-01-01', '2025-07-01', '2026-01-01', '2026-07-01'] : ['2025-01-01', '2025-04-01', '2025-07-01', '2025-10-01', '2026-01-01', '2026-04-01', '2026-07-01', '2026-10-01'])
    .map((s) => { const x = jour(s); return { x: X(x.getTime()), l: x.getUTCMonth() === 0 ? String(x.getUTCFullYear()) : T.moisCourts[x.getUTCMonth()] }; });

  /* ------------------------------------------------------------------
     Étiquettes des événements : largeur mesurée avec la vraie police,
     puis placement automatique sur la première rangée libre (de haut en bas),
     sans chevauchement d'étiquettes ni filet qui traverse une étiquette.
     ------------------------------------------------------------------ */
  let polices = 0;
  onMount(() => { document.fonts && document.fonts.ready.then(() => (polices += 1)); });
  let ctx;
  function largeur(txt, fort) {
    if (typeof document === 'undefined') return txt.length * 6.5;
    ctx = ctx || document.createElement('canvas').getContext('2d');
    ctx.font = fort ? '700 13px Sanomat, Georgia, serif' : '400 12px National, Arial, sans-serif';
    return ctx.measureText(txt).width;
  }
  const PAD = 8;
  // largeur de la date la plus longue : la fourchette ne bouge pas quand la date change
  $: largeurDate = (polices, Math.ceil(Math.max(...P.map((q) => { const x = jour(q.d);
    if (typeof document === 'undefined') return 200;
    ctx = ctx || document.createElement('canvas').getContext('2d');
    ctx.font = `700 ${etroit ? 20 : 22}px Sanomat, Georgia, serif`;
    return ctx.measureText(T.date(x.getUTCDate(), T.mois[x.getUTCMonth()], x.getUTCFullYear())).width; }))) + 2);
  $: evts = (polices, placer(EVTS.filter((e) => !etroit || e.a), W, X, etroit));
  function placer(liste, W, X, etroit) {
    const out = [];
    // étiquettes à droite de leur filet placées de gauche à droite,
    // étiquettes à gauche de leur filet (bord droit) placées de droite à gauche
    const prep = liste.map((e) => {
      const x = X(e.t), txt = e.l;
      const w = largeur(txt, e.a);
      const fin = x + 4 + w > W - 2;          // trop près du bord droit : texte à gauche du filet
      return { e, x, txt, fin, x0: fin ? x - 4 - w : x + 4, x1: fin ? x - 4 : x + 4 + w };
    });
    const ordre = [...prep.filter((q) => !q.fin).sort((a, b) => a.x - b.x), ...prep.filter((q) => q.fin).sort((a, b) => b.x - a.x)];
    for (const { e, x, txt, fin, x0, x1 } of ordre) {
      const libre = (r, strict) => out.every((o) => {
        if (o.r === r && x0 < o.x1 + PAD && o.x0 < x1 + PAD) return false;        // même rangée : chevauchement
        if (strict && o.r > r && x > o.x0 - 3 && x < o.x1 + 3) return false;       // mon filet traverserait une étiquette plus basse
        if (strict && o.r < r && o.x > x0 - 3 && o.x < x1 + 3) return false;       // un filet plus haut traverserait mon étiquette
        return true;
      });
      // d'abord sans aucun croisement ; sinon on tolère qu'un filet passe derrière l'étiquette (halo blanc)
      let r = [0, 1, 2, 3].find((q) => libre(q, true));
      if (r === undefined) r = [0, 1, 2, 3, 4, 5].find((q) => libre(q, false)) ?? 5;
      out.push({ ...e, x, x0, x1, r, fin, txt });
    }
    out.sort((a, b) => a.t - b.t);
    return out.map((o) => ({ ...o, y: 12 + 18 * o.r }));
  }
  $: nRangs = Math.max(1, ...evts.map((e) => e.r + 1));

  $: ancres = D.ancres.map(([d, lo, hi]) => ({ x: X(jour(d).getTime()), y0: Y(lo), y1: Y(hi) }));

  // encadré « fin 2024 » : texte dans le vide en haut à gauche, filet coudé vers la barre
  $: note = { x: X(jour('2025-02-10').getTime()), y: Y(etroit ? 40 : 34) };

  $: k = anime ? kRev : (survol == null ? P.length - 1 : survol);
  $: p = P[k];
  $: xS = X(p.t);

  function bouger(ev) {
    const r = ev.currentTarget.getBoundingClientRect();
    const px = ((ev.clientX - r.left) / r.width) * W;
    const t = T0 + ((px - m.l) / (W - m.l - m.r)) * (T1 - T0);
    let best = 0, bd = Infinity;
    for (let i = 0; i < P.length; i++) { const dd = Math.abs(P[i].t - t); if (dd < bd) { bd = dd; best = i; } }
    if (!anime) survol = best;
  }
  const quitter = () => (survol = null);
</script>

<div class="bloc">
  <div class="tete">
    <h1>{T.titre}</h1>
    <p class="chapo">{T.chapo}</p>
  </div>

  <ul class="cle" aria-label="Clé de lecture">
    <li><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><rect x="1.5" y="1.5" width="15" height="11" rx="2" fill="#afc8eb" stroke="#4076cf" stroke-width="1.3"/></svg>{T.cle[0]}</li>
    <li><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><path d="M5 1.5h8M9 1.5v11M5 12.5h8" stroke="#141414" stroke-width="1.4" fill="none"/></svg>{T.cle[1]}</li>
    <li><svg width="18" height="14" viewBox="0 0 18 14" aria-hidden="true"><defs><pattern id="cleh" width="4" height="4" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="4" stroke="#b4b2aa" stroke-width="1.4"/></pattern></defs><rect x="1" y="1" width="16" height="12" rx="2" fill="url(#cleh)"/></svg>{T.cle[2]}</li>
  </ul>

  <div class="repere" class:cache={anime} aria-live="polite">
    <div class="quand">
      <span class="jour" style="min-width:{etroit ? 0 : largeurDate}px">{dateLongue(p.d)}</span>
      <span class="net">{T.fourchette(dec(p.lo), dec(p.hi))}</span>
    </div>
  </div>

  <div class="scene" bind:clientWidth={cw} bind:this={scene}>
    <svg width={W} height={H} viewBox="0 0 {W} {H}" role="img" aria-label={T.aria}>
      <defs>
        <clipPath id="devoile"><rect x="0" y="0" width={Math.max(0, xRev + 1)} height={H} /></clipPath>
        <pattern id="hachures" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(-45)"><line x1="0" y1="0" x2="0" y2="6" stroke="#b4b2aa" stroke-width="1.2"/></pattern>
      </defs>

      <!-- grille et axes -->
      {#each grille as v}
        <line x1={m.l} x2={W - m.r} y1={Y(v)} y2={Y(v)} class="grille" class:zero={v === 0} />
        <text x={m.l - 6} y={Y(v) + 4} class="axe" text-anchor="end">{v}</text>
      {/each}
      <text x={m.l - 6} y={Y(YMAX) - 10} class="axe" text-anchor="start" dx={-(m.l - 6)}>{T.unite}</text>
      {#each reperes as r}
        <line x1={r.x} x2={r.x} y1={H - m.b} y2={H - m.b + 4} class="tic" />
        <text x={r.x} y={H - m.b + 18} class="axe" text-anchor="middle">{r.l}</text>
      {/each}

      <!-- période sans transactions déclarées -->
      <rect x={xDer} y={m.t} width={Math.max(0, xFin - xDer)} height={H - m.t - m.b} fill="url(#hachures)" clip-path="url(#devoile)" />

      <!-- événements -->
      {#each evts as e}
        <g class="apparait" class:visible={tRev >= e.t}>
        <line x1={e.x} x2={e.x} y1={e.y + 5} y2={H - m.b} class="evt" class:huang={e.a || e.ac} class:plein={e.a} />
        <text x={e.x + (e.fin ? -4 : 4)} y={e.y} text-anchor={e.fin ? 'end' : 'start'} class="evt-txt" class:huang={e.a || e.ac} class:fort={e.a}>{e.txt}</text>
        </g>
      {/each}

      <!-- fourchette -->
      <g clip-path="url(#devoile)">
        <polygon points="{haut} {bas}" class="aire" />
        <polyline points={haut} class="bord" />
        <polyline points={bas} class="bord" />
      </g>

      <!-- valeurs déclarées au 31 décembre -->
      {#each ancres as a, i}
        <path class:apparait={i > 0} class:visible={i === 0 || tRev >= T25} d="M{a.x - 5},{a.y1}h10M{a.x},{a.y1}V{a.y0}M{a.x - 5},{a.y0}h10" class="ancre" />
      {/each}
      {#if !etroit}
        <text x={ancres[1].x + 8} y={ancres[1].y0 + 4} class="note-texte apparait" class:visible={tRev >= T25}>{T.fin2025}</text>
      {/if}

      <!-- encadré fin 2024 -->
      <polyline points="{note.x - 6},{note.y - 4} {ancres[0].x},{note.y - 4} {ancres[0].x},{ancres[0].y1 - 4}" class="filet fond" />
      <polyline points="{note.x - 6},{note.y - 4} {ancres[0].x},{note.y - 4} {ancres[0].x},{ancres[0].y1 - 4}" class="filet" />
      <circle cx={ancres[0].x} cy={ancres[0].y1 - 4} r="2.3" class="bout" />
      <text x={note.x} y={note.y - 12} class="note-titre">{T.fin2024[0]}</text>
      <text x={note.x} y={note.y + 4} class="note-chiffre">{T.fin2024[1]}</text>
      <text x={note.x} y={note.y + 19} class="note-texte">{T.fin2024[2]}</text>

      <!-- curseur -->
      <line x1={xS} x2={xS} y1={m.t} y2={H - m.b} class="curseur" class:cache={prog === 0} />
      {#if prog > 0}
        <circle cx={xS} cy={Y(p.hi)} r="4" class="pt" />
        <circle cx={xS} cy={Y(p.lo)} r="4" class="pt" />
      {/if}

      <rect x={m.l} y={m.t} width={W - m.l - m.r} height={H - m.t - m.b} fill="transparent" class="zone"
            on:pointermove={bouger} on:pointerdown={bouger} on:pointerleave={quitter} />
    </svg>
  </div>

  <div class="source">
    <p>{T.methode}</p>
    <p>{T.source}</p>
  </div>
</div>

<style>
  .bloc{--bleu:#4076cf;max-width:1040px;margin:0 auto;padding:6px var(--marge) 10px;display:flex;flex-direction:column;gap:14px}
  .tete{display:flex;flex-direction:column;gap:6px}
  h1{font-family:var(--titre);font-weight:700;font-size:clamp(21px,3.3vw,28px);line-height:1.16;text-wrap:balance}
  .chapo{font-size:15px;line-height:1.4;color:var(--gris);max-width:70ch}

  .cle{list-style:none;display:flex;flex-wrap:wrap;gap:6px 18px;font-size:12.5px;line-height:1.3;color:#3b3b40}
  .cle li{display:flex;align-items:center;gap:6px;white-space:nowrap}
  .cle svg{flex:none;display:block}

  .repere{display:flex;flex-direction:column;gap:2px;margin-bottom:-6px;min-height:30px}
  .quand{display:flex;flex-wrap:nowrap;align-items:baseline;gap:2px 14px}
  .jour,.net{white-space:nowrap}
  .jour{font-family:var(--titre);font-weight:700;font-size:22px;line-height:1.2}
  .repere.cache{visibility:hidden}
  .net{font-size:14.5px;font-weight:600;color:var(--bleu);font-variant-numeric:tabular-nums}

  .scene{position:relative;line-height:0}
  .scene svg{display:block;width:100%;height:auto;overflow:visible}
  .zone{cursor:crosshair;touch-action:pan-y}

  .grille{stroke:#e7e7e7;stroke-width:1}
  .grille.zero{stroke:#2e2e2e}
  .tic{stroke:#9a9a9e}
  .axe{font-family:var(--texte);font-size:11.5px;fill:#6e6e73;font-variant-numeric:tabular-nums}

  .aire{fill:#afc8eb;fill-opacity:.75}
  .bord{fill:none;stroke:var(--bleu);stroke-width:1.6;stroke-linejoin:round}

  .evt{stroke:#9a9a9e;stroke-width:1;stroke-dasharray:2 3}
  .evt.huang{stroke:#2e2e2e}
  .evt.plein{stroke-dasharray:none}
  .evt-txt{font-family:var(--texte);font-size:12px;fill:#3b3b40;paint-order:stroke;stroke:#fff;stroke-width:4px;stroke-linejoin:round}
  .evt-txt.huang{fill:var(--encre)}
  .evt-txt.fort{font-family:var(--titre);font-weight:700;font-size:13px}

  .ancre{fill:none;stroke:var(--encre);stroke-width:1.6}
  .filet{fill:none;stroke:#141414;stroke-width:.8;stroke-linejoin:round}
  .filet.fond{stroke:#fff;stroke-opacity:.85;stroke-width:3}
  .bout{fill:#141414;stroke:#fff;stroke-width:1.2}
  .note-titre{font-family:var(--titre);font-weight:700;font-size:14px;fill:var(--encre);paint-order:stroke;stroke:#fff;stroke-width:3;stroke-linejoin:round}
  .note-chiffre{font-family:var(--texte);font-weight:600;font-size:13px;fill:var(--bleu);paint-order:stroke;stroke:#fff;stroke-width:3;stroke-linejoin:round}
  .note-texte{font-family:var(--texte);font-size:12px;fill:#3b3b40;paint-order:stroke;stroke:#fff;stroke-width:3;stroke-linejoin:round}

  .curseur{stroke:#141414;stroke-width:1;opacity:.55;pointer-events:none}
  .curseur.cache{opacity:0}
  .apparait{opacity:0;transition:opacity .35s ease-out}
  .apparait.visible{opacity:1}
  @media (prefers-reduced-motion:reduce){ .apparait{transition:none} }
  .pt{fill:#fff;stroke:var(--bleu);stroke-width:2;pointer-events:none}

  .source{font-size:12px;line-height:1.45;color:var(--gris);border-top:1px solid var(--filet);padding-top:10px;display:flex;flex-direction:column;gap:4px}

  @media (max-width:600px){
    .bloc{gap:12px}
    .chapo{font-size:14px}
    .cle{gap:5px 14px;font-size:12px}
    .quand{flex-direction:column;align-items:flex-start;gap:0}
    .jour{font-size:20px}
    .net{font-size:13.5px}
    .repere{min-height:44px}
  }
</style>
