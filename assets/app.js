import { nettoyer, versCsv } from "./nettoyage.js";

const $ = (id) => document.getElementById(id);
const demo = $("demo"), liste = $("liste"), corps = $("corps"), bilan = $("bilan"), action = $("nettoyer"), csv = $("csv");
const pluriel = (n, un, plusieurs) => `${n} ${n > 1 ? plusieurs : un}`;
let contacts = [];

function afficher() {
  const r = nettoyer(liste.value);
  contacts = r.contacts;
  if (!contacts.length) {
    bilan.textContent = "La liste est vide. Collez au moins une ligne, avec des points-virgules entre les colonnes.";
    return;
  }
  corps.replaceChildren(...contacts.map((c) => {
    const tr = document.createElement("tr");
    for (const k of ["nom", "email", "telephone", "date"]) {
      const td = document.createElement("td");
      td.textContent = c[k]?.valeur ?? "";
      if (c[k]?.aVerifier) {
        const note = document.createElement("span");
        note.className = "a-verifier";
        note.textContent = "à vérifier";
        td.append(" ", note);
      }
      tr.append(td);
    }
    return tr;
  }));
  bilan.textContent = [
    pluriel(r.lues, "ligne lue", "lignes lues"),
    pluriel(r.doublons, "doublon fusionné", "doublons fusionnés"),
    pluriel(r.corrigees, "cellule corrigée", "cellules corrigées"),
    `${r.aVerifier} à vérifier`,
  ].join(", ") + ".";
  basculer(true);
}

function basculer(propre) {
  demo.classList.toggle("propre", propre);
  $("brut").hidden = propre;
  $("resultat").hidden = !propre;
  csv.hidden = !propre;
  action.textContent = propre ? "Revenir à la liste brute" : "Nettoyer la liste";
  if (!propre) bilan.textContent = "";
}

action.addEventListener("click", () => (demo.classList.contains("propre") ? basculer(false) : afficher()));

csv.addEventListener("click", () => {
  const url = URL.createObjectURL(new Blob(["\ufeff", versCsv(contacts)], { type: "text/csv;charset=utf-8" }));
  Object.assign(document.createElement("a"), { href: url, download: "contacts-propres.csv" }).click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});

const revoir = $("revoir"), feuille = $("feuille");
revoir.addEventListener("click", () => {
  for (const a of feuille.getAnimations({ subtree: true })) { a.cancel(); a.play(); }
});
revoir.hidden = matchMedia("(prefers-reduced-motion: reduce)").matches;
action.hidden = false;
