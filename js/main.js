/* barcarts.be - website scripts */

/* ===== Google Analytics =====
 * Vul hier je eigen meet-ID in (Google Analytics > Beheer > Gegevensstreams).
 * Zolang er G-XXXXXXXXXX staat, wordt Analytics niet geladen. */
var GA_ID = 'G-3W32NPFW65';

function cookieKeuze() { try { return localStorage.getItem('bc-cookies'); } catch (e) { return null; } }
function laadAnalytics() {
  if (!GA_ID || GA_ID.indexOf('XXXX') !== -1 || window.__gaGeladen) return;
  window.__gaGeladen = true;
  var s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
  document.head.appendChild(s);
  window.dataLayer = window.dataLayer || [];
  window.gtag = function () { dataLayer.push(arguments); };
  gtag('js', new Date());
  gtag('config', GA_ID, { anonymize_ip: true });
}
if (cookieKeuze() === 'ja') laadAnalytics();

function meet(naam, data) {
  if (typeof window.gtag === 'function') window.gtag('event', naam, data || {});
}

document.addEventListener('DOMContentLoaded', function () {

  /* ----- Menu op gsm ----- */
  var menuKnop = document.querySelector('.menu-knop');
  var menu = document.getElementById('menu');
  if (menuKnop && menu) {
    menuKnop.addEventListener('click', function () {
      var open = menu.classList.toggle('open');
      menuKnop.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () {
        menu.classList.remove('open');
        menuKnop.setAttribute('aria-expanded', 'false');
      });
    });
  }

  /* ----- Klikken meten (knoppen met data-meet) ----- */
  document.querySelectorAll('[data-meet]').forEach(function (el) {
    el.addEventListener('click', function () { meet('button_click', { button: el.getAttribute('data-meet') }); });
  });

  /* ----- Foto's per bar ----- */
  document.querySelectorAll('.bar-media').forEach(function (m) {
    var imgs = m.querySelectorAll('img'), n = imgs.length, k = 0, teller = m.querySelector('.foto-teller');
    function toon(j) {
      k = (j + n) % n;
      imgs.forEach(function (im, q) { im.classList.toggle('aan', q === k); });
      if (teller) teller.textContent = (k + 1) + ' / ' + n;
    }
    if (n < 2) {
      m.querySelectorAll('.foto-knop,.foto-teller').forEach(function (el) { el.remove(); });
    } else {
      m.querySelector('.vorige').addEventListener('click', function () { toon(k - 1); });
      m.querySelector('.volgende').addEventListener('click', function () { toon(k + 1); });
    }
    imgs.forEach(function (im, q) { im.addEventListener('click', function () { openLightbox(imgs, q); }); });
    toon(0);
  });

  /* ----- Fotogrid: klik om te vergroten ----- */
  document.querySelectorAll('.fotogrid').forEach(function (g) {
    var imgs = g.querySelectorAll('img');
    imgs.forEach(function (im, q) { im.addEventListener('click', function () { openLightbox(imgs, q); }); });
  });

  /* ----- Reviews met pijltjes ----- */
  document.querySelectorAll('[data-slider]').forEach(function (s) {
    var baan = s.querySelector('.reviews-baan'), kaarten = baan.children,
        vorige = s.querySelector('.pijl.vorige'), volgende = s.querySelector('.pijl.volgende'),
        puntjes = s.querySelector('.puntjes');
    for (var i = 0; i < kaarten.length; i++) {
      (function (i) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = 'puntje';
        b.setAttribute('aria-label', 'Ga naar review ' + (i + 1));
        b.addEventListener('click', function () { baan.scrollTo({ left: kaarten[i].offsetLeft - baan.offsetLeft - 2, behavior: 'smooth' }); });
        puntjes.appendChild(b);
      })(i);
    }
    function stap() { return kaarten.length > 1 ? kaarten[1].offsetLeft - kaarten[0].offsetLeft : baan.clientWidth; }
    function bijwerken() {
      var max = baan.scrollWidth - baan.clientWidth - 4;
      var i = Math.round(baan.scrollLeft / stap());
      if (baan.scrollLeft >= max) i = kaarten.length - 1;
      for (var k = 0; k < puntjes.children.length; k++) puntjes.children[k].setAttribute('aria-current', k === i ? 'true' : 'false');
      vorige.disabled = baan.scrollLeft <= 4;
      volgende.disabled = baan.scrollLeft >= max;
    }
    vorige.addEventListener('click', function () { baan.scrollBy({ left: -stap(), behavior: 'smooth' }); });
    volgende.addEventListener('click', function () { baan.scrollBy({ left: stap(), behavior: 'smooth' }); });
    baan.addEventListener('scroll', function () { requestAnimationFrame(bijwerken); }, { passive: true });
    window.addEventListener('resize', bijwerken);
    bijwerken();
  });

  /* ----- Zwevende foto's: rij verdubbelen voor een naadloze lus ----- */
  document.querySelectorAll('.band-rij').forEach(function (rij) {
    var kopie = rij.innerHTML;
    rij.insertAdjacentHTML('beforeend', kopie);
    rij.querySelectorAll('img').forEach(function (im, i) { if (i >= rij.children.length / 2) { im.alt = ''; im.setAttribute('aria-hidden', 'true'); } });
  });

  /* ----- Naar boven + snelle offerteknop ----- */
  var boven = document.querySelector('.naar-boven');
  var snel = document.querySelector('.snel-offerte');
  var formZichtbaar = false;
  var formEl = document.getElementById('formulier');
  if (formEl && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (e) { formZichtbaar = e[0].isIntersecting; scrollCheck(); }, { threshold: 0.05 }).observe(formEl);
  }
  function scrollCheck() {
    var y = window.scrollY;
    if (boven) boven.classList.toggle('zichtbaar', y > 500);
    if (snel) snel.classList.toggle('zichtbaar', y > 600 && !formZichtbaar);
  }
  window.addEventListener('scroll', scrollCheck, { passive: true });
  if (boven) boven.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); meet('button_click', { button: 'Back to top' }); });

  /* ----- Scrolldiepte meten ----- */
  var maxScroll = 0;
  window.addEventListener('scroll', function () {
    var d = ((window.scrollY + window.innerHeight) / document.body.scrollHeight) * 100;
    if (d > maxScroll) maxScroll = d;
  }, { passive: true });
  window.addEventListener('pagehide', function () {
    var p = maxScroll >= 75 ? 75 : maxScroll >= 50 ? 50 : maxScroll >= 25 ? 25 : 0;
    if (p) meet('scroll_depth', { percent: p });
  });

  /* ----- Cookiebanner ----- */
  if (!cookieKeuze()) {
    var cb = document.createElement('div');
    cb.className = 'cookiebalk'; cb.setAttribute('role', 'region'); cb.setAttribute('aria-label', 'Cookies');
    cb.innerHTML = '<p>We gebruiken analytische cookies (Google Analytics) om te zien hoe de site gebruikt wordt. <a href="/privacy/">Meer info</a></p>' +
      '<div><button type="button" class="knop knop--lijn" data-keuze="nee">Weigeren</button><button type="button" class="knop knop--goud" data-keuze="ja">Akkoord</button></div>';
    document.body.appendChild(cb);
    cb.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () {
        var k = b.getAttribute('data-keuze');
        try { localStorage.setItem('bc-cookies', k); } catch (e) {}
        cb.remove();
        if (k === 'ja') laadAnalytics();
      });
    });
  }

  /* ----- Naar #anker na het laden (foto's en widgets kunnen de pagina doen verschuiven) ----- */
  if (location.hash.length > 1) {
    var doel = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (doel) {
      var zelfGescrold = false;
      ['wheel', 'touchmove', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { zelfGescrold = true; }, { passive: true }); });
      var herschik = function () { if (!zelfGescrold) doel.scrollIntoView(); };
      window.addEventListener('load', herschik);
      setTimeout(herschik, 900); setTimeout(herschik, 2000);
    }
  }

  initBrochure();
  initOfferte();
  initCalculators();
  initQuiz();
});

/* ===== Lightbox ===== */
var lb, lbImg, lbLijst = [], lbI = 0, lbFocus = null;
function openLightbox(imgs, i) {
  if (!lb) {
    lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Foto vergroot');
    lb.innerHTML = '<button type="button" class="lb-sluit" aria-label="Sluiten">&times;</button>' +
      '<button type="button" class="lb-vorige" aria-label="Vorige foto">&lsaquo;</button><img alt="">' +
      '<button type="button" class="lb-volgende" aria-label="Volgende foto">&rsaquo;</button>';
    document.body.appendChild(lb);
    lbImg = lb.querySelector('img');
    lb.querySelector('.lb-sluit').addEventListener('click', sluitLightbox);
    lb.querySelector('.lb-vorige').addEventListener('click', function (e) { e.stopPropagation(); lbNaar(-1); });
    lb.querySelector('.lb-volgende').addEventListener('click', function (e) { e.stopPropagation(); lbNaar(1); });
    lb.addEventListener('click', function (e) { if (e.target === lb) sluitLightbox(); });
    document.addEventListener('keydown', function (e) {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') sluitLightbox(); else if (e.key === 'ArrowLeft') lbNaar(-1); else if (e.key === 'ArrowRight') lbNaar(1);
    });
  }
  lbLijst = imgs; lbI = i; lbToon();
  lbFocus = document.activeElement;
  lb.classList.add('open');
  document.documentElement.style.overflow = 'hidden';
  lb.querySelector('.lb-sluit').focus();
}
function lbToon() {
  var im = lbLijst[lbI];
  lbImg.src = im.getAttribute('data-groot') || im.getAttribute('src');
  lbImg.alt = im.alt;
  var meer = lbLijst.length > 1;
  lb.querySelector('.lb-vorige').hidden = !meer; lb.querySelector('.lb-volgende').hidden = !meer;
}
function lbNaar(d) { lbI = (lbI + d + lbLijst.length) % lbLijst.length; lbToon(); }
function sluitLightbox() { lb.classList.remove('open'); document.documentElement.style.overflow = ''; if (lbFocus) lbFocus.focus(); }

/* ===== Brochure (Formspree) ===== */
function initBrochure() {
  var modal = document.getElementById('brochure-modal');
  if (!modal) return;
  var form = document.getElementById('brochure-form'), knop = document.getElementById('brochure-knop');
  var bezig = false;
  var pdfPreview = 'https://drive.google.com/file/d/1oLl5BmkiZsgkvrCzdFccQS0My59bUczH/preview';
  var pdfDownload = 'https://drive.google.com/uc?export=download&id=1oLl5BmkiZsgkvrCzdFccQS0My59bUczH';
  var gsm = /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);

  function open() { modal.classList.add('open'); setTimeout(function () { document.getElementById('brochure-naam').focus(); }, 50); }
  function sluit() { modal.classList.remove('open'); }
  document.querySelectorAll('[data-brochure]').forEach(function (b) {
    b.addEventListener('click', function (e) { e.preventDefault(); open(); meet('button_click', { button: 'Download brochure' }); });
  });
  modal.querySelector('.sluit').addEventListener('click', sluit);
  modal.addEventListener('click', function (e) { if (e.target === modal) sluit(); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') sluit(); });

  function geef(venster) {
    sluit();
    if (!gsm) {
      var a = document.createElement('a'); a.href = pdfDownload; a.download = 'Brochure_BarCarts.pdf';
      document.body.appendChild(a); a.click(); a.remove();
    } else if (venster) { venster.focus(); } else { window.location.href = pdfPreview; }
  }
  function reset() { bezig = false; knop.disabled = false; knop.textContent = 'Download brochure'; }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (bezig) return;
    bezig = true; knop.disabled = true; knop.textContent = 'Even geduld...';
    var venster = gsm ? window.open(pdfPreview, '_blank') : null;
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 15000);
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, signal: c.signal })
      .then(function (r) { clearTimeout(t); if (r.ok) { form.reset(); meet('brochure_download'); } else meet('form_error', { form: 'brochure' }); geef(venster); reset(); })
      .catch(function () { clearTimeout(t); meet('form_error', { form: 'brochure' }); geef(venster); reset(); });
  });
}

/* ===== Offerteformulier (Formspree) ===== */
function initOfferte() {
  var form = document.getElementById('offerte-form');
  if (!form) return;
  var prijzen = { neutrale: 239, thema: 289, flexbar: 250 }, TROUW = 'Trouwreceptie met bediening';
  var bar = document.getElementById('barcart'), opties = document.getElementById('extra-opties'),
      totaal = document.getElementById('totaal'), totaalVeld = document.getElementById('total_price'),
      start = document.getElementById('start'), einde = document.getElementById('end');

  /* Bar voorselecteren via ?bar=... of een knop met data-kies-bar */
  function kiesBar(v) { if (!v) return; for (var i = 0; i < bar.options.length; i++) if (bar.options[i].value === v) { bar.value = v; updateOpties(); } }
  var q = new URLSearchParams(location.search).get('bar');
  if (q) kiesBar(q);
  document.querySelectorAll('[data-kies-bar]').forEach(function (a) {
    a.addEventListener('click', function () { kiesBar(a.getAttribute('data-kies-bar')); });
  });

  function updateOpties() {
    opties.innerHTML = '';
    var k = bar.value, type = '';
    if (k === TROUW) {
      opties.innerHTML = '<div class="glazen-optie">' +
        '<label for="trouw_gasten" style="margin-top:0">Aantal gasten (ongeveer)</label>' +
        '<input type="number" id="trouw_gasten" name="Aantal gasten" min="1" inputmode="numeric" required placeholder="bv. 80">' +
        '<label for="trouw_bar">Welke bar?</label><select id="trouw_bar" name="Gewenste bar (trouwreceptie)">' +
        '<option value="Champagne bar">Champagne bar</option><option value="Aperol bar">Aperol bar</option>' +
        '<option value="Neutrale bar">Neutrale bar</option><option value="Nog niet zeker">Nog niet zeker</option></select>' +
        '<p class="klein">Bar, bediening, glazen, koelbox en transport zitten in één offerte op maat.</p></div>';
      bereken(); return;
    }
    if (k.indexOf('Aperol') > -1) type = 'Aperol';
    if (k.indexOf('Limoncello') > -1) type = 'Limoncello';
    if (k.indexOf('Champagne') > -1) type = 'Champagne';
    if (type) {
      var html = '<div class="glazen-optie"><label for="aantal_glazen" style="margin-top:0">Aantal ' + type + '-glazen (€5 per 6 stuks)</label><select name="aantal_glazen" id="aantal_glazen">';
      for (var i = 0; i <= 60; i += 6) html += '<option value="' + i + '">' + i + '</option>';
      html += '</select></div>';
      opties.innerHTML = html;
      document.getElementById('aantal_glazen').addEventListener('change', bereken);
    }
    bereken();
  }

  /* Transport: geschatte afstand vanuit Pittem (vogelvlucht x 1,3), altijd 4 ritten.
   * Binnen 10 km: €50. Daarbuiten: €50 + (km - 10) x 4 x €0,65. */
  var VERTREK = [50.9925, 3.2645], transport = null, afstand = null, postcodes = null;
  var transportVeld = document.getElementById('transport_schatting');
  function vogel(a, b) {
    var r = Math.PI / 180, x = Math.sin((b[0] - a[0]) * r / 2), y = Math.sin((b[1] - a[1]) * r / 2);
    return 2 * 6371 * Math.asin(Math.sqrt(x * x + Math.cos(a[0] * r) * Math.cos(b[0] * r) * y * y));
  }
  function zetTransport(punt) {
    if (!punt) { transport = null; afstand = null; bereken(); return; }
    afstand = Math.round(vogel(VERTREK, punt) * 1.3);
    transport = Math.round(50 + Math.max(0, afstand - 10) * 4 * 0.65);
    bereken();
  }
  var adresTimer = null;
  function adresGewijzigd() {
    clearTimeout(adresTimer);
    adresTimer = setTimeout(zoekAdres, 700);
  }
  function zoekAdres() {
    var pc = document.getElementById('postcode').value.trim(), str = document.getElementById('street').value.trim(),
        nr = document.getElementById('number').value.trim(), gem = document.getElementById('city').value.trim();
    if (!/^\d{4}$/.test(pc)) { zetTransport(null); return; }
    function viaPostcode() {
      var laad = postcodes ? Promise.resolve(postcodes) : fetch('/js/postcodes.json').then(function (r) { return r.json(); }).then(function (j) { postcodes = j; return j; });
      laad.then(function (j) { zetTransport(j[pc] || null); }).catch(function () { zetTransport(null); });
    }
    if (!str) { viaPostcode(); return; }
    var q = 'https://nominatim.openstreetmap.org/search?format=json&limit=1&countrycodes=be&q=' +
      encodeURIComponent(str + ' ' + nr + ', ' + pc + ' ' + gem);
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 4000);
    fetch(q, { signal: c.signal, headers: { 'Accept-Language': 'nl' } })
      .then(function (r) { return r.json(); })
      .then(function (j) { clearTimeout(t); if (j && j[0]) zetTransport([+j[0].lat, +j[0].lon]); else viaPostcode(); })
      .catch(function () { clearTimeout(t); viaPostcode(); });
  }
  ['street', 'number', 'postcode', 'city'].forEach(function (id) {
    document.getElementById(id).addEventListener('input', adresGewijzigd);
  });

  function bereken() {
    var uitleg = document.getElementById('richtprijs-uitleg');
    if (uitleg) uitleg.style.display = bar.value === TROUW ? 'none' : '';
    if (!bar.value) { totaal.textContent = 'Totaal: €0'; totaalVeld.value = ''; if (transportVeld) transportVeld.value = ''; return; }
    if (bar.value === TROUW) {
      totaal.innerHTML = 'Prijs op maat<span class="totaal-detail">Je ontvangt een offerte volgens het aantal gasten, de duur en de locatie.</span>';
      totaalVeld.value = 'Prijs op maat (trouwreceptie met bediening)';
      if (transportVeld) transportVeld.value = afstand !== null ? '±' + afstand + ' km enkel (prijs op maat)' : '';
      return;
    }
    var basis = bar.value.indexOf('Neutrale') > -1 ? prijzen.neutrale : bar.value === 'Flex Bar' ? prijzen.flexbar : prijzen.thema;
    var g = document.getElementById('aantal_glazen'), glazen = g ? parseInt(g.value, 10) || 0 : 0;
    var perDag = basis + Math.floor(glazen / 6) * 5;
    var dagen = 1;
    if (start.value && einde.value) {
      var s = new Date(start.value), e = new Date(einde.value);
      if (e > s) dagen = Math.ceil((e - s) / 36e5 / 24);
    }
    var som = 0;
    for (var d = 1; d <= dagen; d++) som += d === 1 ? perDag : perDag * 0.5;
    var dagTekst = dagen + ' dag' + (dagen > 1 ? 'en' : '');
    var tekst, html;
    if (transport !== null) {
      var alles = Math.round(som) + transport;
      tekst = 'Totaal: €' + alles + ' (' + dagTekst + ', incl. geschat transport €' + transport + ' voor ±' + afstand + ' km)';
      html = 'Totaal: €' + alles + '<span class="totaal-detail">Bar ' + dagTekst + ': €' + Math.round(som) + ' · transport (geschat, ±' + afstand + ' km): €' + transport + '</span>';
      if (transportVeld) transportVeld.value = '€' + transport + ' (±' + afstand + ' km enkel)';
    } else {
      tekst = 'Totaal: €' + Math.round(som) + ' (' + dagTekst + ', transport nog niet berekend)';
      html = 'Totaal: €' + Math.round(som) + '<span class="totaal-detail">' + dagTekst + ', + transport (vul het adres in)</span>';
      if (transportVeld) transportVeld.value = '';
    }
    totaal.innerHTML = html; totaalVeld.value = tekst;
  }
  bar.addEventListener('change', updateOpties);

  function controleerEinde() {
    if (start.value && einde.value && new Date(einde.value) <= new Date(start.value))
      einde.setCustomValidity('De einddatum moet na de begindatum liggen. Pas het einduur aan.');
    else einde.setCustomValidity('');
  }
  var computer = window.matchMedia('(pointer: fine)').matches;
  if (computer) { start.step = 300; einde.step = 300; }
  function rondAf(inp) {
    if (!computer || !inp.value) return;
    var d = new Date(inp.value); if (isNaN(d)) return;
    d.setSeconds(0, 0); d.setMinutes(Math.round(d.getMinutes() / 5) * 5);
    var p = function (n) { return String(n).padStart(2, '0'); };
    var nieuw = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) + 'T' + p(d.getHours()) + ':' + p(d.getMinutes());
    if (inp.value !== nieuw) inp.value = nieuw;
  }
  start.addEventListener('change', function () {
    rondAf(start);
    if (start.value) { einde.min = start.value; if (!einde.value || new Date(einde.value) < new Date(start.value)) einde.value = start.value; }
    controleerEinde(); bereken();
  });
  einde.addEventListener('change', function () { rondAf(einde); controleerEinde(); bereken(); });

  /* Stappen */
  var stappen = [].slice.call(form.querySelectorAll('.stap-form'));
  var label = document.getElementById('voortgang-label'), balk = document.querySelectorAll('.voortgang-balk span');
  function toonStap(n) {
    stappen.forEach(function (s) { s.classList.toggle('actief', +s.dataset.stap === n); });
    balk.forEach(function (b, i) { b.classList.toggle('klaar', i < n); });
    label.textContent = 'Stap ' + n + ' van ' + stappen.length;
  }
  function geldig(n) {
    var velden = stappen[n - 1].querySelectorAll('input, select, textarea');
    for (var i = 0; i < velden.length; i++) if (!velden[i].checkValidity()) { velden[i].reportValidity(); return false; }
    return true;
  }
  form.querySelectorAll('[data-volgende]').forEach(function (b) {
    b.addEventListener('click', function () {
      var nu = +b.closest('.stap-form').dataset.stap;
      if (!geldig(nu)) return;
      toonStap(+b.dataset.volgende);
      if (nu === 1) meet('form_step', { stap: 2 });
    });
  });
  form.querySelectorAll('[data-vorige]').forEach(function (b) { b.addEventListener('click', function () { toonStap(+b.dataset.vorige); }); });

  /* Btw en "anders" */
  var type = document.getElementById('klanttype'), btwBox = document.getElementById('btw-box'), btw = document.getElementById('btw');
  type.addEventListener('change', function () {
    var bedrijf = type.value === 'Bedrijf';
    btwBox.style.display = bedrijf ? 'block' : 'none'; btw.required = bedrijf; if (!bedrijf) btw.value = '';
  });
  var gevonden = document.getElementById('foundby'), andersBox = document.getElementById('anders-box');
  gevonden.addEventListener('change', function () { andersBox.style.display = gevonden.value === 'Anders' ? 'block' : 'none'; });

  /* Verzenden */
  var knop = document.getElementById('verzend-knop'), fout = document.getElementById('form-fout'),
      bedankt = document.getElementById('bedankt-modal'), bezig = false;
  function reset() { bezig = false; knop.disabled = false; knop.textContent = 'Verzenden'; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (bezig || !geldig(3)) return;
    bereken();
    bezig = true; knop.disabled = true; knop.textContent = 'Bezig met verzenden...'; fout.style.display = 'none';
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, 15000);
    fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' }, signal: c.signal })
      .then(function (r) {
        clearTimeout(t);
        if (r.ok) {
          bedankt.classList.add('open'); transport = null; afstand = null;
          form.reset(); totaal.textContent = 'Totaal: €0'; opties.innerHTML = '';
          btwBox.style.display = 'none'; andersBox.style.display = 'none'; toonStap(1);
          meet('generate_lead', { form: 'offerte' });
          reset();
        } else {
          r.json().then(function (j) {
            var m = j && j.errors ? j.errors.map(function (x) { return x.message || x.code; }).join(', ') : (j && j.error) || '';
            toonFout(r.status + (m ? ': ' + m : ''));
          }).catch(function () { toonFout(String(r.status)); });
          reset();
        }
      })
      .catch(function (err) { clearTimeout(t); toonFout(err && err.name === 'AbortError' ? 'time-out' : 'geen verbinding'); reset(); });
  });
  function toonFout(detail) {
    fout.innerHTML = 'Het verzenden is helaas niet gelukt. Probeer het later opnieuw, of mail je aanvraag naar ' +
      '<a href="mailto:info@barcarts.be?subject=Offerte%20aanvraag">info@barcarts.be</a> of bel <a href="tel:+32499416795">+32 499 41 67 95</a>.' +
      (detail ? '<br><small>(foutcode: ' + String(detail).replace(/[<>&]/g, '') + ')</small>' : '');
    fout.style.display = 'block';
    meet('form_error', { form: 'offerte', detail: String(detail || '') });
  }
  bedankt.querySelector('.sluit').addEventListener('click', function () { bedankt.classList.remove('open'); });
  bedankt.addEventListener('click', function (e) { if (e.target === bedankt) bedankt.classList.remove('open'); });
}

/* ===== Drankcalculator ===== */
function initCalculators() {
  document.querySelectorAll('.calc').forEach(function (c) {
    if (c.dataset.soort === 'trouw') { initTrouwCalc(c); return; }
    var sel = c.querySelector('select');
    for (var i = 1; i <= 5; i += 0.5) {
      var o = document.createElement('option'); o.value = i; o.textContent = String(i).replace('.', ',');
      if (i === 2.5) o.selected = true; sel.appendChild(o);
    }
    c.querySelector('.knop').addEventListener('click', function () {
      var soort = c.dataset.soort, g = +c.querySelector('input[type=number]').value, p = +sel.value,
          marge = c.querySelector('input[type=checkbox]').checked, uit = c.querySelector('.resultaat');
      if (!g) { uit.style.display = 'block'; uit.textContent = 'Vul het aantal gasten in.'; return; }
      var glazen = g * p; if (marge) glazen *= 1.1;
      var html = 'Totaal: <strong>' + Math.ceil(glazen) + '</strong> glazen<br>', knopTekst, barWaarde;
      if (soort === 'champagne') {
        var l = glazen * 0.12;
        html += 'Champagne: <strong>' + l.toFixed(1).replace('.', ',') + ' L</strong> (' + Math.ceil(l / 0.75) + ' flessen van 75 cl)';
        knopTekst = 'Vraag je Champagne bar aan'; barWaarde = 'Champagne bar cart';
      } else {
        var L = glazen * 0.18, likeur = L * 2 / 6, pros = L * 3 / 6, water = L / 6;
        var naam = soort === 'aperol' ? 'Aperol' : 'Limoncello';
        html += naam + ': ' + likeur.toFixed(1).replace('.', ',') + ' L (' + Math.ceil(likeur / 0.7) + ' flessen van 70 cl)<br>' +
          'Prosecco: ' + pros.toFixed(1).replace('.', ',') + ' L (' + Math.ceil(pros / 0.75) + ' flessen van 75 cl)<br>' +
          'Spuitwater: ' + water.toFixed(1).replace('.', ',') + ' L';
        knopTekst = 'Vraag je ' + naam + ' bar aan'; barWaarde = naam + ' bar cart';
      }
      uit.innerHTML = '<div class="res-tekst">' + html + '</div><a class="knop knop--groen" href="/?bar=' + encodeURIComponent(barWaarde) + '#formulier">' + knopTekst + '</a>';
      uit.style.display = ''; uit.classList.add('zichtbaar');
      meet('calculator_calculate', { calculator: soort });
    });
  });
}

/* Receptie na de trouw (kerk / gemeentehuis): gebaseerd op gemeten verbruik
   (50 gasten, 2 uur, voormiddag: 16 fl. bubbels, 4,5 L fruitsap, 5,25 L water, 60 flûtes, 20 waterglazen).
   Het eerste uur weegt zwaarder (toost), daarna zakt het verbruik. */
function initTrouwCalc(c) {
  c.querySelector('.knop').addEventListener('click', function () {
    var g = +c.querySelector('input[type=number]').value, uit = c.querySelector('.resultaat'),
        u = +c.querySelector('select').value;
    if (!g) { uit.style.display = 'block'; uit.textContent = 'Vul het aantal gasten in.'; return; }
    // glazen bubbels per persoon: 1,2 in het eerste uur, daarna 0,8 per uur
    var pp = u <= 1 ? 0.6 + 0.6 * u : 1.2 + 0.8 * (u - 1), f = 1.2; // marge: 10% + 10% voor namiddag/warm weer
    var bubbelsL = g * pp * 0.12 * f, schaal = pp / 2;
    var sapL = g * 0.09 * schaal * f, waterL = g * 0.105 * schaal * f;
    var fles = function (l, inhoud) { return Math.max(1, Math.ceil(l / inhoud)); };
    var fl = function (n) { return '<strong>' + n + (n === 1 ? ' fles' : ' flessen') + '</strong>'; };
    var per6 = function (n) { return Math.ceil(n / 6) * 6; };
    var bubbels = fles(bubbelsL, 0.75);
    var flutes = per6(g * (1.2 + Math.max(0, u - 2) * 0.2)), waterglazen = per6(g * 0.4);
    var html = 'Bubbels (cava, prosecco of champagne): <strong>' + bubbels + ' flessen</strong> van 75 cl (' + Math.ceil(bubbels / 6) + ' dozen van 6)<br>' +
      'Fruitsap: ' + fl(fles(sapL, 1.5)) + ' van 1,5 L<br>' +
      'Plat water: ' + fl(fles(waterL * 0.75, 1.5)) + ' van 1,5 L<br>' +
      'Bruiswater: ' + fl(fles(waterL * 0.25, 1.5)) + ' van 1,5 L<br>' +
      'Glazen: <strong>' + flutes + ' flûtes</strong> (bubbels en fruitsap) en <strong>' + waterglazen + ' waterglazen</strong>' +
      '<br><span class="klein">Tip: vraag je drankleverancier of je ongeopende flessen mag terugbrengen.</span>' +
      '<a class="knop knop--groen" href="/?bar=' + encodeURIComponent('Trouwreceptie met bediening') + '#formulier">Vraag je offerte op maat aan</a>';
    uit.innerHTML = html; uit.style.display = 'block';
    meet('calculator_calculate', { calculator: 'trouw' });
  });
}

/* ===== Quiz: welke bar past bij jouw feest? ===== */
function initQuiz() {
  var q = document.querySelector('[data-quiz]');
  if (!q) return;
  var bars = {
    aperol: { naam: 'Aperol Bar', waarde: 'Aperol bar cart', anker: '#aperol-bar', img: '/img/aperol-bar-feest-klein.jpg', waarom: 'Zomerse sfeer, oranje glazen en een neon die iedereen op de foto wil.' },
    champagne: { naam: 'Champagne Bar', waarde: 'Champagne bar cart', anker: '#champagne-bar', img: '/img/champagne-bar-receptie-buiten-klein.jpg', waarom: 'Chic en tijdloos. Bubbels en een "press for champagne"-knop maken elk moment feestelijk.' },
    limoncello: { naam: 'Limoncello Spritz Bar', waarde: 'Limoncello bar cart', anker: '#limoncello-spritz-bar', img: 'https://i.imgur.com/z61Nm6I.jpeg', waarom: 'Fris, origineel en net iets anders dan wat je gasten verwachten.' },
    winter: { naam: 'Winter Bar', waarde: 'Winter bar cart', anker: '#winter-bar', img: 'https://i.imgur.com/ZlU5ASq.jpeg', waarom: 'Lichtjes, slingers en BAR-letters: gezellig voor glühwein of warme chocomelk.' },
    neutrale: { naam: 'Neutrale Bar', waarde: 'Neutrale bar cart', anker: '#neutrale-bar', img: 'https://i.imgur.com/MmT3DK3.jpeg', waarom: 'Een stijlvolle basis die je zelf aankleedt, met een drankdispenser voor je eigen cocktail of mocktail.' }
  };
  var score = {
    event: { trouw: { champagne: 3, neutrale: 1 }, feest: { aperol: 3, limoncello: 2 }, zaak: { champagne: 3, neutrale: 1 }, kerst: { winter: 4 } },
    seizoen: { zomer: { aperol: 1, limoncello: 1 }, winter: { winter: 2, aperol: -1, limoncello: -1 } },
    drank: { bubbels: { champagne: 3 }, spritz: { aperol: 3, limoncello: 2 }, eigen: { neutrale: 4 } }
  };
  var keuze = {}, uit = q.querySelector('.quiz-uitslag');
  q.querySelectorAll('button[data-v]').forEach(function (b) {
    b.setAttribute('aria-pressed', 'false');
    b.addEventListener('click', function () {
      q.querySelectorAll('button[data-v="' + b.dataset.v + '"]').forEach(function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      keuze[b.dataset.v] = b.dataset.a;
      if (keuze.event && keuze.seizoen && keuze.drank) toon();
    });
  });
  function toon() {
    var punten = { aperol: 0, champagne: 0, limoncello: 0, winter: 0, neutrale: 0 };
    ['event', 'seizoen', 'drank'].forEach(function (v) {
      var s = score[v][keuze[v]]; for (var k in s) punten[k] += s[k];
    });
    var beste = 'aperol';
    ['champagne', 'limoncello', 'winter', 'neutrale'].forEach(function (k) { if (punten[k] > punten[beste]) beste = k; });
    var b = bars[beste], trouw = keuze.event === 'trouw';
    var knop = trouw
      ? '<a class="knop knop--groen" href="/?bar=' + encodeURIComponent('Trouwreceptie met bediening') + '#formulier">Vraag je offerte op maat aan</a>'
      : '<a class="knop knop--groen" href="/?bar=' + encodeURIComponent(b.waarde) + '#formulier" data-kies-bar="' + b.waarde + '">Vraag offerte voor de ' + b.naam + '</a>';
    uit.innerHTML = '<img src="' + b.img + '" alt="' + b.naam + '" loading="lazy"><div><p class="boventitel" style="margin:0 0 4px">Jouw bar</p><h3>' + b.naam + '</h3><p>' + b.waarom +
      (trouw ? ' Voor een receptie na de trouw kan je er bediening bij nemen.' : '') + '</p>' + knop + ' <a href="' + b.anker + '" style="font-weight:700;margin-left:10px">Bekijk de bar</a></div>';
    meet('quiz_uitslag', { bar: beste });
  }
}
