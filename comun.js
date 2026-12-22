// Funciones que usan tanto el tablero (index.html) como el explorador de
// Matrices (matrices.js). Viven aparte para que las dos páginas lean las
// mismas: si cambia el formato de un número, cambia en los dos lados.

const toNum = v => { const n = parseInt(String(v||'').replace(/[^0-9.-]/g,''),10); return isNaN(n)?0:Math.abs(n); };
const fmt   = n => Number(n).toLocaleString('es-MX');
const fmtS  = n => n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e3?(n/1e3).toFixed(1)+'k':String(n);
const trunc = (s,n) => s.length>n?s.slice(0,n-1)+'…':s;
