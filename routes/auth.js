const express = require("express");
const router = express.Router();
const bcrypt = require("bcrypt");
const passport = require("../config/passport");
const CadastroEstudante = require("../models/CadastroEstudante");
const { naoAutenticado } = require("../middlewares/auth");

router.get("/login", naoAutenticado, (req, res) => {
    res.render("login", { sucesso: req.query.cadastrado ? "Cadastro realizado! Faça login." : null });
});

router.post("/login", (req, res, next) => {
    passport.authenticate("local", (erro, estudante) => {
        if (erro) return next(erro);
        if (!estudante) return res.render("login", { erro: "E-mail ou senha inválidos" });
        req.login(estudante, (erro) => {
            if (erro) return next(erro);
            res.redirect("/tarefas");
        });
    })(req, res, next);
});

router.get("/cadastro", naoAutenticado, (req, res) => {
    res.render("cadastroCriar", { layout: false });
});

router.post("/cadastro", naoAutenticado, async (req, res) => {
    const { nome, curso, senha } = req.body;
    const email = req.body.email.trim().toLowerCase();
    try {
        if (await CadastroEstudante.findOne({ where: { email } })) {
            return res.render("cadastroCriar", { layout: false, erro: "Este e-mail já está cadastrado" });
        }
        const senhaHash = await bcrypt.hash(senha, 10);
        await CadastroEstudante.create({ nome, email, curso, senha: senhaHash, papel: "aluno" });
        res.redirect("/login?cadastrado=1");
    } catch (erro) {
        console.log(erro);
        res.render("cadastroCriar", { layout: false, erro: "Não foi possível concluir o cadastro." });
    }
});

router.post("/logout", (req, res, next) => {
    req.logout((erro) => {
        if (erro) return next(erro);
        req.session.destroy(() => {
            res.clearCookie("sid");
            res.redirect("/login");
        });
    });
});

module.exports = router;