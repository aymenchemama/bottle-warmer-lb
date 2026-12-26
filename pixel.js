// بيكسل ميتا «مسخن حليب»: زيارة، بدء تعبئة الفورم، وشراء بعد نجاح الطلب فقط
!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '2096302641773230');
fbq('track', 'PageView');
(function () {
  var form = document.getElementById('form'), done = document.getElementById('done');
  function data() {
    var q = Number(form.qty.value);
    return { value: q === 2 ? 45 : 24.5, currency: 'USD', content_ids: ['bottle-warmer'], content_type: 'product', content_name: 'مسخن حليب', num_items: q };
  }
  fbq('track', 'ViewContent', data());
  form.addEventListener('focusin', function () { fbq('track', 'InitiateCheckout', data()); }, { once: true });
  var ob = new MutationObserver(function () {
    if (done.hidden) return;
    ob.disconnect();
    fbq('track', 'Purchase', data());
  });
  ob.observe(done, { attributes: true, attributeFilter: ['hidden'] });
})();
