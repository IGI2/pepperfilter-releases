# Frazy w tytule rozdzielane przecinkami lub nowymi wierszami

[Poprawka do źródeł 2.1.7 Beta 1](title-phrases.patch) obejmuje panel, listę blokad, wyjątki i testy. Opublikowane paczki 2.1.7 Beta 1 pozostają bez zmian.

## Jak wypróbować zmianę

1. Rozpakuj [źródła 2.1.7 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.7-beta.1/pepperfilter-2.1.7-source.zip) do nowego folderu.
2. Zapisz [title-phrases.patch](title-phrases.patch?raw=1) obok pliku `package.json`.
3. Otwórz terminal w tym folderze. Potrzebujesz Gita, Node.js 24 z npm i Pythona 3.

```sh
git apply --no-index --check title-phrases.patch
git apply --no-index title-phrases.patch
npm ci --ignore-scripts
python3 build.py
npm test
npm run lint
```

Wczytaj folder `dist/chromium` w Chrome lub Edge albo plik `dist/firefox/manifest.json` w Firefoksie. Użyj osobnego profilu, żeby zachować swoje filtry. Po zmianie kodu sumy kontrolne nowych paczek będą się różniły od sum dla wydania 2.1.7 Beta 1.

## Jak sprawdzić filtrowanie

1. Wyszukaj na Pepper.pl `telewizor`. W panelu dodatku wpisz `TCL, Hisense` i kliknij **Dodaj**. Oferty z którąkolwiek z tych marek w tytule powinny zniknąć.
2. W **Listach blokad** wpisz `TCL` w polu **Wyjątki w tytule**. Oferty TCL powinny wrócić, a Hisense nadal powinny być ukryte.
3. W polu **Frazy w tytule** wpisz obie marki w osobnych wierszach. Wynik powinien pozostać taki sam.

Można łączyć oba sposoby zapisu. W panelu Enter zaczyna nowy wiersz, a Ctrl+Enter lub ⌘Enter dodaje frazy. Każdy przecinek rozdziela frazy także we wcześniej zapisanych blokadach i wyjątkach. Sklepy i autorów nadal wpisuj po jednym w wierszu.
