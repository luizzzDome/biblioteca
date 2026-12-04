const CONFIANCA_MINIMA = 72;

const SIGLAS_VALIDAS = [
  "EUA", "ONU", "DNA", "FBI", "CIA", "PIB", "USP", "OMS", "OVNI",
  "UE", "TV", "RJ", "SP", "DF", "NÃO", "SIM", "ELE", "ELA", "TUDO", "NADA"
];
const LETRAS_SOZINHAS_VALIDAS = ["a", "e", "o", "à", "é", "ó"];

function lerArmazenado(chave, padrao) {
  try {
    return JSON.parse(localStorage.getItem(chave)) || padrao;
  } catch (erro) {
    return padrao;
  }
}

const botaoEstante = document.getElementById("btn-estante");
const botaoCancelar = document.getElementById("btn-cancelar");
const botaoSalvarForm = document.getElementById("btn-salvar-form");
const tituloForm = document.getElementById("titulo-form");
const botaoMes = document.getElementById("btn-mes");
const campoMes = document.getElementById("livros-mes");
const parabens = document.getElementById("parabens");
const cartaoLendo = document.getElementById("lendo");
const listaLendo = document.getElementById("lista-lendo");
const campoBusca = document.getElementById("busca");
const resumo = document.getElementById("resumo");
const vazio = document.getElementById("vazio");
const estante = document.getElementById("estante");
const detalhe = document.getElementById("detalhe");
const modalForm = document.getElementById("modal-form");
const form = document.getElementById("form-livro");
const fotoCapa = document.getElementById("foto-capa");
const previaCapa = document.getElementById("previa-capa");
const fotoSinopse = document.getElementById("foto-sinopse");
const mensagem = document.getElementById("mensagem");
const aviso = document.getElementById("aviso");
const campoTitulo = document.getElementById("titulo");
const campoAutor = document.getElementById("autor");
const campoSinopse = document.getElementById("sinopse");
const campoDescricao = document.getElementById("descricao");
const campoPaginas = document.getElementById("paginas");
const campoPaginasLidas = document.getElementById("paginas-lidas");
const estrelasForm = document.getElementById("estrelas-form");

let livros = lerArmazenado("livros", []);
let leituraMes = lerArmazenado("leituraMes", {});
let notaNova = 0;
let capaNova = "";
let editando = -1;
let ultimaLargura = 0;

/* ---------- Botão + (ligado primeiro, antes de tudo) ---------- */

function abrirForm() {
  modalForm.hidden = false;
  document.body.classList.add("sem-rolagem");
}

function limparForm() {
  form.reset();
  editando = -1;
  notaNova = 0;
  capaNova = "";
  previaCapa.hidden = true;
  previaCapa.removeAttribute("src");
  aviso.hidden = true;
  mensagem.textContent = "";
  tituloForm.textContent = "Novo livro";
  botaoSalvarForm.textContent = "Salvar livro";
  atualizarEstrelasForm();
}

function fecharForm() {
  modalForm.hidden = true;
  document.body.classList.remove("sem-rolagem");
  limparForm();
}

document.getElementById("btn-adicionar").addEventListener("click", abrirForm);

/* ---------- Utilidades ---------- */

function salvar() {
  try {
    localStorage.setItem("livros", JSON.stringify(livros));
    return true;
  } catch (erro) {
    alert("O espaço do aparelho para os livros acabou. Remova algum livro para salvar outro.");
    return false;
  }
}

function textoSimples(texto) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .toLowerCase()
    .trim();
}

function jaExiste(titulo, ignorar) {
  const alvo = textoSimples(titulo);
  return livros.some(function (livro, indice) {
    return indice !== ignorar && textoSimples(livro.titulo) === alvo;
  });
}

function corDaLombada(titulo) {
  let numero = 0;
  for (const letra of titulo) {
    numero = (numero * 31 + letra.charCodeAt(0)) % 360;
  }
  return "hsl(" + numero + ", 40%, 68%)";
}

/* ---------- Livros lidos no mês ---------- */

function chaveDoMes() {
  const hoje = new Date();
  return hoje.getFullYear() + "-" + (hoje.getMonth() + 1);
}

function mostrarMes() {
  const nomeDoMes = new Date().toLocaleDateString("pt-BR", { month: "long" });
  document.getElementById("titulo-mes").textContent = "Leituras de " + nomeDoMes;

  const quantidade = leituraMes[chaveDoMes()] || 0;
  campoMes.value = quantidade > 0 ? quantidade : "";

  if (quantidade > 0) {
    parabens.hidden = false;
    parabens.textContent =
      "🎉 PARABÉNS! VOCÊ LEU " + quantidade + (quantidade === 1 ? " LIVRO" : " LIVROS") + " NESSE MÊS!";
  } else {
    parabens.hidden = true;
  }
}

botaoMes.addEventListener("click", function () {
  const quantidade = Math.floor(Number(campoMes.value));
  if (!(quantidade >= 0) || quantidade > 999) return;
  leituraMes[chaveDoMes()] = quantidade;
  try {
    localStorage.setItem("leituraMes", JSON.stringify(leituraMes));
  } catch (erro) {}
  mostrarMes();
});

/* ---------- Progresso de leitura ---------- */

function porcentagem(livro) {
  if (!(livro.paginas > 0)) return 0;
  return Math.round(((livro.paginasLidas || 0) / livro.paginas) * 100);
}

function criarBarra(percentual) {
  const barra = document.createElement("div");
  barra.className = "barra";
  const cheia = document.createElement("div");
  cheia.className = "barra-cheia";
  cheia.style.width = percentual + "%";
  barra.appendChild(cheia);
  return barra;
}

function mostrarLendo() {
  listaLendo.innerHTML = "";
  let quantos = 0;

  livros.forEach(function (livro, indice) {
    if (!(livro.paginas > 0) || (livro.paginasLidas || 0) >= livro.paginas) return;
    quantos++;

    const item = document.createElement("button");
    item.type = "button";
    item.className = "item-lendo";

    const titulo = document.createElement("strong");
    titulo.textContent = livro.titulo;
    const texto = document.createElement("small");
    texto.textContent =
      (livro.paginasLidas || 0) + " de " + livro.paginas + " páginas · " + porcentagem(livro) + "%";

    item.append(titulo, criarBarra(porcentagem(livro)), texto);
    item.addEventListener("click", function () {
      mostrarDetalhe(indice);
    });
    listaLendo.appendChild(item);
  });

  cartaoLendo.hidden = quantos === 0;
}

function adicionarProgresso(ficha, livro, indice) {
  const subtitulo = document.createElement("h3");
  subtitulo.textContent = "Progresso de leitura";
  ficha.append(subtitulo);

  if (!(livro.paginas > 0)) {
    const linha = document.createElement("div");
    linha.className = "progresso-linha";
    const campo = document.createElement("input");
    campo.type = "number";
    campo.min = "1";
    campo.inputMode = "numeric";
    campo.placeholder = "Total de páginas do livro";
    const salvarTotal = document.createElement("button");
    salvarTotal.type = "button";
    salvarTotal.textContent = "Salvar";
    salvarTotal.addEventListener("click", function () {
      const total = Math.floor(Number(campo.value));
      if (!(total > 0)) return;
      livros[indice].paginas = total;
      livros[indice].paginasLidas = 0;
      salvar();
      mostrarLendo();
      mostrarDetalhe(indice);
    });
    linha.append(campo, salvarTotal);
    ficha.append(linha);
    return;
  }

  const lidas = livro.paginasLidas || 0;
  const percentual = porcentagem(livro);

  const texto = document.createElement("p");
  texto.className = "progresso-texto";
  texto.textContent =
    lidas + " de " + livro.paginas + " páginas · " + percentual + "%" +
    (percentual >= 100 ? " ✅ Livro concluído!" : "");
  ficha.append(criarBarra(percentual), texto);

  const linha = document.createElement("div");
  linha.className = "progresso-linha";
  const campo = document.createElement("input");
  campo.type = "number";
  campo.min = "0";
  campo.max = String(livro.paginas);
  campo.inputMode = "numeric";
  campo.value = lidas;
  campo.setAttribute("aria-label", "Páginas lidas");
  const atualizar = document.createElement("button");
  atualizar.type = "button";
  atualizar.textContent = "Atualizar";
  atualizar.addEventListener("click", function () {
    let novas = Math.floor(Number(campo.value));
    if (!(novas >= 0)) return;
    novas = Math.min(novas, livro.paginas);
    livros[indice].paginasLidas = novas;
    salvar();
    mostrarLendo();
    mostrarDetalhe(indice);
  });
  linha.append(campo, atualizar);

  const alterar = document.createElement("button");
  alterar.type = "button";
  alterar.className = "ler-mais";
  alterar.textContent = "Alterar total de páginas";
  alterar.addEventListener("click", function () {
    const resposta = prompt("Total de páginas do livro:", livro.paginas);
    if (resposta === null) return;
    const total = Math.floor(Number(resposta));
    if (!(total > 0)) return;
    livros[indice].paginas = total;
    livros[indice].paginasLidas = Math.min(lidas, total);
    salvar();
    mostrarLendo();
    mostrarDetalhe(indice);
  });

  ficha.append(linha, alterar);
}

/* ---------- Estrelas (com meia estrela) ---------- */

function desenharEstrelas(container, nota, aoClicar) {
  container.innerHTML = "";
  for (let i = 1; i <= 5; i++) {
    const estrela = document.createElement("button");
    estrela.type = "button";
    estrela.className = "estrela";
    estrela.setAttribute("aria-label", "Dar nota " + i);

    const preenchimento = nota >= i ? 100 : nota >= i - 0.5 ? 50 : 0;
    estrela.innerHTML =
      '<span class="estrela-base">★</span>' +
      '<span class="estrela-cheia" style="width:' + preenchimento + '%"><span>★</span></span>';

    estrela.addEventListener("click", function (evento) {
      const caixa = estrela.getBoundingClientRect();
      const metadeEsquerda = evento.clientX - caixa.left < caixa.width / 2;
      aoClicar(metadeEsquerda ? i - 0.5 : i);
    });
    container.appendChild(estrela);
  }

  const numero = document.createElement("span");
  numero.className = "nota-numero";
  numero.textContent = nota ? String(nota).replace(".", ",") + " / 5" : "Sem nota";
  container.appendChild(numero);
}

function atualizarEstrelasForm() {
  desenharEstrelas(estrelasForm, notaNova, function (nota) {
    notaNova = nota;
    atualizarEstrelasForm();
  });
}

/* ---------- Fotos ---------- */

function reduzirImagem(arquivo, larguraMax) {
  return new Promise(function (resolve) {
    const img = new Image();
    img.onload = function () {
      const escala = Math.min(1, larguraMax / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = img.width * escala;
      canvas.height = img.height * escala;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.6));
    };
    img.src = URL.createObjectURL(arquivo);
  });
}

function prepararImagem(arquivo) {
  return new Promise(function (resolve) {
    const img = new Image();
    img.onload = function () {
      const escala = 1800 / img.width;
      const canvas = document.createElement("canvas");
      canvas.width = img.width * escala;
      canvas.height = img.height * escala;
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

      const dados = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const px = dados.data;
      for (let i = 0; i < px.length; i += 4) {
        const cinza = 0.299 * px[i] + 0.587 * px[i + 1] + 0.114 * px[i + 2];
        const valor = Math.max(0, Math.min(255, (cinza - 128) * 1.5 + 128));
        px[i] = px[i + 1] = px[i + 2] = valor;
      }
      ctx.putImageData(dados, 0, 0);
      resolve(canvas);
    };
    img.src = URL.createObjectURL(arquivo);
  });
}

function miolo(palavra) {
  return palavra.replace(/^[^A-Za-zÀ-ÿ0-9]+|[^A-Za-zÀ-ÿ0-9]+$/g, "");
}

function temMinuscula(palavra) {
  return /[a-zà-ÿ]/.test(palavra);
}

function removerRuidos(texto) {
  const palavras = texto.split(" ");
  return palavras
    .filter(function (palavra, i) {
      const nucleo = miolo(palavra);

      // só símbolos
      if (!nucleo) return false;

      // letra sozinha que não existe em português
      if (
        nucleo.length === 1 &&
        /[A-Za-zÀ-ÿ]/.test(nucleo) &&
        !LETRAS_SOZINHAS_VALIDAS.includes(nucleo.toLowerCase())
      ) {
        return false;
      }

      // palavra curta em maiúsculas no meio de texto normal
      const ehMaiuscula =
        nucleo.length >= 2 && nucleo.length <= 4 && /^[A-ZÀ-Ý]+$/.test(nucleo);
      if (ehMaiuscula && !SIGLAS_VALIDAS.includes(nucleo)) {
        const antes = i > 0 ? palavras[i - 1] : "";
        const depois = i < palavras.length - 1 ? palavras[i + 1] : "";
        if (temMinuscula(antes) && temMinuscula(depois)) return false;
      }

      return true;
    })
    .join(" ");
}

function limparTexto(texto) {
  const linhas = texto
    .split("\n")
    .map(function (linha) {
      return linha.replace(/[|¦_~]/g, " ").replace(/\s+/g, " ").trim();
    })
    .filter(function (linha) {
      const letras = (linha.match(/[A-Za-zÀ-ÿ]/g) || []).length;
      return linha.length >= 6 && letras / linha.length > 0.65;
    });

  let resultado = "";
  linhas.forEach(function (linha) {
    if (resultado.endsWith("-")) {
      resultado = resultado.slice(0, -1) + linha;
    } else {
      resultado += (resultado ? " " : "") + linha;
    }
  });

  const limpo = resultado
    .replace(/\s+/g, " ")
    .replace(/\s+([,.;:!?])/g, "$1")
    .trim();

  return removerRuidos(limpo).replace(/\s+([,.;:!?])/g, "$1");
}

function limparResultado(dados) {
  let linhas;
  if (dados.lines && dados.lines.length) {
    linhas = dados.lines
      .filter(function (linha) {
        return linha.confidence >= CONFIANCA_MINIMA;
      })
      .map(function (linha) {
        return linha.words
          .filter(function (palavra) {
            return palavra.confidence >= 30 && /[A-Za-zÀ-ÿ0-9]/.test(palavra.text);
          })
          .map(function (palavra) {
            return palavra.text;
          })
          .join(" ");
      });
  } else {
    linhas = dados.text.split("\n");
  }
  return limparTexto(linhas.join("\n"));
}

async function lerSinopse(arquivo) {
  if (!arquivo) return;
  mensagem.textContent = "Lendo a sinopse...";
  try {
    const imagem = await prepararImagem(arquivo);
    const resultado = await Tesseract.recognize(imagem, "por");
    const texto = limparResultado(resultado.data);
    if (texto) {
      campoSinopse.value = texto;
      mensagem.textContent = "Pronto! Confira o texto e corrija o que precisar.";
    } else {
      mensagem.textContent =
        "Não consegui ler bem. Tente com mais luz ou use “Digitalizar texto” no campo abaixo.";
    }
  } catch (erro) {
    mensagem.textContent = "Não consegui ler. Tente de novo com mais luz.";
  }
}

fotoCapa.addEventListener("change", async function () {
  const arquivo = fotoCapa.files[0];
  if (!arquivo) return;
  capaNova = await reduzirImagem(arquivo, 240);
  previaCapa.src = capaNova;
  previaCapa.hidden = false;
});

fotoSinopse.addEventListener("change", function () {
  lerSinopse(fotoSinopse.files[0]);
});

/* ---------- Estante ---------- */

function livrosPorPrateleira() {
  const largura = document.querySelector("main").clientWidth - 56;
  return Math.max(3, Math.floor((largura + 4) / 48));
}

function atualizarResumo() {
  const total = livros.length;
  let texto = total + (total === 1 ? " livro" : " livros");
  const avaliados = livros.filter(function (livro) {
    return livro.estrelas > 0;
  });
  if (avaliados.length) {
    const soma = avaliados.reduce(function (acc, livro) {
      return acc + livro.estrelas;
    }, 0);
    texto += " · nota média " + (soma / avaliados.length).toFixed(1).replace(".", ",");
  }
  resumo.textContent = texto;
}

function criarLombada(livro, indice) {
  const lombada = document.createElement("button");
  lombada.type = "button";
  lombada.className = "lombada";
  lombada.textContent = livro.titulo;
  lombada.style.background = corDaLombada(livro.titulo);
  lombada.style.height = 150 + (livro.titulo.length % 5) * 12 + "px";
  lombada.addEventListener("click", function () {
    document.querySelectorAll(".lombada.saindo").forEach(function (outra) {
      outra.classList.remove("saindo");
    });
    lombada.classList.add("saindo");
    setTimeout(function () {
      mostrarDetalhe(indice);
    }, 350);
  });
  return lombada;
}

function mostrarLivros() {
  atualizarResumo();
  mostrarLendo();
  const termo = textoSimples(campoBusca.value);

  const visiveis = [];
  livros.forEach(function (livro, indice) {
    if (!termo || textoSimples(livro.titulo + " " + (livro.autor || "")).includes(termo)) {
      visiveis.push({ livro: livro, indice: indice });
    }
  });

  estante.innerHTML = "";
  const porPrateleira = livrosPorPrateleira();
  for (let i = 0; i < visiveis.length; i += porPrateleira) {
    const prateleira = document.createElement("div");
    prateleira.className = "prateleira";
    visiveis.slice(i, i + porPrateleira).forEach(function (item) {
      prateleira.appendChild(criarLombada(item.livro, item.indice));
    });
    estante.appendChild(prateleira);
  }

  if (estante.hidden || visiveis.length > 0) {
    vazio.hidden = true;
  } else {
    vazio.hidden = false;
    vazio.textContent = livros.length
      ? "Nenhum livro encontrado para “" + campoBusca.value + "”."
      : "Sua estante está vazia. Toque no + para adicionar o primeiro livro.";
  }
}

function mostrarEstante(mostrar) {
  estante.hidden = !mostrar;
  botaoEstante.textContent = mostrar ? "📚 Esconder estante" : "📚 Ver estante";
  mostrarLivros();
}

botaoEstante.addEventListener("click", function () {
  mostrarEstante(estante.hidden);
});

campoBusca.addEventListener("input", function () {
  if (estante.hidden) {
    mostrarEstante(true);
  } else {
    mostrarLivros();
  }
});

/* ---------- Ficha do livro ---------- */

function abrirEdicao(indice) {
  const livro = livros[indice];
  fecharDetalhe();

  editando = indice;
  tituloForm.textContent = "Editar livro";
  botaoSalvarForm.textContent = "Salvar alterações";
  campoTitulo.value = livro.titulo;
  campoAutor.value = livro.autor || "";
  campoSinopse.value = livro.sinopse || "";
  campoDescricao.value = livro.descricao || "";
  campoPaginas.value = livro.paginas || "";
  campoPaginasLidas.value = livro.paginasLidas || "";
  notaNova = livro.estrelas || 0;
  capaNova = livro.capa || "";
  if (capaNova) {
    previaCapa.src = capaNova;
    previaCapa.hidden = false;
  }
  atualizarEstrelasForm();
  abrirForm();
}

function mostrarDetalhe(indice) {
  const livro = livros[indice];
  const abrindo = detalhe.hidden;
  detalhe.hidden = false;
  document.body.classList.add("sem-rolagem");
  detalhe.innerHTML = "";

  const ficha = document.createElement("article");
  ficha.className = "ficha";
  if (abrindo) ficha.classList.add("animar");

  const topo = document.createElement("div");
  topo.className = "livro-topo";

  let capa;
  if (livro.capa) {
    capa = document.createElement("img");
    capa.src = livro.capa;
    capa.alt = "Capa de " + livro.titulo;
    capa.className = "capa";
  } else {
    capa = document.createElement("div");
    capa.className = "capa capa-vazia";
    capa.style.background = corDaLombada(livro.titulo);
    capa.textContent = "📖";
  }

  const info = document.createElement("div");
  const titulo = document.createElement("h2");
  titulo.textContent = livro.titulo;

  const estrelas = document.createElement("div");
  estrelas.className = "estrelas";
  desenharEstrelas(estrelas, livro.estrelas, function (nota) {
    livros[indice].estrelas = nota;
    salvar();
    atualizarResumo();
    mostrarDetalhe(indice);
  });

  info.append(titulo);
  if (livro.autor) {
    const autor = document.createElement("p");
    autor.className = "autor";
    autor.textContent = "por " + livro.autor;
    info.append(autor);
  }
  info.append(estrelas);
  topo.append(capa, info);
  ficha.append(topo);

  adicionarProgresso(ficha, livro, indice);

  if (livro.descricao) {
    const subtituloDescricao = document.createElement("h3");
    subtituloDescricao.textContent = "Minha descrição";
    const textoDescricao = document.createElement("p");
    textoDescricao.textContent = livro.descricao;
    ficha.append(subtituloDescricao, textoDescricao);
  }

  const subtituloSinopse = document.createElement("h3");
  subtituloSinopse.textContent = "Sinopse";
  const textoSinopse = document.createElement("p");
  textoSinopse.className = "sinopse";
  textoSinopse.textContent = livro.sinopse || "Sem sinopse.";
  ficha.append(subtituloSinopse, textoSinopse);

  if (livro.sinopse && livro.sinopse.length > 300) {
    textoSinopse.classList.add("recolhida");
    const lerMais = document.createElement("button");
    lerMais.type = "button";
    lerMais.className = "ler-mais";
    lerMais.textContent = "Ler mais";
    lerMais.addEventListener("click", function () {
      const recolhida = textoSinopse.classList.toggle("recolhida");
      lerMais.textContent = recolhida ? "Ler mais" : "Ler menos";
    });
    ficha.append(lerMais);
  }

  const acoes = document.createElement("div");
  acoes.className = "acoes";

  const fechar = document.createElement("button");
  fechar.type = "button";
  fechar.className = "fechar";
  fechar.textContent = "Voltar";
  fechar.addEventListener("click", fecharDetalhe);

  const editar = document.createElement("button");
  editar.type = "button";
  editar.className = "fechar";
  editar.textContent = "Editar";
  editar.addEventListener("click", function () {
    abrirEdicao(indice);
  });

  const remover = document.createElement("button");
  remover.type = "button";
  remover.className = "remover";
  remover.textContent = "Remover";
  remover.addEventListener("click", function () {
    if (!confirm("Remover este livro?")) return;
    livros.splice(indice, 1);
    salvar();
    fecharDetalhe();
  });

  acoes.append(fechar, editar, remover);
  ficha.append(acoes);
  detalhe.append(ficha);
}

function fecharDetalhe() {
  detalhe.hidden = true;
  document.body.classList.remove("sem-rolagem");
  mostrarLivros();
}

detalhe.addEventListener("click", function (evento) {
  if (evento.target === detalhe) fecharDetalhe();
});

/* ---------- Formulário de livro (novo e edição) ---------- */

botaoCancelar.addEventListener("click", fecharForm);

campoTitulo.addEventListener("input", function () {
  aviso.hidden = !(campoTitulo.value.trim() && jaExiste(campoTitulo.value, editando));
});

form.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const titulo = campoTitulo.value.trim().replace(/\s+/g, " ");

  if (jaExiste(titulo, editando)) {
    aviso.hidden = false;
    campoTitulo.focus();
    return;
  }

  const paginas = Math.floor(Number(campoPaginas.value)) || 0;
  let paginasLidas = Math.floor(Number(campoPaginasLidas.value)) || 0;
  if (!paginas) paginasLidas = 0;
  paginasLidas = Math.min(paginasLidas, paginas);

  const dados = {
    titulo: titulo,
    autor: campoAutor.value.trim(),
    capa: capaNova,
    sinopse: campoSinopse.value,
    descricao: campoDescricao.value,
    paginas: paginas,
    paginasLidas: paginasLidas,
    estrelas: notaNova
  };

  if (editando >= 0) {
    const indice = editando;
    const anterior = livros[indice];
    livros[indice] = dados;
    if (!salvar()) {
      livros[indice] = anterior;
      return;
    }
    fecharForm();
    mostrarLivros();
    mostrarDetalhe(indice);
    return;
  }

  livros.unshift(dados);
  if (!salvar()) {
    livros.shift();
    return;
  }

  fecharForm();
  campoBusca.value = "";
  mostrarEstante(true);
});

/* ---------- Teclado e tamanho da tela ---------- */

document.addEventListener("keydown", function (evento) {
  if (evento.key !== "Escape") return;
  if (!detalhe.hidden) {
    fecharDetalhe();
  } else if (!modalForm.hidden) {
    fecharForm();
  }
});

let esperaResize;
window.addEventListener("resize", function () {
  clearTimeout(esperaResize);
  esperaResize = setTimeout(function () {
    const largura = document.querySelector("main").clientWidth;
    if (largura !== ultimaLargura) {
      ultimaLargura = largura;
      mostrarLivros();
    }
  }, 200);
});

ultimaLargura = document.querySelector("main").clientWidth;
mostrarMes();
atualizarEstrelasForm();
mostrarLivros();