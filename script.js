const formulario = document.querySelector("form");
const resultado = document.querySelector("#resultado");
const placar = document.querySelector("#placar");
const historico = document.querySelector("#historico");
const botaoLimpar = document.querySelector("#limpar-historico");
const campoNome = document.querySelector("#nome");
const campoNumero = document.querySelector("#numero");
const campoEquipe = document.querySelector("#equipe");
const campoComentario = document.querySelector("#comentario");

const coresDasEquipes = {
	"Red Bull": "#1b3d91",
	"McLaren": "#d95f00",
	"Ferrari": "#e10600",
	"Williams": "#005aff",
	"Aston Martin": "#006f62",
	"Mercedes": "#00837e"
};

const valorSalvo = localStorage.getItem("totalEnvios");
let totalEnvios = Number(valorSalvo) || 0;

const historicoSalvo = localStorage.getItem("historicoEnvios");
let listaEnvios = JSON.parse(historicoSalvo) || [];

function atualizarPlacar() {
	placar.textContent = "";

	const titulo = document.createElement("h3");
	titulo.textContent = "Placar das equipes";
	placar.append(titulo);

	const contagem = {};
	Object.keys(coresDasEquipes).forEach(function(nomeEquipe) {
		contagem[nomeEquipe] = 0;
	});

	listaEnvios.forEach(function(envio) {
		if (envio.equipe) {
			contagem[envio.equipe] = (contagem[envio.equipe] || 0) + 1;
		}
	});

	const totalVotos = listaEnvios.filter(function(envio) {
		return Boolean(envio.equipe);
	}).length;

	const equipesOrdenadas = Object.keys(contagem).sort(function(a, b) {
		return contagem[b] - contagem[a];
	});

	equipesOrdenadas.forEach(function(nomeEquipe) {
		const votos = contagem[nomeEquipe];
		const porcentagem = totalVotos > 0 ? Math.round((votos / totalVotos) * 100) : 0;
		const cor = coresDasEquipes[nomeEquipe] || "#333333";

		const linha = document.createElement("div");
		linha.className = "placar-linha";

		const topo = document.createElement("div");
		topo.className = "placar-topo";

		const nomeEl = document.createElement("span");
		nomeEl.textContent = nomeEquipe;
		nomeEl.style.color = cor;

		const infoEl = document.createElement("span");
		const palavraVoto = votos === 1 ? "voto" : "votos";
		infoEl.textContent = `${votos} ${palavraVoto} (${porcentagem}%)`;

		topo.append(nomeEl, infoEl);

		const trilha = document.createElement("div");
		trilha.className = "placar-trilha";

		const barra = document.createElement("div");
		barra.className = "placar-barra";
		barra.style.width = `${porcentagem}%`;
		barra.style.backgroundColor = cor;

		trilha.append(barra);
		linha.append(topo, trilha);
		placar.append(linha);
	});
}

function criarItemHistorico(envio) {
	const item = document.createElement("li");
	item.style.color = envio.cor;

	const conteudo = document.createElement("div");

	const textoEl = document.createElement("span");
	textoEl.textContent = envio.texto;
	conteudo.append(textoEl);

	if (envio.data) {
		const dataEl = document.createElement("small");
		dataEl.className = "data-envio";
		dataEl.textContent = `Enviado em ${envio.data}`;
		conteudo.append(dataEl);
	}

	const botaoRemover = document.createElement("button");
	botaoRemover.type = "button";
	botaoRemover.className = "btn-remover";
	botaoRemover.textContent = "Remover";

	botaoRemover.addEventListener("click", function() {
		item.remove();
		listaEnvios = listaEnvios.filter(function(itemSalvo) {
			return itemSalvo.id !== envio.id;
		});
		localStorage.setItem("historicoEnvios", JSON.stringify(listaEnvios));
		atualizarPlacar();
	});

	item.append(conteudo, botaoRemover);
	historico.prepend(item);
}

let atualizouDados = false;
listaEnvios.forEach(function(envio, indice) {
	if (!envio.id) {
		envio.id = Date.now() + indice;
		atualizouDados = true;
	}
	if (!envio.equipe) {
		const encontrada = Object.keys(coresDasEquipes).find(function(nomeEquipe) {
			return (envio.texto || "").includes(`Sua equipe favorita é: ${nomeEquipe}.`);
		});
		if (encontrada) {
			envio.equipe = encontrada;
			atualizouDados = true;
		}
	}
	criarItemHistorico(envio);
});
if (atualizouDados) {
	localStorage.setItem("historicoEnvios", JSON.stringify(listaEnvios));
}

atualizarPlacar();

formulario.addEventListener("submit", function(evento) {
	evento.preventDefault();

	const nome = campoNome.value.trim();

	if (nome === "") {
		resultado.textContent = "Por favor, digite seu nome antes de enviar.";
		resultado.style.color = "#333333";
		campoNome.focus();
		return;
	}

	const numero = campoNumero.value;
	const equipe = campoEquipe.options[campoEquipe.selectedIndex].text;
	const comentario = campoComentario.value.trim();

	let mensagem = `Valeu, ${nome}! Sua equipe favorita é: ${equipe}.`;

	if (numero !== "") {
		mensagem = mensagem + ` Número favorito: ${numero}.`;
	} else {
		mensagem = mensagem + ` Você não informou um número favorito.`;
	}

	if (comentario !== "") {
		mensagem = mensagem + ` Comentário: ${comentario}.`;
	}

	totalEnvios = totalEnvios + 1;
	localStorage.setItem("totalEnvios", totalEnvios);
	mensagem = mensagem + ` (Total de envios: ${totalEnvios})`;
	resultado.textContent = mensagem;

	const corDaEquipe = coresDasEquipes[equipe] || "#333333";
	resultado.style.color = corDaEquipe;

	const dataHora = new Date().toLocaleString("pt-BR", {
		dateStyle: "short",
		timeStyle: "short"
	});

	const novoEnvio = {
		id: Date.now(),
		equipe: equipe,
		texto: mensagem,
		cor: corDaEquipe,
		data: dataHora
	};

	criarItemHistorico(novoEnvio);
	listaEnvios.push(novoEnvio);
	localStorage.setItem("historicoEnvios", JSON.stringify(listaEnvios));
	atualizarPlacar();

	formulario.reset();
	campoNome.focus();
});

botaoLimpar.addEventListener("click", function() {
	historico.textContent = "";
	resultado.textContent = "";
	listaEnvios = [];
	totalEnvios = 0;
	localStorage.removeItem("historicoEnvios");
	localStorage.removeItem("totalEnvios");
	atualizarPlacar();
});
