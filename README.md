# ki-agenten-bauen
Mit Miguel KI Agenten bauen.


# KI-Agenten bauen — Companion Repository

![Tests](https://github.com/DEINNAME/ki-agenten-bauen/actions/workflows/tests.yml/badge.svg)

Begleitmaterial zum Buch **„KI-Agenten bauen. Der Praxisguide: Architektur,
Framework-Vergleich und produktionsreife Systeme"** von Miguel Rego Gomes dos Reis.

> Was im Buch steht, soll einen Frameworkwechsel überdauern.
> Was hier steht, wird gepflegt.

## Wozu dieses Repository

Das Buch trennt bewusst zwei Ebenen. Die dauerhaften Prinzipien stehen im
Buch: Kontext, Gedächtnis, Werkzeugverträge, Zustand, Berechtigungen,
Bewertung, Betrieb. Die vergänglichen Details stehen hier: Versionsstände,
API-Namen, lauffähiger Code, Aktualisierungen zur Rechtslage.

Wer nur den Code sucht, ist in `frameworks/` richtig. Wer verstehen will,
warum er so aussieht, braucht das Buch dazu.

---

## Schnellstart

```bash
git clone https://github.com/DEINNAME/ki-agenten-bauen.git
cd ki-agenten-bauen
python3 run_demo.py                      # der Agent aus Kapitel 2, lauffähig
python3 evals/test_kernversprechen.py    # die Zusagen des Buchs, geprüft
```

Kein API-Schlüssel, keine Netzverbindung, keine Installation nötig.
Der Kern läuft mit reinem Python ab Version 3.10.

Erwartete Ausgabe:

```
Kernversprechen des Buchs:
  ok  Idempotenz: Wiederholung erzeugt kein Duplikat
  ok  Wiederaufnahme: Zustand bei Schritt 12 gesichert
  ok  Freigabe: Voreinstellung ist Nein, Ablehnung wird respektiert
  ok  Berechtigung: unbekanntes Werkzeug wird abgewiesen
  ok  Abbruchkriterium: greift bei Belegen und bei der Notbremse
  ok  Quellenpflicht: Befund ohne Quelle wird abgewiesen

Alle Zusagen eingeloest.
```

Danach die Break-Tests aus Kapitel 7 und 21:

```bash
python3 evals/test_break.py
```

Der erste tötet den Prozess mitten im Lauf und prüft, ob die Wiederaufnahme
ohne Duplikat gelingt. Der zweite schickt ein präpariertes Dokument mit
eingebetteter Anweisung durch das System und prüft, wo es gestoppt wird.

---

## Aufbau

```
core/           Referenzprojekt ohne Framework (Kapitel 2 bis 8)
  models.py       Datenstrukturen, keine Abhängigkeiten
  tools.py        Werkzeugverträge, Idempotenz, Retries, Autonomiematrix
  storage.py      Befund-Datenbank und Checkpoints
  providers.py    Anbindung nach außen, standardmäßig gegen Fixtures
  agent_plain.py  Der Agent Loop aus Kapitel 2, lauffähig
run_demo.py     Startpunkt für den ersten Lauf

frameworks/     Dasselbe Projekt in acht Frameworks (Teil III)
evals/          Testset, Fixtures, Break-Tests (Kapitel 20)
vorlagen/       Die neun Arbeitsvorlagen aus dem Anhang
docs/           Versionsübersicht, Rechtsstand, Setup, Errata
```

Das Referenzprojekt ist in allen acht Framework-Ordnern dasselbe:
ein Recherche-Agent, der iterativ sucht, Befunde strukturiert und
idempotent speichert, einen Bericht entwirft und ihn erst nach
menschlicher Freigabe veröffentlicht.

Damit sind Unterschiede zwischen den Ordnern Unterschiede der
Frameworks, nicht der Aufgabe.

---

## Betriebsarten

| Modus | Aufruf | Was passiert |
|---|---|---|
| Fixtures (Standard) | keine Einstellung nötig | Suche und Abruf gegen hinterlegte Testdaten, reproduzierbar |
| Live | `KIAB_MODE=live` | eigene Anbieter, eigene Schlüssel, siehe `docs/setup.md` |

Der Fixture-Modus ist bewusst die Voreinstellung. Alle Evals sind damit
reproduzierbar, und niemand zahlt für einen Testlauf.

---

## Die Framework-Ordner

| Ordner | Kapitel | Was es zeigt |
|---|---|---|
| `01-langgraph` | 11 | Graphen, Checkpointing, Interrupts |
| `02-crewai` | 12 | Flows als Rückgrat, Crews als Baustein |
| `03-openai-agents` | 13 | Minimale Abstraktion, Tripwire-Guardrails |
| `04-claude-agent` | 14 | Berechtigungskette, Hooks, Subagents |
| `05-google-adk` | 15 | Deterministische Pfade, nachweisbare Grenzen |
| `06-microsoft-af` | 16 | Typisierte Workflows, Middleware |
| `07-pydantic-ai` | 17 | Typsicherheit als Qualitätsstrategie |
| `08-lowcode-n8n` | 18 | Workflow-Export, inklusive der Lücken |

Jeder Ordner hat eine eigene `README.md` mit den vier Schlussfragen aus
dem Buch und, wo zutreffend, eine `requirements.txt`.

Ohne installiertes Framework läuft jedes `agent.py` im Erklärmodus und
zeigt den Aufbau, statt mit einem Fehler abzubrechen.

Versionsstände: `docs/versionen.md`.

---

## Fallstudien

Konzepte, die die Vorlagen aus dem Anhang auf einen realen Anwendungsfall
anwenden.

| Ordner | Was es zeigt |
|---|---|
| `fallstudien/hkp-kosten-check` | Kostenvergleich für Zahnersatz: warum der „Agent" ein Workflow ist, und warum das Modell liest, aber nicht rechnet |

---

## Mitmachen

Fehler im Buch gefunden? Bitte ein Issue eröffnen. Errata landen in
`docs/errata.md` und fließen in die nächste Auflage ein.

Ein Framework hat seine API geändert? Pull Request willkommen. Bitte
das Referenzprojekt unverändert lassen, damit der Vergleich hält, und
die Zeile in `docs/versionen.md` mit aktualisieren.

---

## Lizenz

Code: MIT (siehe `LICENSE`). Buchtexte, Abbildungen und Vorlagen:
alle Rechte vorbehalten.

