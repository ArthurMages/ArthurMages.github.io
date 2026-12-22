// Nettoyage d'une liste de contacts (séparateur « ; » ou tabulation).
// Chaque cellule est reconnue à son contenu, l'ordre des colonnes est donc libre.

const MOIS = ["jan", "fev", "mar", "avr", "mai", "juin", "juil", "aou", "sep", "oct", "nov", "dec"];
const COLONNES = ["nom", "email", "telephone", "date"];

const sansAccents = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

function nettoyerNom(t) {
  // « DUPUY camille » : un nom de famille en capitales placé devant passe après le prénom.
  const nomDevant = t.match(/^((?:\p{Lu}[\p{Lu}'’-]+ )+)(\p{L}.*\p{Ll}.*)$/u);
  if (nomDevant) t = `${nomDevant[2]} ${nomDevant[1].trim()}`;
  return t.toLocaleLowerCase("fr").replace(/(^|[\s'’-])(\p{L})/gu, (_, avant, l) => avant + l.toLocaleUpperCase("fr"));
}

function nettoyerEmail(t) {
  const valeur = t.replace(/\s+/g, "").toLowerCase();
  return { valeur, valide: /^[^@]+@[^@.]+(\.[^@.]+)+$/.test(valeur) };
}

function nettoyerTelephone(t) {
  const chiffres = t.replace(/^((?:\+|00)33)\s*\(0\)/, "$1").replace(/\D/g, "").replace(/^(0033|33)(?=\d{9}$)/, "0");
  const valide = /^0[1-9]\d{8}$/.test(chiffres);
  return { valeur: valide ? chiffres.match(/\d\d/g).join(" ") : t, valide };
}

function lireDate(t) {
  const s = sansAccents(t).trim();
  let j, m, a, r;
  if ((r = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})$/))) [, a, m, j] = r;
  else if ((r = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{4}|\d{2})$/))) [, j, m, a] = r;
  else if ((r = s.match(/^(\d{1,2})(?:er)?\s+([a-z]+)\.?\s+(\d{4})$/))) {
    const mot = r[2];
    const i = MOIS.findIndex((x) => mot.startsWith(x));
    if (i < 0) return null;
    [j, m, a] = [r[1], i + 1, r[3]];
  } else return null;
  return { j: +j, m: +m, a: String(a).length === 2 ? 2000 + +a : +a };
}

function nettoyerDate(t) {
  const { j, m, a } = lireDate(t);
  const d = new Date(Date.UTC(a, m - 1, j));
  const valide = d.getUTCMonth() === m - 1 && d.getUTCDate() === j;
  const deux = (n) => String(n).padStart(2, "0");
  return { valeur: valide ? `${deux(j)}/${deux(m)}/${a}` : t, valide };
}

function reconnaitre(t) {
  if (t.includes("@")) return "email";
  if (lireDate(t)) return "date";
  if (/^[\d\s().+/-]+$/.test(t) && t.replace(/\D/g, "").length >= 6) return "telephone";
  return "nom";
}

function nettoyerLigne(ligne) {
  const contact = {};
  for (const brut of ligne.split(/[;\t]/)) {
    const t = brut.trim().replace(/\s+/g, " ");
    if (!t) continue;
    const type = reconnaitre(t);
    if (contact[type]) continue;
    const { valeur, valide } =
      type === "email" ? nettoyerEmail(t)
      : type === "telephone" ? nettoyerTelephone(t)
      : type === "date" ? nettoyerDate(t)
      : { valeur: nettoyerNom(t), valide: true };
    contact[type] = { valeur, corrige: valeur !== brut.trim(), aVerifier: !valide };
  }
  return contact;
}

const memePersonne = (a, b) =>
  ["email", "telephone"].some((c) => a[c] && b[c] && !a[c].aVerifier && a[c].valeur === b[c].valeur);

export function nettoyer(texte) {
  const lignes = texte.split(/\r?\n/).filter((l) => l.replace(/[;\s]/g, ""));
  let contacts = [];
  for (const ligne of lignes) {
    const nouveau = nettoyerLigne(ligne);
    const doublons = contacts.filter((c) => memePersonne(c, nouveau));
    if (!doublons.length) {
      contacts.push(nouveau);
      continue;
    }
    // La première fiche est gardée, les suivantes ne font que compléter ses champs vides.
    const [garde, ...autres] = doublons;
    for (const source of [...autres, nouveau])
      for (const c of COLONNES) if (!garde[c] && source[c]) garde[c] = source[c];
    contacts = contacts.filter((c) => !autres.includes(c));
  }
  const cellules = contacts.flatMap((c) => Object.values(c));
  return {
    contacts,
    lues: lignes.length,
    doublons: lignes.length - contacts.length,
    corrigees: cellules.filter((c) => c.corrige).length,
    aVerifier: cellules.filter((c) => c.aVerifier).length,
  };
}

export function versCsv(contacts) {
  // Une cellule commençant par = + - @ serait exécutée comme formule par un tableur.
  const cellule = (v = "") => {
    const sur = /^[=+\-@]/.test(v) ? `'${v}` : v;
    return /[";\n]/.test(sur) ? `"${sur.replaceAll('"', '""')}"` : sur;
  };
  const lignes = contacts.map((c) => COLONNES.map((k) => cellule(c[k]?.valeur)).join(";"));
  return ["Nom;Email;Téléphone;Dernier achat", ...lignes].join("\r\n");
}
