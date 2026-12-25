'use strict';

/* =====================================================
   بيانات العيادة — عدّل هنا
   ===================================================== */
const CONFIG = {
  name: 'عيادة ابتسامتك',            // اسم مؤقت
  doctor: 'د. [اسم الطبيب]',
  phoneDisplay: '059-000-0000',      // رقم مؤقت
  phoneDial: '+970590000000',
  whatsapp: '',                      // بصيغة دولية بلا + مثل 9705XXXXXXXX (فارغ = يختار الزائر جهة الإرسال)
  address: 'بيت جالا – منطقة DCO',
  mapEmbedUrl: '',                   // من خرائط Google: مشاركة ← تضمين خريطة ← انسخ قيمة src فقط
  social: {
    instagram: '',
    facebook: '',
    tiktok: ''
  }
};

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const waUrl = text => `https://wa.me/${CONFIG.whatsapp}?text=${encodeURIComponent(text)}`;

/* ---------- تعبئة البيانات ---------- */
const values = { name: CONFIG.name, doctor: CONFIG.doctor, phone: CONFIG.phoneDisplay, address: CONFIG.address };
$$('[data-clinic]').forEach(el => { el.textContent = values[el.dataset.clinic]; });
$$('[data-phone-link]').forEach(el => { el.href = `tel:${CONFIG.phoneDial}`; });
$$('[data-wa]').forEach(el => { el.href = waUrl('مرحباً، أود حجز موعد في العيادة.'); });
$$('[data-social]').forEach(el => {
  const url = CONFIG.social[el.dataset.social];
  if (url) {
    el.href = url;
    el.target = '_blank';
    el.rel = 'noopener';
  } else {
    el.addEventListener('click', event => event.preventDefault());
    el.title = 'يُضاف الرابط قريباً';
  }
});
if (CONFIG.mapEmbedUrl) $('#map').src = CONFIG.mapEmbedUrl;
$('#year').textContent = new Date().getFullYear();

/* ---------- قائمة الموبايل ---------- */
const burger = $('#burger');
const menu = $('#menu');
const overlay = $('#overlay');
const header = $('#header');

function setMenu(open) {
  menu.classList.toggle('open', open);
  overlay.classList.toggle('show', open);
  burger.setAttribute('aria-expanded', String(open));
  burger.setAttribute('aria-label', open ? 'إغلاق القائمة' : 'فتح القائمة');
  document.body.style.overflow = open ? 'hidden' : '';
  $('main').inert = open;
  $('footer').inert = open;
}

burger.addEventListener('click', () => setMenu(burger.getAttribute('aria-expanded') !== 'true'));
overlay.addEventListener('click', () => setMenu(false));
$$('a', menu).forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.classList.contains('open')) {
    setMenu(false);
    burger.focus();
  }
});
matchMedia('(min-width: 1101px)').addEventListener('change', () => setMenu(false));

/* ---------- التمرير ---------- */
const toTop = $('#toTop');
function onScroll() {
  header.classList.toggle('scrolled', scrollY > 10);
  toTop.classList.toggle('show', scrollY > 600);
}
addEventListener('scroll', onScroll, { passive: true });
onScroll();
toTop.addEventListener('click', () => scrollTo({ top: 0 }));

/* ---------- ظهور العناصر وتمييز القسم الحالي ---------- */
if ('IntersectionObserver' in window) {
  const revealer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('visible');
      revealer.unobserve(entry.target);
    });
  }, { threshold: 0.12 });
  $$('.reveal').forEach(el => revealer.observe(el));

  const links = $$('ul a', menu);
  const spy = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(a => a.classList.toggle('active', a.hash === `#${entry.target.id}`));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  $$('main section[id]').forEach(section => spy.observe(section));
} else {
  $$('.reveal').forEach(el => el.classList.add('visible'));
}

/* ---------- الأسئلة الشائعة ---------- */
$$('.item button').forEach(button => {
  button.addEventListener('click', () => {
    const item = button.closest('.item');
    const open = !item.classList.contains('open');
    $$('.item').forEach(other => {
      other.classList.remove('open');
      $('button', other).setAttribute('aria-expanded', 'false');
    });
    item.classList.toggle('open', open);
    button.setAttribute('aria-expanded', String(open));
  });
});

/* ---------- اختيار الخدمة من البطاقة ---------- */
const form = $('#bookingForm');
const serviceSelect = $('#service');
$$('[data-service]').forEach(link => {
  link.addEventListener('click', () => {
    serviceSelect.value = link.dataset.service;
    showError(serviceSelect, '');
  });
});

/* ---------- نموذج الحجز ---------- */
// تحويل الأرقام العربية والفارسية إلى 0-9
const toLatinDigits = text => text.replace(/[٠-٩۰-۹]/g, d => '٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(d) % 10);

const rules = {
  name: v => v.length >= 2 ? '' : 'يرجى كتابة الاسم.',
  phone: v => /^\+?\d{9,14}$/.test(toLatinDigits(v).replace(/[\s()-]/g, '')) ? '' : 'يرجى كتابة رقم هاتف صحيح.',
  service: v => v ? '' : 'يرجى اختيار الخدمة.'
};

function showError(field, message) {
  field.setAttribute('aria-invalid', String(Boolean(message)));
  $(`#${field.id}-err`).textContent = message;
}

Object.keys(rules).forEach(id => {
  const field = $(`#${id}`);
  field.addEventListener('input', () => {
    if (field.getAttribute('aria-invalid') === 'true') showError(field, rules[id](field.value.trim()));
  });
});

form.addEventListener('submit', event => {
  event.preventDefault();
  let firstInvalid = null;
  const data = {};

  Object.keys(rules).forEach(id => {
    const field = $(`#${id}`);
    data[id] = field.value.trim();
    const message = rules[id](data[id]);
    showError(field, message);
    if (message && !firstInvalid) firstInvalid = field;
  });

  const status = $('#status');
  status.textContent = '';
  if (firstInvalid) {
    firstInvalid.focus();
    return;
  }

  const url = waUrl(
    `مرحباً، أود حجز موعد.\nالاسم: ${data.name}\nرقم الهاتف: ${toLatinDigits(data.phone)}\nالخدمة: ${data.service}`
  );
  open(url, '_blank', 'noopener');

  // رابط احتياطي في حال منع المتصفح فتح النافذة
  const fallback = document.createElement('a');
  fallback.href = url;
  fallback.target = '_blank';
  fallback.rel = 'noopener';
  fallback.textContent = 'اضغط هنا';
  status.append('أكمل الإرسال من داخل واتساب. إن لم يُفتح، ', fallback, '.');
});
