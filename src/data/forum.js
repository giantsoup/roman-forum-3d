import { at, site } from './site.js';

export const forum = [
  {
    id: 11,
    key: 'castor-pollux',
    zone: 'forum',
    walkMin: 180,
    cam: [-3, 21, 10],
    target: at(site.castor, 7.4, 4, -0.4),
    sources: [
      'https://colosseo.it/sito/wp-content/uploads/2024/03/QuaderniDidattica_Tempio-dei-Castori.pdf',
      'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP%2A/Aedes_Castoris.html',
      'https://penelope.uchicago.edu/encyclopaedia_romana/romanforum/castor.html',
      'https://penelope.uchicago.edu/Thayer/E/Roman/Texts/Dionysius_of_Halicarnassus/6A%2A.html'
    ],
    en: {
      title: 'Temple of Castor & Pollux',
      subtitle:
        'Two riders reach Rome with news from a battlefield. By the time anyone thinks to ask their names, they’re gone.',
      story: [
        'In the early days of the Republic, Rome fought its Latin neighbours at Lake Regillus. According to legend, two young men on horseback appeared at the head of the Roman cavalry. They led the charge that won the battle.',
        'That evening, two riders with sweat-soaked horses stopped at the spring of Juturna here in the Forum. As their horses drank, they told the crowd what had happened. Only later did the Romans decide who the strangers must have been. Castor and Pollux, the divine twins.',
        'Rome dedicated a temple to them nearly five centuries before the birth of Christ. Every July, Roman horsemen rode past it in procession. Imagine the sound as the first horses reached the paving stones and hundreds more came up behind them.',
        'The three columns belong to a much later temple. Tiberius paid for it with spoils from fighting in Germany. A Roman looking up at that new marble could see what victories on a distant frontier had brought home to the city.',
        'Now imagine buying a measure of grain and suspecting the merchant’s scoop is a little small. This temple held official standards for weights and measures. They gave buyers and sellers a way to agree on exactly how much grain they meant.'
      ],
      facts: [
        'The Senate sometimes held meetings in the temple.',
        'The front had eight columns. Each long side had eleven.',
        'According to one ancient account, Emperor Caligula turned the temple into his front hall and made the twins his doorkeepers.'
      ],
      look: 'Follow the grooves up one column, all twelve and a half metres. At the top, look for layers of carved leaves curling out beneath the stone beam.',
      tip: 'Use the gap between two columns as a ruler. See if you can fit the eight missing columns along the eastern edge of the platform.'
    },
    pl: {
      title: 'Świątynia Kastora i Polluksa',
      subtitle:
        'Dwaj jeźdźcy przywożą do Rzymu wieści z pola bitwy. Zanim ktoś zdąży zapytać ich o imiona, obaj znikają.',
      story: [
        'U zarania republiki Rzymianie starli się nad jeziorem Regillus z sąsiadami, Latynami. Legenda głosi, że na czele rzymskiej jazdy pojawili się dwaj młodzieńcy na koniach. Poprowadzili szarżę, która przesądziła o wyniku bitwy.',
        'Tego samego wieczoru tu, na Forum, przy źródle Juturny zatrzymali się dwaj jeźdźcy na spienionych koniach. Poili konie i opowiadali zebranym o zwycięstwie. Dopiero później Rzymianie domyślili się, kim byli nieznajomi. To musieli być boscy bliźniacy, Kastor i Polluks.',
        'Niemal pięć wieków przed naszą erą Rzymianie poświęcili im świątynię. Co roku w lipcu przeciągał obok niej uroczysty orszak jeźdźców. Wyobraź sobie stukot pierwszych kopyt na kamiennych płytach placu. A za nimi nadjeżdżają jeszcze setki koni.',
        'Trzy kolumny, które widzisz, pochodzą ze znacznie późniejszej budowli. Tyberiusz sfinansował jej budowę z łupów zdobytych w Germanii. Wystarczyło spojrzeć na świeżo obrobiony marmur, żeby zobaczyć, co Rzym zyskał dzięki zwycięstwom na dalekim pograniczu.',
        'A teraz wyobraź sobie, że kupujesz zboże. Miarka kupca wydaje ci się podejrzanie mała. Właśnie w tej świątyni przechowywano urzędowe wzorce miar i wag. Dzięki nim obie strony mogły ustalić, ile ziarna właściwie należy się kupującemu.'
      ],
      facts: [
        'W świątyni zbierał się czasem rzymski senat.',
        'Od frontu stało osiem kolumn, a wzdłuż każdego z dłuższych boków po jedenaście.',
        'Podobno cesarz Kaligula urządził tu przedsionek swojego pałacu, a bliźniakom powierzył rolę odźwiernych.'
      ],
      look: 'Poprowadź wzrok wzdłuż żłobień jednej z kolumn, całe dwanaście i pół metra w górę. Tuż pod kamienną belką odszukaj rzędy rzeźbionych liści. Ich końce wywijają się na zewnątrz.',
      tip: 'Za miarkę niech ci posłuży odstęp między kolumnami. Spróbuj rozmieścić w wyobraźni osiem brakujących kolumn wzdłuż wschodniej krawędzi podestu.'
    }
  },
  {
    id: 12,
    key: 'basilica-julia',
    zone: 'forum',
    walkMin: 190,
    cam: [-34, 33, -25],
    target: at(site.julia, 2.5, 0, -2),
    sources: [
      'https://www.attalus.org/pliny/ep6.html#33',
      'https://penelope.uchicago.edu/encyclopaedia_romana/romanforum/phocas.html',
      'https://penelope.uchicago.edu/encyclopaedia_romana/romanforum/julia.html',
      'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/Forum_Romanum/Basilica_Julia/ORACVLO_graffito.html'
    ],
    en: {
      title: 'Basilica Julia & Column of Phocas',
      subtitle:
        'A daughter takes on her father’s will. The crowd packs the hall and spills up into the galleries.',
      story: [
        'Those rows of stone bases mark the aisles of the Basilica Julia. To a Roman, a basilica was a big public hall where you could do business or go to court. Julius Caesar started this one. Augustus finished it.',
        'Inside, partitions could divide the central space into four courtrooms. A family dispute over an inheritance might be heard just a few steps from three other trials. For one extraordinary case, all four panels of judges came together.',
        'A woman named Attia had lost her inheritance. Her father, already eighty, had cut her out of his will within days of marrying again. She hired a lawyer whose account of the trial we can still read today. His name was Pliny the Younger.',
        'Pliny counted a hundred and eighty judges. Spectators stood several rows deep around the walls. Up in the galleries, men and women leaned over the edge. They had a wonderful view, he tells us. Hearing a word was another matter.',
        'Now find the lone column out on the square. Five centuries after Pliny, the governor of Italy put a gilded statue of Emperor Phocas up there. The emperor ruled from Constantinople. Even then, a place of honour in the old Roman Forum still meant something.'
      ],
      facts: [
        'Pliny joked that parts of his speech needed a counting board.',
        'The dedication on the column’s base gives the year as AD 608.',
        'Phocas also gave the Pantheon to the pope. It became a church.'
      ],
      look: 'Search the basilica steps for game boards scratched into the stone. Someone drew a circle almost half a metre across. That’s about the width of two outstretched hands.',
      tip: 'Try looking along the steps from a low angle. A thin shadow can turn what looks like a random scratch into the edge of a circle.'
    },
    pl: {
      title: 'Bazylika Julijska i kolumna Fokasa',
      subtitle:
        'Córka podważa testament ojca. Tłum szczelnie wypełnia salę sądową. Nawet na galeriach trudno o wolne miejsce.',
      story: [
        'Rzędy kamiennych podstaw wyznaczają przebieg naw Bazyliki Julijskiej. Dla Rzymian bazylika była wielką halą publiczną. Można tu było załatwić interesy albo stanąć przed sądem. Budowę tej bazyliki rozpoczął Juliusz Cezar, a ukończył August.',
        'Główną halę można było podzielić przegrodami na cztery sale sądowe. Kilka kroków od rodziny skłóconej o spadek mogły się więc toczyć trzy inne rozprawy. Do rozpatrzenia pewnej wyjątkowej sprawy zebrały się razem wszystkie cztery składy sędziowskie.',
        'Pewna Rzymianka o imieniu Attia straciła spadek. Jej osiemdziesięcioletni ojciec ożenił się ponownie i już po kilku dniach wydziedziczył córkę. Attia powierzyła sprawę prawnikowi, którego relację z procesu możemy przeczytać do dziś. Był nim Pliniusz Młodszy.',
        'Pliniusz naliczył aż stu osiemdziesięciu sędziów. Pod ścianami widzowie stali w kilku rzędach. Na górze kobiety i mężczyźni wychylali się z galerii. Jak wspomina Pliniusz, widać stamtąd było znakomicie. Gorzej, jeśli ktoś chciał cokolwiek usłyszeć.',
        'Teraz odszukaj samotną kolumnę na placu. Pięć wieków po czasach Pliniusza namiestnik Italii ustawił na jej szczycie pozłacany posąg cesarza Fokasa. Cesarz rządził z Konstantynopola. Jak widać, honorowe miejsce na dawnym rzymskim Forum wciąż wiele znaczyło.'
      ],
      facts: [
        'Pliniusz żartował, że do niektórych fragmentów jego mowy przydałoby się liczydło.',
        'Z napisu u dołu kolumny wiemy, że posąg odsłonięto w 608 r. n.e.',
        'To właśnie Fokas podarował papieżowi Panteon. Wkrótce powstał tam kościół.'
      ],
      look: 'Na stopniach bazyliki poszukaj plansz do gry wyrytych w kamieniu. Ktoś nakreślił tu okrąg o średnicy niemal pół metra. To mniej więcej dwie dłonie z szeroko rozstawionymi palcami, ułożone jedna obok drugiej.',
      tip: 'Spróbuj spojrzeć wzdłuż stopni z nieco niższej perspektywy. Czasem wystarczy cienka smużka cienia, żeby w pozornie przypadkowej rysie rozpoznać łuk okręgu.'
    }
  },
  {
    id: 13,
    key: 'curia-julia',
    zone: 'forum',
    walkMin: 203,
    cam: [-42, 13, -2],
    target: at(site.curia, 7),
    sources: [
      'https://colosseo.it/en/invisible-deposits-conference/the-curia-iulia/',
      'https://penelope.uchicago.edu/~grout/encyclopaedia_romana/romanforum/curiajulia.html',
      'https://penelope.uchicago.edu/Thayer/e/roman/texts/secondary/smigra%2A/senatus.html',
      'https://penelope.uchicago.edu/Thayer/e/roman/texts/polybius/6%2A.html'
    ],
    en: {
      title: 'Curia Julia (Roman Senate House)',
      subtitle:
        'How do you count votes in a room full of senators? One Roman solution was to ask everyone to get up.',
      story: [
        'Picture a long hall with three broad steps running down each side. About three hundred senators could sit here facing one another. When it came time to vote, they could walk over to join the speaker whose opinion they shared.',
        'Think about what that meant for a young senator. Your most powerful friend has just spoken. You disagree with every word. Now you have to walk across the floor in front of him, and everyone else can see where you end up.',
        'Under the Republic, the Senate controlled much of Rome’s spending and received ambassadors from abroad. A delegation might travel for weeks to make its case. A few steps across a room could decide what answer those visitors took home.',
        'Julius Caesar gave the Senate a new address. He turned the building to line up with his own forum next door. Augustus opened it in 29 BC. Senators still debated here as power shifted into the hands of one man.',
        'Fire swept through the building centuries later. Emperor Diocletian’s builders fitted pieces of coloured stone together to make the floor that survives inside. The hall itself owes much of its survival to the people who turned it into a church.'
      ],
      facts: [
        'Augustus put a statue of Victory in the chamber.',
        'The ceiling rose twenty-one metres above the floor.',
        'The ancient bronze doors now hang at St John Lateran. The ones here are copies.'
      ],
      look: 'Find the three high windows. The square sockets just below them held wooden beams for a covered porch. Lower down, rectangular scars beside the doorway mark medieval graves.',
      tip: 'Check today’s opening hours and whether your ticket includes the Curia before counting on a visit inside. From outside, try tracing the roof of that vanished porch across the brickwork.'
    },
    pl: {
      title: 'Kuria Julijska (siedziba rzymskiego senatu)',
      subtitle:
        'Jak policzyć głosy w sali pełnej senatorów? Rzymianie mieli na to prosty sposób. Wystarczyło poprosić wszystkich, żeby wstali.',
      story: [
        'Wyobraź sobie długą salę. Wzdłuż obu ścian biegną po trzy szerokie stopnie. Około trzystu senatorów mogło tu siedzieć naprzeciw siebie. Kiedy przychodziła pora głosowania, mogli po prostu podejść do mówcy, którego zdanie podzielali.',
        'Postaw się w sytuacji młodego senatora. Właśnie skończył przemawiać twój najbardziej wpływowy przyjaciel. Nie zgadzasz się ani z jednym jego słowem. Teraz musisz przejść przez salę tuż przed jego nosem. Wszyscy zobaczą, po której stronie staniesz.',
        'Za republiki senat decydował o znacznej części wydatków państwa i przyjmował zagranicznych posłów. Niekiedy posłowie podróżowali całymi tygodniami, żeby przedstawić swoją sprawę. Od kilku kroków senatora mogło zależeć, z jaką odpowiedzią wrócą do domu.',
        'Juliusz Cezar zmienił ustawienie nowej siedziby senatu, żeby włączyć ją do swojego forum tuż obok. Kurię otworzył August w 29 r. p.n.e. Senatorowie nadal tu debatowali, choć władza stopniowo przechodziła w ręce jednego człowieka.',
        'Kilka wieków później budynek strawił pożar. Za cesarza Dioklecjana z kawałków barwnego kamienia ułożono posadzkę, która przetrwała do dziś. Samą salę zawdzięczamy w dużej mierze ludziom, którzy urządzili tu później kościół.'
      ],
      facts: [
        'August kazał ustawić w sali posąg Wiktorii, bogini zwycięstwa.',
        'Od posadzki do sufitu było aż dwadzieścia jeden metrów.',
        'Starożytne wrota z brązu prowadzą dziś do bazyliki świętego Jana na Lateranie. Tutaj widzisz kopię.'
      ],
      look: 'Odszukaj trzy wysokie okna. W kwadratowych otworach tuż pod nimi tkwiły drewniane belki zadaszenia przed wejściem. Niżej, po bokach drzwi, widać prostokątne ślady po średniowiecznych grobach.',
      tip: 'Jeśli chcesz wejść do środka, sprawdź, czy twój bilet obejmuje kurię i w jakich godzinach jest dziś otwarta. Z zewnątrz spróbuj odtworzyć na ceglanej ścianie linię dawnego zadaszenia.'
    }
  },
  {
    id: 14,
    key: 'severus-rostra',
    zone: 'forum',
    walkMin: 215,
    cam: [-37, 11, -8.2],
    target: at(site.severus, 6),
    sources: [
      'https://colosseo.it/en/marvels/archus-of-septimius-severus/',
      'https://penelope.uchicago.edu/encyclopaedia_romana/romanforum/rostra.html',
      'https://penelope.uchicago.edu/encyclopaedia_romana/severans/severans.html',
      'https://penelope.uchicago.edu/Thayer/E/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/_Texts/PLATOP%2A/Arcus_Septimii_Severi.html'
    ],
    en: {
      title: 'Arch of Septimius Severus & the Rostra',
      subtitle:
        'High above the traffic of ancient Rome, a family quarrel left a scar in marble. Count down to the fourth line of the inscription.',
      story: [
        'In AD 203, Rome celebrated Emperor Septimius Severus and his victories over the Parthians, far to the east. For people who would never travel that far, the arch brought the war to the Forum. Across four big panels, tiny soldiers march and attack walled cities.',
        'The words above them offered a glimpse of Rome’s future. Alongside the emperor stood the names of his sons, Caracalla and Geta. When their father died in Britain eight years later, the brothers inherited the empire together.',
        'One ancient writer says the brothers even used separate entrances to their palace. Within a year, Caracalla had Geta killed. Workmen cut his name out of the dedication and fitted extra titles for the surviving brother and his father into the gap.',
        'Down at street level, look for a long, low platform near the arch. This is the Rostra. For centuries Roman speakers had stood before crowds in the Forum to argue for a law or turn public opinion against a rival.',
        'The first platform stood elsewhere in the square. Julius Caesar planned the move to this end and Augustus completed the work. Turn your back to the hillside for a moment. From here a speaker faced the whole length of the Forum.'
      ],
      facts: [
        'The name Rostra means beaks, the bronze rams on the bows of warships.',
        'The first trophies came from ships captured at Antium in 338 BC.',
        'Roman coins show a horse-drawn chariot on top of the arch.'
      ],
      look: 'Find the winged figures of Victory above the big opening. Now check the same corners above the smaller openings. Those reclining figures represent rivers.',
      tip: 'Zoom in on the narrow strip above a side arch. Follow the procession into Rome, then try to spot where the little figures give way to the large battle scenes.'
    },
    pl: {
      title: 'Łuk Septymiusza Sewera i mównica Rostra',
      subtitle:
        'Wysoko nad głowami przechodniów rodzinny konflikt zostawił ślad w marmurze. Spójrz na napis nad łukiem i odlicz cztery wiersze od góry.',
      story: [
        'W 203 r. n.e. Rzym świętował zwycięstwa cesarza Septymiusza Sewera nad Partami na dalekim wschodzie. Większość mieszkańców nigdy by tam nie dotarła. Tu, na Forum, mogli zobaczyć na czterech wielkich płaskorzeźbach, jak maleńcy żołnierze maszerują i szturmują warowne miasta.',
        'Napis u góry zapowiadał, kto będzie rządził Rzymem w przyszłości. Obok imienia cesarza widniały imiona jego synów, Karakalli i Gety. Osiem lat później ojciec zmarł w Brytanii, a bracia wspólnie objęli władzę nad cesarstwem.',
        'Według starożytnego historyka bracia korzystali nawet z osobnych wejść do pałacu. Nie minął rok, a Karakalla kazał zabić Getę. Kamieniarze usunęli z napisu imię Gety. W wolne miejsce wpisali dodatkowe tytuły jego brata i ojca.',
        'Teraz spójrz w dół. W pobliżu łuku poszukaj długiego, niskiego podestu. To mównica zwana Rostra. Od wieków mówcy na Forum przekonywali zgromadzony tłum do poparcia nowej ustawy albo próbowali nastawić słuchaczy przeciwko rywalowi.',
        'Pierwsza mównica stała w innej części placu. Juliusz Cezar zaplanował przeniesienie jej na ten kraniec Forum, a August dokończył dzieła. Stań na chwilę plecami do wzgórza. Przed mówcą rozciągał się stąd cały plac.'
      ],
      facts: [
        'Rostra to po łacinie dzioby. Tak nazywano tarany z brązu na dziobach okrętów wojennych.',
        'Pierwsze takie trofea pochodziły z okrętów zdobytych pod Ancjum w 338 r. p.n.e.',
        'Na rzymskich monetach widać na szczycie łuku rydwan zaprzężony w konie.'
      ],
      look: 'Nad głównym przejściem odszukaj skrzydlate postacie bogini zwycięstwa. Teraz spójrz w te same miejsca nad bocznymi przejściami. Te półleżące postacie to uosobienia rzek.',
      tip: 'Użyj zbliżenia, żeby obejrzeć wąski pas nad bocznym łukiem. Prześledź pochód wkraczający do Rzymu. Spróbuj dostrzec, gdzie kończy się pas drobnych postaci, a zaczynają wielkie sceny bitewne.'
    }
  },
  {
    id: 15,
    key: 'saturn-tabularium',
    zone: 'forum',
    walkMin: 226,
    cam: [-51, 13, -9],
    target: at(site.saturn, 8, 0, -2),
    sources: [
      'https://penelope.uchicago.edu/Thayer/I/Gazetteer/Places/Europe/Italy/Lazio/Roma/Rome/Forum_Romanum/_Texts/Huelsen%2A/2/6.html',
      'https://museicapitolini.org/en/node/2443',
      'https://penelope.uchicago.edu/encyclopaedia_romana/romanforum/saturn.html',
      'https://penelope.uchicago.edu/~grout/encyclopaedia_romana/calendar/saturnalia.html',
      'https://museicapitolini.org/en/percorsi/percorsi_per_sale/tabularium/galleria'
    ],
    en: {
      title: 'Temple of Saturn & Tabularium',
      subtitle:
        'What would you put under the stairs of a temple? The Romans found room for the state treasury.',
      story: [
        'The eight columns below the Capitoline Hill belong to the Temple of Saturn. Romans traced the first temple here back to the earliest years of the Republic. Saturn watched over farming. When a good harvest was a measure of wealth, his shrine made a fitting home for public money.',
        'Imagine the steps climbing to the front door. Beneath them, tucked into the high stone base, was the treasury. The temple also held bronze tablets engraved with laws. A Roman official looking for the rules about money might find both under one roof.',
        'Every December, someone had a very different job here. The feet of Saturn’s statue were bound with wool. At the start of a festival called the Saturnalia, the bindings came off. Across Rome, people took a holiday from some of the usual rules.',
        'Even enslaved people could play dice openly during the festivities. For a few days, they had a little more control over their own time. The festival ended, and the old order returned.',
        'Look higher up the hill for a row of great stone arches. They belong to the Tabularium, built in 78 BC. Historians traditionally place Rome’s public archives here. Think of a treaty agreed by two cities. Years later, their children might need to check exactly what each side had promised.'
      ],
      facts: [
        'Wax candles were popular Saturnalia presents.',
        'In the Middle Ages people blocked up the gallery arches to make a fortress.',
        'The palace above the gallery took the place of the ancient upper floors.'
      ],
      look: 'Compare the smooth grey columns across the temple front with the reddish ones behind. Above them, the inscription says the Senate and people of Rome restored the temple after a fire.',
      tip: 'For one last photograph, frame the columns against the arches on the hill. When you’re ready to leave, follow the signs marked Uscita. That’s Italian for exit.'
    },
    pl: {
      title: 'Świątynia Saturna i Tabularium',
      subtitle:
        'Co można schować pod schodami świątyni? Rzymianie znaleźli tam miejsce na państwowy skarbiec.',
      story: [
        'Osiem kolumn u stóp Kapitolu to pozostałość świątyni Saturna. Według rzymskiej tradycji pierwsza świątynia stanęła tu na samym początku republiki. Saturn opiekował się rolnictwem. Kiedy miarą bogactwa były obfite zbiory, jego świątynia dobrze się nadawała na skarbiec.',
        'Wyobraź sobie schody prowadzące do głównego wejścia. Pod nimi, w wysokiej kamiennej podstawie, mieścił się skarbiec. W świątyni przechowywano też tablice z brązu z wyrytymi tekstami ustaw. Urzędnik mógł więc znaleźć pod jednym dachem i pieniądze, i przepisy dotyczące wydatków.',
        'Co roku w grudniu ktoś miał tu zupełnie inne zadanie. Stopy posągu Saturna krępowały wełniane więzy. Kiedy zaczynało się święto zwane Saturnaliami, trzeba je było rozwiązać. W całym Rzymie można było na chwilę zapomnieć o niektórych zasadach.',
        'Podczas święta nawet niewolnicy mogli otwarcie grać w kości. Przez kilka dni cieszyli się większą swobodą niż na co dzień. Kiedy święto dobiegało końca, wracał dawny porządek.',
        'Spójrz wyżej na zbocze. Rząd wielkich kamiennych łuków należy do Tabularium z 78 r. p.n.e. Tradycyjnie przyjmuje się, że tu mieściło się archiwum państwowe. Pomyśl o umowie między dwoma miastami. Po latach dzieci tych, którzy ją zawarli, mogły chcieć sprawdzić, co właściwie obiecano.'
      ],
      facts: [
        'Na Saturnalia chętnie dawano sobie w prezencie woskowe świece.',
        'W średniowieczu zamurowano łuki galerii, żeby zamienić budowlę w twierdzę.',
        'W miejscu dawnych górnych pięter wzniesiono Pałac Senatorski.'
      ],
      look: 'Porównaj gładkie szare kolumny od frontu z czerwonawymi kolumnami z tyłu. Napis nad nimi głosi, że po pożarze świątynię odbudowali senat i lud rzymski.',
      tip: 'Na ostatnim zdjęciu spróbuj uchwycić kolumny na tle łuków na zboczu. Gdy przyjdzie pora ruszyć dalej, kieruj się znakami z napisem Uscita. To po włosku wyjście.'
    }
  }
];
