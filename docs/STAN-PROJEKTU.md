# Wykrojnik · stan projektu na 30.11.2026

Ten plik jest pomostem między rozmową w aplikacji Claude a pracą w Claude Code. Opisuje, co działa, czego nie ma i jak wydawać aplikację. Aktualizuj go przy każdym wydaniu.

## Wersja

0.127.0 (build 160). Numer i data są w `src/app/00-podstawy.js`, stała `BUILD`.

## Jak to jest zbudowane

- `src/app/*.js` łączy się w kolejności nazw w jeden `app.js` (`sh tools/build.sh`). Części dzielą jedno domknięcie, więc dwie funkcje o tej samej nazwie po cichu się nadpisują. Build to sprawdza.
- `engine.js` to konstrukcje fasonów, `catalog.js` katalog pracowni (nazwy, rodziny i ustawienia wyjściowe), `cutting.js` rozłożenie części na beli, `tiles-import.js` składanie kartek A4 z wektorowego PDF. `cloth.js` to symulacja tkaniny, `importer.js` czyta arkusze PDF i obrazy.
- `fonts/` to lokalne fonty interfejsu (Cormorant Garamond i Instrument Sans, licencje OFL obok). Strona nie ładuje nic z sieci poza analizą, którą użytkowniczka uruchamia sama.
- `server/` to opcjonalna usługa renderująca (Blender). Zainstalowana aplikacja na Macu używa lokalnego Blendera bez usługi.
- `przyklad/` to wykrój wygenerowany przez Wykrojnik (PDF na 16 kartkach A4 i zrzut 3D), bez żadnego kupionego wykroju.
- Build kończy się napisem „zbudowano” i sprawdza kombinacje fasonów, katalog na trzech profilach oraz plan beli i składanie kartek. Bez tego napisu nie wydawaj.

## Testy

- `node qa/przejscie.js`: przejście przez interfejs w przeglądarce (Playwright dla Node.js i Chromium), w motywie ciemnym i jasnym, razem 16 testów w około 3 minuty. Sprawdza stronę Projekty i jej trzy wejścia, wybór po jednym fasonie z każdej z sześciu rodzin z rysunkiem 2D i podglądem 3D, zakładki Wykrój, Przymiarka i Krojenie z tym samym prostokątem płótna 3D i obrazu `#blImg`, Eksport PDF i miejsce projektu w „Po eksporcie PDF” z przyciskiem „Pobierz PDF”, powrót do projektu i zakładki po odświeżeniu, otwieranie starych zapisów z dawnym panelem, komunikat o innej karcie blokującej bazę oraz wczytanie bez analizy PDF na jednej stronie, który test sam generuje w Wykrojniku. Każdy błąd strony albo konsoli oblewa test. Plik `wzory-prywatne.js` jest blokowany, a kupione wykroje nie są używane. `QA_TYLKO=fragment` uruchamia wybrane testy, zrzuty z nieudanych lądują w `wyniki-qa/przejscie`.
- `node qa/zrzuty-zakamarki.js [folder]`: zrzuty miejsc poza głównym przebiegiem w obu motywach i w oknie 1440 i 860 px (okno „Wykrój z pliku”, „Ze zdjęcia”, Modelki, komunikaty, Dodatki, Pasmanteria, Przymiarka). Do oglądania, nie sprawdza wyglądu sam.
- `python3 qa/katalog.py`, `qa/sukienka.py`, `qa/inspiracja-i-kartki.py`: starsze testy w Pythonie (Playwright dla Pythona i PyMuPDF). `python3 tools/test-serwera.py`: usługa renderująca.

## Co widać w aplikacji

- **Nawigacja** (`docs/INTERFEJS.md`, wdrożona w 0.122 i 0.123): górny pasek Projekty, Katalog fasonów, Modelki. W projekcie ścieżka „Projekty / nazwa”, stan zapisu, „Eksport PDF” i zakładki Wykrój, Przymiarka, Krojenie. Bocznego paska i dawnego ekranu Przymiarki (`przymiarka.html`) już nie ma.
- **Projekty:** wejścia „Z katalogu”, „Wczytaj wykrój”, „Ze zdjęcia”; sekcje „Ostatnio otwarty”, „W toku”, „Po eksporcie PDF” (z „Pobierz PDF”, także dla ostatnio otwartego); osobno „Wgrane wykroje” z bazy użytkowniczki; kopia zapasowa i nazwa projektu w rozwijanym bloku.
- **Katalog fasonów:** 32 kafelki w sześciu zakładkach: Góry 8, Spódnice 8, Sukienki 6, Spodnie 5, Bluzy i żakiety 3, Gorsety 2. W silniku jest 41 fasonów; sukienki odcinane w talii mają jeden kafelek, a rodzaj dołu wybiera się w Przymiarce. `BASE` obejmuje cały katalog, a `LOCK` jest pusty. Wybór fasonu zakłada projekt i otwiera Przymiarkę. Żaden fason nie był szyty.
- **Przymiarka:** wykrój 2D, podgląd 3D i panel z sekcjami Dopasowanie, Fason (opcje fasonu, w tym kieszenie, raglan, zapięcie, kołnierz i kaptur tam, gdzie fason je ma; dla wykroju z pliku rozmiar z arkusza, uwagi z analizy i poprawianie szwów), Tkanina (rodzaj, kolor, wzór, próbka ze zdjęcia, osobna tkanina spódnicy) i Referencja. W oknie węższym niż 900 px Przymiarka pokazuje podgląd 3D i panel, a rysunek 2D zostaje w zakładce Wykrój.
- **Krojenie:** warstwy, zapasy na szwy, odszycia, metraż z rozłożeniem części na beli, pasmanteria i lista krojenia, a na końcu Druk (elementy i papier).
- **Zapas dołu** na okładce PDF i w panelu Krojenie pochodzi z geometrii części (`hemSa` w `mkPiece`, `W.hemAllowance`). Dół z koła ma 1,5 cm niezależnie od pola „Podwinięcie dołu”, a panel mówi to wprost.
- **Szerokość beli:** panel Krojenie ostrzega, gdy element nie mieści się na wybranej beli albo mieści się z zapasem poniżej 3 cm (`W.widthFit`, próg `FIT_MIN` w `05-druk.js`).
- **Wykrój z pliku:** z analizą Claude (własny klucz, tylko na żądanie) albo bez analizy. Bez analizy wczytuje się arkusz na jednej stronie; PDF pocięty na kartki A4 trzeba najpierw złożyć („Składanie wektorowych kartek A4 lub Letter”). Limit analizy to 4 obrazy na raz.
- **Referencja i tkanina z instrukcji:** strona z ilustracją, którą wybrała analiza, zostaje przy projekcie w przeglądarce i widać ją na karcie projektu oraz w Przymiarce. Kolor z instrukcji ma podpis „Kolor z instrukcji”; kolor z nazwy wykroju tylko wtedy, gdy instrukcja nie ma ilustracji; inaczej surówka.
- **Wykroje z bazy:** prywatne pliki wzorów wgrywane przez użytkowniczkę albo dołączone w `wzory-prywatne.js` (niżej). Dopasowanie do modelki: długość za wzrostem, w topie trzy strefy obwodów.
- **Podgląd 3D:** wbudowana symulacja, a w zainstalowanej aplikacji render z lokalnego Blendera po zgodzie na pliki. Render leży dokładnie na płótnie 3D.
- **PDF A4** z okładką, mapą sklejenia i odcinkiem kontrolnym; także A3 i jedna strona.
- **Zapis w przeglądarce:** stan i projekty w `localStorage` (`wykrojnik.v3`). Arkusze, ostatnie PDF i ilustracje w IndexedDB `wykrojnik-zrodla` (wersja 3, magazyny `arkusze`, `wydruki`, `ilustracje`); wgrane wykroje w `wykrojnik-wzory`, modele 3D w `wykrojnik-modele`. Gdy inna karta ze starszą wersją blokuje aktualizację bazy, aplikacja prosi o zamknięcie pozostałych kart Wykrojnika i zapisuje, gdy tamte się zamkną.
- **Stare zapisy:** projekt zapisany z dawnym panelem Krojenie albo Druk otwiera się w zakładce Krojenie, z panelem Tkanina, Dopasowanie albo Wgrane wykroje w Przymiarce. Nowsze zapisy wracają do zapisanej zakładki.

## Czego nie ma względem specyfikacji

- Osobnego zapisu pomiarów ciała, wymiarów gotowych i luzu w projekcie.
- Przypisania koloru do dowolnej części. Jest jeden kolor projektu i osobna tkanina spódnicy.
- Układu kroju jako podstawy metrażu dla wykrojów z pliku.
- Ten spis był przejrzany przy porządkach po paczkach interfejsu tylko pod kątem tego, co widać w interfejsie. Funkcje skreślone z poprzedniej wersji (kieszenie, raglan, kołnierze, zapięcia, spodnie, bluzy, żakiet, koszula, rozłożenie na beli, poprawianie szwów) są w aplikacji, ale żadna nie była sprawdzona szyciem.

## Znane słabe miejsca

- Zszywanie wykroju z pliku według szwów z analizy działa pewnie tylko dla rozpoznanych krojów (przód, tył, rękaw; korpus z marszczonym kołem). Inne konstrukcje spadają do przybliżonej bryły. Dwie bramki odrzucają wynik za długi albo dużo krótszy niż na ilustracji.
- Przybliżona bryła pogrubia sylwetkę o luz i ma odstające czubki ramion. Gdy na jej wysokości nie da się ułożyć ramiączka, ramiączko nie trafia do podglądu, a w diagnostyce zostaje wpis „3d: ramiączko bez położenia” (wcześniej podgląd dostawał punkty bez położenia).
- Zgoda na pliki w zainstalowanej aplikacji może przepaść po każdym wydaniu. Bez niej nie działa zapis w Dokumentach ani Blender.
- Bez analizy nazwy elementów bywają ucinane do pierwszego słowa z arkusza.
- W przymiarce 3D sukienki z dwóch kół szew środka tyłu spódnicy wyglądał na otwarty na całej długości, a przy talii na liniach złożenia tworzyły się zgniecione fałdy (odbiór QA 30.11.2026; od tamtej pory nie sprawdzane ponownie).
- Na złożonej beli 140 ćwiartki dołu z dwóch kół mieszczą się tylko do około 63 cm długości od talii. Dłuższy dół przechodzi na tkaninę rozłożoną płasko, co panel opisuje.
- Żaden wykrój nie został sprawdzony szyciem.

## Zasady, których nie wolno złamać

- W publicznym repozytorium nie ma kupionych wykrojów, ich nazw, wymiarów z arkuszy ani współrzędnych elementów. Dotyczy też testów i dokumentacji. Prywatne materiały leżą poza repozytorium albo w ścieżkach z `.gitignore`.
- Klucz API żyje tylko w pamięci otwartej strony. Nie trafia do adresów, logów, plików, bazy, ciasteczek ani pamięci przeglądarki. Każde wywołanie używa klucza z bieżącego żądania. Płatna analiza nie startuje sama.
- Teksty interfejsu: pełne zdania w drugiej osobie, mało tekstu pomocniczego, bez myślników, żeńskie formy aplikacji. Interfejs nie zakłada Maca. Telefon i dostępność są poza zakresem.
- Rozmiary robocze: EU 34 do 38, domyślnie 36.
- Nowy fason albo wykrój wchodzi do aplikacji po wyraźnym „tak” Marty.
- Testy nie używają kupionych wykrojów ani pliku `wzory-prywatne.js`.

## Jak wydać wersję

1. Podbij `BUILD`, uruchom `sh tools/build.sh` i `node qa/przejscie.js`.
2. Zrób commit i wypchnij na `main`.
3. Publikację zainstalowanej aplikacji robi rozmowa w aplikacji Claude: bierze stan z GitHuba, puszcza testy i publikuje artefakt. Wystarczy napisać tam „wypuść”. Folder `fonts/` musi trafić do artefaktu razem z resztą plików.
4. Po wydaniu kliknij w aplikacji zgodę na zapis plików.

## Jak zgłaszać błąd

Projekt i profil, czynność, oczekiwany wymiar albo położenie, rzeczywisty wynik, miejsce obserwacji. W wykroju z pliku dołącz „Skopiuj dane analizy”: zawiera diagnostykę (które strony poszły jako obrazy, stan układania, ostatni błąd).

## Prywatna paczka wykrojów (od 0.126.0)

Aplikacja wczytuje opcjonalny plik `wzory-prywatne.js` (tablica `window.WZORY_PRYWATNE` z plikami wzorów). Pliku nie ma w repozytorium (`.gitignore`) i nie wolno go tu dodać: zawiera kupione wykroje do własnego użytku. Trafia tylko do prywatnego artefaktu przy wydaniu. Dopóki paczka jest dołączona, artefaktu nie wolno nikomu udostępniać ani publikować.
