const marks = {
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  map:'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2Zm6-2v16m6-14v16',
  home:'M3 10.2 12 3l9 7.2V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z',
  practice:'M4 7h13a2 2 0 0 1 2 2v11a1 1 0 0 1-1 1H4a2 2 0 0 1-2-2V9a2 2 0 0 1 2-2ZM6 3h14a2 2 0 0 1 2 2v11M7 14h7m-3.5-3.5v7',
  explore:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM16.6 7.4l-2.7 6.5-6.5 2.7 2.7-6.5Z',
  progress:'M4 20v-5m8 5V9m8 11V4',
  voice:'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
  arrow:'M4 12h16m-7-7 7 7-7 7', back:'M20 12H4m7-7-7 7 7 7',
  right:'m9 6 6 6-6 6', down:'m6 9 6 6 6-6',
  clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
  pin:'M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  play:'M6 4v16l14-8Z', close:'m6 6 12 12M6 18 18 6',
  plan:'M3 7h3m5 0h10M3 17h10m5 0h3M11 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Zm7 10a2.5 2.5 0 1 1-5 0 2.5 2.5 0 1 1 5 0Z',
  check:'m4 12 5 5L20 6', bookmark:'M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z',
  review:'M3 11a9 9 0 1 1 1.5 6M3 4v7h7M12 7v5l3 2',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5Q17 3 12 6v14',
  listen:'M3 15v-3a9 9 0 0 1 18 0v3M3 14h4v7H5a2 2 0 0 1-2-2zm18 0h-4v7h2a2 2 0 0 0 2-2z',
  speak:'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0ZM5 11v1a7 7 0 0 0 14 0v-1M12 19v3',
  write:'M3 21l1-5L17 3a3 3 0 0 1 4 4L8 20Zm12-16 4 4',
  star:'m12 2 2.2 7.8L22 12l-7.8 2.2L12 22l-2.2-7.8L2 12l7.8-2.2Z'
};
function icon(name, filled=false) {
  return `<svg class="mi" viewBox="0 0 24 24" fill="${filled?'currentColor':'none'}" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${marks[name]}"/></svg>`;
}
const brand = `<svg class="logo-mark" viewBox="0 0 48 48" aria-hidden="true">
  <g fill="#e65b2e"><path d="M24 1q10 10 0 21Q14 11 24 1M4 9q15 0 17 15Q6 23 4 9M44 9Q29 9 27 24q15-1 17-15"/>
  <path d="M1 24q13-3 21 5Q10 35 1 24m46 0q-13-3-21 5 12 6 21-5"/></g>
  <path d="M24 24v21M12 41l12-10 12 10M7 36l6-1m28 1-6-1" stroke="#14483a" stroke-width="3.8" stroke-linecap="round" fill="none"/></svg>`;
const kenya = `<svg class="flag" viewBox="0 0 48 32" aria-hidden="true">
  <path d="M0 0h48v32H0z" fill="white"/><path d="M0 0h48v9H0z" fill="#171714"/><path d="M0 11h48v10H0z" fill="#b71c20"/><path d="M0 23h48v9H0z" fill="#106032"/>
  <path stroke="#fff" stroke-width="1.4" d="M18 27 30 5M18 5l12 22"/><path fill="#191611" d="M24 4q-10 12 0 24 10-12 0-24"/><path fill="#b71c20" stroke="#fff" stroke-width=".7" d="M24 5q-6 11 0 22 6-11 0-22"/><path stroke="#fff" d="M24 6v20"/></svg>`;
const tanzania = `<svg class="flag" viewBox="0 0 48 32" aria-hidden="true">
  <path fill="#1eb53a" d="M0 0H48L0 32Z"/><path fill="#00a3dd" d="M0 32 48 0V32Z"/>
  <path stroke="#fcd116" stroke-width="12" d="M-3 34 51-2"/><path stroke="#111" stroke-width="8" d="M-3 34 51-2"/></svg>`;
const illustrations = {
  listen:`<path d="M12 39V28a20 20 0 0 1 40 0v11" stroke-width="5"/>
    <path d="M8 34c0-6 6-9 11-9h3q2 0 2 4v19q0 4-4 4C10 52 8 46 8 40Zm48 0c0-6-6-9-11-9h-3q-2 0-2 4v19q0 4 4 4c10 0 12-6 12-12Z" fill="currentColor"/>
    <path d="M19 30v16m26-16v16" stroke="var(--tint)" stroke-width="2.7"/><path d="m6 22-4-2m55 2 4-2M9 15l-3-4m49 4 3-4"/>`,
  speak:`<path d="M25 32h20a13 13 0 0 1 12 13l2 10-11-4H33q-9 0-10-10Z" fill="var(--light)"/>
    <path d="M5 26q0-16 20-16t20 16q0 15-21 15h-5L7 47l2-12q-4-4-4-9Z" fill="currentColor"/>
    <path d="M15 26h.1m9 0h.1m9 0h.1" stroke="var(--tint)" stroke-width="4.5"/><path d="m47 12 3-5m2 11 6-3"/>`,
  read:`<path d="M4 15h56v34q-15-2-28 4-13-6-28-4Z" fill="currentColor"/>
    <path d="M32 18q-9-7-23-7v32q13 0 23 7 10-7 23-7V11q-14 0-23 7v32" fill="var(--light)"/>
    <path d="M15 21q6 1 11 4m-11 4q6 1 11 4m12-8q5-3 11-4m-11 12q5-3 11-4" stroke-width="2.6"/>`,
  write:`<g transform="rotate(40 32 32)"><path d="M24 14V8q0-4 4-4h8q4 0 4 4v6" fill="var(--light)"/><path fill="currentColor" d="M24 15h16v29l-8 15-8-15Z"/>
    <path d="m25 44 7 13 7-13h-14" fill="var(--light)"/><path d="M30 19v20" stroke="var(--tint)" stroke-width="2.8"/></g><path d="M30 54h25M9 32l-4-2m9-5-3-5"/>`
};
const skillArt = k => `<svg class="skill-art" aria-hidden="true" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round">${illustrations[k]}</svg>`;
