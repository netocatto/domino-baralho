(function () {
  var R = DOMINO, $ = function (i) { return document.getElementById(i); }, MAX = 10, AUSENTE = 15000, LENTO = 30000;
  var E = { et: 'sala', js: [], P: null, em: 0 }, desde = Date.now(), some = {}, saindo = false, T;       // E é tudo o que precisa sobreviver a um recarregar da TV. js = { u, b, nm, w vitórias, on, joga }
  function guarda() { E.em = Date.now(); E.cod = T.cod; try { sessionStorage.setItem('dm_tv', JSON.stringify(E)); } catch (e) { } }
  function acha(u) { return E.js.filter(function (j) { return j.u === u; })[0]; }
  function nome(u) { var j = acha(u); return j ? j.nm : '?'; }
  function adm() { return E.js.filter(function (j) { return j.on; })[0] || E.js[0]; }
  function ativos() { return E.js.filter(function (j) { return j.on; }); }
  function frase() {
    var u = E.P && E.P.ult; if (!u || E.et !== 'jogo') return ''; var n = nome(u.u);
    return { comeca: n + ' tem um 7 e começa', sorteio: 'Ninguém tem um 7. No sorteio, ' + n + ' começa comprando', jogou: n + ' jogou ' + (u.c >= 0 ? R.nome(u.c) : ''), comprou_jogou: n + ' comprou e jogou ' + (u.c >= 0 ? R.nome(u.c) : ''), comprou: n + ' comprou e a carta serve', comprou_passou: n + ' comprou e passou a vez', passou: n + ' passou a vez' }[u.t];
  }
  function lento() { return E.et === 'jogo' && Date.now() - desde > LENTO; }
  function visao(j) {
    var P = E.P, a = adm() === j, v = { req: j.req, e: E.et, adm: a, on: ativos().length, quem: adm() ? adm().nm : '', b: j.b, som: MUS.on ? 1 : 0 };
    if (E.et === 'sala' || !P) return v; v.joga = j.joga; v.vez = nome(R.da_vez(P)); v.msg = frase(); v.mt = P.monte.length; v.n = P.n;
    if (E.et === 'fim') { v.ganhou = nome(P.fim); v.eu = P.fim === j.u; v.resta = (P.maos[j.u] || []).length; return v; }
    if (a && lento()) v.lento = 1; if (!j.joga) return v; v.mao = R.ordena(P.maos[j.u]); v.minha = R.da_vez(P) === j.u; if (v.minha) { v.pod = R.pode(P, j.u); v.cp = P.comprou; } if (P.nova && P.nova.u === j.u) v.nova = [P.nova.c, P.nova.s ? 1 : 0]; return v;
  }
  function manda() { E.js.forEach(function (j) { if (j.on) T.envia(j.u, visao(j)); }); }
  var antes = 0; function mudou() { if (E.P && E.P.n !== antes) { antes = E.P.n; desde = Date.now(); } if (E.P && E.P.fim && E.et === 'jogo') { E.et = 'fim'; acha(E.P.fim).w++; } guarda(); desenha(); manda(); }

  function entra(u, b) {
    var j = acha(u), nm = Sessao.limpaNome(b.nm) || 'Jogador', oc = E.js.filter(function (x) { return x.u !== u; }), erro = '';
    if (!j && E.js.length >= MAX) erro = 'A sala já tem ' + MAX + ' pessoas.'; else if (oc.some(function (x) { return x.nm.toLowerCase() === nm.toLowerCase(); })) erro = 'Já tem alguém com o nome ' + nm + '. Escolha outro.';
    if (erro) return T.envia(u, { req: b.req, erro: erro }, true);
    var livre = function (x) { return !oc.some(function (o) { return o.b === x; }); }, bo = ELENCO.map(function (x) { return x[0]; }); if (!livre(b.b) || bo.indexOf(b.b) < 0) b.b = bo.filter(livre)[0];       // boneco repetido: ganha outro
    if (!j) { j = { u: u, w: 0, joga: false }; E.js.push(j); } j.b = b.b; j.nm = nm; j.req = b.req; j.on = true; clearTimeout(some[u]); Sessao.ordem(u); if (E.et !== 'jogo') E.js.sort(function (a, c) { return Sessao.ordem(a.u) - Sessao.ordem(c.u); }); mudou();
  }
  function sala() { E.js = ativos(); E.js.forEach(function (j) { j.joga = false; }); E.et = 'sala'; E.P = null; }
  function comeca() { E.js = ativos(); if (E.js.length < 2) return; E.js.forEach(function (j) { j.joga = true; }); E.P = R.nova(E.js.map(function (j) { return j.u; })); E.et = 'jogo'; antes = 0; }
  function menu() { if (saindo) return; saindo = true; try { sessionStorage.removeItem('dm_tv'); } catch (e) { } T.fecha().then(function () { location.href = '../'; }); }
  function msg(u, b) {
    if (b.a === 'entra') return entra(u, b); var j = acha(u), P = E.P, a = j && adm() === j, vale = P && E.et === 'jogo' && b.n === P.n; if (!j) return;       // n = número da jogada: toque repetido ou atrasado não vale
    if (b.a === 'joga' && vale) R.joga(P, u, b.c); else if (b.a === 'compra' && vale) R.compra(P, u); else if (b.a === 'passa' && vale) R.passa(P, u); else if (b.a === 'porele' && vale && a && lento()) R.sozinho(P);
    else if (b.a === 'comeca' && a && E.et !== 'jogo') comeca(); else if (b.a === 'para' && a) sala(); else if (b.a === 'som' && a) MUS.troca(!MUS.on); else if (b.a === 'menu' && a) return menu(); else return; mudou();
  }
  // quem some da sala de espera sai da lista; no meio da partida as cartas dele ficam guardadas e a TV joga por ele até voltar
  function presenca(u, sim) { var j = acha(u); if (!j) return; clearTimeout(some[u]); if (!sim) some[u] = setTimeout(function () { j.on = false; if (E.et !== 'jogo') E.js = ativos(); mudou(); }, 4000); }
  setInterval(function () { if (!T.cod) return; if (E.et === 'jogo') { var j = acha(R.da_vez(E.P)); if (j && !j.on && Date.now() - desde > AUSENTE && ativos().length) { R.sozinho(E.P); return mudou(); } if (lento()) manda(); } }, 1000);

  function carta(c, x, y, cls, z) { return '<div class="carta ' + cls + (R.naipe(c) > 1 ? ' v' : '') + '" style="left:' + x + 'rem;top:' + y.toFixed(2) + 'rem;z-index:' + z + '"><span>' + R.V[c % 13] + naipe(R.naipe(c)) + '</span>' + (cls.indexOf('sete') < 0 ? naipe(R.naipe(c)) : '') + '</div>'; }
  function mesa() {
    var P = E.P, dk = P ? P.dk : 1, L = 75, w = L / (4 * dk), S = 3.1, meio = 28.1, h = '', u = P && P.ult && P.ult.c >= 0 ? P.ult.c % 52 : -1, n, k, v;
    for (n = 0; n < 4; n++) for (k = 0; k < dk; k++) {
      var x = w * (n * dk + k + .5), f = P && P.mesa[n][k], q = function (v) { return n * 13 + v - 1 === u && (v === 7 ? k === P.mesa[n].length - 1 : true) ? ' agora' : ''; };
      if (!f) { h += '<div class="vaga" style="left:' + x + 'rem;top:' + (meio - 3.1) + 'rem;width:8.4rem;height:6.2rem">7' + naipe(n) + '</div>'; continue; }
      h += carta(n * 13 + 6, x, meio - 3.1, 'sete' + q(7), 1);
      for (v = 8; v <= f.b; v++) h += carta(n * 13 + v - 1, x, meio - 3.1 - 8 - S * (v - 8), 'cima' + (v === f.b ? q(v) : ''), v);
      for (v = 6; v >= f.a; v--) h += carta(n * 13 + v - 1, x, meio + 3.1 - .4 + S * (6 - v), 'baixo' + (v === f.a ? q(v) : ''), 20 - v);
    }
    return h;
  }
  // música: o trecho que repete começa em 0,5 s. Alguns navegadores só liberam o som depois de um toque ou tecla
  var MUS = (function () {
    var D = 55.384615, AC = window.AudioContext || window.webkitAudioContext, ac, g, tem = false, M = { on: true }; try { M.on = localStorage.getItem('dm_musica') !== '0'; } catch (e) { } if (!AC) { M.troca = function () { }; return M; } ac = new AC(); g = ac.createGain(); g.gain.value = .32; g.connect(ac.destination);
    function pega() { if (tem) return; tem = true; var x = new XMLHttpRequest(); x.open('GET', 'som/choro.mp3?v=1'); x.responseType = 'arraybuffer'; x.onerror = function () { tem = false; }; x.onload = function () { if (x.status !== 200) return x.onerror(); ac.decodeAudioData(x.response, function (b) { var s = ac.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = .5; s.loopEnd = .5 + D; s.connect(g); s.start(0, .5); M.toca = true; }, x.onerror); }; x.send(); }
    function liga() { if (!M.on || document.hidden) return; pega(); if (ac.state !== 'running') ac.resume(); }
    M.troca = function (v) { M.on = v; try { localStorage.setItem('dm_musica', v ? '1' : '0'); } catch (e) { } if (v) liga(); else ac.suspend(); };
    ['keydown', 'pointerup', 'click'].forEach(function (t) { addEventListener(t, liga); }); document.addEventListener('visibilitychange', function () { if (document.hidden) ac.suspend(); else liga(); }); addEventListener('pagehide', function () { ac.suspend(); }); M.estado = function () { return ac.state; }; liga(); return M;
  })();
  var ult = ''; function desenha() {
    var P = E.P, jogo = E.et === 'jogo', a = adm(), m = mesa(); if (m !== ult) { ult = m; $('mesa').innerHTML = m; }
    $('lado').hidden = !jogo; $('msg').textContent = jogo ? frase() : ''; $('entra').hidden = jogo; $('menu').hidden = jogo;
    if (jogo) {
      $('monte').innerHTML = '<i class="' + (P.monte.length ? '' : 'vazio') + '"></i><span><b>' + P.monte.length + '</b>' + (P.monte.length === 1 ? 'carta' : 'cartas') + ' no monte</span>';
      $('gente').innerHTML = P.ordem.map(function (u, i) { var j = acha(u); return '<li class="' + (i === P.vez ? 'vez' : '') + (j.on ? '' : ' fora') + '">' + rosto(j.b) + '<span class="nm">' + esc(j.nm) + '</span><span class="q">' + P.maos[u].length + '</span></li>'; }).join(''); return;
    }
    var fim = E.et === 'fim', l = fim ? P.ordem.map(acha).filter(Boolean).sort(function (x, y) { return P.maos[x.u].length - P.maos[y.u].length; }) : E.js;
    $('tit').textContent = fim ? nome(P.fim) + ' ganhou!' : 'Dominó de baralho';
    $('txt').textContent = fim ? (a ? a.nm + ' escolhe no celular se tem outra partida.' : '') : !E.js.length ? 'Aponte a câmera do celular para o código. Cada um vê as suas cartas no próprio celular.' : E.js.length < 2 ? 'Falta pelo menos mais uma pessoa.' : a.nm + ' começa a partida pelo celular.';
    $('turma').innerHTML = l.map(function (j, i) { var q = fim ? P.maos[j.u].length : 0; return '<div class="' + (fim && !i ? 'um' : '') + '">' + rosto(j.b) + '<span>' + esc(j.nm) + (fim ? ' <small>' + (q ? q + (q > 1 ? ' cartas' : ' carta') : 'bateu') + '</small>' : j.w ? ' <small>' + j.w + (j.w > 1 ? ' vitórias' : ' vitória') + '</small>' : '') + '</span></div>'; }).join('');
  }
  T = Rede.TV({ msg: msg, presenca: presenca, sala: function (c) {
    var v = null, s = Sessao.curto(c), u = new URL('celular.html?sala=' + c, location.href).href, q = qrcode(0, 'M'); q.addData(u); q.make(); $('qr').innerHTML = $('qr2').innerHTML = q.createSvgTag({ cellSize: 4, margin: 0, scalable: true }); $('cod').textContent = $('cod2').textContent = s; $('url').textContent = 'Ou abra netocatto.github.io/entrar e digite o código';
    try { v = JSON.parse(sessionStorage.getItem('dm_tv')); } catch (e) { } if (v && v.cod === c && Date.now() - v.em < 3600e3) { E = v; E.js.forEach(function (j) { presenca(j.u, false); }); } desde = Date.now(); window.__joinURL = u; desenha();
  } });
  window.__dm = { E: function () { return E; }, T: T, M: MUS }; $('menu').onclick = menu; $('menu').focus(); desenha();
  T.abre().catch(function (e) { $('txt').textContent = 'Não consegui abrir a sala. Confira a internet e recarregue a página.'; console.warn(e); });
})();
