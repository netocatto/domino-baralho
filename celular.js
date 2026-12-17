(function () {
  var $ = function (i) { return document.getElementById(i); }, app = $('app'), par = new URLSearchParams(location.search), cod = String(par.get('sala') || '').toUpperCase(), aba = par.has('aba') ? '&aba=1' : '', v = null, esc1 = -1, enviou = -1, tela = '', era = false, troca = false, R = DOMINO, b;
  if (!/^C[A-Z0-9]{4}$/.test(cod)) { location.replace('../entrar/'); return; }
  function le(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  b = le('dm_b') || ELENCO[Math.floor(Math.random() * ELENCO.length)][0];
  var C = Rede.Celular({ view: function (x) { v = x; if (troca && v.e !== 'jogo') return; troca = false; b = v.b; mostra(); }, rede: function (t) { if ($('rede')) $('rede').textContent = t; }, fora: function (t) { entrada(t); } });
  C.banco().then(function (db) { Sessao.segue(db, cod); }, function () { });
  function acorda() { try { if (navigator.wakeLock) navigator.wakeLock.request('screen').catch(function () { }); } catch (e) { } } document.addEventListener('visibilitychange', function () { if (!document.hidden) acorda(); });

  function entrada(erro) {
    tela = ''; app.innerHTML = '<div><form id="f"><h1>Dominó de baralho</h1><label for="nome">Seu nome</label><input id="nome" maxlength="14" autocomplete="off" value="' + esc(Sessao.nome()) + '"><label>Seu boneco</label><div class="bon">' + ELENCO.map(function (e) { return '<button type="button" data-b="' + e[0] + '" aria-label="' + e[1] + '" aria-pressed="' + (e[0] === b) + '">' + rosto(e[0]) + '</button>'; }).join('') + '</div><div id="pe"><p class="erro" id="er" role="status">' + esc(erro || '') + '</p><button class="vai">Entrar</button></div></form></div>';
    $('f').onclick = function (e) { var x = e.target.closest('[data-b]'); if (!x) return; b = x.dataset.b; [].forEach.call(document.querySelectorAll('[data-b]'), function (y) { y.setAttribute('aria-pressed', y === x); }); };
    $('f').onsubmit = function (e) {
      e.preventDefault(); var n = Sessao.limpaNome($('nome').value), bt = document.querySelector('.vai'); if (!n) { $('er').textContent = 'Digite seu nome.'; return $('nome').focus(); } Sessao.nome(n); try { localStorage.setItem('dm_b', b); } catch (x) { } bt.disabled = true; $('er').textContent = ''; acorda(); troca = false;
      C.entra(cod, b, n).then(function () { Sessao.lembra(cod); }, function (x) { if ($('er')) { $('er').textContent = x.message; bt.disabled = false; } });
    };
  }
  function cr(c, at) { return '<button class="cr' + (R.naipe(c) > 1 ? ' v' : '') + '" data-c="' + c + '" aria-label="' + R.nome(c) + '" ' + at + '>' + R.V[c % 13] + naipe(R.naipe(c)) + '</button>'; }
  function mostra() {
    var h, rede = '<p id="rede" role="status">' + esc($('rede') ? $('rede').textContent : '') + '</p>', q;
    if (v.e === 'jogo' && v.joga) {
      var pod = v.pod || [], vz = v.minha && enviou !== v.n; if (pod.indexOf(esc1) < 0) esc1 = pod.length === 1 ? pod[0] : -1;
      var t = v.minha ? 'Sua vez!' : 'Vez de ' + v.vez, s = v.msg; if (v.nova) s = 'Você comprou ' + R.nome(v.nova[0]) + (v.nova[1] ? '. Ela serve: jogue!' : '. Não serve agora, e a vez passou.'); else if (v.minha) s = pod.length ? 'Escolha uma carta marcada de verde.' : v.mt ? 'Nenhuma carta sua serve. Compre uma.' : 'Nenhuma carta sua serve e o monte acabou.';
      h = '<div class="' + (v.minha ? 'vz' : '') + '"><div id="topo" class="' + (v.minha ? 'vez' : '') + '" role="status"><b>' + esc(t) + '</b>' + esc(s || '') + '</div>' + rede + [0, 1, 2, 3].map(function (n) { var l = v.mao.filter(function (c) { return R.naipe(c) === n; }); return l.length ? '<div class="nai">' + l.map(function (c) { var p = pod.indexOf(c) >= 0; return cr(c, v.minha ? (p ? 'aria-pressed="' + (c === esc1) + '"' : 'disabled') : 'disabled'); }).join('') + '</div>' : ''; }).join('') +
        (v.lento ? '<button class="leve" data-a="porele">Jogar por ' + esc(v.vez) + '</button>' : '') + (v.adm ? '<button class="leve" data-a="som">' + (v.som ? 'Desligar a música' : 'Ligar a música') + '</button>' + '<button class="leve" data-a="para">Parar a partida</button>' : '') +
        (v.minha ? '<div id="pe"><button class="vai" data-a="' + (pod.length ? 'joga' : v.mt ? 'compra' : 'passa') + '"' + (vz && (!pod.length || esc1 >= 0) ? '' : ' disabled') + '>' + (pod.length ? (esc1 >= 0 ? 'Jogar ' + R.V[esc1 % 13] + naipe(R.naipe(esc1)) : 'Escolha uma carta') : v.mt ? 'Comprar uma carta' : 'Passar a vez') + '</button></div>' : '') + '</div>';
      if (v.minha && !era) { try { navigator.vibrate && navigator.vibrate([60, 60, 60]); } catch (e) { } } era = v.minha;
    } else {
      era = false; q = v.e === 'fim'; var jg = v.e === 'jogo';
      h = '<div><div class="eu">' + rosto(v.b) + '</div><h1>' + (q ? (v.eu ? 'Você ganhou!' : esc(v.ganhou) + ' ganhou') : jg ? 'Partida em andamento' : v.adm ? 'Você é o administrador' : 'Você entrou!') + '</h1>' + rede + '<p>' + (jg ? 'Você entra na próxima partida.' : q && !v.eu && v.joga ? 'Sobraram ' + v.resta + (v.resta > 1 ? ' cartas' : ' carta') + ' na sua mão.' : '') + '</p>' +
        (v.adm ? (jg ? '<button class="leve" data-a="para">Parar a partida</button>' : '<p>' + (v.on < 2 ? 'Espere mais uma pessoa entrar.' : v.on + ' pessoas, ' + (v.on > 6 ? 'dois baralhos' : 'um baralho') + ', 7 cartas para cada.') + '</p><button class="vai" data-a="comeca"' + (v.on < 2 ? ' disabled' : '') + '>' + (q ? 'Jogar de novo' : 'Começar') + '</button>') + (jg ? '' : '<button class="leve" data-a="troca">Trocar nome ou boneco</button>') + '<button class="leve" data-a="som">' + (v.som ? 'Desligar a música' : 'Ligar a música') + '</button>' + '<button class="leve" data-a="menu">Voltar ao menu na TV</button>' : jg ? '' : '<p>' + esc(v.quem) + ' começa a partida.</p><button class="leve" data-a="troca">Trocar nome ou boneco</button>') + '</div>';
    }
    if (h !== tela) { var y = scrollY; tela = h; app.innerHTML = h; scrollTo(0, y); }
  }
  app.addEventListener('click', function (e) {
    var c = e.target.closest('[data-c]'), a = e.target.closest('[data-a]'); if (c && !c.disabled) { esc1 = +c.dataset.c; return mostra(); } if (!a || a.disabled) return; a = a.dataset.a; if (a === 'troca') { troca = true; return entrada(); }
    if (a === 'para' && !confirm('Parar esta partida?')) return; if (a === 'joga' || a === 'compra' || a === 'passa') { enviou = v.n; var n = v.n; setTimeout(function () { if (enviou === n) { enviou = -1; if (v.n === n) mostra(); } }, 4000); }
    C.pede({ a: a, n: v.n, c: esc1 }); mostra();
  });
  entrada(); if (Sessao.conhece(cod)) document.querySelector('.vai').click();
})();
