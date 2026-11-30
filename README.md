# Wykrojnik 0.115.0

Aplikacja do konstruowania wykrojów odzieży z wymiarów: spódnice, sukienki, topy, t-shirty i gorsety. Rysuje wykrój, sprawdza go z wymiarami modelki, pokazuje podgląd 3D na sylwetce i drukuje na kartkach A4 w skali 100%.

Wersja 0.126.0. Aplikacja jest w budowie i żaden wykrój nie został jeszcze sprawdzony szyciem. Przed krojeniem właściwej tkaniny uszyj próbę z surówki.

## Uruchomienie

1. Rozpakuj cały ZIP do jednego folderu. Na Macu otwórz `Start-Mac.command`, na Windowsie `Start-Windows.cmd`. Potrzebny jest Python 3.9 lub nowszy.
2. Otworzy się Wykrojnik w przeglądarce pod adresem `http://127.0.0.1:8765/`. Zachowaj otwarte okno uruchamiające serwer podczas pracy.
3. Jeśli system nie otwiera pliku startowego, otwórz Terminal w rozpakowanym folderze i wpisz `python3 start.py` (Windows: `py -3 start.py`). Przy ponownym uruchomieniu użyj tej samej przeglądarki i adresu, aby zobaczyć projekty.

Katalog, edycja wymiarów, geometria 2D, podgląd WebGL i zapis PDF działają lokalnie. Zainstalowany Blender uruchamia się w tle przy renderze. Aplikacja wykrywa standardową instalację na Macu i Windowsie oraz polecenie `blender` w PATH. Analiza zdjęcia i interpretacja instrukcji przez Claude wymagają połączenia z usługą i własnego klucza API. Klucz wprowadza się w aplikacji, gdy wybierasz analizę. Przycisk **Wczytaj bez analizy** otwiera arkusz lokalnie.

## Pierwsza sukienka

1. **Nowy projekt → Modelka.** Wybierz własny profil lub dodaj modelkę. Wpisz wzrost, obwody i odległość od naturalnej talii do bioder. Rozwiń dodatkowe pomiary i wpisz długość przodu przez biust oraz długość tyłu do talii, jeśli je znasz.
2. **Fason → Sukienki → Odcinana w talii.** Wybierz górę **Top na cienkich ramiączkach** i dół **Dwa pełne koła**. Długość spódnicy jest mierzona od szwu talii. Opcja **W szwie bocznym** dodaje worek kieszeniowy i oznaczenia na szwie. W wariancie półkola z jednym szwem tyłu odczytaj komunikat o konstrukcji kieszeni.
3. **Tkanina.** Wybierz rodzaj tkaniny lub otwórz **Kolor ze zdjęcia lub instrukcji PDF**. Wybierz stronę i kliknij fragment ubrania. Możesz włączyć osobny materiał i kolor spódnicy. Obracaj manekin myszą lub użyj widoków z przodu, boku i tyłu.
4. **Krojenie.** Zmień szerokość beli, rozwiń rozłożenie, sprawdź liczbę kopii, złożenia, dodatki i warstwy. **Zapisz PDF** przygotowuje plik z mapą kartek. Drukuj jako rozmiar rzeczywisty (100%) i sprawdź odcinek kontrolny na papierze.
5. Po eksporcie projekt pojawia się w **Ostatnich projektach z PDF**. Bieżąca edycja zapisuje się automatycznie. Kopia JSON w panelu projektów przenosi stan projektu oraz wybrany rozmiar. Pełny odczyt innych warstw i ostatni gotowy PDF są dodatkowo przechowywane lokalnie w przeglądarce.

## Kupiony wykrój

Wybierz **Nowy z pliku** i dodaj arkusz oraz instrukcję. Sprawdź role dokumentów, rozmiar według tabeli marki, zapasy oraz liczbę kopii. Przy źródle kafelkowanym wybierz **Składanie wektorowych kartek A4 lub Letter**, podaj strony, liczbę kolumn i marginesy według mapy autora. Oceń przebieg linii na połączeniach stron.

W płaskim pliku wielorozmiarowym możesz przypisać kolory, grubości i kreskowanie rozmiarom z legendy w sekcji **Rozmiary zapisane różnymi liniami**.

Po imporcie **Fason → Sprawdź i popraw szwy** pozwala obejrzeć dwie krawędzie z długościami, wyznaczyć środek i edytować pary szwów. **Oryginał i dopasowanie części** przełącza oryginalne obrysy, dopasowanie automatyczne i własne reguły. Reguła podaje pomiar bazowy marki, pomiar modelki, część, miejsce zmiany i udział różnicy. Przy zmianie profilu system przelicza regułę. Odszycia i podszewki przy regułach ręcznych wymagają odpowiednich własnych reguł. W 3D sprawdź opis trybu przymiarki.

## Kod i weryfikacja

- `engine.js`, `catalog.js` — konstrukcja form, katalog i łączenie części.
- `cutting.js`, `tiles-import.js`, `importer.js` — plan beli, składanie kartek i import.
- `src/app` — źródła interfejsu, projektów, dopasowania, symulacji i wydruku. `app.js` jest wynikiem zbudowania tych plików.
- `cloth.js`, `figure.js`, `server` — symulacja, manekin i opcjonalna usługa Blendera.
- `docs/stan-wydania.md` — sprawdzone ścieżki oraz granice tego wydania.
- `docs/specyfikacja-produktu.md` — docelowy zakres produktu.
- `.claude/agents/wykrojnik-qa.md` — projektowa instrukcja agenta do audytu w Claude Code.

Do uruchomienia z ZIP-a nie potrzeba narzędzi do budowania. Po zmianie źródeł uruchom `sh tools/build.sh` z Node.js i poleceniem `tsc` w PATH. Testy serwera działają poleceniem `python3 tools/test-serwera.py`. Do testów przeglądarkowych w `qa` służą Python, PyMuPDF, Playwright i Chromium. Zmienna `CHROMIUM` może wskazywać własny plik wykonywalny. Testy uruchamiaj kolejno poleceniami `python3 qa/katalog.py`, `python3 qa/sukienka.py`, `python3 qa/inspiracja-i-kartki.py`. Przejście przez interfejs w obu motywach sprawdza `node qa/przejscie.js` (Playwright dla Node.js i Chromium). Skrypt `qa/zakup.py --help` opisuje test dodatkowego zakupionego wykroju.

W folderze `docs` są też informacje o usłudze renderującej. Zależności i źródła oryginalnego projektu są wymienione w `NOTICE.md`.
