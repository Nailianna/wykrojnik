# Wykrojnik · docelowy układ interfejsu

Decyzja Marty z 30.11.2026. Zastępuje boczny pasek z ośmioma pozycjami. Wdrażamy w dwóch paczkach: najpierw struktura w obecnych kolorach, potem wygląd.

## Dwa poziomy nawigacji

**Poziom aplikacji, pasek na górze:** Projekty, Katalog fasonów, Modelki.

**Poziom projektu, zakładki pod paskiem:** Wykrój, Przymiarka, Krojenie. Nad nimi ścieżka „Projekty / nazwa projektu”, stan zapisu i przycisk „Eksport PDF”.

Bocznego paska nie ma. Panele Fason, Tkanina, Modelka, Wgrane wykroje i Druk przestają być osobnymi pozycjami nawigacji.

## Projekty

- Trzy wejścia nazwane po źródle: „Z katalogu”, „Wczytaj wykrój”, „Ze zdjęcia”.
- Sekcje: „Ostatnio otwarty” (duża karta z obrazem, nazwą, rozmiarem i wzrostem modelki, przycisk „Wznów pracę”), „W toku”, „Po eksporcie PDF” (z przyciskiem „Pobierz PDF”).
- Obraz na karcie: dla wgranego wykroju ilustracja z instrukcji, jeśli jest; inaczej render 3D albo rysunek elementów.
- Wgrane wykroje z bazy użytkowniczki są osobną grupą, nigdy między fasonami katalogu.

## Katalog fasonów

Sześć rodzin jak dziś. Wybór fasonu zakłada projekt i otwiera Przymiarkę. Fason bazowy wybrany przy otwartym wgranym wykroju zakłada nowy projekt.

## Przymiarka

Trzy kolumny: wykrój 2D, przymiarka 3D, panel po prawej. Panel po prawej ma kolejno:

1. **Dopasowanie:** profil modelki, wzrost, linia talii, korekty długości i reszta obecnych ustawień.
2. **Fason:** opcje fasonu albo części sukienki (góra, dół, kieszenie, rękaw, wykończenie szyi). Dla wgranego wykroju: rozmiar z arkusza, uwagi z analizy, poprawianie szwów.
3. **Tkanina:** rodzaj, kolor, wzór. Dla wgranego PDF rodzaj i kolor są brane z instrukcji, jeśli tam są, z podpisem „Kolor z instrukcji”. Gdy analiza nie odczyta koloru, a instrukcja ma ilustrację ubrania, zostaje surówka. Kolor z nazwy wykroju wolno wziąć tylko wtedy, gdy ilustracji w instrukcji nie ma, i panel podpisuje go „Kolor z nazwy wykroju”.
4. **Referencja:** ilustracja albo zdjęcie gotowego ubrania z PDF. Tylko dla wgranych wykrojów, które mają taki obraz.

## Wykrój i Krojenie

- **Wykrój:** sam rysunek 2D na całą szerokość ze Sprawdzeniem.
- **Krojenie:** warstwy, zapasy, metraż, rozłożenie na beli, pasmanteria, a na końcu wybór elementów i papieru do druku.

## Referencja z PDF

Stronę z ilustracją analizator już wybiera, żeby odczytać kolor. Trzeba ją zachować przy projekcie w pamięci przeglądarki (jak źródło importu) i pokazać na karcie projektu oraz w Przymiarce. Obraz nie trafia do repozytorium, do logów ani do żadnej usługi poza analizą, którą użytkowniczka sama uruchamia.

## Wygląd (paczka druga)

Ciemne tło prawie czarne, cienkie linie, szeryf w nagłówkach i nazwach, bezszeryfowy krój w kontrolkach. Akcent bordo dla głównej akcji, jasny róż dla aktywnej zakładki. Elementy wykroju wypełnione, z podpisem w środku. Bez efektu szkła: przezroczystość i połysk z 0.121.0 wycofujemy.

## Czego makiety nie obiecują

Render 3D na makietach pochodzi z generatora obrazów. Podgląd na żywo i render z Blendera wyglądają skromniej i tak zostaje. Nie dorabiamy scenografii ani zdjęć, których nie ma w plikach użytkowniczki.
