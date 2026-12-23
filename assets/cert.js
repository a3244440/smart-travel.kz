/* Конструктор сертификата на Умру + «Аят дня». Подключается после layout.js (нужен sbGet). */
(function(){
  const $ = s => document.querySelector(s);
  const cert = $("#cert");
  if(!cert) return;
  const fit = $("#cbFit"), stage = fit.parentElement;
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- масштаб A4 под ширину колонки ---------- */
  const MM = 96 / 25.4, W = 297 * MM;
  const scale = () => fit.style.setProperty("--k", fit.clientWidth / W);
  scale();
  if("ResizeObserver" in window) new ResizeObserver(scale).observe(fit); else addEventListener("resize", scale);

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
    "Бұл сапарыңыз берекелі болсын, иманыңызды нығайтып, жүрегіңізге тыныштық сыйласын. Алла Умраңызды қабыл етсін!",
    "Қымбаттыларымыз! Қағбаға апарар әр қадамыңыз жеңіл, дұғаларыңыз қабыл болсын. Алла Умраңызды қабыл етсін!",
    "Алла бұл жолды жеңіл етіп, дұғаларыңызды қабыл алып, сізді үйге пәк жүрекпен аман-есен қайтарсын."
  ];
  /* дизайны: ticket — посадочный талон (по умолчанию), остальные — листовые (.sheet) */
  const THEMES = { ticket:"Посадочный талон", classic:"Классика", emerald:"Изумруд", minimal:"Минимализм", kz:"Қазақ ою" };
  let theme = "ticket";
  const kk = () => theme === "kz";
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
    f.wish.value = wishes()[+b.dataset.w]; syncWish(); flash(c.wish);
  }));

  function updateWa(){
    const who = f.name.value.trim();
    const msg = `Ассаляму алейкум! Хочу оформить сертификат на Умру (${FMT[f.fmt.value].name}, дизайн «${THEMES[theme]}»)` + (who ? ` для: ${who}` : "") + ".";
    $("#cbWa").href = "https://wa.me/77716666669?text=" + encodeURIComponent(msg);
  }

  /* ---------- выбор дизайна ---------- */
  const kkEls = [...cert.querySelectorAll("[data-kk]")];
  kkEls.forEach(el => el.dataset.ru = el.textContent);
  const logo = $("#cLogo");
  function setTheme(t, first){
    if(!THEMES[t]) t = "ticket";
    const wasKk = kk(), i = wishes().indexOf(f.wish.value.trim());
    theme = t;
    cert.className = "cx" + (t === "ticket" ? "" : " sheet t-" + t);
    document.querySelectorAll(".cb-themes button").forEach(b => { const on = b.dataset.t === t; b.classList.toggle("on", on); b.setAttribute("aria-checked", on); });
    kkEls.forEach(el => el.textContent = kk() ? el.dataset.kk : el.dataset.ru);
    cert.lang = kk() ? "kk" : "ru";
    logo.src = t === "emerald" ? "/assets/cert/logo-light.png" : "/assets/cert/logo.png";
    // готовое пожелание переводим вместе с дизайном; своё — не трогаем
    if(wasKk !== kk() && i >= 0){ f.wish.value = wishes()[i]; syncWish(); }
    if(!first){
      write(c.name, f.name.value.trim(), PH.name);
      write(c.from, fromText(), "");
      updateWa();
      try { localStorage.setItem("st_cert_theme", t); } catch(e){}
    }
  }
  document.querySelectorAll(".cb-themes button").forEach(b => b.addEventListener("click", () => setTheme(b.dataset.t)));
  let saved = "ticket";
  try { saved = new URLSearchParams(location.search).get("design") || localStorage.getItem("st_cert_theme") || "ticket"; } catch(e){}
  setTheme(saved, true);

  syncFmt(); syncDate(); syncWish(); updateWa(); syncPas();
  // первое появление: имя-образец пишется, когда сертификат попадает в кадр
  const fontsReady = document.fonts ? document.fonts.load('400 40px "Bad Script"', "Имя Фамилия әғқ").catch(() => {}) : Promise.resolve();
  const intro = () => fontsReady.then(() => write(c.name, f.name.value.trim(), PH.name));
  if("IntersectionObserver" in window){
    const io = new IntersectionObserver(es => { if(es.some(e => e.isIntersecting)){ io.disconnect(); setTimeout(intro, 350); } }, { threshold:.35 });
    io.observe(fit);
  } else intro();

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
      p_passengers:f.pas.value.trim(), p_format:FMT[f.fmt.value].name };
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
      phoneErr.textContent = "Укажите номер телефона — после этого сертификат скачается.";
      fPhone.focus({ preventScroll:false });
      return;
    }
    try { localStorage.setItem("st_cert_phone", fPhone.value.trim()); } catch(e){}
    btn.classList.add("busy"); label.textContent = "Готовим PDF…";
    const lead = sendLead();
    try{
      libs = libs || Promise.all([load("/assets/vendor/html2canvas.min.js"), load("/assets/vendor/jspdf.umd.min.js")]);
      await libs;
      if(document.fonts) await document.fonts.ready;
      // снимаем копию в натуральном размере, вне экрана
      const box = document.createElement("div");
      box.style.cssText = "position:fixed;left:-10000px;top:0;width:297mm;height:210mm;pointer-events:none";
      const copy = cert.cloneNode(true);
      copy.removeAttribute("id"); copy.classList.add("still"); copy.style.transform = "none";
      copy.querySelectorAll(".cx-hand").forEach(h => { h.classList.remove("write"); });
      box.append(copy); document.body.append(box);
      const imgs = [...copy.querySelectorAll("img")].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }));
      await Promise.all(imgs);
      const canvas = await html2canvas(copy, { scale:2.6, backgroundColor:getComputedStyle(cert).backgroundColor || "#FAF6EE", useCORS:true, logging:false });
      box.remove();
      const pdf = new jspdf.jsPDF({ orientation:"landscape", unit:"mm", format:"a4", compress:true });
      pdf.addImage(canvas.toDataURL("image/jpeg", .93), "JPEG", 0, 0, 297, 210);
      pdf.setProperties({ title:"Сертификат на Умру — smart-travel.kz", subject:THEMES[theme] });
      const slug = f.name.value.trim().replace(/[^\p{L}\p{N}]+/gu, "-").replace(/^-|-$/g, "");
      await lead;
      pdf.save(`sertifikat-umra${slug ? "-" + slug : ""}.pdf`);
      label.textContent = "Готово ✓";
    }catch(e){
      console.error(e); label.textContent = "Не получилось — попробуйте ещё раз";
    }finally{
      btn.classList.remove("busy");
      setTimeout(() => { label.textContent = "Скачать PDF"; }, 2600);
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
