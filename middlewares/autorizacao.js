function permitirPapeis(...permitidos) {
    return (req, res, next) => {
        const papel = req.user ? req.user.papel : null;
        if (permitidos.includes(papel)) return next();
        res.status(403).render("acessoNegado");
    };
}

function filtroDono(req) {
    return req.user.papel === "admin" ? {} : { estudanteId: req.user.id };
}

module.exports = { permitirPapeis, filtroDono };