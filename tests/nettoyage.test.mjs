import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { nettoyer, versCsv } from "../assets/nettoyage.js";

const un = (l) => nettoyer(l).contacts[0];

test("met en forme nom, email, téléphone et date", () => {
  const c = un("  JEAN-pierre o'neil ; JP@Example.FR ; +33 6 39 98 01 02 ; 3/2/26 ");
  assert.equal(c.nom.valeur, "Jean-Pierre O'Neil");
  assert.equal(c.email.valeur, "jp@example.fr");
  assert.equal(c.telephone.valeur, "06 39 98 01 02");
  assert.equal(c.date.valeur, "03/02/2026");
});
test("lit les différents formats de date et de téléphone", () => {
  for (const d of ["2026-02-03", "03.02.2026", "3 février 2026", "3 fév. 2026"]) assert.equal(un(`A;${d}`).date.valeur, "03/02/2026");
  assert.equal(un("A;14 juil. 2026").date.valeur, "14/07/2026");
  assert.equal(un("A;9 juin 2026").date.valeur, "09/06/2026");
  for (const t of ["0639980102", "06.39.98.01.02", "0033639980102", "+33 (0)6 39 98 01 02", "(0)6 39 98 01 02"]) assert.equal(un(`A;${t}`).telephone.valeur, "06 39 98 01 02");
});
test("signale ce qui est invalide sans l'inventer", () => {
  const c = un("Ana;ana@example;06 39 98 01;31/02/2026");
  for (const k of ["email", "telephone", "date"]) assert.ok(c[k].aVerifier, k);
  assert.equal(c.date.valeur, "31/02/2026");
});
test("fusionne les doublons et complète les champs vides", () => {
  const r = nettoyer("Ana;ana@example.fr\nANA;ANA@example.fr;0639980102\nana;;06 39 98 01 02;1/1/26");
  assert.equal(r.contacts.length, 1);
  assert.equal(r.doublons, 2);
  assert.equal(r.contacts[0].date.valeur, "01/01/2026");
});
test("relie deux fiches grâce à une troisième", () => {
  assert.equal(nettoyer("Ana;ana@example.fr\nAna;0639980102\nAna;ana@example.fr;0639980102").contacts.length, 1);
});
test("ne fusionne pas des homonymes", () => {
  assert.equal(nettoyer("Ana;a@example.fr\nAna;b@example.fr").contacts.length, 2);
});
test("accepte une liste vide", () => assert.equal(nettoyer(" \n;;\n").contacts.length, 0));
test("neutralise les formules dans le CSV", () => {
  assert.match(versCsv(nettoyer("=1+a;a@example.fr").contacts), /\n'=1\+/);
});
test("l'exemple de la page contient doublons et anomalies", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  const r = nettoyer(html.match(/<textarea[^>]*>([\s\S]*?)<\/textarea>/)[1]);
  assert.deepEqual([r.lues, r.contacts.length, r.aVerifier], [9, 6, 1]);
});

test("remet le prénom devant un nom de famille en capitales", () => {
  const nom = (t) => nettoyer(t).contacts[0].nom.valeur;
  assert.equal(nom("DUPUY camille"), "Camille Dupuy");
  assert.equal(nom("DE LA TOUR Jean-Marc"), "Jean-Marc De La Tour");
  assert.equal(nom("TOM GARNIER"), "Tom Garnier");
  assert.equal(nom("nadia benali"), "Nadia Benali");
});
