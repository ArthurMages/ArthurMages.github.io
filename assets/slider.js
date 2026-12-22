// Slider fondé sur le défilement natif : le doigt, le pavé tactile et le clavier marchent sans aide.
// Ce script ajoute les flèches, les repères et l'agrandissement des captures.

const doux = () => (matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth");

for (const slider of document.querySelectorAll(".slider")) {
  const piste = slider.querySelector(".piste");
  const vues = [...piste.children];
  if (vues.length < 2) continue;

  const commandes = slider.querySelector(".commandes");
  const reperes = commandes.querySelector(".reperes");
  const [avant, apres] = commandes.querySelectorAll(".fleche");
  let actuel = 0;

  const position = (i) => vues[i].offsetLeft - vues[0].offsetLeft;
  const aller = (i) => {
    const cible = Math.max(0, Math.min(vues.length - 1, i));
    piste.scrollTo({ left: position(cible), behavior: doux() });
  };

  const boutons = vues.map((vue, i) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "repere";
    b.innerHTML = "<span></span>";
    b.firstChild.textContent = vue.dataset.titre;
    b.addEventListener("click", () => aller(i));
    reperes.append(b);
    return b;
  });

  function marquer() {
    const fin = piste.scrollLeft >= piste.scrollWidth - piste.clientWidth - 2;
    const ecarts = vues.map((_, i) => Math.abs(position(i) - piste.scrollLeft));
    actuel = fin ? vues.length - 1 : ecarts.indexOf(Math.min(...ecarts));
    boutons.forEach((b, i) => (i === actuel ? b.setAttribute("aria-current", "true") : b.removeAttribute("aria-current")));
    // aria-disabled plutôt que disabled : le bouton garde le focus en bout de course.
    avant.setAttribute("aria-disabled", actuel === 0);
    apres.setAttribute("aria-disabled", actuel === vues.length - 1);
    const b = boutons[actuel];
    reperes.scrollTo({ left: b.offsetLeft - (reperes.clientWidth - b.offsetWidth) / 2, behavior: doux() });
  }

  avant.addEventListener("click", () => aller(actuel - 1));
  apres.addEventListener("click", () => aller(actuel + 1));
  piste.addEventListener("keydown", (e) => {
    const pas = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!pas) return;
    e.preventDefault();
    aller(actuel + pas);
  });

  let attente;
  piste.addEventListener("scroll", () => {
    cancelAnimationFrame(attente);
    attente = requestAnimationFrame(marquer);
  }, { passive: true });
  addEventListener("resize", marquer);

  commandes.hidden = false;
  marquer();
}

const loupe = document.getElementById("loupe");
if (loupe) {
  const grande = new Image();
  loupe.append(grande);
  for (const bouton of document.querySelectorAll(".agrandir")) {
    bouton.addEventListener("click", () => {
      const img = bouton.querySelector("img");
      grande.src = img.src;
      grande.alt = img.alt;
      loupe.showModal();
    });
  }
  loupe.addEventListener("click", (e) => e.target === loupe && loupe.close());
}
