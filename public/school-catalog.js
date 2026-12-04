// Catalogue indicatif fondé sur les sources institutionnelles documentées dans plan.md.
// Il ne constitue pas une liste exhaustive des établissements ni des programmes.
window.PAM_SCHOOL_CATALOG = {
  classes: [
    { value: "Collège — 6e", cycle: "Collège" },
    { value: "Collège — 5e", cycle: "Collège" },
    { value: "Collège — 4e", cycle: "Collège" },
    { value: "Collège — 3e", cycle: "Collège" },
    { value: "Lycée — 2nde", cycle: "Lycée" },
    { value: "Lycée — 1re", cycle: "Lycée" },
    { value: "Lycée — Terminale", cycle: "Lycée" },
    { value: "Formation professionnelle", cycle: "Formation professionnelle" },
    { value: "Études supérieures", cycle: "Études supérieures" },
    { value: "Autre / non précisé", cycle: "Autre" }
  ],
  tracks: [
    { value: "Collège général (parcours commun, BEPC)", cycle: "Collège", status: "parcours commun documenté" },
    { value: "Baccalauréat général — A1", cycle: "Lycée", status: "série répertoriée" },
    { value: "Baccalauréat général — A2", cycle: "Lycée", status: "série répertoriée" },
    { value: "Baccalauréat général — C", cycle: "Lycée", status: "série répertoriée" },
    { value: "Baccalauréat général — D", cycle: "Lycée", status: "série répertoriée" },
    { value: "Baccalauréat technique — B", cycle: "Lycée", status: "code répertorié; spécialité non confirmée" },
    { value: "Baccalauréat technique — E", cycle: "Lycée", status: "code répertorié; spécialité non confirmée" },
    { value: "Baccalauréat technique — F1", cycle: "Lycée", status: "code répertorié; spécialité non confirmée" },
    { value: "Baccalauréat technique — F2", cycle: "Lycée", status: "code répertorié; spécialité non confirmée" },
    { value: "Baccalauréat technique — F3", cycle: "Lycée", status: "code répertorié; spécialité non confirmée" },
    { value: "Baccalauréat technique — F4", cycle: "Lycée", status: "code répertorié; spécialité non confirmée" },
    { value: "Baccalauréat technique — F7", cycle: "Lycée", status: "code répertorié; spécialité non confirmée" },
    { value: "Baccalauréat technique — G1", cycle: "Lycée", status: "code répertorié; spécialité non confirmée" },
    { value: "Baccalauréat technique — G2", cycle: "Lycée", status: "code répertorié; spécialité non confirmée" },
    { value: "Baccalauréat artistique — H1 (arts plastiques)", cycle: "Lycée", status: "intitulé répertorié" },
    { value: "Baccalauréat artistique — H2 (musique)", cycle: "Lycée", status: "intitulé répertorié" },
    { value: "Baccalauréat artistique — H3 (art dramatique)", cycle: "Lycée", status: "intitulé répertorié" },
    { value: "H4 — entrée artistique annoncée, bac et parcours à confirmer", cycle: "Lycée", status: "incertain; ne pas extrapoler" },
    { value: "CAP", cycle: "Formation professionnelle", status: "qualification professionnelle, distincte du bac" },
    { value: "CAP/FPA", cycle: "Formation professionnelle", status: "qualification professionnelle, distincte du bac" },
    { value: "BT", cycle: "Formation professionnelle", status: "qualification professionnelle, distincte du bac" },
    { value: "BT/FPA", cycle: "Formation professionnelle", status: "qualification professionnelle, distincte du bac" },
    { value: "BT Sciences médico-sociales", cycle: "Formation professionnelle", status: "qualification professionnelle, distincte du bac" },
    { value: "BTS — préciser la spécialité", cycle: "Études supérieures", status: "diplôme supérieur; filière à préciser" },
    { value: "Autre parcours / non précisé", cycle: "Autre", status: "parcours libre" }
  ],
  sources: [
    "https://www.education.gouv.ci/index.php/Reseaux/enseignement",
    "https://bac.mesrs-ci.net/option/3",
    "https://dpfc-ci.net/documents/programmes-educatifs-et-guides-dexecution/programmes-educatifs-et-guides-dexecution-du-secondaire/",
    "https://formation-professionnelle.gouv.ci/?page_id=79",
    "https://lea-civ.net/"
  ]
};
