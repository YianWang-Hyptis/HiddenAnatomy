'use strict';
document.documentElement.classList.add('js');
const $ = (selector, parent = document) => parent.querySelector(selector);
const permissions = $('#permissions');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

const captions = [
  [0.07, 2.39, "This study uses surgical recordings"],
  [2.39, 5.214, "to reconstruct hidden anatomy in 3D."],
  [5.815, 8.09, "Surgeons use laparoscopy to treat"],
  [8.09, 11.416, "symptomatic gallstones and selected liver tumours."],
  [11.838, 14.11, "After surgery, they review the footage"],
  [14.11, 16.461, "to assess technique and guide trainees."],
  [16.925, 19.41, "The recording shows how the forceps move."],
  [19.72, 21.48, "But as they cross this vessel,"],
  [21.48, 23.618, "they hide how the tissue responds."],
  [23.942, 25.523, "Existing methods were tested"],
  [25.523, 27.746, "on sequences under <b>10 seconds</b>."],
  [27.746, 29.263, "On this longer recording,"],
  [29.263, 30.443, "colours look flat,"],
  [30.443, 32.373, "fine texture disappears,"],
  [32.373, 34.392, "and the vessel is hard to trace."],
  [34.983, 36.389, "With LaparoReplay,"],
  [36.389, 38.901, "the same frames show more tissue detail."],
  [39.063, 40.708, "The replay shows the vessel"],
  [40.708, 42.526, "before the forceps move away."],
  [42.666, 44.243, "This is the <b class=\"method\">first minute-scale</b>"],
  [44.243, 47.788, "3D Gaussian Splatting reconstruction in laparoscopy."],
  [47.823, 50.053, "As the camera and instruments move,"],
  [50.053, 52.677, "different parts of the tissue come into view."],
  [53.023, 55.858, "LaparoReplay brings these views together"],
  [55.858, 58.605, "in one continuous 3D Gaussian field."],
  [59.253, 61.153, "Some points move with the tissue."],
  [61.153, 63.062, "Others remain almost still."],
  [63.173, 64.833, "Where the evidence is limited,"],
  [64.833, 66.891, "motion remains uncertain."],
  [67.348, 69.993, "Earlier views help reconstruct the tissue"],
  [69.993, 71.403, "when an instrument hides it."],
  [71.998, 73.868, "Surgeons can review the action"],
  [73.868, 76.294, "and the tissue beneath it side by side."],
  [82.243, 84.628, "The original frame is set aside."],
  [84.628, 86.893, "An instrument is added digitally."],
  [86.893, 88.978, "The replay shows a similar curve"],
  [88.978, 91.009, "at the same time and viewpoint."],
  [91.633, 94.338, "Here, the instrument blocks the only view."],
  [94.338, 96.858, "Frames from before and after the occlusion"],
  [96.858, 98.983, "were withheld from reconstruction."],
  [99.278, 102.11, "The replay shows the same curved edge."],
  [102.871, 104.799, "In addition to LaparoReplay,"],
  [104.799, 106.673, "we developed LaparoStream,"],
  [106.673, 108.586, "a surgical video dataset."],
  [108.988, 112.033, "It covers <b class=\"dataset\">50</b> procedures in <b class=\"dataset\">50</b> patients,"],
  [112.033, 115.148, "with <b class=\"dataset\">82</b> continuous two-minute sequences"],
  [115.148, 118.78, "totalling over <b class=\"dataset\">295,000</b> frames."],
  [119.258, 121.218, "The recordings span six phases"],
  [121.218, 124.477, "of laparoscopic liver and gallbladder surgery."],
  [125.073, 127.223, "For each frame, a depth map shows"],
  [127.223, 129.366, "which surfaces are closer to the camera."],
  [129.813, 131.753, "The pose shows where the camera was"],
  [131.753, 133.265, "and which way it pointed."],
  [133.673, 136.248, "Two experts checked each instrument’s outline"],
  [136.248, 137.388, "in every frame."],
  [137.643, 139.695, "Each instrument keeps its own label."],
  [140.163, 142.685, "Together, these data support five tasks."],
  [143.013, 145.341, "One mask separates tools from tissue."],
  [145.793, 148.129, "Individual masks tell the tools apart."],
  [148.593, 150.944, "The labels track each tool as it moves."],
  [151.238, 154.158, "This sequence shows the gallbladder removal phase."],
  [154.423, 157.233, "Finally, the changing views help reconstruct"],
  [157.233, 159.084, "the tissue behind the instruments."],
  [159.903, 162.696, "Together, LaparoReplay and LaparoStream"],
  [162.696, 165.746, "expand what we can learn from surgical videos —"],
  [165.746, 168.833, "both in clinical practice and in research."]
];

function compare(box, movie) {
  const canvas = $('canvas', box);
  const ctx = canvas.getContext('2d', { alpha: false });
  const grip = $('.divider', box);
  const original = $('.original', box);
  const replay = $('.replay', box);
  const poster = new Image();
  const w = canvas.width, h = canvas.height;
  let percent = 50, dragging = null, startTouch = null, hasFrame = false;
  function draw() {
    if (movie.readyState >= 2) hasFrame = true;
    else if (hasFrame) return;
    const src = hasFrame ? movie : poster;
    if (src === poster && !poster.naturalWidth) return;
    const x = Math.round(percent * w / 100);
    if (x > 0) ctx.drawImage(src,0,0,x,h,0,0,x,h);
    if (x < w) ctx.drawImage(src,w+x,0,w-x,h,x,0,w-x,h);
  }
  let raf = null;
  const useFrames = typeof movie.requestVideoFrameCallback === 'function';
  function refresh() {
    raf = null;
    draw();
    if (!movie.paused && !movie.ended) queue();
  }
  function queue() {
    if (raf !== null) return;
    raf = useFrames ? movie.requestVideoFrameCallback(refresh) : requestAnimationFrame(refresh);
  }
  movie.addEventListener('playing', queue);
  for (const ev of ['loadeddata','pause','seeked']) movie.addEventListener(ev,draw);
  poster.onload = draw;
  poster.src = movie.poster;
  function set(value) {
    percent = Math.max(0, Math.min(100, Math.round(value*10)/10));
    grip.style.setProperty('--split', percent+'%');
    grip.setAttribute('aria-valuenow',percent);
    grip.setAttribute('aria-valuetext',Math.round(percent)+'% surgical recording, '+(100-Math.round(percent))+'% LaparoReplay');
    const split = grip.getBoundingClientRect().width * percent / 100;
    original.style.opacity = split > original.offsetLeft + original.offsetWidth + 4 ? 1 : 0;
    replay.style.opacity = split < replay.offsetLeft - 4 ? 1 : 0;
    draw();
  }
  function move(e) {
    if (dragging !== e.pointerId) return;
    if (startTouch) {
      const dx = Math.abs(e.clientX - startTouch.x);
      const dy = Math.abs(e.clientY - startTouch.y);
      if (dy > 5 && dy > dx) return;
      if (dx < 5 && e.type !== 'pointerup') return;
      startTouch = null;
    }
    const rect = grip.getBoundingClientRect();
    const x = e.clientX - rect.left;
    set(x <= 5 ? 0 : x >= rect.width - 5 ? 100 : x*100/rect.width);
  }
  grip.addEventListener('pointerdown', e => {
    if (e.button !== 0 || !e.isPrimary) return;
    dragging = e.pointerId;
    startTouch = e.pointerType === 'touch' ? {x:e.clientX, y:e.clientY} : null;
    grip.setPointerCapture(dragging);
    grip.classList.add('moving');
    move(e);
  });
  grip.addEventListener('pointermove',move);
  grip.addEventListener('pointerup',move);
  grip.addEventListener('lostpointercapture', () => {
    dragging = null;
    startTouch = null;
    grip.classList.remove('moving');
  });
  grip.addEventListener('keydown',e => {
    const inc = e.shiftKey ? 10 : 2;
    const values = {Home:0, End:100, ArrowLeft:percent-inc, ArrowRight:percent+inc,
      ArrowUp:percent+inc, ArrowDown:percent-inc, PageUp:percent+10, PageDown:percent-10};
    if (Object.hasOwn(values,e.key)) {
      e.preventDefault();
      set(values[e.key]);
    }
  });
  if ('ResizeObserver' in window) {
    const watch = new ResizeObserver(() => set(percent));
    for (const element of [grip, original, replay]) watch.observe(element);
  }
  set(Number(box.dataset.split || 50));
}

function formatTime(t) {
  const sec = Math.floor(t||0);
  return Math.floor(sec/60)+':'+String(sec%60).padStart(2,'0');
}

const players = [];
let theater = null;
function refreshPlayers() { for (const player of players) player.sync(); }
function prepare(box) {
  const movie = $('video', box);
  const play = $('.toggle', box), audio = $('.audio', box);
  const expand = $('.expand', box), progress = $('.progress', box);
  const position = $('.position', box), duration = $('.duration', box);
  const caption = $('.caption span',box);
  const label = box.dataset.label;
  let visible = false, stopped = false, manual = false, scrubbing = false, timer = 0;
  movie.controls = false;
  movie.muted = true;
  if (!audio) compare(box,movie);
  function sync() {
    const enlarged = document.fullscreenElement || theater;
    const focused = enlarged ? enlarged === box : visible;
    if (permissions?.open || document.hidden || !focused || stopped || (reduceMotion.matches && !manual)) {
      movie.pause();
    } else if (movie.paused) {
      movie.play().catch(state);
    }
  }
  function toggle() {
    if (movie.paused) {
      stopped = false;
      manual = true;
      movie.play().catch(state);
    } else {
      stopped = true;
      movie.pause();
    }
  }
  function update() {
    const total = Number.isFinite(movie.duration) ? movie.duration : +progress.max;
    const t = scrubbing ? +progress.value : movie.currentTime;
    if (!scrubbing) progress.value = t;
    progress.style.setProperty('--done',100*t/total+'%');
    progress.setAttribute('aria-valuetext', formatTime(t)+' of '+formatTime(Math.round(total)));
    position.textContent = formatTime(t);
    if (caption) {
      const line = t === 0 && movie.paused ? captions[0][2]
        : captions.find(([start,end]) => t>=start && t<end)?.[2] || '';
      if (line !== caption.innerHTML) caption.innerHTML = line;
    }
  }
  function state() {
    box.classList.toggle('playing',!movie.paused);
    play.setAttribute('aria-label',(movie.paused ? 'Play ' : 'Pause ')+label);
    clearInterval(timer);
    if (!movie.paused) timer = setInterval(update,85);
    update();
  }
  progress.setAttribute('aria-label',label+' video time');
  progress.addEventListener('pointerdown',()=>{scrubbing=true;});
  progress.addEventListener('lostpointercapture',()=>{scrubbing=false;});
  progress.addEventListener('pointercancel',()=>{scrubbing=false;});
  function seek() {
    const t = Math.min(+progress.value,+progress.max-.035);
    if (!movie.readyState && movie.preload === 'none') {
      movie.preload = 'auto';
      movie.load();
    }
    movie.currentTime = t;
    update();
  }
  progress.addEventListener('input', seek);
  progress.addEventListener('change',()=>{scrubbing=false;seek();});
  movie.addEventListener('loadedmetadata', () => {
    progress.max = movie.duration;
    duration.textContent = formatTime(Math.round(movie.duration));
    update();
  });
  for (const ev of ['play','playing','pause','ended']) movie.addEventListener(ev,state);
  for (const ev of ['timeupdate','seeked']) movie.addEventListener(ev,update);
  play.addEventListener('click',toggle);
  if (audio) {
    movie.addEventListener('click',toggle);
    audio.addEventListener('click',()=>{
      movie.muted = !movie.muted;
      if (!movie.muted && movie.paused) toggle();
    });
    movie.addEventListener('volumechange',()=>{
      box.classList.toggle('audible',!movie.muted);
      audio.setAttribute('aria-label',movie.muted ? 'Unmute narration' : 'Mute narration');
    });
  }
  function resized() {
    const large = document.fullscreenElement === box || theater === box;
    box.classList.toggle('large',large);
    expand.setAttribute('aria-label',(large ? 'Exit full screen' : 'Enter full screen')+' for '+label);
    sync();
  }
  expand.addEventListener('click',async()=>{
    if (theater) { exitTheater(); return; }
    if (document.fullscreenElement) { await document.exitFullscreen(); return; }
    try {
      if (box.requestFullscreen && document.fullscreenEnabled) {
        await box.requestFullscreen();
        return;
      }
    } catch {}
    theater = box;
    box.classList.add('theater');
    document.body.classList.add('expanded');
    resized();
    refreshPlayers();
  });
  document.addEventListener('fullscreenchange',resized);
  reduceMotion.addEventListener('change',()=>{manual=false;sync();});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(entries=>{
      const entry = entries[entries.length-1];
      visible = entry.isIntersecting && entry.intersectionRatio >= .22;
      sync();
    }, {threshold:[0,.22]}).observe(box);
  } else { visible=true; sync(); }
  state();
  players.push({box,sync,resized});
}
function exitTheater() {
  if (!theater) return;
  const box = theater;
  theater = null;
  document.body.classList.remove('expanded');
  box.classList.remove('theater');
  for (const player of players) player.resized();
  $('.expand',box).focus({preventScroll:true});
}
document.addEventListener('keydown',e=>{if(e.key==='Escape')exitTheater();});
document.addEventListener('visibilitychange',refreshPlayers);
document.querySelectorAll('.player').forEach(prepare);

const field = $('#field');
const portrait = matchMedia('(max-width: 690px)');
function fieldPath() {
  return portrait.matches ? 'field-mobile' : 'field';
}
function selectField() {
  const name = fieldPath();
  const video = 'assets/videos/' + name + '.mp4';
  field.poster = 'assets/images/' + name + (reduceMotion.matches ? '-still.jpg' : '.jpg');
  if (field.getAttribute('src') !== video) {
    field.src = video;
  }
}
let fieldVisible = true;
function runField() {
  if (permissions?.open || reduceMotion.matches || !fieldVisible || document.hidden) {
    field.pause();
    return;
  }
  field.muted = true;
  field.play().catch(() => {
    if (field.paused && fieldVisible && !document.hidden) {
      field.poster = 'assets/images/' + fieldPath() + '-still.jpg';
      field.load();
    }
  });
}
reduceMotion.addEventListener('change', () => {
  selectField();
  if (reduceMotion.matches) field.load();
  runField();
});
document.addEventListener('visibilitychange',runField);
if ('IntersectionObserver' in window) {
  new IntersectionObserver(entries => {
    fieldVisible = entries[entries.length-1].isIntersecting;
    runField();
  }).observe(field);
}
portrait.addEventListener('change', () => { selectField(); runField(); });
selectField();
runField();

if (permissions) {
  for (const author of document.querySelectorAll('.contacts a')) {
    const link = author.cloneNode(true);
    link.href += '?subject=' + encodeURIComponent('Hidden Anatomy – permission request');
    link.insertAdjacentHTML('afterbegin', '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><rect x="2" y="4.5" width="20" height="15" rx="2.5"/><path d="m3 6 9 7 9-7"/></svg>');
    $('.recipients', permissions).append(link);
  }
  $('.copyright button').addEventListener('click', () => {
    permissions.showModal();
    permissions.scrollTop = 0;
    refreshPlayers();
    runField();
  });
  permissions.addEventListener('close', () => {
    refreshPlayers();
    runField();
  });
  permissions.addEventListener('click', event => {
    if (event.target === permissions) permissions.close();
  });
}
