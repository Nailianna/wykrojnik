# Wykrojnik · stan projektu na 30.11.2026

Ten plik jest pomostem między rozmową w aplikacji Claude a pracą w Claude Code. Opisuje, co działa, czego nie ma i jak wydawać aplikację. Aktualizuj go przy każdym wydaniu.

## Wersja

0.117.0 (build 147). Numer i data są w `src/app/00-podstawy.js`, stała `BUILD`.

## Jak to jest zbudowane

- `src/app/*.js` łączy się w kolejności nazw w jeden `app.js` (`sh tools/build.sh`). Części dzielą jedno domknięcie, więc dwie funkcje o tej samej nazwie po cichu się nadpisują. Build to sprawdza.
- `engine.js` to konstrukcje własnych fasonów. `cloth.js` to symulacja tkaniny. `importer.js` czyta arkusze PDF i obrazy.
- `server/` to opcjonalna usługa renderująca (Blender). Zainstalowana aplikacja na Macu używa lokalnego Blendera bez usługi.
- Build kończy się napisem „zbudowano” i sprawdza 5100 kombinacji fasonów. Bez tego napisu nie wydawaj.

## Co widać w aplikacji

- **Katalog własnych fasonów:** 6 z 25 istniejących w silniku. Widoczne: spódnica prosta, ołówkowa, z koła, top na ramiączkach, t-shirt z krótkim i długim rękawem (lista `BASE` w `00-podstawy.js`). Pozostałe (trapez, półkole, dwa koła, sukienki, bokserka, gorsety) są w silniku, ale ukryte, bo żaden nie przeszedł odbioru Marty.
- **Wykroje z bazy:** prywatne pliki wzorów wgrywane przez użytkowniczkę. Dopasowanie do modelki: długość za wzrostem, w topie trzy strefy obwodów.
- **Wykrój z pliku:** z analizą Claude (tylko w aplikacji uruchomionej w Claude) albo bez analizy. Limit analizy to 4 obrazy na raz.
- **Podgląd 3D:** wbudowana symulacja, a w zainstalowanej aplikacji render z lokalnego Blendera po zgodzie na pliki.
- **PDF A4** z okładką, mapą sklejenia i odcinkiem kontrolnym.

## Czego nie ma względem specyfikacji

- Łączenia góry z dołem dla własnych fasonów (jest tylko dla dwóch prywatnych wykrojów z bazy).
- Kieszeni, raglanu, kołnierzy, zapięć jako opcji konstrukcji. Spodni, bluz, żakietu, koszuli.
- Osobnego zapisu pomiarów ciała, wymiarów gotowych i luzu w projekcie.
- Próbkowania koloru z zaznaczonego obszaru i przypisania koloru do części. Kolor jest jeden na projekt: z analizy, z nazwy wykroju albo surówka.
- Układu kroju jako podstawy metrażu dla wykrojów z pliku.
- Ręcznej korekty przypisania szwów.

## Znane słabe miejsca

- Zszywanie wykroju z pliku według szwów z analizy działa pewnie tylko dla rozpoznanych krojów (przód, tył, rękaw; korpus z marszczonym kołem). Inne konstrukcje spadają do przybliżonej bryły. Dwie bramki odrzucają wynik za długi albo dużo krótszy niż na ilustracji.
- Przybliżona bryła pogrubia sylwetkę o luz i ma odstające czubki ramion.
- Zgoda na pliki w zainstalowanej aplikacji może przepaść po każdym wydaniu. Bez niej nie działa zapis w Dokumentach ani Blender.
- Bez analizy nazwy elementów bywają ucinane do pierwszego słowa z arkusza.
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
