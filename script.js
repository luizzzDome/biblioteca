const botaoAdicionar = document.getElementById("btn-adicionar");
const botaoEstante = document.getElementById("btn-estante");
const form = document.getElementById("form-livro");
const estante = document.getElementById("estante");
const detalhe = document.getElementById("detalhe");
const fotoCapa = document.getElementById("foto-capa");
const previaCapa = document.getElementById("previa-capa");
const fotoSinopse = document.getElementById("foto-sinopse");
const mensagem = document.getElementById("mensagem");
const campoTitulo = document.getElementById("titulo");
const campoSinopse = document.getElementById("sinopse");
const campoDescricao = document.getElementById("descricao");
const estrelasForm = document.getElementById("estrelas-form");

let livros = JSON.parse(localStorage.getItem("livros")) || [];
let notaNova = 0;
let capaNova = "";

function salvar() {
  try {
    localStorage.setItem("livros", JSON.stringify(livros));
  } catch (erro) {
    alert("Sem espaço para salvar. Remova algum livro.");
  }
}

function desenharEstrelas(container, nota, aoClicar) {
  container.innerHTML = "";
  for (let i = 1; i <= 5; i++) {
    const estrela = document.createElement("button");
    estrela.type = "button";
    estrela.textContent = i <= nota ? "★" : "☆";
    estrela.setAttribute("aria-label", i + " estrelas");
    estrela.addEventListener("click", function () {
      aoClicar(i);
    });
    container.appendChild(estrela);
  }
}

function atualizarEstrelasForm() {
  desenharEstrelas(estrelasForm, notaNova, function (nota) {
    notaNova = nota;
    atualizarEstrelasForm();
  });
}

function reduzirImagem(arquivo, larguraMax) {
  return new Promise(function (resolve) {
    const img = new Image();
    img.onload = function () {
      const escala = Math.min(1, larguraMax / img.width);
      const canvas = document.createElement("canvas");
      canvas.width = img.width * escala;
      canvas.height = img.height * escala;
      canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL("image/jpeg", 0.7));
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

function limparTexto(texto) {
  return texto
    .split("\n")
    .filter(function (linha) {
      const limpa = linha.trim();
      const letras = (limpa.match(/[A-Za-zÀ-ÿ]/g) || []).length;
      return limpa.length >= 20 && letras / limpa.length > 0.65;
    })
    .join(" ");
}

async function lerSinopse(arquivo) {
  if (!arquivo) return;
  mensagem.textContent = "Lendo a sinopse...";
  try {
    const imagem = await prepararImagem(arquivo);
    const resultado = await Tesseract.recognize(imagem, "por");
    campoSinopse.value = limparTexto(resultado.data.text);
    mensagem.textContent = "Pronto! Confira o texto e corrija o que precisar.";
  } catch (erro) {
    mensagem.textContent = "Não consegui ler. Tente de novo com mais luz.";
  }
}

fotoCapa.addEventListener("change", async function () {
  const arquivo = fotoCapa.files[0];
  if (!arquivo) return;
  capaNova = await reduzirImagem(arquivo, 300);
  previaCapa.src = capaNova;
  previaCapa.hidden = false;
});

fotoSinopse.addEventListener("change", function () {
  lerSinopse(fotoSinopse.files[0]);
});

function corDaLombada(titulo) {
  let numero = 0;
  for (const letra of titulo) {
    numero = (numero * 31 + letra.charCodeAt(0)) % 360;
  }
  return "hsl(" + numero + ", 40%, 68%)";
}

function mostrarLivros() {
  estante.innerHTML = "";
  livros.forEach(function (livro, indice) {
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
        detalhe.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 350);
    });
    estante.appendChild(lombada);
  });
}

function adicionarSecao(nome, texto) {
  const subtitulo = document.createElement("h3");
  subtitulo.textContent = nome;
  const paragrafo = document.createElement("p");
  paragrafo.textContent = texto;
  detalhe.append(subtitulo, paragrafo);
}

function mostrarDetalhe(indice) {
  const livro = livros[indice];
  detalhe.hidden = false;
  detalhe.innerHTML = "";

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
    mostrarDetalhe(indice);
  });

  info.append(titulo, estrelas);
  topo.append(capa, info);
  detalhe.append(topo);

  if (livro.descricao) {
    adicionarSecao("Minha descrição", livro.descricao);
  }
  adicionarSecao("Sinopse", livro.sinopse || "Sem sinopse.");

  const acoes = document.createElement("div");
  acoes.className = "acoes";

  const fechar = document.createElement("button");
  fechar.type = "button";
  fechar.className = "fechar";
  fechar.textContent = "Voltar à estante";
  fechar.addEventListener("click", function () {
    detalhe.hidden = true;
    mostrarLivros();
  });

  const remover = document.createElement("button");
  remover.type = "button";
  remover.className = "remover";
  remover.textContent = "Remover livro";
  remover.addEventListener("click", function () {
    if (!confirm("Remover este livro?")) return;
    livros.splice(indice, 1);
    salvar();
    detalhe.hidden = true;
    mostrarLivros();
  });

  acoes.append(fechar, remover);
  detalhe.append(acoes);
}

function mostrarEstante(mostrar) {
  estante.hidden = !mostrar;
  botaoEstante.textContent = mostrar ? "📚 Esconder estante" : "📚 Ver estante";
  if (!mostrar) detalhe.hidden = true;
}

botaoEstante.addEventListener("click", function () {
  mostrarEstante(estante.hidden);
});

botaoAdicionar.addEventListener("click", function () {
  form.hidden = !form.hidden;
});

form.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const livro = {
    titulo: campoTitulo.value,
    capa: capaNova,
    sinopse: campoSinopse.value,
    descricao: campoDescricao.value,
    estrelas: notaNova
  };
  livros.push(livro);
  salvar();
  mostrarLivros();
  form.reset();
  notaNova = 0;
  capaNova = "";
  previaCapa.hidden = true;
  atualizarEstrelasForm();
  mensagem.textContent = "";
  form.hidden = true;
  mostrarEstante(true);
});

atualizarEstrelasForm();
mostrarLivros();