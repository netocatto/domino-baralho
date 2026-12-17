// Regras do dominó de baralho. Carta = número: baralho*52 + naipe*13 + (valor-1). Naipes: 0 paus, 1 espadas, 2 copas, 3 ouros.
(function (G) {
  var R = {}, V = ['A', '2', '3', '4', '5', '6', '7', '8', '9', '10', 'J', 'Q', 'K'], N = ['Paus', 'Espadas', 'Copas', 'Ouros'];
  R.naipe = function (c) { return Math.floor(c % 52 / 13); }; R.valor = function (c) { return c % 13 + 1; }; R.V = V;
  R.nome = function (c) { return V[c % 13] + ' de ' + N[R.naipe(c)]; };
  R.ordena = function (m) { return m.slice().sort(function (a, b) { return a % 52 - b % 52 || a - b; }); };
  // mesa[naipe] = fileiras { a: menor, b: maior } abertas por um 7. Com dois baralhos, cada naipe pode ter duas
  R.fila = function (P, c) { var v = R.valor(c); return P.mesa[R.naipe(c)].filter(function (f) { return v < 7 ? f.a === v + 1 : f.b === v - 1; })[0]; };
  R.serve = function (P, c) { return R.valor(c) === 7 || !!R.fila(P, c); };
  R.pode = function (P, uid) { return (P.maos[uid] || []).filter(function (c) { return R.serve(P, c); }); };
  R.da_vez = function (P) { return P.ordem[P.vez]; };
  R.nova = function (uids, rnd) {
    rnd = rnd || Math.random; var dk = uids.length > 6 ? 2 : 1, m = [], i, j, t; for (i = 0; i < dk * 52; i++) m.push(i);
    for (i = m.length - 1; i > 0; i--) { j = Math.floor(rnd() * (i + 1)); t = m[i]; m[i] = m[j]; m[j] = t; }
    var P = { dk: dk, maos: {}, ordem: uids.slice(), n: 1, mesa: [[], [], [], []], comprou: false, nova: null, ult: null, fim: null }; uids.forEach(function (u) { P.maos[u] = m.splice(0, 7); }); P.monte = m;
    var com = uids.filter(function (u) { return R.pode(P, u).length; });
    // ninguém tem um 7: garante pelo menos um nas 3 primeiras rodadas de compra (o monte sai pelo fim), em lugar sorteado
    if (!com.length) { var topo = Math.min(m.length, uids.length * 3), ini = m.length - topo, sete = function (c) { return R.valor(c) === 7; }; if (!m.slice(ini).some(sete)) { var l7 = m.map(function (c, k) { return k; }).filter(function (k) { return sete(m[k]); }); i = l7[Math.floor(rnd() * l7.length)]; j = ini + Math.floor(rnd() * topo); t = m[i]; m[i] = m[j]; m[j] = t; } }
    var l = com.length ? com : uids; P.vez = uids.indexOf(l[Math.floor(rnd() * l.length)]); P.ult = { t: com.length ? 'comeca' : 'sorteio', u: R.da_vez(P) }; return P;
  };
  function passa(P) { P.vez = (P.vez + 1) % P.ordem.length; P.comprou = false; P.n++; if (P.nova && P.nova.u === R.da_vez(P)) P.nova = null; }
  R.joga = function (P, uid, c) {
    var m = P.maos[uid], i = m ? m.indexOf(c) : -1, v = R.valor(c); if (P.fim || uid !== R.da_vez(P) || i < 0 || !R.serve(P, c)) return false;
    if (v === 7) P.mesa[R.naipe(c)].push({ a: 7, b: 7 }); else { var f = R.fila(P, c); if (v < 7) f.a = v; else f.b = v; }
    m.splice(i, 1); P.nova = null; P.ult = { t: P.comprou ? 'comprou_jogou' : 'jogou', u: uid, c: c }; if (!m.length) { P.fim = uid; P.n++; } else passa(P); return true;
  };
  // só compra (uma carta) quem não tem o que jogar. Se a carta não servir, a vez passa sozinha
  R.compra = function (P, uid) {
    if (P.fim || uid !== R.da_vez(P) || P.comprou || !P.monte.length || R.pode(P, uid).length) return false;
    var c = P.monte.pop(); P.maos[uid].push(c); P.ult = { t: 'comprou', u: uid }; var s = R.serve(P, c); if (s) { P.comprou = true; P.n++; } else { P.ult.t = 'comprou_passou'; passa(P); } P.nova = { u: uid, c: c, s: s }; return true;
  };
  R.passa = function (P, uid) { if (P.fim || uid !== R.da_vez(P) || P.monte.length || R.pode(P, uid).length) return false; P.ult = { t: 'passou', u: uid }; passa(P); return true; };
  R.sozinho = function (P) { var u = R.da_vez(P), p = R.pode(P, u); return p.length ? R.joga(P, u, p[Math.floor(Math.random() * p.length)]) : R.compra(P, u) || R.passa(P, u); };
  G.DOMINO = R;
})(typeof window === 'undefined' ? globalThis : window);
