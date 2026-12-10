require("dotenv").config();
const express = require("express");
const path = require("path");
const session = require("express-session");
const { engine } = require("express-handlebars");
const { sequelize } = require("./models");
const sessionStore = require("./config/bdSessao");
const passport = require("./config/passport");
const { autenticado } = require("./middlewares/auth");
const authRoutes = require("./routes/auth");
const estudanteRoutes = require("./routes/estudantes");
const tarefaRoutes = require("./routes/tarefas");
const calendarioRoutes = require("./routes/atividades");
const pomodoroRoutes = require("./routes/pomodoro");

const app = express();
app.engine("handlebars", engine({
    runtimeOptions: {
        allowProtoPropertiesByDefault: true,
        allowProtoMethodsByDefault: true
    }
}));
app.set("view engine", "handlebars");
app.set("views", path.join(__dirname, "views"));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));


app.use(session({
    name: "sid",
    store: sessionStore,
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: { httpOnly: true, maxAge: 1000 * 60 * 60 * 24, sameSite: "lax" }
}));
app.use(passport.initialize());
app.use(passport.session());
app.use((req, res, next) => {
    res.locals.usuario = req.user || null;
    res.locals.ehAdmin = !!req.user && req.user.papel === "admin";
    next();
});

app.use("/", authRoutes);
app.use("/", estudanteRoutes);
app.use("/tarefas", autenticado, tarefaRoutes);
app.use("/atividades", autenticado, calendarioRoutes);
app.use("/pomodoro", autenticado, pomodoroRoutes);

sequelize.sync().then(async () => {
    const qi = sequelize.getQueryInterface();
    const colunas = await qi.describeTable("Atividades");
    if (!colunas.concluida) {
        await qi.addColumn("Atividades", "concluida", {
            type: require("sequelize").DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        });
    }
    app.listen(3000, () => {
        console.log("StudyFlow rodando em http://localhost:3000");
    });
}).catch((err) => {
    console.log(err);
});