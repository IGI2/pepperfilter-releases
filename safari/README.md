# pepperfilter w Safari na Macu

**[Pobierz pepperfilter 2.1.8 Beta 1 dla Safari (eksperymentalna)](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-safari-2.1.8.zip)** · [Wróć do instrukcji głównej](../README.md)

To instalacja tymczasowa. Możesz wypróbować dodatek bez Xcode i konta deweloperskiego Apple. [Safari usuwa go po 24 godzinach lub po zamknięciu przeglądarki](https://developer.apple.com/documentation/safariservices/running-your-safari-web-extension), zależnie od tego, co nastąpi wcześniej. Przed zamknięciem Safari wyeksportuj ustawienia, które chcesz zachować.

## Jak włączyć rozszerzenie

1. Pobierz ZIP z linku powyżej. Jeśli Safari go rozpakuje, zachowaj folder z plikiem `manifest.json`.
2. W **Safari → Settings → Advanced** zaznacz **Show features for web developers**. Jeśli widzisz już kartę **Developer**, pomiń ten krok.
3. W **Settings → Developer** kliknij **Add Temporary Extension…**. Potwierdź komunikat Safari i wskaż pobrany ZIP lub rozpakowany folder.
4. W **Settings → Extensions → Temporary** włącz **pepperfilter**. Jeśli używasz kilku profili, w **Manage Profiles…** wybierz ten, w którym otwierasz Pepper.pl.

   <img src="images/rozszerzenia.png" alt="Ustawienia rozszerzeń Safari. Pepperfilter jest włączony w profilu Personal w sekcji Temporary, nad listą Installed." width="836">

5. Otwórz [Pepper.pl](https://www.pepper.pl/) i kliknij papryczkę na pasku narzędzi Safari. Gdy pojawi się pytanie o dostęp do **pepper.pl**, wybierz **Always Allow on This Website**. To druga opcja. Dostęp do wszystkich witryn jest zbędny.

   <img src="images/dostep.png" alt="Safari pyta o dostęp do pepper.pl. Drugi przycisk to Always Allow on This Website." width="316">

6. Odśwież kartę za pomocą **⌘R**. Obok strzałek głosowania powinna pojawić się papryczka. Kliknij ją, żeby ukryć ofertę lub zablokować sklep.

![Przycisk pepperfilter obok głosów na liście okazji w Safari](images/okazje.png)

**Nie widać papryczki?** Sprawdź **Safari → Settings → Extensions → pepperfilter → Edit Websites…** i zezwól na działanie na Pepper.pl. Odśwież stronę. W preferencjach dodatku pozostaw wyłączoną opcję „Wyłącz menu przy ofertach”.

## Filtry i kopie ustawień

Kliknij papryczkę na pasku Safari i wybierz **Wszystkie ustawienia**. W **Listach blokad** wpisz każdą frazę w osobnym wierszu. W **Warunkach ofert** możesz m.in. ustawić przedział cenowy i ukryć oferty sponsorowane.

<details>
<summary>Zobacz warunki ofert w Safari</summary>

![Ustawienia progów, cen i kategorii oraz opcja Ukryj sponsorowane](images/ustawienia.png)

</details>

Safari przechowuje profile i filtry lokalnie. [Funkcja storage.sync w Safari nie synchronizuje danych między urządzeniami](https://developer.apple.com/documentation/safariservices/assessing-your-safari-web-extension-s-browser-compatibility). W sekcji **Profile i kopie** użyj **Eksportuj JSON**, a po ponownej instalacji wybierz **Importuj JSON**. Wyeksportuj osobno każdy potrzebny profil.

## Jak odtworzyć paczkę

Pobierz [źródła 2.1.8 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.8-beta.1/pepperfilter-2.1.8-source.zip) i rozpakuj do pustego katalogu. Z Node.js 24, npm 11 i Pythonem 3 uruchom w nim `npm ci --ignore-scripts`, a następnie `python3 build.py`. Plik `dist/pepperfilter-safari-2.1.8.zip` ma sumę SHA-256 `d8c8ccb5932bc3a85bd1e85b6e1f2a3f379a5f87eeb4b1e4a6d3a6832e498bf9` w środowisku referencyjnym.

### Archiwalna instrukcja dla 2.1.7

Punktem wyjścia jest [ZIP Chromium 2.1.7 Beta 1](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.7-beta.1/pepperfilter-chromium-2.1.7.zip). Możesz go też zbudować z [oryginalnych źródeł](https://github.com/erjot74/pepperfilter-releases/releases/download/v2.1.7-beta.1/pepperfilter-2.1.7-source.zip) zgodnie z dołączoną instrukcją.

[Skrypt](build.py) sprawdza SHA-256 paczki Chromium, usuwa opcję `open_in_tab` i ogranicza uprawnienia do tych samych dwóch adresów co skrypt filtrujący (`https://pepper.pl/*` i `https://www.pepper.pl/*`). [Poprawka panelu](panel.patch) ukrywa synchronizację w Safari, obsługuje brak dostępu do aktywnej karty i dostosowuje widok do wąskiego okna. Kod filtrowania pozostaje bez zmian.

Uruchom w katalogu `safari` z Pythonem 3 i Gitem. Podaj ścieżkę do pobranego pliku Chromium. Skrypt tworzy nowy plik i odmawia nadpisania istniejącego.

```sh
python3 build.py ~/Downloads/pepperfilter-chromium-2.1.7.zip /tmp/pepperfilter-rebuilt.zip
shasum -a 256 pepperfilter-safari-2.1.7.zip /tmp/pepperfilter-rebuilt.zip
```

SHA-256 paczki Safari w repozytorium wynosi `7f387909207e860902f3c20c5be91fe4d0851e2c87e097d8da570d8ad5f2918d`. Jeśli biblioteki kompresji dają inne sumy, porównaj zawartość obu archiwów po rozpakowaniu.

### Test w WebKit

Na macOS 15.4 lub nowszym z odpowiednim SDK uruchom w katalogu `safari` poniższe polecenia. Test ładuje ZIP w osobnej sesji WebKit, używa dwóch przykładowych ofert i sprawdza filtrowanie, statystyki, ustawienia, profile i pauzę. Nie zmienia ustawień Safari.

```sh
swiftc -target "$(uname -m)-apple-macosx15.4" -parse-as-library WebKitSmoke.swift -o /tmp/pepperfilter-webkit
/tmp/pepperfilter-webkit ~/Downloads/pepperfilter-safari-2.1.8.zip
```

### Wersja instalowana z aplikacją

Do instalacji na dłużej potrzebna jest podpisana aplikacja z rozszerzeniem. Po rozpakowaniu ZIP-a do folderu `pepperfilter-safari-2.1.8` możesz utworzyć projekt w Xcode za pomocą `xcrun safari-web-extension-packager ./pepperfilter-safari-2.1.8 --macos-only --copy-resources`. Wybierz własny zespół i certyfikat w **Signing & Capabilities** aplikacji i rozszerzenia. Uruchom aplikację i włącz rozszerzenie w Safari. Wyłącz wcześniej kopię tymczasową. [Instrukcja dystrybucji Apple](https://developer.apple.com/documentation/safariservices/distributing-your-safari-web-extension).
