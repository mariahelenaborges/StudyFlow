const { DataTypes } = require("sequelize");
const sequelize = require("../db/conn");

const Etapa = sequelize.define("Etapa", {
    titulo: { type: DataTypes.STRING, allowNull: false },
    concluida: { type: DataTypes.BOOLEAN, allowNull: false, defaultValue: false }
});

module.exports = Etapa;