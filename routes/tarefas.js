const express = require("express");
const router = express.Router();
const { Atividade, Etapa } = require("../models");
const { filtroDono } = require("../middlewares/autorizacao");

function buscarEtapa(req) {
    return Etapa.findOne({
        where: { id: req.params.id },
        include: [{ model: Atividade, as: "atividade", where: filtroDono(req), required: true }]
    });
}

router.get("/", async (req, res) => {
    const lista = await Atividade.findAll({
        where: filtroDono(req),
        include: [{ model: Etapa, as: "etapas" }],
        order: [["entrega", "ASC"], [{ model: Etapa, as: "etapas" }, "id", "ASC"]]
    });
    const atividades = lista.map(a => {
        const tarefa = a.toJSON();
        const total = tarefa.etapas.length;
        const feitas = tarefa.etapas.filter(e => e.concluida).length;
        const progresso = total ? Math.round(feitas / total * 100) : (tarefa.concluida ? 100 : 0);
        return { ...tarefa, total, feitas, progresso };
    });
    const soma = atividades.reduce((s, a) => s + a.progresso, 0);
    const progressoGeral = atividades.length ? Math.round(soma / atividades.length) : 0;
    res.render("atividades", { atividades, progressoGeral });
});

router.post("/criar", async (req, res) => {
    const { nome, materia, tipo, entrega } = req.body;
    if (!nome || !materia || !tipo || !entrega) {
        console.log("Campos vazios");
        return res.redirect("/tarefas");
    }
    await Atividade.create({ nome, materia, tipo, entrega, estudanteId: req.user.id });
    res.redirect("/tarefas");
});

router.get("/editar/:id", async (req, res) => {
    const atividade = await Atividade.findOne({ where: { id: req.params.id, ...filtroDono(req) } });
    if (!atividade) {
        return res.send("Atividade nao encontrada");
    }
    res.render("editarAtividade", { atividade: atividade.toJSON() });
});

router.post("/editar", async (req, res) => {
    const { id, nome, materia, tipo, entrega } = req.body;
    await Atividade.update(
        { nome, materia, tipo, entrega },
        { where: { id, ...filtroDono(req) } }
    );
    res.redirect("/tarefas");
});

router.post("/excluir", async (req, res) => {
    await Atividade.destroy({ where: { id: req.body.id, ...filtroDono(req) } });
    res.redirect("/tarefas");
});

router.post("/:id/concluir", async (req, res) => {
    const tarefa = await Atividade.findOne({ where: { id: req.params.id, ...filtroDono(req) } });
    if (tarefa) await tarefa.update({ concluida: !tarefa.concluida });
    res.redirect("/tarefas");
});

router.post("/:id/etapas", async (req, res) => {
    const { titulo } = req.body;
    const tarefa = await Atividade.findOne({ where: { id: req.params.id, ...filtroDono(req) } });
    if (tarefa && titulo) await Etapa.create({ titulo, atividadeId: tarefa.id });
    res.redirect("/tarefas");
});

router.post("/etapas/:id/alternar", async (req, res) => {
    const etapa = await buscarEtapa(req);
    if (etapa) await etapa.update({ concluida: !etapa.concluida });
    res.redirect("/tarefas");
});

router.post("/etapas/:id/excluir", async (req, res) => {
    const etapa = await buscarEtapa(req);
    if (etapa) await etapa.destroy();
    res.redirect("/tarefas");
});

module.exports = router;