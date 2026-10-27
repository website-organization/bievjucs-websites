Alle Dateien haben höchstens 150 Zeilen und jede Zeile höchstens 150 Zeichen.
Zeilen bis zur Grenze sinnvoll nutzen; nur für Syntax oder das Zeichenlimit umbrechen.
Keine Kommentare, Docstrings oder READMEs schreiben. Aussagekräftige ausgeschriebene Namen und minimale lesbare Struktur verwenden.
Fachliche Spezifikationen stehen in den zugehörigen Trello-Karten des Boards website-projekt und sind verbindlich.
Gemeinsames Build-System, Abhängigkeiten und wiederverwendbare Komponenten liegen ausschließlich im Repository-Root.
Unter all_websites/<slug>/ liegen nur Website-Code, Texte und Medien; keine Build- oder Paketkonfigurationen und keine Justfiles.
Dashboard-Code und Website-DevOps gehören nicht in dieses Repository.
Build, lokale Vorschau und manuelle Prüfungen ausschließlich über passende Rezepte des Root-Justfiles ausführen.
Frontend- und Website-Code ausschließlich in TypeScript oder TSX schreiben, niemals JavaScript oder JSX.
Vor Commit und Abnahme alle neuen und geänderten Python-, TypeScript-, TSX- und HTML-Dateien über just lint-changed prüfen.
Python mit Ruff einschließlich ungenutzter Imports und Variablen sowie Ruff-Formatprüfung prüfen.
TypeScript mit type-aware ESLint, ungenutzten Imports, Standard-Fehlerregeln, Importprüfung und vollständigem Typecheck prüfen.
HTML mit html-validate und Prettier prüfen. TSX zusätzlich mit JSX-Barrierefreiheitsregeln prüfen.
Linting und Formatprüfung müssen ohne Fehler und Warnungen bestehen. Keine Regelunterdrückung oder stillen Autofixes verwenden.
Jede neue oder geänderte Funktion vor Abnahme tatsächlich manuell mit passenden Justfile-Rezepten prüfen.
Bei UI-Funktionen erforderlichenfalls zusätzlich im Browser klicken. Fehler beheben und erneut prüfen.
Nur erfolgreich manuell geprüfte Funktionen als fertig markieren. Keine Unit- oder End-to-End-Test-Suite erstellen.
Eine einzelne Website ausschließlich über ihren validierten Slug bauen und veröffentlichen; andere Websites dabei unverändert lassen.
Produktive Veröffentlichungen erfolgen über den separaten selektiven GitHub-Actions-Workflow.
