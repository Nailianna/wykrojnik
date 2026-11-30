# Wykrojnik · specyfikacja produktu dla Claude Code

## Po co Marta otwiera aplikację

Chcę uszyć konkretne ubranie dla siebie lub modelki. Zaczynam od formy bazowej, kupionego wykroju albo zdjęcia inspiracyjnego. Wybieram osobę i materiał. Zmieniam fason i wymiary, oglądam ubranie na sylwetce, sprawdzam zużycie tkaniny i dodatki. Na końcu drukuję A4, sklejam kartki i mam opisane części do krojenia. Ten sam fason mogę później przygotować dla innej osoby.

To specyfikacja oczekiwanego zachowania. Punktem wyjścia jest aktualny projekt Marty. Przed zmianami uruchom jego rzeczywistą wersję i sprawdź istniejące funkcje. W znanym buildzie 0.114.0 istnieją już m.in. konstrukcje bazowe, import, wydruk i przymiarka. Sama obecność kontrolki lub funkcji w kodzie nie potwierdza poprawności wyniku. Zapisz numer testowanego buildu.

## Trzy sposoby rozpoczęcia projektu

| Wybór Marty | Co robi aplikacja | Pierwszy wynik, na którym można pracować |
| --- | --- | --- |
| **Z bazy** | Wybieram formę albo zestaw elementów. Podaję profil osoby, wariant fasonu, materiał i potrzebne wymiary. | Edytowalne części z opisem szwów i wykazem elementów do skrojenia. |
| **Z kupionego wykroju** | Wgrywam arkusz i instrukcję razem. Aplikacja rozpoznaje format, skalę, dostępne rozmiary, części, kopie i sposób szycia. | Oryginał i jego edytowalna kopia. Widzę rozmiar marki, rozpoznane elementy i konkretne miejsca wymagające wyjaśnienia. |
| **Ze zdjęcia** | Wgrywam zdjęcie. Aplikacja opisuje widoczne cechy i proponuje elementy faktycznie dostępne w mojej bazie. | Wybieram jedną z kompozycji. Przy każdej widzę zgodności, różnice i elementy do skonstruowania. Niewidoczny tył mogę zaprojektować sama. |

Każda ścieżka prowadzi do tego samego edytora projektu. Mogę wrócić do wcześniejszej decyzji, cofnąć zmianę lub porównać wersje. Render aktualizuje się automatycznie po zmianie i krótkiej przerwie w edycji. Mogę dalej pracować, gdy się liczy.

## Co musi być spójne

**Jedna aktualna konstrukcja zasila rysunek 2D, przymiarkę 3D, PDF, układ kroju i listę zakupów.** To wymaganie dotyczące wyników. W pierwszej kolejności sprawdź, czy obecny kod już umożliwia jego spełnienie.

- Projekt przechowuje osobno pomiary ciała, wymiary gotowego ubrania, luz konstrukcyjny oraz wybory stylistyczne. Przykład: obwód talii modelki, obwód gotowego topu na danej wysokości i długość szwu łączącego ze spódnicą mogą mieć trzy różne wartości.
- Każda część zachowuje identyfikator, materiał, liczbę kopii, sposób krojenia i orientację. Geometria w cm rozróżnia linie szycia i cięcia, zapasy na poszczególnych krawędziach, złożenia, nitkę prostą, nacinki i zaszewki. Szwy wskazują odcinki, kierunek łączenia i celowe różnice długości wynikające np. z wdania lub marszczenia.
- Profil osoby obsługuje wzrost, obwody i pomiary używane przez wybrany fason. Szczególnie ważne są długość przodu od nasady szyi przez biust do talii, długość tyłu do talii oraz pion talia–biodra. Pokazuj, jak wykonać dany pomiar i które wartości oszacowano. Sam rozmiar EU ani wzrost nie określają indywidualnej długości tułowia.
- Talia anatomiczna, linia konstrukcyjna talii i szew fasonowy są osobnymi informacjami. Szew może przebiegać w talii, pod biustem, niżej na biodrach, po skosie lub w literę V. Może też go w ogóle nie być. Przy zmianie sylwetki zachowaj zamysł fasonu.
- AI może odczytać instrukcję i zaproponować znaczenie krawędzi. Mierzenie, przeliczanie, tworzenie linii i eksport muszą dawać powtarzalne wyniki dla tych samych danych. Ręczna korekta przypisania szwu zapisuje się w projekcie i daje się cofnąć.

## Katalog startowy · 30 wyborów Marty

Nazwy poniżej są osobnymi pozycjami widocznymi w katalogu. Kilka pozycji może korzystać z jednej rodziny konstrukcyjnej, ale każda uruchamia określone parametry, części i reguły szycia. Gorsety pozostają odrębnym modułem, dodatkowym wobec wymienionych 30 wyborów. Katalog opisuje docelowy zakres. Stan wdrożenia każdego fasonu trzeba sprawdzić w aktualnym buildzie.

| Nr | Pozycja w katalogu | Zachowanie wyróżniające przy odbiorze |
| --- | --- | --- |
| 1 | Spódnica podstawowa prosta | Zaszewki w talii i proste boki poniżej bioder. |
| 2 | Spódnica ołówkowa | Zwęża się ku dołowi. Można włączyć tylne rozcięcie i uzyskać odpowiadające mu oznaczenia oraz wykończenie. |
| 3 | Spódnica trapezowa | Rozszerza się od bioder ku dołowi. |
| 4 | Spódnica z półkola | Geometria odpowiada półkolu i daje delikatny klosz. |
| 5 | Spódnica z pełnego koła | Po połączeniu części tworzą pełne koło. |
| 6 | Spódnica z dwóch pełnych kół | Większa objętość dołu przy zadanym obwodzie wszycia. |
| 7 | Spódnica kopertowa | Części przodu zachodzą na siebie. Wydruk umożliwia skrojenie właściwych stron i odtworzenie zakładki. |
| 8 | Spódnica z zakładkami lub kontrafałdami | Wybór rodzaju, liczby i głębokości zmienia ilość materiału oraz linie załamań. |
| 9 | Bluzka bazowa z tkaniny | Zaszewka piersiowa i opcjonalne zaszewki taliowe. Może dostarczyć górę dopasowanej sukienki. |
| 10 | T-shirt | Dzianina i krótki rękaw wszywany. |
| 11 | Longsleeve | Dzianina i długi rękaw z linią dołu na wybranej wysokości. |
| 12 | Top na cienkich ramiączkach | Zmiana długości ramiączek i ich rozstawu aktualizuje długości do krojenia oraz punkty mocowania. |
| 13 | Top typu bokserka | Pogłębione wycięcia pach na plecach. |
| 14 | Bluzka z rękawami raglanowymi | Szwy od dekoltu do pachy oraz dopasowane osobno krawędzie przodu, tyłu i rękawa. |
| 15 | Bluzka kopertowa | Zachodzące części przodu i wiązanie w talii. |
| 16 | Koszula klasyczna | Listwa guzikowa, kołnierzyk na stójce i mankiety. |
| 17 | Sukienka prosta | Luźniejsza bryła bez szwu odcinającego talię. |
| 18 | Sukienka trapezowa | Rozszerza się od góry ku dołowi. |
| 19 | Sukienka dopasowana typu etui | Dopasowanie przez zaszewki albo cięcia modelujące. |
| 20 | Sukienka odcinana w talii | Osobny wybór kompatybilnej góry i spódnicy, m.in. pozycje 12 i 6. |
| 21 | Sukienka koszulowa (szmizjerka) | Koszulowa góra oraz zapięcie z przodu. |
| 22 | Sukienka kopertowa | Regulowany obwód talii i zakładany dół. |
| 23 | Spodnie klasyczne z prostą nogawką | Forma spodni z tkaniny, osobny przód i tył oraz prosta nogawka. |
| 24 | Cygaretki | Nogawka zwęża się ku kostce. |
| 25 | Spodnie szerokie typu palazzo | Obszerna nogawka od biodra. |
| 26 | Legginsy | Dopasowana forma przewidziana dla elastycznej dzianiny. |
| 27 | Szorty klasyczne | Opcjonalne zakładki z przodu i kieszenie boczne. |
| 28 | Bluza dresowa przez głowę | Okrągły dekolt i ściągacze. |
| 29 | Bluza z kapturem | Wariant wkładany przez głowę oraz wariant rozpinany na zamek. |
| 30 | Żakiet jednorzędowy | Klapy, jednorzędowe zapięcie i opcjonalna podszewka jako komplet części do krojenia. |

### Wspólne opcje konfiguratora

| Element | Warianty wymagane | Co ma się zmienić w konstrukcji |
| --- | --- | --- |
| Kieszenie | W szwie bocznym, skośna biodrowa, naszywana, z wypustką, kangurka | Dodaj części i oznaczenia właściwe dla wybranego rodzaju i liczby kieszeni. |
| Rękawy | Krótki, długi, ¾, bufiasty, dzwonowy, raglanowy | Długość, kształt i sposób wszycia to niezależne cechy, gdy konstrukcja pozwala je łączyć. Raglan może mieć np. długość ¾. |
| Dekolty | Okrągły, V, kwadratowy, łódka, karo z zaokrąglonymi narożnikami | Zaktualizuj linię podkroju i powiązane wykończenie. Wariant z zaokrągleniami ma inne narożniki niż kwadratowy. |
| Kołnierze i wykończenia szyi | Stójka, golf, kołnierzyk koszulowy, kołnierz bebe, kaptur | Sprawdź linię wszycia z przodu i z tyłu, rozciągliwość oraz otwarcie odpowiednie do projektu. |
| Wykończenie talii | Pasek wszywany, odszycie, tunel z gumą, wiązanie | Dodaj odpowiednie części lub naddatki, liczbę egzemplarzy oraz potrzebną gumę czy taśmę. |
| Zapięcia | Zamek kryty, zamek rozdzielczy, guziki, napy, wiązanie | Zmień krawędzie, oznaczenia montażu, elementy wzmacniające i listę dodatków odpowiednią dla tego wariantu. |

Decyzje o dostępności opcji wynikają z budowy odzieży. Dla kieszeni w szwie bocznym potrzebny jest odpowiedni szew i miejsce na worek. Gdy ich brakuje, pokaż konsekwencję dodania nowego szwu i daj wybór. Dla wariantu z istniejącą kieszenią i zamkiem w jednym boku sprawdź, czy obie operacje można wykonać na wskazanych odcinkach.

**Test odbioru kieszeni.** Otwórz sukienkę z bocznymi szwami. Zapisz stan bez kieszeni i PDF. Włącz dwie kieszenie w szwach bocznych. W nowej wersji PDF znajdź szablon worka lub jego części, instrukcję krojenia dla obu stron, początek i koniec otworu na odpowiadających sobie krawędziach spódnicy. Sprawdź zestawienie i układ na materiale. Wyłącz kieszenie i potwierdź, że zniknęły dodane szablony, oznaczenia oraz ich zużycie. Powtórz na innym kompatybilnym fasonie.

**Test odbioru raglanu.** W bluzce z rękawem wszywanym zapisz PDF i obrysy przodu, tyłu oraz rękawa. Zmień konstrukcję na raglan. W nowym PDF sprawdź trzy zmienione obrysy, położenie końców szwów przy dekolcie i pod pachą oraz pary krawędzi do wszycia z przodu i z tyłu. Porównaj z widokiem 3D. Powtórz dla rękawa o długości ¾, aby odróżnić konstrukcję wszycia od wyboru długości.

## Zakres funkcjonalny i kryteria odbioru

| Obszar | Zachowanie, które sprawdzamy |
| --- | --- |
| **Biblioteka damska** | Bazy obejmują różne spódnice (ołówkowa, półkole, koło, dwa koła), sukienki, bluzki, T-shirty, longsleeve’y, topy na ramiączkach i bez rękawów. Każda pozycja ma rzeczywiste części, właściwe pomiary, obsługiwane warianty i reguły konstrukcji. Ten sam fason przeliczam na dwa różne profile. |
| **Rękawy, dekolty, kołnierze** | Rękaw wszywany, raglan, stójka i golf są wariantami konstrukcji. Po zmianie na raglan zmieniają się też przód i tył korpusu. Poszerzenie dekoltu przelicza linię wszycia oraz zależne odszycie lub kołnierz. Jeśli połączenie wymaga przebudowy, widzę jej zakres przed zatwierdzeniem. |
| **Łączenie góry z dołem** | Łączę np. klasyczny top na ramiączkach ze spódnicą z dwóch kół. Wybieram miejsce połączenia. Aplikacja sprawdza na liniach szycia przód, tył, boki, nacinki, zamknięte zaszewki i zapięcie. Przy zamierzonym marszczeniu wskazuje, jaki odcinek należy zmarszczyć i do jakiej długości. |
| **Gorsety** | Osobne rodziny obejmują przynajmniej propozycje underbust i overbust. Wariant definiuje panele, linie pod biustem, konstrukcję góry, warstwy, kanały, fiszbiny i zapięcie. Redukcję i przerwę na sznurowanie zapisuj jako jawne wybory projektu, jeśli mają zastosowanie. Przy połączeniu ze spódnicą sprawdź przebieg dolnej krawędzi, położenie otwarcia i dostęp do zapięcia. |
| **Kupione wykroje** | Sprawdź osobny arkusz jednorozmiarowy, PDF wielorozmiarowy z warstwami, wielorozmiarowy bez warstw oraz plik kafelkowany A4. Skan wymaga potwierdzenia skali i oceny jakości obrysu. Tabela marki rozstrzyga dobór rozmiaru. Zachowaj podszewki, odszycia, oznaczenia drapowania i zapasy. Przy niepewnym odczycie pokaż część oraz odpowiadający jej fragment źródła i pozwól poprawić przypisanie. Dopasowanie kopii zachowuje oryginał. |
| **Inspiracja ze zdjęcia** | Dla widocznych elementów pokaż propozycje z nazwami form w katalogu, wyjaśnij sposób połączenia i pokaż brakujące elementy. Po wyborze kompozycja otwiera się w edytorze. Gdy brakuje bazy, podaj najbliższą dostępną oraz konieczne modyfikacje. |
| **Suwaki** | Długość spódnicy, sukienki i rękawa oraz szerokość i głębokość dekoltu można zmieniać suwakiem i dokładną wartością w cm. Zmiana ujawnia dotknięte części. Skrócenie spódnicy o 5 cm zmienia długość w ustalonym miejscu, zachowuje przewidziany szew łączenia i aktualizuje podszewkę według reguły fasonu. Cofnięcie odtwarza poprzednie linie. |
| **Zakupy i krój** | Porównuję np. bele 140 i 150 cm. Dla każdej widzę ułożenie w skali, zużycie wierzchu, podszewki i usztywnienia, złożenia, pary lustrzane oraz kierunek nitki, włosa lub wzoru. Metraż wynika z możliwego rozłożenia wszystkich kopii. Zbyt szeroki element zostaje wskazany. Podział elementu wymaga decyzji, bo dodaje szew. Dostaję też ilość i specyfikację dodatków, np. długość i typ zamka, szerokość gumy albo liczbę i długości fiszbin stosownie do fasonu. |
| **Przymiarka i render** | Manekin przyjmuje zapisane wymiary i pokazuje punkty odniesienia. Widoki przód, bok i tył dotyczą bieżącej osoby, materiału i wersji wykroju. Szycie 3D używa powiązań rzeczywistych części. Pokazuj, czy widzę przymiarkę przybliżoną, ukończoną symulację czy jej obraz. Jeśli proces zawiedzie, zachowaj edycję oraz możliwość ponowienia. |
| **Wydruk A4** | PDF 1:1 zawiera podziałkę, marginesy domowej drukarki, mapę sklejenia i identyfikatory stron. Po sklejeniu linie przechodzą przez granice kartek bez uskoku. Części mają czytelne oznaczenia, kopie, złożenia i zapasy zgodne z tym projektem. Eksport zawiera wszystkie elementy niezbędne dla wybranego wariantu. |
| **Odzyskanie pracy** | Po zmianie wymiaru lub fasonu i niespodziewanym zamknięciu aplikacji wracam do ostatniego projektu roboczego, również przed pierwszym eksportem. Odzyskuję części, modelkę, materiał i ustawienia. Awaria usługi 3D lub analizy nie kasuje pracy. |
| **Ostatnie projekty** | Zgodnie z decyzją Marty pozycja trafia na listę po udanym eksporcie PDF. Zalecane zachowanie przy kolejnym eksporcie to aktualizacja tej samej pozycji z datą i wersją. Przerwanie eksportu zachowuje szkic. Po późniejszych zmianach potrafię rozpoznać, która wersja odpowiada wydrukowanym kartkom. |

## Kolor i faktura tkanin na renderze

**Pierwszy render po imporcie powinien oddawać wygląd ubrania z referencji.** Wykrojnik wyszukuje w instrukcji zdjęcie gotowego ubrania, kolorową ilustrację lub zdjęcie próbki. Użytkowniczka może też wgrać własne zdjęcie referencyjne. Materiał można później zamienić na ten, z którego faktycznie będzie szyła.

1. **Skąd pochodzi kolor.** Odszukaj ubranie lub próbkę w obrazie. Zapisz źródło, numer strony PDF, zaznaczony obszar i kolor bazowy sRGB. Próbkuj reprezentatywny fragment materiału, pomijając tło, skórę, ilustracyjne kontury oraz skrajne refleksy i cienie. Pokaż miniaturę referencji z próbką. Jeśli instrukcja ma kilka wersji kolorystycznych, daj wybrać ujęcie lub wariant. Można też kliknąć własny fragment, wpisać HEX lub zmienić kolor ręcznie.
2. **Gdzie trafi próbka.** Każda tkanina i jawnie rozróżniona warstwa ma własne przypisanie. Góra, spódnica, podszewka, lampas i dodatki mogą mieć różne kolory. Gdy podszewki nie widać, zachowaj jej kolor ze specyfikacji użytkowniczki lub oznacz go jako nieustalony. Przy wielobarwnym nadruku zachowaj wzór, skalę i kierunek, jeśli istnieje odpowiednia próbka. Bez próbki pokaż paletę i zaznacz, że rozmieszczenie nadruku pozostaje przybliżone.
3. **Jak wygląda powierzchnia.** Osobno zapisz wybrany materiał oraz opis jego wyglądu: splot lub prążek, skalę i kierunek faktury, połysk, chropowatość i przezroczystość stosownie do materiału. Dla satyny oceniaj charakter refleksów na fałdach, dla matowej bawełny ich miękkość, dla szyfonu widoczność warstwy spodniej. Użyj zdjęcia próbki do szczegółów powierzchni, kiedy ma dość rozdzielczości. Jednobarwna ilustracja daje kolor. Jeśli instrukcja wymienia kilka możliwych materiałów, pokaż wybór i oznacz domyślne przybliżenie faktury.
4. **Jak układa się materiał.** Właściwości symulacji, np. rozciągliwość, sztywność zginania i masa, pochodzą z wybranego profilu tkaniny albo z podanych pomiarów. Zmiana samego koloru zachowuje geometrię i drapowanie. Wybór innej tkaniny może zmienić zarówno wygląd powierzchni, jak i ułożenie ubrania.
5. **Przymiarka i Blender.** Obie ścieżki używają tej samej zapisanej próbki i przypisania do części. W neutralnym świetle można porównać render z referencją i obejrzeć zbliżenie materiału. Różnice wynikające z oświetlenia są naturalne. Dla zdjęcia z nieznanym balansem bieli opisuj kolor jako pobrany z tego zdjęcia. Nie obiecuj identyczności z kolorem fizycznego materiału. Po zapisaniu i ponownym otwarciu zachowaj próbki, wybrany preset i poprawki użytkowniczki.

**Test koloru.** W paczce jest syntetyczna referencja QA/Referencja-materialu.pdf. Na pierwszej stronie góra sukienki ma płaskie wypełnienie sRGB #8B294C, a spódnica #237C78. Pole tła jest beżowe. Sprawdź automatyczne wskazanie dwóch regionów, zachowane próbki i przypisanie do części. W kontrolnym jednolitym polu koloru można porównać kanały sRGB z wartościami wzorcowymi, z tolerancją 1 na kanał po rasteryzacji tego PDF. W oświetlonym renderze oceniaj oddzielnie wygląd, refleksy i zgodność przypisania. Stronę 2 wybierz jako samodzielną czarno-białą referencję: aplikacja powinna umożliwić wybór koloru bez nazywania białego papieru kolorem materiału.

**Test faktury i zapisu.** Ustaw jeden odcień na dwóch identycznych próbkach o tej samej geometrii, oświetleniu i kamerze. Przypisz satynę do jednej i matową bawełnę do drugiej. Zapisz ujęcia obu oraz zbliżenie. Następnie w sukience zmień tylko kolor góry, zamknij projekt i otwórz go ponownie. Sprawdź, że spódnica zachowała kolor, góra zachowała fakturę, ustawienia przeszły do Blendera i linie wykroju w PDF pozostały identyczne. Osobny test z szyfonem nad kontrastową podszewką sprawdza przezroczystość.

## Scenariusze, na których odbieramy funkcje

| Przypadek | Sprawdzana umiejętność | Dowód |
| --- | --- | --- |
| **Top na ramiączkach + spódnica z dwóch kół** | Złożenie nowej sukienki z dwóch baz, dwa profile osób, skrócenie dołu o 5 cm, A4 i 3D. | Przed i po zmianie podaj zmierzoną długość łuków wszycia spódnicy oraz odpowiadających im odcinków góry. W wersji bez marszczenia suma ma odpowiadać szwowi góry po uwzględnieniu zaszewek. Dołącz obie wersje PDF i widok tej samej rewizji. |
| **Spódnica ołówkowa** | Modelki o tej samej talii, różnych biodrach i różnym pionie talia–biodra. | Porównanie linii boków, poziomu bioder i zaszewek w plikach 2D, na manekinie i w wydruku. |
| **Bluzka z rękawem wszywanym → raglan oraz stójka → golf** | Przebudowa współpracujących części. | Zestaw części przed i po, odpowiadające odcinki szwów, znaczniki i przewidziane wdanie lub rozciągnięcie. |
| **Szorty z kieszenią i zakładkami, bluza rozpinana oraz żakiet z podszewką** | Odpowiednio sprawdź dolne części garderoby, zmianę zapięcia i wielowarstwowe okrycie. | Trzy niezależne zestawy części oraz porównanie eksportów z opcją włączoną i wyłączoną. |
| **Gorset + spódnica** | Budowa panelowa, warstwy, zapięcie i dodanie dołu. | Zestaw paneli, zgodność linii połączenia, rzeczywisty wykaz fiszbin i zapięć oraz użytkowy dostęp do nich. |
| **Dwa różne importy** | Fason ze szwem w talii oraz fason z przesuniętą linią połączenia lub bez takiego szwu. | Oczekiwania odczytane z instrukcji, rozpoznanie automatyczne przed ręczną korektą, zmiany orientacji i linii na papierze. Celeste i Ivory Twist są dostępnymi przykładami. |
| **Nowy wykrój od innego autora** | Sprawdzenie, czy import działa bez znajomości nazwy i wcześniejszej odpowiedzi analizatora. | Przy wydaniu użyj prywatnego pliku, którego nie wykorzystano do implementacji danej poprawki. Pokaż, co rozpoznano, co wymagało korekty i co trafiło do PDF. |
| **Zdjęcie i ograniczona biblioteka** | Trafność wyszukania oraz zachowanie przy niewidocznym tyle i niedostępnym elemencie. | Nazwy prawdziwych form, wskazanie różnic, otwarcie wybranej kompozycji w edytorze. |
| **Awaria i ponowny eksport** | Rozdzielenie szkicu i listy ostatnich projektów. | Zamknij edytor przed eksportem, odzyskaj pracę, wyeksportuj, zmień wymiar, zamknij ponownie. Sprawdź odzyskany stan, liczbę pozycji i wersję odpowiadającą PDF. |

Profile testowe obejmują sylwetkę odpowiadającą tabeli danej bazy i sylwetkę o innych proporcjach. W jednym teście utrzymaj stały wzrost i obwody, a zmień tylko długość przodu o 2 cm. W innym zmień wyłącznie biodra. Dane syntetyczne oznacz jako syntetyczne. W planie przymiarki Marta może dostarczyć własne pomiary przy wzroście 154 cm i oddzielny profil modelki noszącej 34.

## Kolejność prac

1. **Sprawdź istniejący build i usuń błędy grożące złym krojeniem.** Przypisz każdemu obszarowi dowód, brak lub błąd. Znany przykład do ponownego sprawdzenia to eksport surowego importu, który w buildzie 0.114.0 wypisywał domyślne zapasy sprzeczne z instrukcją źródłową. Zachowaj możliwość pracy z prawidłowo działającymi częściami.
2. **Domknij jedną ścieżkę z własnych baz.** Top na ramiączkach, spódnica z dwóch kół, dwie osoby, korekta długości, automatyczny podgląd, materiał, eksport, odzyskanie. Ten przykład jednocześnie testuje większość obietnic produktu i daje Marcie coś do uszycia. Jeśli działa, dostarcz dowody i przejdź do pierwszej faktycznej luki.
3. **Rozszerz konstrukcje i sprawdź przenoszenie zasad.** Korzystaj z gotowej geometrii spódnic, topów i gorsetów w aktualnym projekcie. Dodawaj kolejne warianty zależnie od różnic konstrukcyjnych. Testuj też niezgodne kombinacje i drogi korekty.
4. **Zweryfikuj pełną ścieżkę cudzych wykrojów.** Od pierwszej iteracji utrzymuj prosty test importu i skalowania. W tym etapie domknij interpretację szwów oraz dopasowanie, manualną korektę i powtórny druk na kilku konstrukcjach oraz na nowym zakupie.
5. **Domknij zdjęcie → baza → edycja.** Sprawdź wyszukiwanie w rosnącym katalogu, jakość proponowanych zestawień oraz przejęcie wybranego zestawu przez edytor.

Funkcja może mieć osobne potwierdzenie obliczeń, wydruku cyfrowego, wydruku na domowej drukarce i uszytej próby. Kiedy Marta odbierze próbkę, zapisz wybraną tkaninę, pomiary osoby i naniesione korekty z przodu, boku i tyłu. To pozwala odróżnić problem konstrukcji od błędu założeń dotyczących sylwetki lub zachowania materiału.

## Korzystanie z materiałów krawieckich Marty

Indeks w pliku INDEKS-ZRODEL.md prowadzi do prywatnych materiałów. Dobierz źródło do zadania. Dla nowej reguły konstrukcji zapisz w KARTY-KONSTRUKCJI.md nazwę dokumentu i strony PDF, zakres stosowania metody, pomiary i luz, odpowiadające części, przykład liczbowy i sposób jego weryfikacji. Rozbudowuj karty, kiedy powstaje lub zmienia się konkretna konstrukcja. Wybieraj jeden spójny system obliczeń dla danej bazy. Różne konwencje pomiarów lub luzu z dwóch podręczników wymagają świadomego przeliczenia. W przypadku cudzej formy punktem odniesienia jest jej własna instrukcja.

## Jak pracować z Claude Code nad kolejnym wydaniem

**Pierwsze polecenie do Claude Code** jest poniżej. W dalszych iteracjach podmieniaj scenariusz i oczekiwany dowód.

> Przeczytaj specyfikację w folderze Wykrojnik-materialy oraz odpowiednie pozycje z INDEKS-ZRODEL.md. Pracuj na aktualnym Wykrojniku. Uruchom aplikację i sprawdź, które wymagania są dziś spełnione. Zacznij od scenariusza „top na ramiączkach + spódnica z dwóch kół”. Przejdź go przez zwykły interfejs na dwóch profilach. Porównaj linie szycia, długość po skróceniu, przymiarkę, układ kroju i pobrany PDF A4. Sprawdź odzyskanie projektu po zamknięciu. Napraw pierwszą potwierdzoną przyczynę błędu na tej ścieżce, zaczynając od problemów grożących złym krojeniem. Gdy ta ścieżka działa, wybierz najpoważniejszą potwierdzoną lukę z audytu. Użyj dostępnego agenta wykrojnik-qa do niezależnego odbioru. Oddaj działającą zmianę albo dowód, że funkcja już działa, z numerem buildu, sposobem odtworzenia, przykładowym PDF i listą etapów pozostających do sprawdzenia.

**Jak zgłaszać poprawki.** Zapisz projekt i profil, konkretną czynność, oczekiwany wymiar lub położenie, rzeczywisty wynik oraz miejsce obserwacji. Przykład zgłoszenia testowego: „Skróciłam spódnicę o 5 cm. W podglądzie dół się podniósł, ale po sklejeniu A4 bok nadal mierzy 70 cm. Powinien mierzyć 65 cm przy tym samym odcinku pomiarowym i zapasach”. Taka informacja pozwala znaleźć miejsce, w którym rozchodzą się wyniki.

## Punkty odniesienia z researchu

- **CLO.** Własny blok zawiera części i przypisania szwów, po których można przeprowadzić symulację. Wykrojnik może dawać prosty wybór „dodaj rękaw” i zachować tę precyzję wewnątrz projektu. [CLO · Create Custom Blocks](https://support.clo3d.com/hc/en-us/articles/115015824287-Create-Custom-Blocks)
- **CLO i faktury.** Biblioteka materiałów rozdziela m.in. mapę koloru, odzwierciedlenie struktury powierzchni i przezroczystość. W Wykrojniku daje to możliwość zachowania raz wybranego odcienia przy zmianie z matu na satynę. [CLO · Set Fabric Materials](https://support.clo3d.com/hc/en-us/articles/360047317454-Set-Fabric-Materials)
- **GarmentCode.** Korosteleva i Sorkine-Hornung opisują konstrukcję odzieży z komponentów, które wskazują, jak łączą się z innymi. Ich przykład góry ze spódnicą jest bezpośrednio przydatny do zaprojektowania własnego katalogu kombinacji. To punkt odniesienia do oceny architektury. [Publikacja ETH Zürich](https://www.research-collection.ethz.ch/entities/publication/088f963e-bab3-44e2-ab08-d14461959ca7)
- **FreeSewing.** Parametry fasonu i pomiary osoby można przechowywać oddzielnie. Eksport obejmuje A4 w podziale na strony. Dla Wykrojnika przydatny wniosek to możliwość uszycia tego samego fasonu na dwie modelki oraz zachowania wersji, którą rzeczywiście wydrukowano. [Zapis wykroju](https://freesewing.eu/docs/about/site/patterns/) · [Eksport](https://freesewing.eu/docs/editor/views/export/)
- **CLO.** Zużycie tkaniny w zestawieniu materiałów odwołuje się do rozłożenia części. Wykrojnik powinien pokazać Marcie, skąd wzięła się długość do kupienia dla konkretnej szerokości beli. [CLO · Bill of Material](https://support.clo3d.com/hc/en-us/articles/360045984074-Bill-of-Material)

**Trzy funkcje do dalszego researchu.** 1) Pomiar dwóch wskazanych szwów z pokazaniem różnicy i odcinka przeznaczonego do wdania. 2) Porównanie wersji wykroju przez nałożenie ich na siebie po przymiarce. 3) Karta próbnego odszycia z korektami przypisanymi do części oraz konkretnej tkaniny. Wartość można zbadać na jednym projekcie, zapisując, czy dana funkcja pomogła uniknąć ponownego pomiaru, wydruku lub krojenia.
