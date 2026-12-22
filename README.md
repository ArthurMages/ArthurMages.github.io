# Portfolio d'Arthur Magès

Site statique publié sur <https://arthurmages.github.io>, sans dépendance ni étape de compilation.

- `index.html`, `projets.html`, `contact.html` : les trois pages
- `404.html`, `robots.txt`, `sitemap.xml`, `llms.txt` : page introuvable et fichiers pour les moteurs
- `assets/` : styles, slider, démonstration de nettoyage, images
- `cv/` : le CV en HTML et le script qui en fait un PDF

```bash
python -m http.server          # voir le site sur http://localhost:8000
node --test tests/*.test.mjs   # tester la démonstration
python cv/generer.py           # régénérer le CV public (Windows, Microsoft Edge)
```

Une politique de sécurité (CSP) en tête de chaque page n'autorise que les fichiers du site : un script, un style ou une image externe serait bloqué. Après l'ajout d'un projet, mettre aussi à jour les données structurées (`application/ld+json`), `sitemap.xml` et `llms.txt`.

Les polices Bricolage Grotesque et Instrument Sans sont sous licence OFL, jointe dans `assets/fonts/`.
