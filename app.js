/* Escola Nota10 — site-alvo das aulas de Teste de Software.
   Cada pasta (v1, v2, v3, bugado, antigo, novo) define window.CFG antes de carregar este arquivo.
   Os bugs são PROPOSITAIS e servem para as práticas no DEV CODE. */
(function () {
  const CFG = Object.assign({ versao: "v1", media: "certa", regra: "certa", valida: true, formato: "1casa", senhaVisivel: false, atrasoSalvar: 0 }, window.CFG || {});
  const USUARIO = "professor", SENHA = "nota10";
  const $ = s => document.querySelector(s);
  const chave = "nota10-alunos-" + CFG.versao;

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

  /* ---------- página de login ---------- */
  if ($("#form-login")) {
    if (CFG.senhaVisivel) $("#senha").type = "text";                               // bug não funcional: senha visível
    $("#form-login").addEventListener("submit", e => {
      e.preventDefault();
      const u = $("#usuario").value.trim(), s = $("#senha").value;
      const msg = $("#msg-login");
      if (u === USUARIO && s === SENHA) {
        localStorage.setItem("nota10-logado", "1");
        location.href = "alunos.html";
      } else {
        msg.textContent = "Usuário ou senha inválidos.";
        msg.className = "msg erro";
      }
    });
  }

  /* ---------- página de alunos ---------- */
  if ($("#form-aluno")) {
    if (!localStorage.getItem("nota10-logado")) { location.href = "index.html"; return; }
    const lista = () => JSON.parse(localStorage.getItem(chave) || "[]");
    function desenhar() {
      const al = lista();
      $("#lista tbody").innerHTML = al.map((a, i) =>
        `<tr class="aluno" data-testid="aluno-${i + 1}"><td>${a.nome}</td><td>${a.notas.join(" · ")}</td><td class="media">${a.media}</td><td class="situacao">${a.situacao}</td></tr>`).join("");
      $("#total").textContent = al.length + (al.length === 1 ? " aluno" : " alunos");
      $("#vazio").hidden = al.length > 0;
    }
    $("#form-aluno").addEventListener("submit", e => {
      e.preventDefault();
      const msg = $("#msg"), nome = $("#nome").value.trim();
      if (!nome) { msg.textContent = "Informe o nome do aluno."; msg.className = "msg erro"; return; }
      const r = lerNotas();
      if (r.erro) { msg.textContent = r.erro; msg.className = "msg erro"; return; }
      const m = calcularMedia(...r.nums);
      const reg = { nome, notas: r.nums.map(n => String(n).replace(".", ",")), media: formatar(m), situacao: situacao(numeroFormatado(m)) };
      const salvar = () => {
        const al = lista(); al.push(reg); localStorage.setItem(chave, JSON.stringify(al));
        msg.textContent = `Aluno ${nome} cadastrado.`; msg.className = "msg ok";
        $("#form-aluno").reset(); desenhar();
      };
      if (CFG.atrasoSalvar) { msg.textContent = "Salvando…"; msg.className = "msg"; setTimeout(salvar, CFG.atrasoSalvar); } else salvar();
    });
    $("#limpar").addEventListener("click", () => { localStorage.removeItem(chave); desenhar(); $("#msg").textContent = "Lista apagada."; $("#msg").className = "msg"; });
    $("#sair").addEventListener("click", () => { localStorage.removeItem("nota10-logado"); location.href = "index.html"; });
    desenhar();
  }

  /* ---------- componente isolado: calculadora de média ---------- */
  if ($("#form-media")) {
    $("#form-media").addEventListener("submit", e => {
      e.preventDefault();
      const r = lerNotas(), out = $("#resultado"), sit = $("#situacao");
      if (r.erro) { out.textContent = r.erro; sit.textContent = ""; out.className = "erro"; return; }
      const m = calcularMedia(...r.nums);
      out.textContent = "Média: " + formatar(m); out.className = "";
      sit.textContent = situacao(numeroFormatado(m));
      sit.className = "sit " + sit.textContent.normalize("NFD").replace(/[^a-z]/gi, "").toLowerCase();
    });
  }

  const v = document.getElementById("versao"); if (v) v.textContent = CFG.versao;
})();
