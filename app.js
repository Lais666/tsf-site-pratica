/* Escola Nota10 — site-alvo das aulas de Teste de Software.
   Cada pasta (v1, v2, v3, bugado, antigo, novo) define window.CFG antes de carregar este arquivo.
   Os bugs são PROPOSITAIS e servem para as práticas no DEV CODE. */
(function () {
  const CFG = Object.assign({ versao: "v1", media: "certa", regra: "certa", valida: true, formato: "1casa", senhaVisivel: false, atrasoSalvar: 0, atrasoCalc: 0, atrasoPagina: 0, sobrecarga: false, instavel: false, xss: false, enumeracao: false, semAuth: false, bloqueio: false }, window.CFG || {});
  const USUARIO = "professor", SENHA = "nota10";
  const $ = s => document.querySelector(s);
  const chave = "nota10-alunos-" + CFG.versao;
  const escapa = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function calcularMedia(a, b, c) {
    if (CFG.media === "precedencia") return a + b + c / 3;          // bug: falta parênteses
    if (CFG.media === "dividida") return a / 3 + b / 3 + c / 3;     // divide antes de somar (ponto flutuante)
    return (a + b + c) / 3;
  }
  function formatar(m) {
    if (CFG.formato === "trunca2") return (Math.floor(m * 100) / 100).toFixed(2).replace(".", ",");
    return m.toFixed(1).replace(".", ",");
  }
  function situacao(mNum) {
    if (CFG.regra === "maior") return mNum > 6 ? "Aprovado" : "Reprovado";               // bug: > em vez de >=
    if (CFG.regra === "recuperacao-antes") {                                              // bug de regressão
      if (mNum >= 4) return "Recuperação";
      if (mNum >= 6) return "Aprovado";
      return "Reprovado";
    }
    if (CFG.regra === "recuperacao") {
      if (mNum >= 6) return "Aprovado";
      if (mNum >= 4) return "Recuperação";
      return "Reprovado";
    }
    return mNum >= 6 ? "Aprovado" : "Reprovado";
  }
  function numeroFormatado(m) { return CFG.formato === "trunca2" ? Math.floor(m * 100) / 100 : Math.round(m * 10) / 10; }
  window.Nota10 = { calcularMedia, formatar, situacao, numeroFormatado, CFG };

  function lerNotas() {
    const vals = ["#n1", "#n2", "#n3"].map(id => $(id).value.trim().replace(",", "."));
    if (vals.some(v => v === "")) return { erro: "Preencha as três notas." };
    const nums = vals.map(Number);
    if (nums.some(n => Number.isNaN(n))) return { erro: "As notas precisam ser números." };
    if (CFG.valida && nums.some(n => n < 0 || n > 10)) return { erro: "Nota inválida: use valores de 0 a 10." };
    return { nums };
  }

  /* ---------- carregamento lento da página (Aula 05) ---------- */
  if (CFG.atrasoPagina) {
    const m = document.querySelector("main");
    if (m) {
      m.style.visibility = "hidden";
      const av = document.createElement("p"); av.id = "carregando"; av.className = "sub"; av.style.cssText = "text-align:center;margin:60px 0"; av.textContent = "Carregando…";
      m.before(av);
      setTimeout(() => { av.remove(); m.style.visibility = ""; }, CFG.atrasoPagina);
    }
  }
  const mostraTempo = ms => { const t = $("#tempo"); if (t) t.textContent = `Última operação: ${ms} ms`; };

  /* ---------- página de login ---------- */
  if ($("#form-login")) {
    if (CFG.senhaVisivel) $("#senha").type = "text";                               // bug não funcional: senha visível
    $("#form-login").addEventListener("submit", e => {
      e.preventDefault();
      const u = $("#usuario").value.trim(), s = $("#senha").value;
      const msg = $("#msg-login");
      if (CFG.bloqueio) {
        const ate = +sessionStorage.getItem("nota10-bloqueio") || 0;
        if (Date.now() < ate) { msg.textContent = "Muitas tentativas. Aguarde 30 segundos."; msg.className = "msg erro"; return; }
      }
      if (u === USUARIO && s === SENHA) {
        sessionStorage.removeItem("nota10-erros");
        localStorage.setItem("nota10-logado", "1");
        location.href = "alunos.html";
      } else {
        msg.textContent = CFG.enumeracao ? (u !== USUARIO ? "Usuário não encontrado." : "Senha incorreta.") : "Usuário ou senha inválidos.";
        msg.className = "msg erro";
        if (CFG.bloqueio) {
          const n = (+sessionStorage.getItem("nota10-erros") || 0) + 1; sessionStorage.setItem("nota10-erros", n);
          if (n >= 3) { sessionStorage.setItem("nota10-bloqueio", Date.now() + 30000); sessionStorage.removeItem("nota10-erros"); msg.textContent = "Muitas tentativas. Aguarde 30 segundos."; }
        }
      }
    });
  }

  /* ---------- página de alunos ---------- */
  if ($("#form-aluno")) {
    if (!CFG.semAuth && !localStorage.getItem("nota10-logado")) { location.href = "index.html"; return; }
    const lista = () => JSON.parse(localStorage.getItem(chave) || "[]");
    let tentativas = 0, foraDoAr = false;
    if (CFG.sobrecarga || CFG.instavel) {
      const extra = document.createElement("div"); extra.className = "cartao"; extra.id = "painel-teste";
      extra.innerHTML = '<h2>Ferramentas de teste</h2><p class="sub" id="tempo" data-testid="tempo">Última operação: —</p>' +
        (CFG.sobrecarga ? '<button id="gerar10" type="button" class="sec">Gerar 10 alunos de teste</button>' : '') +
        (CFG.instavel ? '<button id="queda" type="button" class="sec">Simular queda do servidor</button> <span id="conexao" class="msg ok" data-testid="conexao">Conectado</span>' : '');
      $("main").prepend(extra);
      if (CFG.sobrecarga) $("#gerar10").addEventListener("click", () => {
        const al = lista(); for (let i = 0; i < 10; i++) al.push({ nome: "Teste " + (al.length + 1), notas: ["7", "7", "7"], media: "7,0", situacao: "Aprovado" });
        localStorage.setItem(chave, JSON.stringify(al)); desenhar(); $("#msg").textContent = "10 alunos de teste gerados."; $("#msg").className = "msg";
      });
      if (CFG.instavel) $("#queda").addEventListener("click", () => {
        foraDoAr = true; const c = $("#conexao"); c.textContent = "Servidor fora do ar. Reconectando…"; c.className = "msg erro"; c.id = "conexao";
        $("#salvar").disabled = true;
        setTimeout(() => { foraDoAr = false; $("#salvar").disabled = false; c.textContent = "Conexão restabelecida"; c.className = "msg ok"; }, 5000);
      });
    }
    function desenhar() {
      const al = lista();
      $("#lista tbody").innerHTML = al.map((a, i) =>
        `<tr class="aluno" data-testid="aluno-${i + 1}"><td>${CFG.xss ? a.nome : escapa(a.nome)}</td><td>${a.notas.join(" · ")}</td><td class="media">${a.media}</td><td class="situacao">${a.situacao}</td></tr>`).join("");
      $("#total").textContent = al.length + (al.length === 1 ? " aluno" : " alunos");
      $("#vazio").hidden = al.length > 0;
    }
    $("#form-aluno").addEventListener("submit", e => {
      e.preventDefault();
      const msg = $("#msg"), nome = $("#nome").value.trim();
      if (!nome) { msg.textContent = "Informe o nome do aluno."; msg.className = "msg erro"; return; }
      if (CFG.sobrecarga && lista().length >= 40) { msg.textContent = "Erro 503: servidor sobrecarregado. Tente mais tarde."; msg.className = "msg erro"; mostraTempo(0); return; }
      const r = lerNotas();
      if (r.erro) { msg.textContent = r.erro; msg.className = "msg erro"; return; }
      const m = calcularMedia(...r.nums);
      const reg = { nome, notas: r.nums.map(n => String(n).replace(".", ",")), media: formatar(m), situacao: situacao(numeroFormatado(m)) };
      const salvar = () => {
        const al = lista(); al.push(reg); localStorage.setItem(chave, JSON.stringify(al));
        msg.textContent = `Aluno ${nome} cadastrado.`; msg.className = "msg ok";
        $("#form-aluno").reset(); desenhar();
      };
      if (CFG.instavel && foraDoAr) { msg.textContent = "Servidor fora do ar. Aguarde a reconexão."; msg.className = "msg erro"; return; }
      tentativas++;
      if (CFG.instavel && tentativas % 3 === 0) { msg.textContent = "Erro de conexão. Tente novamente."; msg.className = "msg erro"; return; }
      const atraso = CFG.sobrecarga ? 200 + 120 * lista().length : CFG.atrasoSalvar;
      if (atraso) {
        const t0 = Date.now(); msg.textContent = "Salvando…"; msg.className = "msg";
        setTimeout(() => { salvar(); mostraTempo(Date.now() - t0); }, atraso);
      } else salvar();
    });
    $("#limpar").addEventListener("click", () => { localStorage.removeItem(chave); desenhar(); $("#msg").textContent = "Lista apagada."; $("#msg").className = "msg"; });
    $("#sair").addEventListener("click", () => { localStorage.removeItem("nota10-logado"); location.href = "index.html"; });
    desenhar();
  }

  /* ---------- componente isolado: calculadora de média ---------- */
  if ($("#form-media")) {
    $("#situacao").hidden = true;
    $("#form-media").addEventListener("submit", e => {
      e.preventDefault();
      const r = lerNotas(), out = $("#resultado"), sit = $("#situacao");
      if (r.erro) { out.textContent = r.erro; sit.textContent = ""; sit.hidden = true; out.className = "erro"; return; }
      const mostra = () => {
        const m = calcularMedia(...r.nums);
        out.textContent = "Média: " + formatar(m); out.className = "";
        sit.textContent = situacao(numeroFormatado(m)); sit.hidden = false;
        sit.className = "sit " + sit.textContent.normalize("NFD").replace(/[^a-z]/gi, "").toLowerCase();
      };
      if (CFG.atrasoCalc) { out.textContent = "Calculando…"; out.className = ""; sit.textContent = ""; sit.hidden = true; setTimeout(mostra, CFG.atrasoCalc); } else mostra();
    });
  }

  const v = document.getElementById("versao"); if (v) v.textContent = CFG.versao;
})();
