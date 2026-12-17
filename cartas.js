// desenho dos naipes e dos rostos, igual na TV e no celular
(function (G) {
  var P = ['<circle cx="12" cy="7" r="5"/><circle cx="6.500" cy="14" r="5"/><circle cx="17.500" cy="14" r="5"/><path d="M11 10h2l2 12H9Z"/>', '<path d="M12 1.500C5 8 2 11 2 15a5 5 0 0 0 8.800 3.200L9 22h6l-1.800-3.800A5 5 0 0 0 22 15c0-4-3-7-10-13.500Z"/>', '<path d="M12 21.500C5 15.500 1.800 12 1.800 8A5.200 5.200 0 0 1 12 6a5.200 5.200 0 0 1 10.200 2c0 4-3.200 7.500-10.200 13.500Z"/>', '<path d="M12 1.500 20 12l-8 10.500L4 12Z"/>'];
  G.naipe = function (n) { return '<svg class="np" viewBox="0 0 24 24" aria-hidden="true" fill="currentColor">' + P[n] + '</svg>'; };
  G.rosto = function (b) { var i = ELENCO.map(function (x) { return x[0]; }).indexOf(b); return '<i class="rosto" style="background-position:' + (i * 100 / 17).toFixed(3) + '% 0"></i>'; };
  G.esc = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); };
})(window);
