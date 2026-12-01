/* Formularz kontaktowy: wersja wglądowa.
   Sprawdza pola w przeglądarce, ale niczego nie wysyła. Przy uruchamianiu na żywo wystarczy podmienić
   funkcję wyslij() na prawdziwe zapytanie (fetch do api/kontakt) i usunąć dopisek #ktUwaga ze strony. */
(function () {
  var form = document.getElementById('ktForm');
  if (!form) return;
  var status = document.getElementById('ktStatus');
  var btn = document.getElementById('ktSend');
  var MSG = {
    imie: 'Podaj imię.',
    email: 'Podaj adres e-mail.',
    emailZly: 'Ten adres e-mail wygląda na niepoprawny.',
    temat: 'Wybierz temat.',
    wiadomosc: 'Napisz wiadomość.',
    wiadomoscKrotka: 'Napisz trochę więcej, minimum 10 znaków.',
    zgoda: 'Zaznacz zgodę, żebyśmy mogli odpowiedzieć.'
  };

  function pole(name) { return form.elements[name]; }
  function blad(name, tekst) {
    var el = pole(name), err = document.getElementById('kt-' + name + '-err');
    if (!el || !err) return;
    if (tekst) { err.textContent = tekst; err.hidden = false; el.classList.add('is-bad'); el.setAttribute('aria-invalid', 'true'); el.setAttribute('aria-describedby', err.id); }
    else { err.hidden = true; el.classList.remove('is-bad'); el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); }
  }
  function sprawdz(name) {
    var v = (pole(name).value || '').trim(), t = '';
    if (name === 'imie' && !v) t = MSG.imie;
    if (name === 'email') t = !v ? MSG.email : !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? MSG.emailZly : '';
    if (name === 'temat' && !v) t = MSG.temat;
    if (name === 'wiadomosc') t = !v ? MSG.wiadomosc : v.length < 10 ? MSG.wiadomoscKrotka : '';
    if (name === 'zgoda' && !pole('zgoda').checked) t = MSG.zgoda;
    blad(name, t);
    return !t;
  }
  var POLA = ['imie', 'email', 'temat', 'wiadomosc', 'zgoda'];

  function pokaz(tekst, rodzaj) {
    status.textContent = tekst;
    status.className = 'kt-status' + (rodzaj ? ' is-' + rodzaj : '');
    status.hidden = false;
  }

  /* Miejsce na prawdziwą wysyłkę. Teraz tylko udaje krótkie czekanie i sukces. */
  function wyslij(dane) {
    return new Promise(function (ok) { setTimeout(function () { ok({ ok: true }); }, 700); });
  }

  POLA.forEach(function (n) {
    var el = pole(n);
    el.addEventListener('blur', function () { if (el.value || n === 'zgoda' || el.classList.contains('is-bad')) sprawdz(n); });
    el.addEventListener(n === 'temat' || n === 'zgoda' ? 'change' : 'input', function () { if (el.classList.contains('is-bad')) sprawdz(n); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (pole('www').value) return;            // pole-pułapka na boty
    var zle = POLA.filter(function (n) { return !sprawdz(n); });
    if (zle.length) { status.hidden = true; pole(zle[0]).focus(); return; }
    btn.disabled = true; btn.textContent = 'Wysyłam…';
    pokaz('Wysyłam wiadomość…');
    wyslij(new FormData(form)).then(function (r) {
      if (!r || !r.ok) throw new Error('blad');
      form.reset();
      pokaz('Dziękujemy za wiadomość. Odpowiemy najszybciej, jak się da. (Podgląd: ta wiadomość nie została nigdzie wysłana.)', 'ok');
    }).catch(function () {
      pokaz('Nie udało się wysłać wiadomości. Spróbuj ponownie albo napisz na kontakt@lumobot.eu.', 'error');
    }).then(function () { btn.disabled = false; btn.textContent = 'Wyślij wiadomość'; });
  });
})();
