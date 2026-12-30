'use strict';
(() => {
  const $ = sel => document.querySelector(sel);
  const all = sel => Array.from(document.querySelectorAll(sel));
  const menu = $('.langmenu');
  if (menu) {
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
    });
    document.addEventListener('click', e => { if (!menu.contains(e.target)) menu.open = false; });
    menu.addEventListener('focusout', e => { if (e.relatedTarget && !menu.contains(e.relatedTarget)) menu.open = false; });
    menu.addEventListener('toggle', () => {
      if (!menu.open) return;
      const active = $('.langs [aria-current]');
      $('.langs').scrollTop = Math.max(0, active.offsetTop - $('.langs').clientHeight * .42);
    });
  }
  if ($('#cafe')) {
    const lines = JSON.parse($('#lines').textContent);
    const speech = $('#speech'), pip = $('#pip'), resume = $('#restart');
    const buttons = all('.choice');
    const outcomes = $('#outcome');
    const imageRoot = new URL('.', pip.src);
    let branch = '';
    function fill(el, k) {
      const [text, translation] = lines[k];
      const en = document.createElement('span');
      en.lang = 'en'; en.dir = 'ltr'; en.textContent = text;
      el.replaceChildren(en);
      if (translation) {
        const small = document.createElement('small');
        small.textContent = translation;
        el.append(small);
      }
    }
    function render(k, a, b, lesson) {
      const done = Boolean(lesson);
      fill(speech, k);
      $('#choices').hidden = $('.selectHeading').hidden = done;
      outcomes.hidden = !done;
      pip.src = new URL(done ? 'PipWin.webp' : branch ? 'PipGuide.webp' : 'PipHello.webp', imageRoot).href;
      if (done) {
        $('.lesson span').textContent = lines[lesson][1] || lines[lesson][0];
      } else {
        $('#counter').textContent = (branch ? '2' : '1') + ' / 2';
        fill(buttons[0].children[1], a);
        fill(buttons[1].children[1], b);
      }
      const top = speech.getBoundingClientRect().top;
      speech.focus({preventScroll:true});
      if (top < 10 || top > window.innerHeight * .68) speech.scrollIntoView({block:'start'});
    }
    for (const button of buttons) button.addEventListener('click', () => {
      const key = button.dataset.choice;
      if (!branch) {
        branch = key;
        if (key === 'A') render('followA','answerA','answerAB');
        else render('followB','answerBA','answerB');
      } else render('final' + key, null, null, 'lesson' + key);
    });
    resume.addEventListener('click', () => { branch = ''; render('opening','choiceA','choiceB'); });
    const pills = all('.pill'), panels = all('.example');
    function activate(n) {
      for (const choice of pills) choice.setAttribute('aria-pressed', String(choice.dataset.topic === n));
      for (const panel of panels) panel.hidden = panel.dataset.id !== n;
    }
    pills.forEach(b => b.addEventListener('click', () => activate(b.dataset.topic)));
    activate('2');
  }
  const vid = $('video');
  if (vid) {
    const links = all('.chapters a');
    const query = new URLSearchParams(location.search);
    const requested = Number(query.get('t'));
    function activate() {
      const now = vid.currentTime;
      const at = links.filter(a => Number(a.dataset.time) <= now + .005).pop() || links[0];
      for (const elem of links) {
        if (elem === at) elem.setAttribute('aria-current', 'time');
        else elem.removeAttribute('aria-current');
      }
    }
    function to(t,play) {
      vid.currentTime = t;
      if (play) {
        vid.play().catch(() => { vid.focus(); });
        const r = vid.getBoundingClientRect();
        if (r.bottom < 120 || r.top > window.innerHeight * .6 || r.top < -120) vid.scrollIntoView({block:'center'});
      }
      activate();
    }
    if (requested > 0 && requested < 27) {
      const match = links.find(a => Math.round(Number(a.dataset.time)) === requested);
      const t = match ? Number(match.dataset.time) : requested;
      if (vid.readyState > 0) to(t,false);
      else vid.addEventListener('loadedmetadata', () => to(t,false), {once:true});
    }
    links.forEach(a => a.addEventListener('click', ev => {
      if (ev.metaKey || ev.shiftKey || ev.ctrlKey || ev.altKey) return;
      ev.preventDefault();
      to(Number(a.dataset.time),true);
      history.replaceState(null,'',a.href);
    }));
    vid.addEventListener('timeupdate', activate);
    vid.addEventListener('seeked', activate);
    activate();
  }
})();
