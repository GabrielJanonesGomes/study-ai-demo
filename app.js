let chaveApi = "";
let materiaAtual = "";
let historico = [];
let reconhecimentoAtivo = null;
let arquivosMaterialSelecionados = [];
let exemploQuestaoSelecionado = null;
let topicosMaterialLista = [];
let topicosRelacionadosLista = [];
let modoPraticaAtual = "questoes";
let questoesGeradasAtual = [];
let simuladoFinalizadoAtual = false;

function registrarEvento(texto) {
  const agora = new Date().toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit"
  });
  historico.unshift("[" + agora + "] " + texto);
  desenharHistorico();
}

function desenharHistorico() {
  const ul = document.getElementById("listaHistorico");
  if (!ul) return;

  if (historico.length === 0) {
    ul.innerHTML = '<li class="texto-fraco">Sem registros ainda.</li>';
    return;
  }

  let html = "";
  for (let i = 0; i < historico.length; i++) {
    html += "<li>" + historico[i] + "</li>";
  }
  ul.innerHTML = html;
}

function escaparHtml(texto) {
  return String(texto)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function atualizarBotaoModoNoturno() {
  const btn = document.getElementById("btnModoNoturno");
  if (!btn) return;
  const estaNoturno = document.body.classList.contains("modo-noturno");
  btn.textContent = estaNoturno ? "🌙 Tema escuro" : "☀️ Tema claro";
}

const btnModoNoturno = document.getElementById("btnModoNoturno");
if (btnModoNoturno) {
  btnModoNoturno.addEventListener("click", function () {
    document.body.classList.toggle("modo-noturno");
    atualizarBotaoModoNoturno();
  });
}

const btnIniciar = document.getElementById("btnIniciarSessao");
if (btnIniciar) {
  btnIniciar.addEventListener("click", function () {
    const erroInicio = document.getElementById("erroInicio");
    erroInicio.hidden = true;
    erroInicio.textContent = "";

    chaveApi = document.getElementById("apiKeyInput").value.trim();
    materiaAtual = document.getElementById("materiaInput").value.trim();

    if (chaveApi === "" || materiaAtual === "") {
      erroInicio.textContent = "Preencha a chave da API e o nome da matéria para continuar.";
      erroInicio.hidden = false;
      return;
    }

    document.getElementById("areaEstudo").hidden = false;
    document.getElementById("statusSessao").textContent = "Sessão iniciada em: " + materiaAtual;
    registrarEvento("Sessão iniciada na matéria " + materiaAtual);
  });
}

const btnLimparSessao = document.getElementById("btnLimparSessao");
if (btnLimparSessao) {
  btnLimparSessao.addEventListener("click", function () {
    chaveApi = "";
    materiaAtual = "";
    document.getElementById("apiKeyInput").value = "";
    document.getElementById("materiaInput").value = "";
    document.getElementById("statusSessao").textContent = "";
    document.getElementById("erroInicio").hidden = true;
    document.getElementById("areaEstudo").hidden = true;
  });
}

const botoesEsconder = document.querySelectorAll(".botao-pequeno[data-alvo]");
for (let i = 0; i < botoesEsconder.length; i++) {
  botoesEsconder[i].addEventListener("click", function () {
    const idAlvo = this.getAttribute("data-alvo");
    const elemento = document.getElementById(idAlvo);
    if (!elemento) return;

    if (elemento.hidden) {
      elemento.hidden = false;
      this.textContent = "Esconder";
    } else {
      elemento.hidden = true;
      this.textContent = "Mostrar";
    }
  });
}

function desenharListaArquivosMaterial() {
  const ul = document.getElementById("listaArquivosMaterial");
  if (!ul) return;

  if (arquivosMaterialSelecionados.length === 0) {
    ul.innerHTML = '<li class="texto-fraco">Nenhum arquivo selecionado.</li>';
    return;
  }

  let html = "";
  for (let i = 0; i < arquivosMaterialSelecionados.length; i++) {
    const arq = arquivosMaterialSelecionados[i];
    const kb = Math.max(1, Math.round(arq.size / 1024));
    html += "<li>" + escaparHtml(arq.name) + " (" + kb + " KB)</li>";
  }
  ul.innerHTML = html;
}

const inputArquivosMaterial = document.getElementById("arquivoMaterialInput");
const btnEscolherArquivosMaterial = document.getElementById("btnEscolherArquivosMaterial");
if (btnEscolherArquivosMaterial && inputArquivosMaterial) {
  btnEscolherArquivosMaterial.addEventListener("click", function () {
    inputArquivosMaterial.click();
  });
}

if (inputArquivosMaterial) {
  inputArquivosMaterial.addEventListener("change", function () {
    for (let i = 0; i < this.files.length; i++) {
      const novo = this.files[i];
      const jaExiste = arquivosMaterialSelecionados.some(function (item) {
        return item.name === novo.name && item.size === novo.size;
      });
      if (!jaExiste) {
        arquivosMaterialSelecionados.push(novo);
      }
    }
    this.value = "";
    desenharListaArquivosMaterial();
  });
}

const btnLimparArquivosMaterial = document.getElementById("btnLimparArquivosMaterial");
if (btnLimparArquivosMaterial) {
  btnLimparArquivosMaterial.addEventListener("click", function () {
    arquivosMaterialSelecionados = [];
    if (inputArquivosMaterial) inputArquivosMaterial.value = "";
    desenharListaArquivosMaterial();
  });
}

function desenharExemploQuestao() {
  const p = document.getElementById("nomeExemploQuestao");
  if (!p) return;

  if (!exemploQuestaoSelecionado) {
    p.textContent = "Nenhum arquivo selecionado.";
    p.className = "texto-fraco";
    return;
  }

  const kb = Math.max(1, Math.round(exemploQuestaoSelecionado.size / 1024));
  p.textContent = exemploQuestaoSelecionado.name + " (" + kb + " KB)";
  p.className = "";
}

const inputExemploQuestao = document.getElementById("exemploQuestaoInput");
const btnEscolherExemploQuestao = document.getElementById("btnEscolherExemploQuestao");
if (btnEscolherExemploQuestao && inputExemploQuestao) {
  btnEscolherExemploQuestao.addEventListener("click", function () {
    inputExemploQuestao.click();
  });
}

if (inputExemploQuestao) {
  inputExemploQuestao.addEventListener("change", function () {
    exemploQuestaoSelecionado = this.files[0] || null;
    this.value = "";
    desenharExemploQuestao();
  });
}

const btnLimparExemploQuestao = document.getElementById("btnLimparExemploQuestao");
if (btnLimparExemploQuestao) {
  btnLimparExemploQuestao.addEventListener("click", function () {
    exemploQuestaoSelecionado = null;
    if (inputExemploQuestao) inputExemploQuestao.value = "";
    desenharExemploQuestao();
  });
}

function arquivoParaInlineData(arquivo) {
  return new Promise(function (resolve, reject) {
    const leitor = new FileReader();
    leitor.onload = function () {
      const resultado = String(leitor.result || "");
      const partes = resultado.split(",");
      if (partes.length < 2) {
        reject(new Error("Falha ao ler o arquivo " + arquivo.name));
        return;
      }
      resolve({
        inlineData: {
          mimeType: arquivo.type || "application/octet-stream",
          data: partes[1]
        }
      });
    };
    leitor.onerror = function () {
      reject(new Error("Erro ao ler o arquivo " + arquivo.name));
    };
    leitor.readAsDataURL(arquivo);
  });
}

function extrairJsonDeTexto(textoBruto) {
  const limpo = String(textoBruto || "")
    .replace(/^```json\s*/i, "")
    .replace(/^```\s*/i, "")
    .replace(/\s*```$/i, "")
    .trim();

  try {
    return JSON.parse(limpo);
  } catch (e) {
    const inicioObj = limpo.indexOf("{");
    const fimObj = limpo.lastIndexOf("}");
    if (inicioObj !== -1 && fimObj > inicioObj) {
      return JSON.parse(limpo.slice(inicioObj, fimObj + 1));
    }
    throw new Error("A resposta da IA não veio em formato JSON válido.");
  }
}

async function chamarGemini(promptTexto, arquivos) {
  const chave = (chaveApi || (document.getElementById("apiKeyInput") ? document.getElementById("apiKeyInput").value.trim() : "")).trim();
  if (!chave) {
    throw new Error("Chave da API não informada.");
  }

  const partes = [{ text: promptTexto }];
  if (Array.isArray(arquivos)) {
    for (let i = 0; i < arquivos.length; i++) {
      if (arquivos[i]) {
        const inlinePart = await arquivoParaInlineData(arquivos[i]);
        partes.push(inlinePart);
      }
    }
  }

  const modelos = ["gemini-2.5-flash", "gemini-2.0-flash"];
  let ultimoErro = null;

  for (let i = 0; i < modelos.length; i++) {
    const modelo = modelos[i];
    const url =
      "https://generativelanguage.googleapis.com/v1beta/models/" +
      modelo +
      ":generateContent?key=" +
      encodeURIComponent(chave);

    const resposta = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: partes
          }
        ]
      })
    });

    const dados = await resposta.json().catch(function () { return {}; });

    if (!resposta.ok) {
      const msgApi = dados && dados.error && dados.error.message ? dados.error.message : "Erro HTTP " + resposta.status;
      ultimoErro = new Error(msgApi);
      if (resposta.status === 404 && i < modelos.length - 1) {
        continue;
      }
      throw ultimoErro;
    }

    const candidatos = dados && dados.candidates ? dados.candidates : [];
    const conteudoParts =
      candidatos[0] && candidatos[0].content && Array.isArray(candidatos[0].content.parts)
        ? candidatos[0].content.parts
        : [];

    const textoResposta = conteudoParts
      .map(function (p) { return p && typeof p.text === "string" ? p.text : ""; })
      .join("")
      .trim();

    if (!textoResposta) {
      throw new Error("A API retornou uma resposta vazia.");
    }

    return textoResposta;
  }

  throw ultimoErro || new Error("Não foi possível conectar à API do Gemini.");
}

function normalizarListaTopicos(listaRaw, prefixoId, fallbackTitulo, materia) {
  if (!Array.isArray(listaRaw) || listaRaw.length === 0) {
    return [
      {
        id: prefixoId + "_0",
        titulo: fallbackTitulo + " em " + materia,
        subtopicos: [
          "Conceito central e definições",
          "Exemplos e aplicações práticas"
        ]
      }
    ];
  }

  return listaRaw.map(function (item, idx) {
    const titulo = item && item.titulo ? String(item.titulo).trim() : "Tópico " + (idx + 1);
    const subsBrutos = Array.isArray(item && item.subtopicos) ? item.subtopicos : [];
    const subsLimpos = subsBrutos
      .map(function (s) { return String(s || "").trim(); })
      .filter(function (s) { return s.length > 0; });

    return {
      id: prefixoId + "_" + idx,
      titulo: titulo || "Tópico " + (idx + 1),
      subtopicos: subsLimpos.length > 0 ? subsLimpos : ["Ponto principal de " + titulo]
    };
  });
}

function desenharTopicos(lista, rotuloOrigem) {
  const container = document.getElementById("listaTopicos");
  if (!container) return;

  if (!lista || lista.length === 0) {
    container.innerHTML = '<p class="texto-fraco">Nenhum tópico disponível.</p>';
    return;
  }

  let html = '<p class="dica-chave">Exibindo: <strong>' + escaparHtml(rotuloOrigem) + "</strong></p>";
  for (let i = 0; i < lista.length; i++) {
    const topico = lista[i];
    html += '<div class="card-item">';
    html += "<strong>" + escaparHtml(topico.titulo) + "</strong>";
    html += '<ul style="margin-top: 8px; padding-left: 18px;">';
    for (let j = 0; j < topico.subtopicos.length; j++) {
      html += "<li>" + escaparHtml(topico.subtopicos[j]) + "</li>";
    }
    html += "</ul>";
    html += "</div>";
  }
  container.innerHTML = html;
  atualizarSeletorTopicosPratica();
}

function renderizarBlocoSeletorCategoria(tituloCategoria, lista, ehSimulado, inputType, prefixoId, comecaAberto) {
  if (!lista || lista.length === 0) return "";

  const corpoId = "corpo_cat_" + prefixoId;
  const textoBotao = comecaAberto ? "Esconder" : "Mostrar";
  const hiddenAttr = comecaAberto ? "" : " hidden";

  let html = '<div class="card-item bloco-categoria-pratica">';
  html += '<div class="topo-categoria-pratica">';
  html += "<strong>" + escaparHtml(tituloCategoria) + "</strong>";
  html += '<button type="button" class="botao-pequeno btn-toggle-categoria" data-cat-alvo="' + corpoId + '">' + textoBotao + "</button>";
  html += "</div>";
  html += '<div id="' + corpoId + '" class="corpo-categoria-pratica"' + hiddenAttr + ">";

  for (let i = 0; i < lista.length; i++) {
    const t = lista[i];
    const grupoId = "grupo_" + prefixoId + "_" + i;

    html += '<div class="subcard-topico" data-grupo-topico="' + grupoId + '">';
    if (ehSimulado) {
      html += '<label class="caixa-check">';
      html += '<input type="checkbox" class="check-topico-pai" name="selecaoTopicoPratica" value="' + escaparHtml(t.titulo) + '" />';
      html += "<span>" + escaparHtml(t.titulo) + "</span>";
      html += "</label>";
    } else {
      html += '<div class="titulo-topico-somente">' + escaparHtml(t.titulo) + "</div>";
    }

    html += '<div class="lista-subtopicos-selecao">';
    for (let j = 0; j < t.subtopicos.length; j++) {
      const sub = t.subtopicos[j];
      html += '<label class="caixa-check">';
      html += '<input type="' + inputType + '" class="check-subtopico-filho" name="selecaoTopicoPratica" value="' + escaparHtml(sub) + '" />';
      html += "<span>" + escaparHtml(sub) + "</span>";
      html += "</label>";
    }
    html += "</div>";
    html += "</div>";
  }

  html += "</div></div>";
  return html;
}

function atualizarSeletorTopicos