const { DataTypes } = require("sequelize");
const sequelize = require("../db/conn");


const CadastroEstudante = sequelize.define("CadastroEstudante", {
  nome: {
    type: DataTypes.STRING,
    allowNull: false
  },
  email: {
    type: DataTypes.STRING,
    allowNull: false
  },
  curso: {
    type: DataTypes.STRING,
    allowNull: true
  },
  senha: { type: DataTypes.STRING, allowNull: false },
  papel: { type: DataTypes.STRING, allowNull: false, defaultValue: "aluno" }
});


module.exports = CadastroEstudante;
