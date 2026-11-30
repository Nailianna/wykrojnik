# Wykrojnik · stan projektu na 30.11.2026

Ten plik jest pomostem między rozmową w aplikacji Claude a pracą w Claude Code. Opisuje, co działa, czego nie ma i jak wydawać aplikację. Aktualizuj go przy każdym wydaniu.

## Wersja

0.126.0 (build 159). Numer i data są w `src/app/00-podstawy.js`, stała `BUILD`.

## Jak to jest zbudowane

- `src/app/*.js` łączy się w kolejności nazw w jeden `app.js` (`sh tools/build.sh`). Części dzielą jedno domknięcie, więc dwie funkcje o tej samej nazwie po cichu się nadpisują. Build to sprawdza.
- `engine.js` to konstrukcje własnych fasonów. `cloth.js` to symulacja tkaniny. `importer.js` czyta arkusze PDF i obrazy.
- `server/` to opcjonalna usługa renderująca (Blender). Zainstalowana aplikacja na Macu używa lokalnego Blendera bez usługi.
- Build kończy się napisem „zbudowano” i sprawdza 5100 kombinacji fasonów. Bez tego napisu nie wydawaj.

## Co widać w aplikacji

> Od 0.121.0 punkty niżej o siedmiu fasonach i blokadzie `LOCK` są nieaktualne: `main` zawiera pełny katalog (`catalog.js`, 30 fasonów i 2 gorsety w sześciu zakładkach), sukienkę składaną z części (`03a-pracownia.js`), układ na beli (`cutting.js`), kartki A4 (`tiles-import.js`), źródło importu w pamięci przeglądarki (`12cc-zrodlo-importu.js`) i rozmiary po rodzaju linii (`12ce`). `LOCK` jest pusty. Wgrane wykroje mają własny panel `wgrane`, a ich opis budowy trafia do promptu analizatora (`wzHint` w `12e-wzory.js`). Żaden z nowych fasonów nie był szyty. Docelowy układ interfejsu opisuje `docs/INTERFEJS.md`. Paczka pierwsza (struktura) jest wdrożona w 0.122.0: górny pasek, zakładki projektu, Przymiarka w trzech kolumnach, referencja z instrukcji w magazynie `ilustracje`. Paczka druga (wygląd) jest wdrożona w 0.123.0: ciemna paleta z bordo i różem, szeryf w nagłówkach, fonty lokalnie w `fonts/` (przy publikacji artefaktu trzeba je wysłać razem z resztą), bez szkła. Nie sprawdzono: zapisu referencji po prawdziwej analizie, renderu z Blendera w nowej kolumnie, motywu jasnego.

- **Katalog własnych fasonów:** 7 z 25 istniejących w silniku. Widoczne: spódnica prosta, ołówkowa, z koła, top na ramiączkach, t-shirt z krótkim i długim rękawem (lista `BASE` w `00-podstawy.js`) oraz sukienka odcinana w talii z dołem z dwóch kół i górą jak top na ramiączkach (`su_2kola`, zakładka Sukienki, odebrana przez Martę 30.11.2026). Pozostałe (trapez, półkole, spódnica z dwóch kół osobno, inne sukienki, bokserka, gorsety) są w silniku, ale ukryte, bo nie przeszły odbioru Marty.
- **Warianty ukryte w odebranej sukience** (`LOCK` w `00-podstawy.js`, czekają na odbiór): góra „Z ramionami” razem z dekoltem, rękawami, stójką, kopertowym przodem i odszyciem; dół prosty, trapezowy, z półkola, z koła i z zakładkami (przycisk w „Krój dołu” pokazuje się sam, gdy jego fason trafi do `BASE`); pasek w talii. Zostały opcje, które ma już odebrany top na ramiączkach: krawędź prosta, łuk albo serce, wysokość krawędzi, ramiączka proste, na szyję albo bez, szerokość ramiączka, falbanka przy dekolcie. Marta powinna potwierdzić, czy wariant bez ramiączek i na szyję też należy do odebranej sukienki.
- **Zapas dołu** na okładce PDF i w panelu Krojenie pochodzi z geometrii części (`hemSa` w `mkPiece`, `W.hemAllowance`). Dół z koła ma 1,5 cm niezależnie od pola „Podwinięcie dołu”, a panel mówi to wprost.
- **Szerokość beli:** panel Krojenie ostrzega, gdy element nie mieści się na wybranej beli albo mieści się z zapasem poniżej 3 cm (`W.widthFit`, próg `FIT_MIN` w `05-druk.js`). Podaje nazwę elementu i brakujące albo pozostałe centymetry.
- **Wykroje z bazy:** prywatne pliki wzorów wgrywane przez użytkowniczkę. Dopasowanie do modelki: długość za wzrostem, w topie trzy strefy obwodów.
- **Wykrój z pliku:** z analizą Claude (tylko w aplikacji uruchomionej w Claude) albo bez analizy. Limit analizy to 4 obrazy na raz.
- **Podgląd 3D:** wbudowana symulacja, a w zainstalowanej aplikacji render z lokalnego Blendera po zgodzie na pliki.
- **PDF A4** z okładką, mapą sklejenia i odcinkiem kontrolnym.

## Czego nie ma względem specyfikacji

- Łączenia dowolnej góry z dowolnym dołem dla własnych fasonów. Jest jedna odebrana para (top na ramiączkach + dół z dwóch kół) i dwa prywatne wykroje z bazy.
- Kieszeni, raglanu, kołnierzy, zapięć jako opcji konstrukcji. Spodni, bluz, żakietu, koszuli.
- Osobnego zapisu pomiarów ciała, wymiarów gotowych i luzu w projekcie.
- Próbkowania koloru z zaznaczonego obszaru i przypisania koloru do części. Kolor jest jeden na projekt: z analizy, z nazwy wykroju albo surówka.
- Rysunku układu kroju na tkaninie. Metraż własnych fasonów liczy się z prostokątów otaczających części, bez zagnieżdżania łuków. Dla wykrojów z pliku nie ma układu kroju jako podstawy metrażu.
- Ręcznej korekty przypisania szwów.

## Znane słabe miejsca

- Zszywanie wykroju z pliku według szwów z analizy działa pewnie tylko dla rozpoznanych krojów (przód, tył, rękaw; korpus z marszczonym kołem). Inne konstrukcje spadają do przybliżonej bryły. Dwie bramki odrzucają wynik za długi albo dużo krótszy niż na ilustracji.
- Przybliżona bryła pogrubia sylwetkę o luz i ma odstające czubki ramion.
- Zgoda na pliki w zainstalowanej aplikacji może przepaść po każdym wydaniu. Bez niej nie działa zapis w Dokumentach ani Blender.
- Bez analizy nazwy elementów bywają ucinane do pierwszego słowa z arkusza.
- W przymiarce 3D sukienki z dwóch kół szew środka tyłu spódnicy wygląda na otwarty na całej długości, a przy talii na liniach złożenia tworzą się zgniecione fałdy (odbiór QA 30.11.2026, nie poprawione).
- Na złożonej beli 140 ćwiartki dołu z dwóch kół mieszczą się tylko do około 63 cm długości od talii. Dłuższy dół przechodzi na tkaninę rozłożoną płasko i metraż rośnie skokowo (np. z 3,5 do 6,1 m), co panel teraz opisuje.
- Żaden wykrój nie został sprawdzony szyciem.

## Zasady, których nie wolno złamać

- W publicznym repozytorium nie ma kupionych wykrojów, ich nazw, wymiarów z arkuszy ani współrzędnych elementów. Dotyczy też testów i dokumentacji. Prywatne materiały leżą poza repozytorium albo w ścieżkach z `.gitignore`.
- Klucz API żyje tylko w pamięci otwartej strony. Nie trafia do adresów, logów, plików, bazy, ciasteczek ani pamięci przeglądarki. Każde wywołanie używa klucza z bieżącego żądania. Płatna analiza nie startuje sama.
- Teksty interfejsu: pełne zdania w drugiej osobie, mało tekstu pomocniczego, bez myślników, żeńskie formy aplikacji. Interfejs nie zakłada Maca. Telefon i dostępność są poza zakresem.
- Rozmiary robocze: EU 34 do 38, domyślnie 36.
- Nowy fason albo wykrój wchodzi do aplikacji po wyraźnym „tak” Marty.

## Jak wydać wersję

1. Podbij `BUILD` i uruchom `sh tools/build.sh`.
2. Zrób commit i wypchnij na `main`.
3. Publikację zainstalowanej aplikacji robi rozmowa w aplikacji Claude: bierze stan z GitHuba, puszcza testy i publikuje artefakt. Wystarczy napisać tam „wypuść”.
4. Po wydaniu kliknij w aplikacji zgodę na zapis plików.

## Jak zgłaszać błąd

Projekt i profil, czynność, oczekiwany wymiar albo położenie, rzeczywisty wynik, miejsce obserwacji. W wykroju z pliku dołącz „Skopiuj dane analizy”: zawiera diagnostykę (które strony poszły jako obrazy, stan układania, ostatni błąd).

## Prywatna paczka wykrojów (od 0.126.0)

Aplikacja wczytuje opcjonalny plik `wzory-prywatne.js` (tablica `window.WZORY_PRYWATNE` z plikami wzorów). Pliku nie ma w repozytorium (`.gitignore`) i nie wolno go tu dodać: zawiera kupione wykroje do własnego użytku. Trafia tylko do prywatnego artefaktu przy wydaniu. Dopóki paczka jest dołączona, artefaktu nie wolno nikomu udostępniać ani publikować.
