const express = require("express");
const router = express.Router();
const { Atividade, Etapa } = require("../models");
const { filtroDono } = require("../middlewares/autorizacao");

router.get("/", async (req, res) => {
    const lista = await Atividade.findAll({
        where: filtroDono(req),
        include: [{ model: Etapa, as: "etapas" }],
        order: [["entrega", "ASC"], [{ model: Etapa, as: "etapas" }, "id", "ASC"]]
    });
    const atividades = lista
        .map(a => a.toJSON())
        .filter(a => a.etapas.length ? a.etapas.some(e => !e.concluida) : !a.concluida)
        .map(a => ({ ...a, selecionada: String(a.id) === req.query.tarefa }));
    res.render("pomodoro", { atividades });
});


router.post("/etapas/:id", async (req, res) => {
    const etapa = await Etapa.findOne({
    where: { id: req.params.id },
    include: [{ model: Atividade, as: "atividade", where: filtroDono(req), required: true }]
});
    if (!etapa) return res.sendStatus(404);
    await etapa.update({ concluida: req.body.concluida === "true" });
    res.sendStatus(204);
});

module.exports = router;
