const botaoAdicionar = document.getElementById("btn-adicionar");
const form = document.getElementById("form-livro");
const estante = document.getElementById("estante");
const detalhe = document.getElementById("detalhe");
const fotoCapa = document.getElementById("foto-capa");
const fotoSinopse = document.getElementById("foto-sinopse");
const mensagem = document.getElementById("mensagem");
const campoTitulo = document.getElementById("titulo");
const campoSinopse = document.getElementById("sinopse");
const estrelasForm = document.getElementById("estrelas-form");

let livros = JSON.parse(localStorage.getItem("livros")) || [];
let notaNova = 0;

function salvar() {
  localStorage.setItem("livros", JSON.stringify(livros));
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

async function lerImagem(arquivo, campo) {
  if (!arquivo) return;
  mensagem.textContent = "Lendo a imagem...";
  try {
    const resultado = await Tesseract.recognize(arquivo, "por");
    campo.value = resultado.data.text.trim();
    mensagem.textContent = "Pronto! Confira o texto e corrija se precisar.";
  } catch (erro) {
    mensagem.textContent = "Não consegui ler. Tente de novo com mais luz.";
  }
}

fotoCapa.addEventListener("change", function () {
  lerImagem(fotoCapa.files[0], campoTitulo);
});

fotoSinopse.addEventListener("change", function () {
  lerImagem(fotoSinopse.files[0], campoSinopse);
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
      mostrarDetalhe(indice);
    });
    estante.appendChild(lombada);
  });
}

function mostrarDetalhe(indice) {
  const livro = livros[indice];
  detalhe.hidden = false;
  detalhe.innerHTML = "";

  const titulo = document.createElement("h2");
  titulo.textContent = livro.titulo;

  const estrelas = document.createElement("div");
  estrelas.className = "estrelas";
  desenharEstrelas(estrelas, livro.estrelas, function (nota) {
    livros[indice].estrelas = nota;
    salvar();
    mostrarDetalhe(indice);
  });

  const sinopse = document.createElement("p");
  sinopse.textContent = livro.sinopse;

  const remover = document.createElement("button");
  remover.type = "button";
  remover.className = "remover";
  remover.textContent = "Remover livro";
  remover.addEventListener("click", function () {
    livros.splice(indice, 1);
    salvar();
    detalhe.hidden = true;
    mostrarLivros();
  });

  detalhe.append(titulo, estrelas, sinopse, remover);
}

botaoAdicionar.addEventListener("click", function () {
  form.hidden = !form.hidden;
});

form.addEventListener("submit", function (evento) {
  evento.preventDefault();
  const livro = {
    titulo: campoTitulo.value,
    sinopse: campoSinopse.value,
    estrelas: notaNova
  };
  livros.push(livro);
  salvar();
  mostrarLivros();
  form.reset();
  notaNova = 0;
  atualizarEstrelasForm();
  mensagem.textContent = "";
  form.hidden = true;
});

atualizarEstrelasForm();
mostrarLivros();