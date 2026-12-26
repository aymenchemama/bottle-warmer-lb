(function () {
  var $ = function (id) { return document.getElementById(id); };
  var PRICES = { 1: 24.5, 2: 45 };

  // شاشة المسخّن: سبع شرطات لكل رقم، فوق مكان الأرقام بالصورة
  var SEG = { a: [9, 0, 29, 0], b: [38, 12, 38, 38], c: [38, 62, 38, 88], d: [9, 100, 29, 100], e: [0, 62, 0, 88], f: [0, 12, 0, 38], g: [9, 50, 29, 50] };
  var NUM = ['abcdef', 'bc', 'abged', 'abgcd', 'fgbc', 'afgcd', 'afgedc', 'abc', 'abcdefg', 'abcdfg'];
  function led(n) {
    $('led').innerHTML = String(n).split('').map(function (d, i) {
      return NUM[d].split('').map(function (s) {
        var p = SEG[s], x = i ? 438 : 378, y = 931;
        return '<line x1="' + (x + p[0]) + '" y1="' + (y + p[1]) + '" x2="' + (x + p[2]) + '" y2="' + (y + p[3]) + '"/>';
      }).join('');
    }).join('');
  }
  var FROM = 24, TO = 42, timer, hero = $('hero');
  function heat() {
    clearInterval(timer);
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) { hero.classList.add('on'); led(TO); return; }
    hero.classList.remove('on'); led(FROM);
    var n = FROM;
    setTimeout(function () {
      clearInterval(timer);
      hero.classList.add('on');
      timer = setInterval(function () { led(++n); if (n >= TO) clearInterval(timer); }, 3200 / (TO - FROM));
    }, 700);
  }
  $('again').addEventListener('click', heat);
  heat();

  // شريط الطلب يبان بين الهيرو والفورم
  var seen = { hero: true, order: false };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { seen[e.target.id] = e.isIntersecting; });
      $('bar').classList.toggle('show', !seen.hero && !seen.order);
    });
    io.observe(hero); io.observe($('order'));
  }

  var form = $('form');
  function total() { $('total').textContent = '$' + PRICES[form.qty.value]; }
  form.addEventListener('change', total);
  total();

  // يرجع الرقم بصيغة +961 أو فارغ إذا غلط
  function phone(v) {
    v = v.replace(/[٠-٩]/g, function (d) { return d.charCodeAt(0) - 0x660; }).replace(/\D/g, '').replace(/^00/, '').replace(/^961/, '').replace(/^0/, '');
    return /^(3\d{6}|7\d{7}|81\d{6}|[14-9]\d{6})$/.test(v) ? '+961' + v : '';
  }
  var rules = {
    name: function (v) { return v.length >= 3 ? '' : 'اكتبي اسمك الكامل.'; },
    phone: function (v) { return phone(v) ? '' : 'اكتبي رقم لبناني صحيح، مثل 70123456.'; },
    region: function (v) { return v ? '' : 'اختاري المحافظة.'; },
    address: function (v) { return v.length >= 5 ? '' : 'اكتبي البلدة والشارع والبناية.'; }
  };
  function check(k) {
    var m = rules[k]($(k).value.trim());
    $(k + '-e').textContent = m; $(k).setAttribute('aria-invalid', !!m); $(k).setAttribute('aria-describedby', k + '-e');
    return !m;
  }
  Object.keys(rules).forEach(function (k) { $(k).addEventListener('change', function () { check(k); }); });

  // نفس الرقم عند إعادة المحاولة، باش الطلب ما يتسجلش مرتين
  var orderId = Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  form.addEventListener('submit', async function (e) {
    e.preventDefault();
    var bad = Object.keys(rules).filter(function (k) { return !check(k); });
    if (bad.length) { $(bad[0]).focus(); return; }
    var st = $('status'), b = $('send');
    st.textContent = '';
    if (!window.ORDER_ENDPOINT) { st.textContent = 'استقبال الطلبات مش مفعّل بعد. طلبك ما انبعت.'; return; }
    b.disabled = true; b.textContent = 'عم نبعت الطلب…';
    try {
      var r = await fetch(window.ORDER_ENDPOINT, { method: 'POST', body: JSON.stringify({
        id: orderId, name: $('name').value.trim(), phone: phone($('phone').value), region: $('region').value,
        address: $('address').value.trim(), qty: Number(form.qty.value), website: form.website.value }) });
      var j = await r.json();
      if (!j.ok) throw new Error(j.error);
      form.style.display = 'none'; $('done').hidden = false; $('done').focus();
    } catch (x) {
      st.textContent = 'ما قدرنا نبعت الطلب. تأكّدي من الإنترنت واكبسي «أكّدي الطلب» مرة تانية.';
      b.disabled = false; b.textContent = 'أكّدي الطلب';
    }
  });
})();
