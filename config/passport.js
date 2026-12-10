const passport = require("passport");
const LocalStrategy = require("passport-local").Strategy;
const bcrypt = require("bcrypt");
const CadastroEstudante = require("../models/CadastroEstudante");

passport.use(new LocalStrategy(
    { usernameField: "email", passwordField: "senha" },
    async (email, senha, done) => {
        try {
            const estudante = await CadastroEstudante.findOne({
                where: { email: email.trim().toLowerCase() }
            });
            if (!estudante) return done(null, false);
            const valida = await bcrypt.compare(senha, estudante.senha);
            if (!valida) return done(null, false);
            return done(null, estudante);
        } catch (erro) {
            return done(erro);
        }
    }
));

passport.serializeUser((estudante, done) => done(null, estudante.id));

passport.deserializeUser(async (id, done) => {
    try {
        const estudante = await CadastroEstudante.findByPk(id, {
            attributes: ["id", "nome", "email", "papel"],
            raw: true
        });
        done(null, estudante || false);
    } catch (erro) {
        done(erro);
    }
});

module.exports = passport;