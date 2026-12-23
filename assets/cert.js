/* Конструктор сертификата на Умру + «Аят дня». Подключается после layout.js (нужен sbGet). */
(function(){
  const $ = s => document.querySelector(s);
  const cert = $("#cert");
  if(!cert) return;
  const fit = $("#cbFit"), stage = fit.parentElement;

  /* ---------- язык страницы: ҚАЗ в шапке сайта → казахские тексты из data-pk ---------- */
  const siteKk = () => !!(window.I18N && I18N.lang === "kk");
  const pkEls = [...document.querySelectorAll("[data-pk]")], phEls = [...document.querySelectorAll("[data-pk-ph]")];
  pkEls.forEach(el => el.dataset.pkRu = el.innerHTML);
  phEls.forEach(el => el.dataset.pkRuPh = el.placeholder);
  const ruTitle = document.title;
  function pageLang(){
    const kz = siteKk();
    pkEls.forEach(el => el.innerHTML = kz ? el.dataset.pk : el.dataset.pkRu);
    phEls.forEach(el => el.placeholder = kz ? el.dataset.pkPh : el.dataset.pkRuPh);
    document.querySelectorAll("[data-pk-src]").forEach(im => { im.dataset.pkRuSrc = im.dataset.pkRuSrc || im.getAttribute("src"); im.src = kz ? im.dataset.pkSrc : im.dataset.pkRuSrc; });
    const tk = document.body.dataset.pkTitle;
    if(tk) document.title = kz ? tk : ruTitle;
  }
  pageLang();
  const UI = () => siteKk()
    ? { pdf:"PDF жүктеу", busy:"PDF дайындалуда…", done:"Дайын ✓", fail:"Болмады — қайталап көріңіз", phone:"Телефон нөмірін жазыңыз — содан кейін сертификат жүктеледі." }
    : { pdf:"Скачать PDF", busy:"Готовим PDF…", done:"Готово ✓", fail:"Не получилось — попробуйте ещё раз", phone:"Укажите номер телефона — после этого сертификат скачается." };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- масштаб A4 под ширину колонки ---------- */
  const MM = 96 / 25.4;
  let portrait = false;
  const scale = () => fit.style.setProperty("--k", fit.clientWidth / ((portrait ? 210 : 297) * MM));
  scale();
  if("ResizeObserver" in window) new ResizeObserver(scale).observe(fit); else addEventListener("resize", scale);

  /* колода сертификатов на первом экране: стрелки листают дизайны;
     на компьютере ещё и сама листается каждые 4 с, на телефоне — только вручную */
  (() => {
    const cards = [...document.querySelectorAll(".cs-card")], dots = [...document.querySelectorAll(".cs-dots i")];
    if(cards.length < 2) return;
    const wide = matchMedia("(min-width:1100px)");
    let order = cards.slice(), busy = false, timer = 0;
    const place = () => {
      order.forEach((c, i) => { c.classList.remove("p0","p1","p2","p3","out"); c.classList.add("p" + i); });
      dots.forEach((d, i) => d.classList.toggle("on", i === +order[0].dataset.i));
    };
    function go(dir){
      if(busy) return;
      if(dir < 0){ order.unshift(order.pop()); place(); return; }
      if(wide.matches && !still){
        busy = true; order[0].classList.add("out");
        setTimeout(() => { order.push(order.shift()); place(); busy = false; }, 520);
      } else { order.push(order.shift()); place(); }
    }
    const auto = () => { clearInterval(timer); if(wide.matches && !still) timer = setInterval(() => { if(!document.hidden) go(1); }, 4000); };
    document.querySelector(".cs-nav.next").addEventListener("click", () => { go(1); auto(); });
    document.querySelector(".cs-nav.prev").addEventListener("click", () => { go(-1); auto(); });
    // свайп по колоде на телефоне
    let x0 = null;
    const deck = document.querySelector(".cs-deck");
    deck.addEventListener("touchstart", e => { x0 = e.touches[0].clientX; }, { passive:true });
    deck.addEventListener("touchend", e => { if(x0 === null) return; const dx = e.changedTouches[0].clientX - x0; x0 = null; if(Math.abs(dx) > 40){ go(dx < 0 ? 1 : -1); auto(); } }, { passive:true });
    try { wide.addEventListener("change", auto); } catch(e){}
    auto();
  })();

  /* лёгкий 3D-наклон и блик под курсором (только мышь) */
  if(!still && matchMedia("(pointer:fine)").matches){
    stage.addEventListener("pointermove", e => {
      const r = fit.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      fit.style.setProperty("--ry", (x * 7).toFixed(2) + "deg");
      fit.style.setProperty("--rx", (-y * 6).toFixed(2) + "deg");
      fit.style.setProperty("--sx", (100 - (x + .5) * 220).toFixed(0) + "%");
    });
    stage.addEventListener("pointerleave", () => { ["--rx","--ry"].forEach(p => fit.style.setProperty(p, "0deg")); fit.style.setProperty("--sx", "-120%"); });
  }

  /* декоративный штрихкод — одинаковый при каждой печати */
  (() => { let s = 7, x = 0, out = ""; const r = () => (s = (s * 16807) % 2147483647) / 2147483647;
    while(x < 360){ const w = 1 + Math.floor(r() * 4); if(r() > .42) out += `<rect x="${x}" y="0" width="${w}" height="30" fill="#0E1636"/>`; x += w + 1 + Math.floor(r() * 2); }
    $("#cBar").innerHTML = out; })();

  /* ---------- данные ---------- */
  const FMT = {
    sig:   { name:"Umra Signature", cls:"VIP",    badge:"VIP",    strip:"VIP" },
    fam:   { name:"Umra Family",    cls:"Family", badge:"FAMILY", strip:"FAMILY" },
    youth: { name:"Umra Youth",     cls:"Youth",  badge:"YOUTH",  strip:"YOUTH" }
  };
  const WISH = [
    "Пусть эта поездка станет благословенной, укрепит ваш иман и наполнит сердца покоем. Да примет Аллах вашу Умру!",
    "Дорогие наши! Пусть каждый ваш шаг к Каабе будет лёгким, а дуа — принятыми. Да примет Аллах вашу Умру!",
    "Пусть Аллах сделает этот путь лёгким, примет ваши дуа и вернёт вас домой с чистым сердцем."
  ];
  const WISH_KK = [
    "Бұл сапарыңыз берекелі болсын, иманыңызды нығайтып, жүрегіңізге тыныштық сыйласын. Алла Ұмраңызды қабыл етсін!",
    "Қымбаттыларымыз! Қағбаға апарар әр қадамыңыз жеңіл, дұғаларыңыз қабыл болсын. Алла Ұмраңызды қабыл етсін!",
    "Алла бұл жолды жеңіл етіп, дұғаларыңызды қабыл алып, сізді үйге пәк жүрекпен аман-есен қайтарсын."
  ];
  /* дизайны: ticket — свёрстан в HTML (#cert), остальные — фон-картинка + текст поверх (#cert2) */
  const DESIGNS = { ticket:{ name:"Посадочный талон" }, gold:{ name:"Билет на Умру", port:true }, sky:{ name:"Моя первая Умра" }, water:{ name:"Умра Мубарак", port:true } };
  let design = "ticket", lang = "ru";
  const kk = () => lang === "kk";
  const wishes = () => kk() ? WISH_KK : WISH;
  const f = { name:$("#fName"), from:$("#fFrom"), pas:$("#fPas"), fmt:$("#fFmt"), date:$("#fDate"), wish:$("#fWish") };
  const c = { name:$("#cName"), from:$("#cFrom"), pas:$("#cPas"), cls:$("#cClass"), fmt:$("#cFmt"), date:$("#cDate"), wish:$("#cWish"), badge:$("#cBadge"), strip:$("#cStrip") };
  const PH = { name:"Имя Фамилия", from:"" };

  // сегодняшняя дата по Казахстану
  const today = new Date(Date.now() + 5 * 3600e3).toISOString().slice(0, 10);
  f.date.value = today;
  f.wish.value = WISH[0];
  let pasTouched = false;

  const flash = el => { el.classList.remove("flash"); void el.offsetWidth; el.classList.add("flash"); };
  const setText = (el, v, fl) => { if(el.textContent !== v){ el.textContent = v; if(fl) flash(el); } };

  /* ---------- «рукописная» строка ---------- */
  function write(el, text, placeholder){
    const nib = el.nextElementSibling, line = el.parentElement;
    const ph = !text && !!placeholder;
    el.textContent = text || placeholder || "";
    el.classList.toggle("ph", ph);
    // подгоняем размер под ширину строки
    el.style.fontSize = "";
    const max = line.clientWidth * .96;
    if(el.scrollWidth > max) el.style.fontSize = (parseFloat(getComputedStyle(el).fontSize) * max / el.scrollWidth) + "px";
    if(!el.textContent) return;
    el.classList.remove("write"); void el.offsetWidth;
    const n = el.textContent.length, dur = Math.min(2.8, Math.max(.8, n * .1));
    el.style.setProperty("--wd", (still ? .01 : dur) + "s");
    el.classList.add("write");
    if(still || !nib.animate) return;
    // светящееся перо идёт вслед за проявлением текста
    // светящееся перо идёт по кромке проявления: кромка движется от −10% до 110% ширины текста
    const x0 = el.offsetLeft, w = el.offsetWidth, at = q => x0 + w * q + "px";
    nib.animate([
      { left:at(0), opacity:0, offset:0 }, { left:at(0), opacity:1, offset:.09 },
      { left:at(1), opacity:1, offset:.91 }, { left:at(1), opacity:0, offset:1 }
    ], { duration:dur * 1000, easing:"cubic-bezier(.45,.05,.4,1)", fill:"forwards" });
  }

  function syncPas(){ if(!pasTouched){ f.pas.value = f.name.value.trim(); } setText(c.pas, f.pas.value.trim(), true); }
  function syncFmt(){
    const m = FMT[f.fmt.value];
    setText(c.fmt, m.name, true); setText(c.cls, m.cls, true);
    if(c.badge.textContent !== m.badge){ c.badge.classList.remove("flip"); void c.badge.offsetWidth; c.badge.classList.add("flip"); setTimeout(() => c.badge.textContent = m.badge, 300); }
    c.strip.innerHTML = `${m.strip} <b>·</b> BOARDING PASS <b>·</b> UMRAH`;
  }
  const syncDate = () => { const [y, m, d] = (f.date.value || today).split("-"); setText(c.date, `${d}.${m}.${y}`, true); };
  const syncWish = () => setText(c.wish, f.wish.value.trim(), false);
  const fromText = () => { const v = f.from.value.trim(); return v ? (kk() || /^(от|from)\s/i.test(v) ? v : "от " + v) : ""; };

  // имя «пишется» после паузы в наборе
  let tName, tFrom;
  f.name.addEventListener("input", () => { syncPas(); clearTimeout(tName); tName = setTimeout(() => write(c.name, f.name.value.trim(), PH.name), 420); updateWa(); });
  f.from.addEventListener("input", () => { clearTimeout(tFrom); tFrom = setTimeout(() => write(c.from, fromText(), ""), 420); });
  f.pas.addEventListener("input", () => { pasTouched = f.pas.value.trim() !== ""; setText(c.pas, f.pas.value.trim(), false); });
  f.fmt.addEventListener("change", () => { syncFmt(); updateWa(); });
  f.date.addEventListener("change", syncDate);
  f.wish.addEventListener("input", () => { syncWish(); document.querySelectorAll(".cb-chips button").forEach(b => b.classList.remove("on")); });
  document.querySelectorAll(".cb-chips button").forEach(b => b.addEventListener("click", () => {
    document.querySelectorAll(".cb-chips button").forEach(x => x.classList.toggle("on", x === b));
    f.wish.value = wishes()[+b.dataset.w]; syncWish(); flash(c.wish); render2();
  }));

  function updateWa(){
    const who = f.name.value.trim();
    const msg = `Ассаляму алейкум! Хочу оформить сертификат на Умру (${FMT[f.fmt.value].name}, дизайн «${DESIGNS[design].name}»${kk() ? ", на казахском" : ""})` + (who ? ` для: ${who}` : "") + ".";
    $("#cbWa").href = "https://wa.me/77716666669?text=" + encodeURIComponent(msg);
  }

  /* ---------- дизайны-картинки (#cert2) ---------- */
  const cert2 = $("#cert2");
  const esc = v => String(v).replace(/[&<>"]/g, ch => ({ "&":"&amp;", "<":"&lt;", ">":"&gt;", '"':"&quot;" })[ch]);
  const MON = { ru:["Январь","Февраль","Март","Апрель","Май","Июнь","Июль","Август","Сентябрь","Октябрь","Ноябрь","Декабрь"],
                kk:["Қаңтар","Ақпан","Наурыз","Сәуір","Мамыр","Маусым","Шілде","Тамыз","Қыркүйек","Қазан","Қараша","Желтоқсан"] };
  const T = {
    ru:{ ph:"Имя Фамилия", origin:"КАЗАХСТАН", give:"ВРУЧАЕТСЯ", pas:"ПАССАЖИРЫ", fmt:"ФОРМАТ", date:"ДАТА ВЫДАЧИ",
         love:"С любовью вручается", trip:"на поездку в Мекку и Медину", cert:"ПОДАРОЧНЫЙ СЕРТИФИКАТ НА УМРУ" },
    kk:{ ph:"Аты-жөні", origin:"ҚАЗАҚСТАН", give:"ТАБЫСТАЛАДЫ", pas:"ЖОЛАУШЫЛАР", fmt:"ФОРМАТЫ", date:"БЕРІЛГЕН КҮНІ",
         love:"Сүйіспеншілікпен табысталады", trip:"Мекке мен Мәдинаға сапарға", cert:"ҰМРАҒА СЫЙЛЫҚ СЕРТИФИКАТЫ" }
  };
  const MOON = '<svg viewBox="0 0 24 24" fill="#C49A45"><path d="M14 3a9 9 0 1 0 7 14.6A7.5 7.5 0 1 1 14 3z"/></svg>';
  const CAL = '<svg viewBox="0 0 24 24" fill="none" stroke="#C49A45" stroke-width="2"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/></svg>';
  function render2(){
    if(design === "ticket") return;
    const L = T[lang], nm = f.name.value.trim(), from = fromText(), pas = f.pas.value.trim(), wish = f.wish.value.trim();
    const fmt = FMT[f.fmt.value].name, [y, m, d] = (f.date.value || today).split("-"), date = `${d}.${m}.${y}`, month = `${MON[lang][+m - 1]} ${y}`;
    const name = `<div class="cy-name cy-fit${nm ? "" : " ph"}">${esc(nm || L.ph)}</div>`;
    const bg = `<img class="cy-bg" src="/assets/cert/designs/${design}-${lang}.jpg" alt="">`;
    let h = "";
    if(design === "gold") h = `${bg}<div class="g-logo"><img src="/assets/cert/logo-light.png" alt="smart-travel.kz"></div>
      <div class="g-orig">${L.origin}</div>
      <div class="g-give"><div class="g-k">${L.give}</div>${name}<div class="g-fr">${esc(from)}</div><div class="g-w">${esc(wish)}</div></div>
      <div class="g-m"><div><b>${L.pas}</b><span>${esc(pas || "—")}</span></div><div><b>${L.fmt}</b><span>${fmt}</span></div><div><b>${L.date}</b><span>${date}</span></div></div>`;
    if(design === "sky") h = `${bg}<div class="s-t"><div class="s-it">${L.love}</div>${name}
      <div class="s-dv"><i></i>${MOON}<i></i></div><div class="s-it">${L.trip}</div><div class="s-dt">${CAL}${month}</div>
      <div class="s-du">${esc(wish)}</div>${from ? `<div class="s-fr">— ${esc(from)}</div>` : ""}</div>
      <div class="s-lg"><img src="/assets/cert/logo.png" alt="smart-travel.kz"></div><div class="s-fm">${fmt.toUpperCase()}</div>`;
    if(design === "water") h = `${bg}${name}<div class="w-w">${esc(wish)}</div><div class="w-fr">${esc(from)}</div>
      <div class="w-m">${L.cert}<br><b>${esc([fmt, pas, date].filter(Boolean).join(" · "))}</b></div>
      <div class="w-lg"><img src="/assets/cert/logo.png" alt="smart-travel.kz"></div>`;
    cert2.className = `cy d-${design} ${DESIGNS[design].port ? "port" : "land"}`;
    cert2.lang = lang;
    cert2.innerHTML = h;
    fitNames(cert2);
  }
  // длинное имя уменьшается, чтобы влезть в строку
  function fitNames(root){
    root.querySelectorAll(".cy-fit").forEach(el => {
      el.style.fontSize = "";
      if(el.scrollWidth > el.clientWidth + 1) el.style.fontSize = parseFloat(getComputedStyle(el).fontSize) * el.clientWidth / el.scrollWidth + "px";
    });
  }
  let raf = 0;
  $("#cbForm").addEventListener("input", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render2); });
  $("#cbForm").addEventListener("change", () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(render2); });
  if(document.fonts) document.fonts.addEventListener("loadingdone", () => fitNames(cert2));

  /* ---------- выбор дизайна и языка ---------- */
  const kkEls = [...cert.querySelectorAll("[data-kk]")];
  kkEls.forEach(el => el.dataset.ru = el.textContent);
  const pick = (sel, attr, val) => document.querySelectorAll(sel).forEach(b => { const on = b.dataset[attr] === val; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
  let langChosen = false;   // язык сертификата выбран вручную — тогда он не следует за языком сайта
  const store = (k, v) => { try { localStorage.setItem(k, v); } catch(e){} };
  function setDesign(dsg, first){
    design = DESIGNS[dsg] ? dsg : "ticket";
    pick(".cb-designs button", "d", design);
    const img = design !== "ticket";
    cert.hidden = img; cert2.hidden = !img;
    portrait = !!DESIGNS[design].port;
    fit.classList.toggle("port", portrait); stage.classList.toggle("port", portrait);
    scale(); render2();
    if(!first){ updateWa(); store("st_cert_design", design); if(!img) write(c.name, f.name.value.trim(), PH.name); }
  }
  function setLang(l, first, auto){
    const i = wishes().indexOf(f.wish.value.trim());
    lang = l === "kk" ? "kk" : "ru";
    pick(".cb-langs button", "l", lang);
    kkEls.forEach(el => el.textContent = kk() ? el.dataset.kk : el.dataset.ru);
    cert.lang = lang;
    PH.name = T[lang].ph;
    if(i >= 0){ f.wish.value = wishes()[i]; syncWish(); }   // готовое пожелание переводим, своё — не трогаем
    if(!first){ write(c.name, f.name.value.trim(), PH.name); write(c.from, fromText(), ""); render2(); updateWa(); }
    if(!first && !auto){ langChosen = true; store("st_cert_lang", lang); }
  }
  document.querySelectorAll(".cb-designs button").forEach(b => b.addEventListener("click", () => setDesign(b.dataset.d)));
  document.querySelectorAll(".cb-langs button").forEach(b => b.addEventListener("click", () => setLang(b.dataset.l)));
  {
    let qs = {}; try { qs = Object.fromEntries(new URLSearchParams(location.search)); } catch(e){}
    let d0 = qs.design, l0 = qs.lang;
    try { d0 = d0 || localStorage.getItem("st_cert_design"); l0 = l0 || localStorage.getItem("st_cert_lang"); } catch(e){}
    langChosen = !!l0;
    setLang(l0 || (siteKk() ? "kk" : "ru"), true); setDesign(d0 || "ticket", true);
  }
  $("#cbPdf span").textContent = UI().pdf;
  document.addEventListener("langchange", () => {
    pageLang();
    $("#cbPdf span").textContent = UI().pdf;
    if(!langChosen) setLang(siteKk() ? "kk" : "ru", false, true);
  });

  syncFmt(); syncDate(); syncWish(); updateWa(); syncPas();
  // первое появление: имя-образец пишется, когда сертификат попадает в кадр
  const fontsReady = document.fonts ? document.fonts.load('400 40px "Bad Script"', "Имя Фамилия әғқ").catch(() => {}) : Promise.resolve();
  const intro = () => fontsReady.then(() => write(c.name, f.name.value.trim(), PH.name));
  if("IntersectionObserver" in window){
    const io = new IntersectionObserver(es => { if(es.some(e => e.isIntersecting)){ io.disconnect(); setTimeout(intro, 350); } }, { threshold:.35 });
    io.observe(fit);
  } else intro();
  render2();

  /* ---------- PDF ---------- */
  const load = src => new Promise((ok, no) => { const s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = no; document.head.append(s); });
  let libs;
  /* телефон обязателен: заявка уходит менеджеру (таблица cert_leads → Telegram) */
  const fPhone = $("#fPhone"), phoneBox = fPhone.closest(".cb-phone"), phoneErr = $("#fPhoneErr");
  const digits = v => v.replace(/\D/g, "");
  try { fPhone.value = localStorage.getItem("st_cert_phone") || ""; } catch(e){}
  fPhone.addEventListener("input", () => { phoneBox.classList.remove("bad"); phoneErr.textContent = ""; });
  function sendLead(){
    const S = window.SITE || window.CONFIG || {};
    const url = (S.supabaseUrl || "") + "/rest/v1/rpc/submit_cert_lead", key = S.supabaseKey;
    if(!S.supabaseUrl || !key) return Promise.resolve();
    const body = { p_phone:fPhone.value.trim(), p_recipient:f.name.value.trim(), p_from:f.from.value.trim(),
      p_passengers:f.pas.value.trim(), p_format:`${FMT[f.fmt.value].name} · ${DESIGNS[design].name}${kk() ? " · KZ" : ""}` };
    const ctl = "AbortController" in window ? new AbortController() : null;
    const to = setTimeout(() => ctl && ctl.abort(), 6000);
    return fetch(url, { method:"POST", headers:{ apikey:key, "Content-Type":"application/json" }, body:JSON.stringify(body), signal:ctl && ctl.signal })
      .catch(() => {}).finally(() => clearTimeout(to));
  }
  $("#cbPdf").addEventListener("click", async () => {
    const btn = $("#cbPdf"), label = btn.querySelector("span");
    const d = digits(fPhone.value);
    if(d.length < 10 || d.length > 15){
      phoneBox.classList.remove("bad"); void phoneBox.offsetWidth; phoneBox.classList.add("bad");
      phoneErr.textContent = UI().phone;
      fPhone.focus({ preventScroll:false });
      return;
    }
    try { localStorage.setItem("st_cert_phone", fPhone.value.trim()); } catch(e){}
    btn.classList.add("busy"); label.textContent = UI().busy;
    const lead = sendLead();
    try{
      libs = libs || Promise.all([load("/assets/vendor/html2canvas.min.js"), load("/assets/vendor/jspdf.umd.min.js")]);
      await libs;
      if(document.fonts) await document.fonts.ready;
      // снимаем копию в натуральном размере, вне экрана
      const src = design === "ticket" ? cert : cert2, pw = portrait ? 210 : 297, ph = portrait ? 297 : 210;
      const box = document.createElement("div");
      box.style.cssText = `position:fixed;left:-10000px;top:0;width:${pw}mm;height:${ph}mm;pointer-events:none`;
      const copy = src.cloneNode(true);
      copy.removeAttribute("id"); copy.removeAttribute("hidden"); copy.classList.add("still"); copy.style.transform = "none";
      copy.querySelectorAll(".cx-hand").forEach(h => { h.classList.remove("write"); });
      box.append(copy); document.body.append(box);
      const imgs = [...copy.querySelectorAll("img")].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }));
      await Promise.all(imgs);
      const canvas = await html2canvas(copy, { scale:2.6, backgroundColor:"#FAF6EE", useCORS:true, logging:false });
      box.remove();
      const pdf = new jspdf.jsPDF({ orientation:portrait ? "portrait" : "landscape", unit:"mm", format:"a4", compress:true });
      pdf.addImage(canvas.toDataURL("image/jpeg", .93), "JPEG", 0, 0, pw, ph);
      pdf.setProperties({ title:"Сертификат на Умру — smart-travel.kz" });
      const slug = f.name.value.trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
      await lead;
      pdf.save(`sertifikat-umra${slug ? "-" + slug : ""}.pdf`);
      label.textContent = UI().done;
    }catch(e){
      console.error(e); label.textContent = UI().fail;
    }finally{
      btn.classList.remove("busy");
      setTimeout(() => { label.textContent = UI().pdf; }, 2600);
    }
  });

  /* ---------- Аят дня (как на главной) ---------- */
  const SURAH = {
    2:["Аль-Бакара","Бақара","Al-Baqarah","البقرة"], 3:["Аль Имран","Әли Имран","Al Imran","آل عمران"], 9:["Ат-Тауба","Тәубе","At-Tawbah","التوبة"],
    11:["Худ","Һуд","Hud","هود"], 13:["Ар-Рад","Рағд","Ar-Ra'd","الرعد"], 16:["Ан-Нахль","Нахыл","An-Nahl","النحل"],
    22:["Аль-Хадж","Хаж","Al-Hajj","الحج"], 28:["Аль-Касас","Қасас","Al-Qasas","القصص"], 39:["Аз-Зумар","Зүмәр","Az-Zumar","الزمر"],
    43:["Аз-Зухруф","Зухруф","Az-Zukhruf","الزخرف"], 94:["Аш-Шарх","Инширах","Ash-Sharh","الشرح"]
  };
  let ayat = null;
  function loadAyat(){
    try { const k = JSON.parse(localStorage.getItem("ast_ayat_v1")); if(k && Date.now() - k.at < 7 * 86400e3) return Promise.resolve(k.rows); } catch(e){}
    if(!window.sbGet) return Promise.reject();
    return sbGet("ayat?select=ref,surah,ar,ru,en,kk,excerpt&active=eq.true&order=ord").then(rows => {
      try { localStorage.setItem("ast_ayat_v1", JSON.stringify({ at:Date.now(), rows })); } catch(e){}
      return rows;
    });
  }
  function renderAyah(){
    if(!ayat || !ayat.length || !$("#ayah")) return;
    const day = Math.floor((Date.now() + 5 * 3600e3) / 86400e3);
    const a = ayat[day % ayat.length], L = (window.I18N && I18N.lang) || "ru", i = Math.max(0, ["ru","kk","en","ar"].indexOf(L));
    $("#ayahAr").textContent = a.ar.trim() + (a.excerpt ? " …" : "");
    let text = String(a[L] || a.ru).trim().replace(/ - /g, " — ");
    if(!/[.!?»"”…)]$/.test(text)) text += ".";
    if(a.excerpt) text = text.replace(/[.\s]*$/, "") + "…";
    const q = $("#ayahText");
    q.lang = L; q.hidden = L === "ar"; q.textContent = L === "ar" ? "" : text;
    const name = (SURAH[a.surah] || [])[i] || "";
    $("#ayahCite").textContent = "— " + (window.t ? t("ayah.cite", { name, n:a.surah, ref:a.ref }) : `Сура ${name} (${a.surah}), ${a.ref}`);
    $("#ayah").hidden = false;
  }
  loadAyat().then(rows => { ayat = rows; renderAyah(); }).catch(() => {});
  document.addEventListener("langchange", renderAyah);
})();
