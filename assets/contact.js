const ADRESSE = "arthur.mages@gmail.com";
const formulaire = document.getElementById("formulaire");
const suite = document.getElementById("suite");
const copier = document.getElementById("copier");

async function copierTexte(bouton, texte) {
  const libelle = bouton.textContent;
  try {
    await navigator.clipboard.writeText(texte);
    bouton.textContent = "Copié";
  } catch {
    bouton.textContent = "Copie impossible, sélectionnez le texte";
  }
  setTimeout(() => (bouton.textContent = libelle), 2000);
}

formulaire.addEventListener("submit", (e) => {
  e.preventDefault();
  const { nom, besoin, message } = Object.fromEntries(new FormData(formulaire));
  const corps = `Bonjour Arthur,\n\n${message.trim()}\n\n${nom.trim()}`;
  location.href = `mailto:${ADRESSE}?subject=${encodeURIComponent(besoin)}&body=${encodeURIComponent(corps)}`;

  const p = document.createElement("p");
  p.textContent = `Votre messagerie ne s'est pas ouverte ? Copiez le message et envoyez-le à ${ADRESSE}.`;
  const b = document.createElement("button");
  b.type = "button";
  b.className = "bouton clair";
  b.textContent = "Copier le message";
  b.addEventListener("click", () => copierTexte(b, corps));
  suite.replaceChildren(p, b);
});

copier.hidden = false;
copier.addEventListener("click", () => copierTexte(copier, ADRESSE));
