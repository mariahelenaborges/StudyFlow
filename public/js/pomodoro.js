const FASES = {
    foco: { nome: "Foco", duracao: 25 * 60 },
    curta: { nome: "Pausa curta", duracao: 5 * 60 },
    longa: { nome: "Pausa longa", duracao: 15 * 60 }
};

const el = id => document.getElementById(id);
let fase = "foco";
let restante = FASES.foco.duracao;
let ciclos = 0;
let relogio = null;
let fim = 0;

function mostrar() {
    const min = String(Math.floor(restante / 60)).padStart(2, "0");
    const seg = String(restante % 60).padStart(2, "0");
    el("tempo").textContent = `${min}:${seg}`;
    el("ciclos").textContent = ciclos;
    document.title = `${min}:${seg} - StudyFlow`;
}

function parar() {
    clearInterval(relogio);
    relogio = null;
    el("iniciar").textContent = "Iniciar";
}

function mudarFase(nova) {
    parar();
    fase = nova;
    restante = FASES[nova].duracao;
    el("fase").textContent = FASES[nova].nome;
    mostrar();
}


function proximaFase(concluiu) {
    if (fase !== "foco") return mudarFase("foco");
    if (concluiu) ciclos++;
    mudarFase(concluiu && ciclos % 4 === 0 ? "longa" : "curta");
}

function tique() {

    restante = Math.max(0, Math.round((fim - Date.now()) / 1000));
    mostrar();
    if (restante === 0) {
        proximaFase(true);
        alert(`Tempo! Próxima fase: ${FASES[fase].nome}`);
    }
}

el("iniciar").addEventListener("click", () => {
    if (relogio) return parar();
    fim = Date.now() + restante * 1000;
    relogio = setInterval(tique, 500);
    el("iniciar").textContent = "Pausar";
});
el("pular").addEventListener("click", () => proximaFase(false));
el("zerar").addEventListener("click", () => { ciclos = 0; mudarFase("foco"); });

const seletor = el("tarefa-foco");
function mostrarEtapas() {
    document.querySelectorAll("[data-tarefa]").forEach(lista => {
        lista.hidden = lista.dataset.tarefa !== seletor.value;
    });
}
if (seletor) {
    seletor.addEventListener("change", mostrarEtapas);
    mostrarEtapas();
}

document.querySelectorAll("[data-etapa]").forEach(caixa => {
    caixa.addEventListener("change", async () => {
        try {
            const resposta = await fetch(`/pomodoro/etapas/${caixa.dataset.etapa}`, {
                method: "POST",
                body: new URLSearchParams({ concluida: caixa.checked })
            });
            if (!resposta.ok) throw new Error();
        } catch {
            caixa.checked = !caixa.checked;
            alert("Não foi possível salvar a etapa.");
        }
    });
});

const botaoTema = el("tema");
function aplicarTema(escuro) {
    document.body.classList.toggle("escuro", escuro);
    botaoTema.textContent = escuro ? "Modo claro" : "Modo escuro";
    botaoTema.setAttribute("aria-pressed", escuro);
    try { localStorage.setItem("tema", escuro ? "escuro" : "claro"); } catch {}
}
let temaSalvo;
try { temaSalvo = localStorage.getItem("tema"); } catch {}
aplicarTema(temaSalvo === "escuro");
botaoTema.addEventListener("click", () =>
    aplicarTema(!document.body.classList.contains("escuro")));
