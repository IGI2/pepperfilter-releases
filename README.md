# <img src="logo.png" width="38" alt=""> pepperfilter

> **Safari na macOS — wersja eksperymentalna.** Instalacja jest tymczasowa. Przed zamknięciem przeglądarki wyeksportuj ustawienia do JSON. [Wyniki testów przeglądarek i WebKit](https://github.com/erjot74/pepperfilter-releases/actions/workflows/testy.yml)

Ukryj na [Pepper.pl](https://www.pepper.pl/) oferty z wybranych sklepów, od konkretnych autorów lub ze słowami, których masz już dość. Kliknij papryczkę obok strzałek głosowania, żeby zacząć. Domyślnie wszystkie okazje pozostają widoczne.

**[Przeglądaj kod](src/)** · [Zmiany 2.1.7 → 2.1.8](https://github.com/erjot74/pepperfilter-releases/compare/317e88e92c46e9df2838e7329c9bb0509718b735...8882cbd14d172a75f2f05030ed9cee97f7bceeef) · [Budowanie i testy](#kod-źródłowy) · [Instalacja](#instalacja-na-komputerze)

## Pobierz 2.1.8 Beta 1

W panelu wpisz np. `TCL, Hisense` i kliknij **Dodaj**. Każda marka trafi do osobnego wiersza. Przecinek między cyframi, np. `1,5 l`, zostaje na miejscu. W ustawieniach listy blokad i wyjątków zachowują dotychczasowe znaczenie. Przycisk **Rozdziel po przecinkach** działa na całą wybraną listę po potwierdzeniu.

Dzięki [IGI2](https://github.com/IGI2) za wersję Safari i pomysł na obsługę wielu fraz!

**[Pobierz pakiet Desktop dla Firefoksa, Chrome i Edge](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-Desktop-2.1.8.zip)** · [Wszystkie wydania](https://github.com/erjot74/pepperfilter-releases/releases) · [Zgłoś błąd](https://github.com/erjot74/pepperfilter-releases/issues/new)

| Przeglądarka | Rozszerzenie | Instalacja |
| --- | --- | --- |
| Firefox 142+ | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-firefox-2.1.8.zip) | [Tymczasowa](#firefox-142-lub-nowszy) |
| Google Chrome | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-chromium-2.1.8.zip) | [Tryb dewelopera](#google-chrome) |
| Microsoft Edge | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-chromium-2.1.8.zip) | [Tryb dewelopera](#microsoft-edge) |
| Safari na Macu | [Pobierz ZIP](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-safari-2.1.8.zip) | [Tymczasowa](safari/README.md) |

**Publiczna beta na komputery.** Instalacja i aktualizacje są ręczne. W Firefoksie i Safari po ponownym uruchomieniu przeglądarki trzeba wczytać dodatek jeszcze raz. Android i iOS pozostają poza zakresem tej wersji. To niezależny projekt, niezwiązany z Pepper.pl.

<details>
<summary>Zobacz panel i ustawienia na przykładowych danych</summary>

![Panel rozszerzenia](pepperfilter.png)

![Listy blokad](pepperfilter-options.png)

</details>

## Kod źródłowy

Kod możesz czytać bezpośrednio na GitHubie. W [manifeście](src/manifest.json) sprawdzisz uprawnienia, w [filter.js](src/filter.js) obsługę ofert, w [common.js](src/common.js) reguły filtrowania, a w [panel.js](src/panel.js) ustawienia. Zobacz też [obsługę wiadomości](src/background.js), [testy](test.cjs) i [zasady prywatności](PRIVACY.md).

Gałąź [main](https://github.com/erjot74/pepperfilter-releases/tree/main) zawiera kod aktualnego wydania publicznego. [beta](https://github.com/erjot74/pepperfilter-releases/tree/beta) służy do testów przed kolejnym wydaniem. Obie mogą wskazywać ten sam kod.

| Wydanie | Kod w GitHubie | Porównanie |
| --- | --- | --- |
| [2.1.8 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.1.8-beta.1) | [Źródła 2.1.8](https://github.com/erjot74/pepperfilter-releases/tree/8882cbd14d172a75f2f05030ed9cee97f7bceeef) | [Zmiany od 2.1.7](https://github.com/erjot74/pepperfilter-releases/compare/317e88e92c46e9df2838e7329c9bb0509718b735...8882cbd14d172a75f2f05030ed9cee97f7bceeef) |
| [2.1.7 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.1.7-beta.1) | [Źródła 2.1.7](https://github.com/erjot74/pepperfilter-releases/tree/317e88e92c46e9df2838e7329c9bb0509718b735) | [Zmiany od 2.1.6](https://github.com/erjot74/pepperfilter-releases/compare/7b00d3eb2d7a381ccf44f5885ebc611cf76d0d46...317e88e92c46e9df2838e7329c9bb0509718b735) |
| [2.1.6 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/tag/v2.1.6-beta.1) | [Źródła 2.1.6](https://github.com/erjot74/pepperfilter-releases/tree/7b00d3eb2d7a381ccf44f5885ebc611cf76d0d46) | Pierwsza publiczna beta |

W trzech pierwszych wydaniach kod był dołączony osobno jako ZIP. Ich oryginalne tagi `v…` zachowują dawny stan repozytorium. Linki w tabeli wskazują konkretne commity ze źródłami, więc pozostaną aktualne po zmianach w `main`. W katalogu `safari/` pozostały również archiwalne materiały z 2.1.7. Aktualną wersję dla Safari buduje [build.py](build.py) z tego samego katalogu `src/` co pozostałe wersje.

### Budowanie z repozytorium

Użyj Git, Node.js 24, npm 11 i Pythona 3.12. W świeżym katalogu wykonaj poniższe polecenia.

```bash
git clone https://github.com/erjot74/pepperfilter-releases.git
cd pepperfilter-releases
npm ci --ignore-scripts
python3 build.py
npm test
npm run lint
```

Gotowe paczki znajdziesz w `dist/`. Skrypt [bundle.cjs](bundle.cjs) łączy RE2JS z kodem z `src/common.js` w pliku `engine.js`. [GitHub Actions](https://github.com/erjot74/pepperfilter-releases/actions/workflows/testy.yml) buduje paczki z plików w Git. Do porównania sum tej konkretnej bety użyj poniższej procedury.

### Jak sprawdzić kod przed instalacją?

Rozpakuj ZIP dla swojej przeglądarki. W paczce Desktop wybierz folder `Firefox` lub `Chrome-Edge`. W pliku `manifest.json` sprawdzisz uprawnienia i zakres działania. Kod uruchamiany przez przeglądarkę znajdziesz w `filter.js`, `engine.js`, `background.js` i `panel.js`. Plik `engine.js` zawiera również bibliotekę RE2JS.

### Jak odtworzyć dokładne sumy wersji 2.1.8 Beta 1

W tej becie esbuild zapisał w komentarzu w `engine.js` ścieżkę do zależności. Zwykła instalacja npm daje ten sam kod z innym komentarzem. Aby odtworzyć ZIP-y bajt w bajt, w pustym folderze wykonaj poniższe polecenia w Linuksie (Node.js 24, npm 11, Python 3.12). Nazwa folderu `v217` odtwarza ścieżkę. Wszystkie zależności pochodzą z pliku blokady 2.1.8.

```bash
mkdir -p v217 work
git clone https://github.com/erjot74/pepperfilter-releases.git work/project
cd work/project
git switch --detach 8882cbd14d172a75f2f05030ed9cee97f7bceeef
npm ci --ignore-scripts
mv node_modules ../../v217/
ln -s ../../v217/node_modules node_modules
python3 build.py
npm test
npm run lint
sha256sum dist/*.zip
```

[Jak odtworzyć ZIP dla Safari](safari/README.md#jak-odtworzyć-paczkę) ze źródeł 2.1.8 Beta 1.

## Instalacja na komputerze

**Safari na Macu** ma [osobną instrukcję ze zrzutami ekranu](safari/README.md). Po włączeniu dodatku otwórz Pepper.pl, kliknij papryczkę na pasku Safari i wybierz **Always Allow on This Website**. Instalacja tymczasowa wygasa po zamknięciu Safari lub po 24 godzinach.

**Desktop** to jeden ZIP z wersjami dla Firefoksa, Chrome i Edge oraz instrukcją. Poniższe kroki dotyczą instalacji w Windows. Paczki Desktop 2.1.8 nie testowaliśmy na macOS ani w Linuksie.

1. Pobierz pakiet Desktop lub osobny ZIP dla Firefoksa, Chrome albo Edge z tabeli powyżej. Nie potrzebujesz konta GitHub ani Mozilla. Pomiń automatyczne archiwa „Source code” z GitHuba. W Windows możesz sprawdzić sumę SHA-256 paczki Desktop poleceniem PowerShell `Get-FileHash .\pepperfilter-Desktop-2.1.8.zip`. Oczekiwany wynik to `103a23acd83c46706aaa99a46d481432185eaa914853d9162a12c092312f5023`.
2. Jeśli używasz starszej wersji, najpierw wybierz **papryczka na pasku → Wszystkie ustawienia → Profile i kopie → Eksportuj JSON**. Eksport obejmuje bieżące ustawienia. Dla każdego potrzebnego profilu wykonaj osobny eksport. Wyłącz poprzednią kopię lub skrypt, żeby nie uruchamiać obu jednocześnie.
3. Kliknij ZIP prawym przyciskiem, wybierz **Wyodrębnij wszystkie** i wskaż nowy folder, np. `Dokumenty\pepperfilter\2.1.8`. W paczce Desktop znajdziesz `START.txt` i foldery `Firefox` oraz `Chrome-Edge`. Zachowaj je na czas testów.
4. Jeśli pobierasz osobną paczkę przeglądarki, rozpakowany katalog z manifestem zastępuje wymieniony niżej folder Firefox lub Chrome-Edge. Wybierz poniżej swoją przeglądarkę. Adresy wewnętrzne skopiuj bezpośrednio do paska adresu i naciśnij Enter.

### Firefox 142 lub nowszy

1. Wpisz `about:debugging#/runtime/this-firefox`. Możesz też otworzyć `about:debugging` i wybrać **Ten Firefox**.
2. Kliknij **Wczytaj tymczasowy dodatek…** (Load Temporary Add-on).
3. Otwórz rozpakowany folder `Firefox`, zaznacz **plik** `manifest.json` i kliknij **Otwórz**. Sprawdź, czy pepperfilter jest na liście tymczasowych rozszerzeń.
4. Otwórz [Pepper.pl](https://www.pepper.pl/) lub odśwież kartę. W menu rozszerzeń pod ikoną puzzla możesz przypiąć pepperfilter do paska.

**Po ponownym uruchomieniu Firefoksa** powtórz kroki 1–4. Nie trzeba ponownie pobierać ZIP-a. Przed restartem warto wyeksportować ustawienia.

### Google Chrome

1. Wpisz `chrome://extensions/`.
2. W prawym górnym rogu włącz **Tryb dewelopera** (Developer mode).
3. Kliknij **Załaduj rozpakowane** (Load unpacked). Wskaż **folder** `Chrome-Edge`, w którym bezpośrednio znajduje się `manifest.json`. Kliknij **Wybierz folder**.
4. Sprawdź, czy karta pepperfilter pokazuje wersję 2.1.8 i włączony przełącznik. W menu puzzla kliknij pinezkę przy pepperfilter. Odśwież [Pepper.pl](https://www.pepper.pl/).

### Microsoft Edge

1. Wpisz `edge://extensions/`.
2. Włącz **Tryb dewelopera** (Developer mode). Jeśli nie widzisz przełącznika, rozwiń menu po lewej.
3. Kliknij **Załaduj rozpakowane** (Load unpacked). Zaznacz **folder** `Chrome-Edge` zawierający `manifest.json` i potwierdź wybór.
4. Sprawdź, czy pepperfilter 2.1.8 jest włączony. W menu **Rozszerzenia** wybierz wyświetlanie pepperfilter na pasku narzędzi. Odśwież [Pepper.pl](https://www.pepper.pl/).

W Chrome i Edge pozostaw rozpakowany folder w tej samej lokalizacji. Aktualizacje w tej wersji testowej instalujesz ręcznie. Aby wrócić do wcześniejszej wersji, wyłącz nową kopię i włącz poprzednią. W Firefoksie po restarcie wskaż manifest poprzedniej wersji. Jeśli potrzebujesz kopii ustawień, wybierz **Wszystkie ustawienia → Profile i kopie → Importuj JSON**.

## Co sprawdzić w kilka minut

Najlepiej użyć osobnego profilu przeglądarki do testów. Jeśli pojawi się pytanie o dostęp do witryny, zezwól na działanie na Pepper.pl. **Nie wykonuj wpłaty w ramach testu.** Formularz BuyCoffee.to obsługuje prawdziwe płatności.

| Próba | Oczekiwany wynik |
| --- | --- |
| Na liście okazji kliknij papryczkę przy strzałkach głosowania. | Otwiera się menu, liczba głosów nie zmienia się. Na wąskim ekranie może być widoczna sama papryczka. |
| Wybierz „Ukryj” przy dwóch różnych ofertach. Kliknij papryczkę na pasku przeglądarki → „Pokaż ukryte okazje” → „Przywróć” przy jednej z nich. | Wraca tylko wybrana oferta. Lista w panelu dotyczy kart wczytanych na bieżącej stronie. |
| Przy dowolnej widocznej okazji wybierz „Ustawienia” na dole menu → „Listy blokad”. | Druga oferta jest na liście ręcznie ukrytych okazji. Możesz ją przywrócić. W „Przywróconych okazjach” sprawdzisz wyjątki. |
| Wybierz „Blokuj sklep” przy ofercie z nazwą sklepu zapisaną jako zwykły tekst. | Oferty pasujące do nazwy znikają. Gdy karta nie podaje sklepu, przycisk jest nieaktywny. |
| Wstrzymaj filtrowanie przełącznikiem na pasku, potem włącz je ponownie. | Ukryte oferty wracają na czas pauzy. Reguły pozostają zapisane. |
| Przewiń listę, sprawdź nowo wczytane oferty i odśwież stronę. | Filtry nadal działają. Przy każdej ofercie z włączonym menu widzisz jeden przycisk. |

Po teście sprawdź w **Listach blokad**, które reguły chcesz zachować. „Cofnij wyjątek” ponownie poddaje ofertę zwykłym filtrom. Oferta pozostanie widoczna, jeśli żadna reguła jej nie blokuje.

### Jeśli coś nie działa

- **Brak manifestu** – upewnij się, że ZIP jest rozpakowany. W Firefoksie wybierasz plik, a w Chrome i Edge folder zawierający ten plik. W osobnej paczce dla jednej przeglądarki manifest leży bezpośrednio w rozpakowanym katalogu.
- **Nie widać papryczki** – otwórz listę okazji na Pepper.pl, odśwież ją i sprawdź dostęp rozszerzenia do witryny. Włącz filtrowanie. W **Preferencjach** opcja „Wyłącz menu przy ofertach” powinna być odznaczona.
- **Dwa przyciski przy ofercie** – sprawdź, czy jednocześnie działa starsza kopia dodatku lub skrypt użytkownika.
- **Komputer służbowy blokuje instalację** – skonsultuj się z administratorem.


## Zgłaszanie błędów

[Otwórz zgłoszenie na GitHubie](https://github.com/erjot74/pepperfilter-releases/issues/new). Podaj wersję przeglądarki i dodatku, link do okazji, kroki, oczekiwany wynik oraz to, co się stało. Zgłoszenia są publiczne. Zasłoń prywatne dane na zrzutach i zachowaj swoje kopie ustawień dla siebie.

## Prywatność

Dodatek odczytuje karty okazji na pepper.pl i www.pepper.pl. Przetwarza tytuły, ceny, nazwy sklepów i autorów w przeglądarce. Ustawienia i profile przechowuje lokalnie. Ręczne blokady i wyjątki mogą zawierać ID i tytuł oferty. Statystyki dotyczą bieżącej karty. Dodatek nie korzysta z analityki ani serwera autora.

Eksport zapisuje ustawienia w pliku JSON. W Safari ustawienia pozostają na urządzeniu. Do ich przenoszenia użyj pliku JSON. W pozostałych przeglądarkach dopiero po wybraniu „Wyślij” i potwierdzeniu bieżąca konfiguracja trafia do pamięci synchronizacji przeglądarki. Dostawca przeglądarki może przekazać kopię na inne urządzenia. Opcja „Usuń kopię” dotyczy synchronizacji. Lokalne reguły, profile i pliki JSON pozostają osobne.

## Wsparcie projektu

Wszystkie funkcje są bezpłatne. Jeśli pepperfilter ułatwia Ci szukanie okazji, możesz [postawić mi kawę ☕](https://buycoffee.to/pepperfilter). W panelu wybierz „Postaw mi kawę ☕”, a następnie „Wybierz kwotę”. Wsparcie jest dobrowolne. Dodatek nie przesyła do BuyCoffee.to list filtrów ani nie odczytuje danych płatniczych.
