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
    html += "<li>" + escaparHtml(historico[i]) + "</li>";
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
    if (erroInicio) {
      erroInicio.hidden = true;
      erroInicio.textContent = "";
    }

    const inputChave = document.getElementById("apiKeyInput");
    const inputMateria = document.getElementById("materiaInput");
    chaveApi = inputChave ? inputChave.value.trim() : "";
    materiaAtual = inputMateria ? inputMateria.value.trim() : "";

    if (chaveApi === "" || materiaAtual === "") {
      if (erroInicio) {
        erroInicio.textContent = "Preencha a chave da API e o nome da matéria para continuar.";
        erroInicio.hidden = false;
      }
      return;
    }

    const areaEstudo = document.getElementById("areaEstudo");
    const statusSessao = document.getElementById("statusSessao");
    if (areaEstudo) areaEstudo.hidden = false;
    if (statusSessao) statusSessao.textContent = "Sessão iniciada em: " + materiaAtual;
    registrarEvento("Sessão iniciada na matéria " + materiaAtual);
  });
}

const btnLimparSessao = document.getElementById("btnLimparSessao");
if (btnLimparSessao) {
  btnLimparSessao.addEventListener("click", function () {
    chaveApi = "";
    materiaAtual = "";
    const inputChave = document.getElementById("apiKeyInput");
    const inputMateria = document.getElementById("materiaInput");
    const statusSessao = document.getElementById("statusSessao");
    const erroInicio = document.getElementById("erroInicio");
    const areaEstudo = document.getElementById("areaEstudo");

    if (inputChave) inputChave.value = "";
    if (inputMateria) inputMateria.value = "";
    if (statusSessao) statusSessao.textContent = "";
    if (erroInicio) erroInicio.hidden = true;
    if (areaEstudo) areaEstudo.hidden = true;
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

function configurarVoz(idBotao, idCampo) {
  const btn = document.getElementById(idBotao);
  const campo = document.getElementById(idCampo);
  if (!btn || !campo) return;

  const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SpeechRecognition) {
    btn.disabled = true;
    btn.title = "Reconhecimento de voz não suportado neste navegador.";
    return;
  }

  btn.addEventListener("click", function () {
    if (reconhecimentoAtivo) {
      reconhecimentoAtivo.stop();
      reconhecimentoAtivo = null;
      btn.textContent = "🎤 Falar";
      return;
    }

    const rec = new SpeechRecognition();
    rec.lang = "pt-BR";
    rec.interimResults = false;
    rec.maxAlternatives = 1;
    reconhecimentoAtivo = rec;
    btn.textContent = "⏹️ Parar";

    rec.onresult = function (event) {
      const transcricao =
        event.results &&
        event.results[0] &&
        event.results[0][0] &&
        event.results[0][0].transcript
          ? event.results[0][0].transcript.trim()
          : "";
      if (transcricao) {
        campo.value = campo.value ? campo.value + " " + transcricao : transcricao;
      }
    };

    rec.onerror = function () {
      registrarEvento("Aviso: falha ou bloqueio no ditado por voz.");
    };

    rec.onend = function () {
      reconhecimentoAtivo = null;
      btn.textContent = "🎤 Falar";
    };

    rec.start();
  });
}

configurarVoz("btnVozMaterial", "textoInput");
configurarVoz("btnVozDuvida", "duvidaInput");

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
  const chave = (
    chaveApi ||
    (document.getElementById("apiKeyInput") ? document.getElementById("apiKeyInput").value.trim() : "")
  ).trim();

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
      "[https://generativelanguage.googleapis.com/v1beta/models/](https://generativelanguage.googleapis.com/v1beta/models/)" +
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

    const dados = await resposta.json().catch(function () {
      return {};
    });

    if (!resposta.ok) {
      const msgApi =
        dados && dados.error && dados.error.message
          ? dados.error.message
          : "Erro HTTP " + resposta.status;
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
      .map(function (p) {
        return p && typeof p.text === "string" ? p.text : "";
      })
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
      .map(function (s) {
        return String(s || "").trim();
      })
      .filter(function (s) {
        return s.length > 0;
      });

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

function atualizarSeletorTopicosPratica() {
  const box = document.getElementById("seletorTopicosPratica");
  if (!box) return;

  if (topicosMaterialLista.length === 0 && topicosRelacionadosLista.length === 0) {
    box.innerHTML = '<p class="texto-fraco">Gere tópicos acima para selecionar aqui.</p>';
    return;
  }

  const ehSimulado = modoPraticaAtual === "simulado";
  const inputType = ehSimulado ? "checkbox" : "radio";

  let html = "";
  html += renderizarBlocoSeletorCategoria(
    "Tópicos do material",
    topicosMaterialLista,
    ehSimulado,
    inputType,
    "material",
    true
  );
  html += renderizarBlocoSeletorCategoria(
    "Tópicos relacionados",
    topicosRelacionadosLista,
    ehSimulado,
    inputType,
    "relacionados",
    false
  );

  box.innerHTML = html;

  const btnsToggle = box.querySelectorAll(".btn-toggle-categoria");
  for (let i = 0; i < btnsToggle.length; i++) {
    btnsToggle[i].addEventListener("click", function () {
      const alvo = document.getElementById(this.getAttribute("data-cat-alvo"));
      if (!alvo) return;
      if (alvo.hidden) {
        alvo.hidden = false;
        this.textContent = "Esconder";
      } else {
        alvo.hidden = true;
        this.textContent = "Mostrar";
      }
    });
  }

  if (ehSimulado) {
    const pais = box.querySelectorAll(".check-topico-pai");
    for (let i = 0; i < pais.length; i++) {
      pais[i].addEventListener("change", function () {
        const marcado = this.checked;
        const card = this.closest("[data-grupo-topico]");
        if (!card) return;
        const filhos = card.querySelectorAll(".check-subtopico-filho");
        for (let j = 0; j < filhos.length; j++) {
          filhos[j].checked = marcado;
        }
      });
    }
  }
}

function normalizarQuantidadeQuestoes() {
  const qtdInput = document.getElementById("qtdQuestoesInput");
  if (!qtdInput) return 1;

  const limiteMax = modoPraticaAtual === "simulado" ? 20 : 10;
  const bruto = qtdInput.value.trim();

  if (bruto === "") {
    qtdInput.value = "1";
    return 1;
  }

  let valor = parseInt(bruto, 10);
  if (isNaN(valor) || valor < 1) {
    valor = 1;
  } else if (valor > limiteMax) {
    valor = limiteMax;
  }

  qtdInput.value = String(valor);
  return valor;
}

const qtdQuestoesInput = document.getElementById("qtdQuestoesInput");
if (qtdQuestoesInput) {
  qtdQuestoesInput.addEventListener("input", normalizarQuantidadeQuestoes);
  qtdQuestoesInput.addEventListener("change", normalizarQuantidadeQuestoes);
  qtdQuestoesInput.addEventListener("blur", normalizarQuantidadeQuestoes);
}

const btnProcessar = document.getElementById("btnProcessar");
if (btnProcessar) {
  btnProcessar.addEventListener("click", async function () {
    const erroMaterial = document.getElementById("erroMaterial");
    if (erroMaterial) {
      erroMaterial.hidden = true;
      erroMaterial.textContent = "";
    }

    const textoEl = document.getElementById("textoInput");
    const checkPriv = document.getElementById("checkPrivacidade");
    const listaTopicosEl = document.getElementById("listaTopicos");

    const texto = textoEl ? textoEl.value.trim() : "";
    const temArquivo = arquivosMaterialSelecionados.length > 0;
    const okPrivacidade = checkPriv ? checkPriv.checked : false;

    if (!okPrivacidade) {
      if (erroMaterial) {
        erroMaterial.textContent = "Marque a confirmação de privacidade antes de gerar os tópicos.";
        erroMaterial.hidden = false;
      }
      return;
    }

    if (texto === "" && !temArquivo) {
      if (erroMaterial) {
        erroMaterial.textContent = "Escreva ou dite anotações ou selecione ao menos uma imagem/PDF.";
        erroMaterial.hidden = false;
      }
      return;
    }

    btnProcessar.disabled = true;
    if (listaTopicosEl) {
      listaTopicosEl.innerHTML = '<p class="texto-fraco">Gerando tópicos e subtópicos com a IA...</p>';
    }

    try {
      const prompt =
        "Você é um assistente de estudos acadêmicos. Matéria: " + (materiaAtual || "Não informada") + ".\n" +
        "Anotações do aluno:\n" + (texto || "(Sem texto; analise os arquivos anexados)") + "\n\n" +
        "Retorne APENAS um JSON válido (sem markdown extra) neste formato exato:\n" +
        "{\n" +
        '  "topicosMaterial": [\n' +
        '    { "titulo": "Nome do tópico do material", "subtopicos": ["Subtópico 1", "Subtópico 2"] }\n' +
        "  ],\n" +
        '  "topicosRelacionados": [\n' +
        '    { "titulo": "Nome do tópico relacionado da matéria", "subtopicos": ["Subtópico rel. 1", "Subtópico rel. 2"] }\n' +
        "  ]\n" +
        "}\n" +
        "Se houver poucas anotações ou apenas arquivos, organize os tópicos do material com base no conteúdo enviado e sugira tópicos relacionados próximos da matéria para aprofundamento.";

      const respostaBruta = await chamarGemini(prompt, arquivosMaterialSelecionados);
      const obj = extrairJsonDeTexto(respostaBruta);

      topicosMaterialLista = normalizarListaTopicos(
        obj.topicosMaterial,
        "mat",
        "Tópico principal",
        materiaAtual || "Estudo"
      );
      topicosRelacionadosLista = normalizarListaTopicos(
        obj.topicosRelacionados,
        "rel",
        "Tema relacionado",
        materiaAtual || "Estudo"
      );

      desenharTopicos(topicosMaterialLista, "Tópicos do material");

      const resumoEntrada = [];
      if (texto !== "") resumoEntrada.push("Texto");
      if (temArquivo) resumoEntrada.push(arquivosMaterialSelecionados.length + " arquivo(s)");
      registrarEvento("Tópicos gerados via IA (" + resumoEntrada.join(" + ") + ")");
    } catch (erro) {
      if (erroMaterial) {
        erroMaterial.textContent = "Erro ao chamar a API do Gemini: " + erro.message;
        erroMaterial.hidden = false;
      }
      if (listaTopicosEl) {
        listaTopicosEl.innerHTML =
          '<p class="texto-fraco">Não foi possível gerar os tópicos. Verifique a chave da API e tente novamente.</p>';
      }
    } finally {
      btnProcessar.disabled = false;
    }
  });
}

const btnTopicosMaterial = document.getElementById("btnTopicosMaterial");
if (btnTopicosMaterial) {
  btnTopicosMaterial.addEventListener("click", function () {
    desenharTopicos(topicosMaterialLista, "Tópicos do material");
  });
}

const btnTopicosRelacionados = document.getElementById("btnTopicosRelacionados");
if (btnTopicosRelacionados) {
  btnTopicosRelacionados.addEventListener("click", function () {
    desenharTopicos(topicosRelacionadosLista, "Tópicos relacionados");
  });
}

function configurarModoPratica(novoModo) {
  modoPraticaAtual = novoModo;
  const qtdInput = document.getElementById("qtdQuestoesInput");
  const dicaLimite = document.getElementById("dicaLimiteQuestoes");
  const descModo = document.getElementById("descricaoModoPratica");

  if (novoModo === "simulado") {
    if (qtdInput) qtdInput.max = "20";
    if (dicaLimite) dicaLimite.textContent = "Limite máximo neste modo: 20 questões.";
    if (descModo) {
      descModo.textContent =
        "Modo Simulado: marque 1 ou mais tópicos/subtópicos abaixo, defina até 20 questões, escolha alternativa, dissertativa ou mista e veja a taxa de acerto por tópico ao finalizar.";
    }
  } else {
    modoPraticaAtual = "questoes";
    if (qtdInput) qtdInput.max = "10";
    if (dicaLimite) dicaLimite.textContent = "Limite máximo neste modo: 10 questões.";
    if (descModo) {
      descModo.textContent =
        "Modo Questões: selecione 1 subtópico abaixo, defina até 10 questões, escolha o formato e, se quiser, envie exemplo de questão.";
    }
  }

  normalizarQuantidadeQuestoes();
  atualizarSeletorTopicosPratica();
}

const btnModoQuestoes = document.getElementById("btnModoQuestoes");
if (btnModoQuestoes) {
  btnModoQuestoes.addEventListener("click", function () {
    configurarModoPratica("questoes");
  });
}

const btnModoSimulado = document.getElementById("btnModoSimulado");
if (btnModoSimulado) {
  btnModoSimulado.addEventListener("click", function () {
    configurarModoPratica("simulado");
  });
}

const btnGerarPratica = document.getElementById("btnGerarPratica");
if (btnGerarPratica) {
  btnGerarPratica.addEventListener("click", async function () {
    const erroPratica = document.getElementById("erroPratica");
    const resultadoPratica = document.getElementById("resultadoPratica");
    if (erroPratica) {
      erroPratica.hidden = true;
      erroPratica.textContent = "";
    }

    const marcadas = Array.from(
      document.querySelectorAll('input[name="selecaoTopicoPratica"]:checked')
    ).map(function (el) {
      return el.value;
    });

    const assuntosSelecionados = [];
    for (let i = 0; i < marcadas.length; i++) {
      if (assuntosSelecionados.indexOf(marcadas[i]) === -1) {
        assuntosSelecionados.push(marcadas[i]);
      }
    }

    if (assuntosSelecionados.length === 0) {
      if (erroPratica) {
        erroPratica.textContent =
          modoPraticaAtual === "questoes"
            ? "Selecione 1 subtópico antes de gerar as questões."
            : "Selecione ao menos um tópico ou subtópico antes de gerar o simulado.";
        erroPratica.hidden = false;
      }
      return;
    }

    if (modoPraticaAtual === "questoes" && assuntosSelecionados.length > 1) {
      if (erroPratica) {
        erroPratica.textContent = "No modo Questões, selecione apenas 1 subtópico por vez.";
        erroPratica.hidden = false;
      }
      return;
    }

    const qtd = normalizarQuantidadeQuestoes();
    const tipoSelect = document.getElementById("tipoQuestaoSelect");
    const formato = tipoSelect ? tipoSelect.value : "multipla";
    const textoEl = document.getElementById("textoInput");
    const textoMaterial = textoEl ? textoEl.value.trim() : "";

    btnGerarPratica.disabled = true;
    if (resultadoPratica) {
      resultadoPratica.innerHTML = '<p class="texto-fraco">Gerando questões com a IA...</p>';
    }

    try {
      const arquivosEnvio = [];
      if (exemploQuestaoSelecionado) arquivosEnvio.push(exemploQuestaoSelecionado);

      const prompt =
        "Você é um professor criando exercícios de revisão em português.\n" +
        "Matéria: " + (materiaAtual || "Não informada") + "\n" +
        "Assuntos selecionados: " + assuntosSelecionados.join("; ") + "\n" +
        "Quantidade exata de questões: " + qtd + "\n" +
        "Formato desejado: " + formato + " (multipla = 5 alternativas A, B, C, D, E; dissertativa = resposta aberta; mista = alternar entre multipla e dissertativa).\n" +
        (textoMaterial ? "Contexto das anotações do aluno:\n" + textoMaterial + "\n" : "") +
        (exemploQuestaoSelecionado ? "Há um arquivo de exemplo de questão anexado: crie questões com estilo e nível parecidos.\n" : "") +
        "\nRetorne APENAS um JSON válido (sem markdown extra) neste formato:\n" +
        "{\n" +
        '  "questoes": [\n' +
        "    {\n" +
        '      "topico": "Assunto correspondente",\n' +
        '      "tipo": "multipla",\n' +
        '      "enunciado": "Texto da questão",\n' +
        '      "alternativas": ["A) ...", "B) ...", "C) ...", "D) ...", "E) ..."],\n' +
        '      "correta": "A",\n' +
        '      "explicacao": "Explique por que a correta está certa e por que as outras estão erradas ou os pontos essenciais da resposta."\n' +
        "    }\n" +
        "  ]\n" +
        "}\n" +
        'Para questões do tipo "dissertativa", defina "alternativas": [] e "correta": "".';

      const respostaBruta = await chamarGemini(prompt, arquivosEnvio);
      const obj = extrairJsonDeTexto(respostaBruta);
      const listaRaw = Array.isArray(obj.questoes) ? obj.questoes : [];

      if (listaRaw.length === 0) {
        throw new Error("A IA não devolveu nenhuma questão.");
      }

      simuladoFinalizadoAtual = false;
      questoesGeradasAtual = listaRaw.slice(0, qtd).map(function (item, idx) {
        const tipoItem = item && item.tipo === "dissertativa" ? "dissertativa" : "multipla";
        const corretaLetra =
          item && item.correta
            ? String(item.correta).trim().toUpperCase().charAt(0) || "A"
            : "A";
        const alts =
          tipoItem === "multipla" && Array.isArray(item && item.alternativas) && item.alternativas.length >= 2
            ? item.alternativas.map(function (a) {
                return String(a);
              })
            : tipoItem === "multipla"
              ? [
                  "A) Opção A",
                  "B) Opção B",
                  "C) Opção C",
                  "D) Opção D",
                  "E) Opção E"
                ]
              : [];

        return {
          numero: idx + 1,
          topico: String((item && item.topico) || assuntosSelecionados[idx % assuntosSelecionados.length]),
          tipo: tipoItem,
          enunciado: String((item && item.enunciado) || "Questão " + (idx + 1)),
          alternativas: alts,
          correta: corretaLetra,
          explicacao: String((item && item.explicacao) || "Resposta e explicação não informadas.")
        };
      });

      desenharPratica(exemploQuestaoSelecionado ? exemploQuestaoSelecionado.name : "");
      registrarEvento(
        (modoPraticaAtual === "simulado" ? "Simulado" : "Questões") +
          " gerado(s) via IA: " +
          questoesGeradasAtual.length +
          " questão(ões)"
      );
    } catch (erro) {
      if (erroPratica) {
        erroPratica.textContent = "Erro ao gerar questões com a API do Gemini: " + erro.message;
        erroPratica.hidden = false;
      }
      if (resultadoPratica) {
        resultadoPratica.innerHTML =
          '<p class="texto-fraco">Não foi possível gerar as questões. Tente novamente.</p>';
      }
    } finally {
      btnGerarPratica.disabled = false;
    }
  });
}

function atualizarVisibilidadeGabaritoQuestao(indice) {
  const q = questoesGeradasAtual[indice];
  const btnResp = document.getElementById("btn_gabarito_" + indice);
  const caixaResp = document.getElementById("caixa_gabarito_" + indice);
  if (!q || !btnResp || !caixaResp) return;

  if (modoPraticaAtual === "questoes") {
    let respondeu = false;
    if (q.tipo === "multipla") {
      respondeu = Boolean(document.querySelector('input[name="resp_q_' + indice + '"]:checked'));
    } else {
      const campoDiss = document.getElementById("resp_diss_" + indice);
      respondeu = Boolean(campoDiss && campoDiss.value.trim().length > 0);
    }

    btnResp.hidden = !respondeu;
    if (!respondeu) {
      caixaResp.hidden = true;
      btnResp.textContent = "Ver gabarito";
    }
  } else {
    btnResp.hidden = !simuladoFinalizadoAtual;
    if (simuladoFinalizadoAtual) {
      caixaResp.hidden = false;
      btnResp.textContent = "Ocultar gabarito";
    } else {
      caixaResp.hidden = true;
      btnResp.textContent = "Ver gabarito";
    }
  }
}

function desenharPratica(nomeExemplo) {
  const area = document.getElementById("resultadoPratica");
  if (!area) return;

  let html = "";
  if (nomeExemplo) {
    html +=
      '<p class="dica-chave">Baseado no exemplo enviado: <strong>' +
      escaparHtml(nomeExemplo) +
      "</strong></p>";
  }

  for (let i = 0; i < questoesGeradasAtual.length; i++) {
    const q = questoesGeradasAtual[i];
    const corpoQuestaoId = "corpo_questao_" + i;

    html += '<div class="card-item card-questao" id="card_questao_' + i + '">';
    html += '<div class="topo-questao">';
    html +=
      "<div><strong>Questão " +
      q.numero +
      "</strong> · <span>" +
      escaparHtml(q.topico) +
      "</span></div>";
    html +=
      '<button type="button" class="botao-pequeno btn-esconder-questao" data-questao-alvo="' +
      corpoQuestaoId +
      '">Esconder</button>';
    html += "</div>";

    html += '<div id="' + corpoQuestaoId + '" class="corpo-questao espaco-secao">';
    html += "<p><strong>" + escaparHtml(q.enunciado) + "</strong></p>";

    if (q.tipo === "multipla") {
      html += '<div class="lista-alternativas">';
      for (let j = 0; j < q.alternativas.length; j++) {
        const letra = q.alternativas[j].trim().charAt(0).toUpperCase();
        html +=
          '<label class="caixa-check op-alternativa" data-q-index="' +
          i +
          '" data-letra="' +
          escaparHtml(letra) +
          '">';
        html +=
          '<input type="radio" class="input-resp-questao" data-q-index="' +
          i +
          '" name="resp_q_' +
          i +
          '" value="' +
          escaparHtml(letra) +
          '" />';
        html += "<span>" + escaparHtml(q.alternativas[j]) + "</span>";
        html += "</label>";
      }
      html += "</div>";
    } else {
      html +=
        '<textarea id="resp_diss_' +
        i +
        '" data-q-index="' +
        i +
        '" rows="2" placeholder="Escreva sua resposta aqui..." class="espaco-secao input-resp-questao"></textarea>';
    }

    html +=
      '<button type="button" id="btn_gabarito_' +
      i +
      '" class="btn-resposta espaco-secao" hidden>Ver gabarito</button>';
    html +=
      '<div id="caixa_gabarito_' +
      i +
      '" class="resposta-box" hidden>' +
      escaparHtml(q.explicacao) +
      "</div>";
    html += "</div>";
    html += "</div>";
  }

  if (modoPraticaAtual === "simulado" && questoesGeradasAtual.length > 0) {
    html += '<div class="linha-botoes espaco-secao-ampla">';
    html +=
      '<button type="button" id="btnFinalizarSimulado">Finalizar simulado e ver taxa de acerto</button>';
    html += "</div>";
    html += '<div id="relatorioSimulado" class="conteudo-bloco espaco-secao"></div>';
  }

  area.innerHTML = html;

  const inputsResp = area.querySelectorAll(".input-resp-questao");
  for (let i = 0; i < inputsResp.length; i++) {
    inputsResp[i].addEventListener("change", function () {
      const idx = parseInt(this.getAttribute("data-q-index"), 10);
      atualizarVisibilidadeGabaritoQuestao(idx);
    });
    inputsResp[i].addEventListener("input", function () {
      const idx = parseInt(this.getAttribute("data-q-index"), 10);
      atualizarVisibilidadeGabaritoQuestao(idx);
    });
  }

  const btnsEsconderQuestao = area.querySelectorAll(".btn-esconder-questao");
  for (let i = 0; i < btnsEsconderQuestao.length; i++) {
    btnsEsconderQuestao[i].addEventListener("click", function () {
      const alvo = document.getElementById(this.getAttribute("data-questao-alvo"));
      if (!alvo) return;
      if (alvo.hidden) {
        alvo.hidden = false;
        this.textContent = "Esconder";
      } else {
        alvo.hidden = true;
        this.textContent = "Mostrar";
      }
    });
  }

  const btnsResposta = area.querySelectorAll(".btn-resposta");
  for (let i = 0; i < btnsResposta.length; i++) {
    btnsResposta[i].addEventListener("click", function () {
      const caixa = this.nextElementSibling;
      if (!caixa) return;
      if (caixa.hidden) {
        caixa.hidden = false;
        this.textContent = "Ocultar gabarito";
      } else {
        caixa.hidden = true;
        this.textContent = "Ver gabarito";
      }
    });
  }

  const btnFinalizar = document.getElementById("btnFinalizarSimulado");
  if (btnFinalizar) {
    btnFinalizar.addEventListener("click", function () {
      simuladoFinalizadoAtual = true;
      const resumoPorTopico = {};
      let acertosObjetivos = 0;
      let totalObjetivas = 0;

      for (let i = 0; i < questoesGeradasAtual.length; i++) {
        const q = questoesGeradasAtual[i];
        if (!resumoPorTopico[q.topico]) {
          resumoPorTopico[q.topico] = { acertos: 0, total: 0 };
        }

        const ops = area.querySelectorAll('.op-alternativa[data-q-index="' + i + '"]');
        for (let k = 0; k < ops.length; k++) {
          ops[k].classList.remove("alt-certa", "alt-errada");
          const radio = ops[k].querySelector('input[type="radio"]');
          if (radio) radio.disabled = true;
        }

        if (q.tipo === "multipla") {
          totalObjetivas += 1;
          resumoPorTopico[q.topico].total += 1;

          const marcada = area.querySelector('input[name="resp_q_' + i + '"]:checked');
          const escolhida = marcada ? marcada.value.trim().toUpperCase() : "";
          const acertou = escolhida !== "" && escolhida === q.correta;

          if (acertou) {
            acertosObjetivos += 1;
            resumoPorTopico[q.topico].acertos += 1;
          }

          for (let k = 0; k < ops.length; k++) {
            const letraOp = (ops[k].getAttribute("data-letra") || "").toUpperCase();
            if (letraOp === q.correta) {
              ops[k].classList.add("alt-certa");
            } else if (letraOp === escolhida && !acertou) {
              ops[k].classList.add("alt-errada");
            }
          }
        } else {
          const campoDiss = document.getElementById("resp_diss_" + i);
          if (campoDiss) campoDiss.disabled = true;
        }

        atualizarVisibilidadeGabaritoQuestao(i);
      }

      const relatorio = document.getElementById("relatorioSimulado");
      if (relatorio) {
        const pctGeral =
          totalObjetivas > 0 ? Math.round((acertosObjetivos / totalObjetivas) * 100) : 0;

        let htmlRel = "<strong>Resumo do Simulado</strong>";
        if (totalObjetivas > 0) {
          htmlRel +=
            "<p>Acertos em questões objetivas: <strong>" +
            acertosObjetivos +
            "/" +
            totalObjetivas +
            " (" +
            pctGeral +
            "%)</strong></p>";
        } else {
          htmlRel +=
            "<p>Simulado dissertativo finalizado: compare sua resposta com o gabarito e a explicação de cada questão.</p>";
        }

        const topicosChaves = Object.keys(resumoPorTopico);
        if (topicosChaves.length > 0 && totalObjetivas > 0) {
          htmlRel += '<ul style="margin-top: 8px; padding-left: 18px;">';
          for (let t = 0; t < topicosChaves.length; t++) {
            const nomeTop = topicosChaves[t];
            const infoTop = resumoPorTopico[nomeTop];
            if (infoTop.total > 0) {
              const pctTop = Math.round((infoTop.acertos / infoTop.total) * 100);
              htmlRel +=
                "<li><strong>" +
                escaparHtml(nomeTop) +
                ":</strong> " +
                infoTop.acertos +
                "/" +
                infoTop.total +
                " (" +
                pctTop +
                "%)</li>";
            }
          }
          htmlRel += "</ul>";
        }

        relatorio.innerHTML = htmlRel;
      }

      btnFinalizar.disabled = true;
      registrarEvento("Simulado finalizado (" + acertosObjetivos + "/" + totalObjetivas + " acertos objetivos)");
    });
  }
}

const btnPerguntar = document.getElementById("btnPerguntar");
if (btnPerguntar) {
  btnPerguntar.addEventListener("click", async function () {
    const erroDuvida = document.getElementById("erroDuvida");
    const respostaDuvida = document.getElementById("respostaDuvida");
    const duvidaInput = document.getElementById("duvidaInput");
    const textoInput = document.getElementById("textoInput");

    if (erroDuvida) {
      erroDuvida.hidden = true;
      erroDuvida.textContent = "";
    }

    const pergunta = duvidaInput ? duvidaInput.value.trim() : "";
    if (!pergunta) {
      if (erroDuvida) {
        erroDuvida.textContent = "Digite ou fale sua dúvida antes de enviar.";
        erroDuvida.hidden = false;
      }
      return;
    }

    btnPerguntar.disabled = true;
    if (respostaDuvida) {
      respostaDuvida.hidden = false;
      respostaDuvida.textContent = "Consultando a IA...";
    }

    try {
      const anotacoes = textoInput ? textoInput.value.trim() : "";
      const prompt =
        "Você é um tutor acadêmico paciente e objetivo.\n" +
        "Matéria: " + (materiaAtual || "Não informada") + "\n" +
        (anotacoes ? "Anotações de referência:\n" + anotacoes + "\n\n" : "") +
        "Dúvida do estudante:\n" + pergunta + "\n\n" +
        "Responda de forma clara em português e lembre brevemente de revisar conceitos importantes com o material da disciplina.";

      const resposta = await chamarGemini(prompt, []);
      if (respostaDuvida) {
        respostaDuvida.textContent = resposta;
        respostaDuvida.hidden = false;
      }
      registrarEvento("Dúvida respondida pela IA");
    } catch (erro) {
      if (erroDuvida) {
        erroDuvida.textContent = "Erro ao consultar a API do Gemini: " + erro.message;
        erroDuvida.hidden = false;
      }
      if (respostaDuvida) {
        respostaDuvida.hidden = true;
      }
    } finally {
      btnPerguntar.disabled = false;
    }
  });
}

const btnLimparHistorico = document.getElementById("btnLimparHistorico");
if (btnLimparHistorico) {
  btnLimparHistorico.addEventListener("click", function () {
    historico = [];
    desenharHistorico();
  });
}

atualizarBotaoModoNoturno();
desenharListaArquivosMaterial();
desenharExemploQuestao();
configurarModoPratica("questoes");
desenharHistorico();