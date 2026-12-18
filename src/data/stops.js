// All coordinates align with true compass directions:
// North = -Z, South = +Z, East = +X (Colosseum), West = -X (Capitoline)
// Y = 0 at Forum Piazza level, ~14.5 on Palatine Hill plateau.

export const OVERVIEW_VIEW = {
  cam: [16, 114, 152],
  target: [10, 6, 18]
};

export const STOPS = [
  {
    id: 1,
    key: 'san-gregorio',
    zone: 'palatine',
    walkMin: 0,
    pos: [74, 4.5, 36],
    cam: [106, 22, 58],
    target: [76, 6, 28],
    en: {
      title: 'Via di San Gregorio Gate & Arch of Constantine',
      subtitle: 'Shaded cypress entrance climbing up the Palatine beside the Colosseum.',
      story: [
        'This quieter entrance along tree-lined Via di San Gregorio puts you right next to the grand triple Arch of Constantine (315 AD) and the looming flank of the Colosseum. Ancient emperors and triumphal parades passed along this exact valley between the Palatine and Caelian hills.',
        'Starting on the Palatine first is the smartest way to tour: you climb gently through shaded pines while your legs are fresh, then glide downhill into the Roman Forum valley.'
      ],
      look: 'Glance back at the Arch of Constantine just outside the gate — many of its best carved panels were recycled ("spolia") from earlier monuments of Trajan, Hadrian, and Marcus Aurelius.',
      tip: 'Use the restrooms and fill water bottles just inside the entrance before heading up the gentle stone path.'
    },
    pl: {
      title: 'Wejście Via di San Gregorio i Łuk Konstantyna',
      subtitle: 'Zacienione cyprysami wejście na Palatyn tuż obok Koloseum.',
      story: [
        'To spokojniejsze wejście przy wysadzanej drzewami Via di San Gregorio leży tuż obok potężnego, trójprzelotowego Łuku Konstantyna (315 r. n.e.) i majestatycznej bryły Koloseum. Tą właśnie doliną między Palatynem a Celiusem ciągnęły dawne rzymskie pochody triumfalne.',
        'Rozpoczęcie zwiedzania od Palatynu to najlepsza strategia: wejście pod górę odbywa się w cieniu sosen na świeżych nogach, a potem cała trasa przez Forum prowadzi już łagodnie w dół.'
      ],
      look: 'Zerknij na Łuk Konstantyna tuż przy bramie — wiele z jego najpiękniejszych płaskorzeźb zostało przeniesionych (tzw. spolia) ze starszych pomników Trajana, Hadriana i Marka Aureliusza.',
      tip: 'Tuż za wejściem są toalety i źródełko z wodą — warto uzupełnić butelki przed łagodnym podejściem na wzgórze.'
    }
  },
  {
    id: 2,
    key: 'aqueduct-stadium',
    zone: 'palatine',
    walkMin: 12,
    pos: [40, 14.5, 66],
    cam: [68, 30, 94],
    target: [44, 13, 66],
    en: {
      title: 'Claudian Aqueduct & Palatine Stadium',
      subtitle: 'Towering brick water arches & Emperor Domitian’s private sunken garden oval.',
      story: [
        'As you reach the southeast crest of the Palatine, colossal double-tiered brick arches rise from the valley — a branch of the Aqua Claudia built by Emperor Nero and Domitian to deliver pressurized running water to imperial baths and fountains high atop the hill.',
        'Right beside it lies the sunken Palatine Stadium (160 m long). Despite its racetrack shape, archaeologists believe it was actually Domitian’s private shaded garden, horseback riding ring, and outdoor sculpture gallery — complete with a curved marble imperial viewing box.'
      ],
      look: 'Spot the huge curved niche (exedra) in the middle of the eastern stadium wall — that was the emperor’s private shaded loggia overlooking the manicured garden below.',
      tip: 'Walk along the upper rim overlooking the stadium for great photos without extra stairs; watch the uneven ancient cobblestones.'
    },
    pl: {
      title: 'Akwedukt Klaudiusza i Stadion Palatyński',
      subtitle: 'Monumentalne ceglane arkady wodociągu i prywatny, zagłębiony ogród cesarza Domicjana.',
      story: [
        'Gdy wspinasz się na południowo-wschodni skraj Palatynu, z doliny wyrastają potężne dwukondygnacyjne ceglane łuki — to odnoga Akweduktu Klaudiusza, którą Neron i Domicjan doprowadzali bieżącą wodę pod ciśnieniem do pałacowych łaźni i fontann na szczycie wzgórza.',
        'Tuż obok rozciąga się zagłębiony Stadion Palatyński (160 m długości). Choć ma kształt hipodromu, badacze uważają, że był to przede wszystkim prywatny ogród cesarski z krużgankami, galerią rzeźb i miejscem do konnych przejażdżek.'
      ],
      look: 'Wypatruj wielkiej półkolistej niszy (eksedry) pośrodku wschodniej ściany stadionu — tam mieściła się zacieniona cesarska loża widokowa.',
      tip: 'Najlepsze zdjęcia zrobisz z górnego tarasu nad stadionem, bez schodzenia w dół; uwaga na nierówny, antyczny bruk.'
    }
  },
  {
    id: 3,
    key: 'domus-augustana',
    zone: 'palatine',
    walkMin: 20,
    pos: [18, 15.2, 72],
    cam: [18, 34, 108],
    target: [16, 13, 72],
    en: {
      title: 'Domus Augustana & Circus Maximus Overlook',
      subtitle: 'The emperors’ private residence with a front-row balcony over the chariot arena.',
      story: [
        'Built by Domitian’s master architect Rabirius around 92 AD, Domus Augustana served as the emperors’ private family quarters for over 300 years. Its rooms wrapped around a two-story sunken courtyard with a reflecting pool and small island shrine.',
        'Step out to the southern edge and look straight down into Circus Maximus — the grassy valley below once seated 150,000+ screaming fans watching 12-chariot races. Emperors didn’t even have to leave home to watch the races from their curved palace balcony.'
      ],
      look: 'Notice the sweeping curved brick façade facing Circus Maximus — that grand semicircular exedra was the imperial VIP box directly connected to the palace.',
      tip: 'Great breeze and wide panoramic view south toward Aventine Hill; a natural pause point for the whole group.'
    },
    pl: {
      title: 'Domus Augustana i widok na Circus Maximus',
      subtitle: 'Prywatna rezydencja cesarzy z balkonem wychodzącym wprost na tor wyścigów rydwanów.',
      story: [
        'Zaprojektowany ok. 92 r. n.e. przez genialnego architekta Rabiriusza pałac Domus Augustana był przez ponad 300 lat prywatnym mieszkaniem rzymskich cesarzy. Komnaty otaczały dwupoziomowy, zagłębiony dziedziniec z sadzawką i maleńką wysepką.',
        'Podejdź do południowej krawędzi i spójrz w dół na Circus Maximus — w tej zielonej dolinie zasiadało kiedyś ponad 150 tysięcy kibiców oglądających wyścigi rydwanów. Cesarz mógł śledzić zawody wprost ze swojego pałacowego balkonu.'
      ],
      look: 'Zwróć uwagę na szeroką, łukowato wygiętą ceglaną fasadę od strony Circus Maximus — to dawna cesarska loża VIP połączona bezpośrednio z pałacem.',
      tip: 'Świetny punkt na krótki odpoczynek w lekkim wietrze i pamiątkowe zdjęcie z panoramą Awentynu w tle.'
    }
  },
  {
    id: 4,
    key: 'domus-flavia',
    zone: 'palatine',
    walkMin: 28,
    pos: [6, 15.5, 48],
    cam: [-14, 34, 68],
    target: [6, 15, 48],
    en: {
      title: 'Domus Flavia (Imperial State Palace)',
      subtitle: 'Throne room, octagonal fountain maze, and the origin of the word “palace”.',
      story: [
        'If Domus Augustana was the private home, Domus Flavia was the showpiece state wing designed to awe foreign ambassadors. In fact, the Palatine Hill (Palatium) gave English the word “palace” and Polish the word “pałac”.',
        'Its centerpiece was a vast colonnaded peristyle courtyard centered on a brick octagonal labyrinth fountain — originally clad in colorful imported marbles with water spouting around its geometric channels — linking the towering Aula Regia throne room and the grand imperial banquet hall.'
      ],
      look: 'Find the unmistakable octagonal brick maze sitting right in the middle of the grassy courtyard — you can still trace the water channels that cooled summer banquets.',
      tip: 'Mostly flat walking across the summit here; shaded benches sit nearby along the pine-lined edge.'
    },
    pl: {
      title: 'Domus Flavia (Reprezentacyjny Pałac Cesarski)',
      subtitle: 'Sala tronowa, ośmiokątna fontanna-labirynt i źródło słowa „pałac”.',
      story: [
        'Skoro Domus Augustana była częścią prywatną, to Domus Flavia służyła do robienia piorunującego wrażenia na posłach i senatorach. To właśnie od nazwy wzgórza Palatyn (Palatium) wywodzi się polskie słowo „pałac” i angielskie „palace”.',
        'Sercem kompleksu był ogromny dziedziniec perystylowy z ośmiokątną fontanną-labiryntem pośrodku — niegdyś wyłożoną kolorowymi marmurami z całego imperium — łączący monumentalną salę tronową (Aula Regia) z cesarską salą bankietową.'
      ],
      look: 'Wypatruj wyraźnego, ośmiokątnego ceglanego labiryntu pośrodku trawiastego dziedzińca — nadal widać w nim zarys kanałów wodnych, które chłodziły powietrze podczas uczt.',
      tip: 'Teren na szczycie jest tu prawie płaski, a wzdłuż sosen łatwo znaleźć zacienione ławki.'
    }
  },
  {
    id: 5,
    key: 'farnese-belvedere',
    zone: 'palatine',
    walkMin: 36,
    pos: [-12, 16.0, 34],
    cam: [-14, 24, 38],
    target: [-24, 3, -10],
    en: {
      title: 'Farnese Gardens & Palatine Belvedere',
      subtitle: 'Renaissance cypress gardens & the iconic panoramic balcony over the entire Forum.',
      story: [
        'In the 1550s, Cardinal Alessandro Farnese built Europe’s first botanical garden right on top of Emperor Tiberius’s buried palace ruins — complete with orange trees, symmetry, pavilions, and cool shaded paths.',
        'Walk to the stone railing of the Belvedere terrace: suddenly the entire Roman Forum unfolds directly beneath your feet like a living 3D map. Switch this app to “Blend” right here to match the ruins below with ancient Rome!'
      ],
      look: 'From the railing, scan left to right: the 8 columns of Saturn, the Arch of Septimius Severus, the brick Senate House, the green-columned Temple of Antoninus & Faustina, and the huge vaults of Maxentius.',
      tip: 'Best shade, benches, and group photo spot of the entire visit! Pause here for 5 minutes before taking the gentle path down to the Arch of Titus.'
    },
    pl: {
      title: 'Ogrody Farnese i taras widokowy Belvedere',
      subtitle: 'Renesansowy ogród wśród cyprysów i najsłynniejsza panorama całego Forum Romanum.',
      story: [
        'W latach 50. XVI wieku kardynał Alessandro Farnese założył tu jeden z pierwszych ogrodów botanicznych w Europie — dosłownie na zasypanych ruinach pałacu cesarza Tyberiusza, sadząc drzewka pomarańczowe i tworząc chłodne, symetryczne alejki.',
        'Podejdź do kamiennej balustrady tarasu Belvedere: całe Forum Romanum otwiera się tuż pod Twoimi stopami jak makieta 3D. Przełącz aplikację na tryb „Miks”, by porównać ruiny w dole ze starożytnym Rzymem!'
      ],
      look: 'Z tarasu przesuń wzrok od lewej do prawej: 8 kolumn Saturna, Łuk Septymiusza Sewera, ceglana Kuria Senatu, zielone kolumny Antoninusa i Faustyny oraz wielkie sklepienia Bazyliki Maksencjusza.',
      tip: 'Najlepszy cień, ławki i miejsce na wspólne zdjęcie z całej wycieczki! Zróbcie tu 5 minut przerwy przed zejściem w stronę Łuku Tytusa.'
    }
  },
  {
    id: 6,
    key: 'arch-of-titus',
    zone: 'viasacra',
    walkMin: 46,
    pos: [46, 6.8, 4],
    cam: [24, 15, 16],
    target: [50, 10, 2],
    en: {
      title: 'Arch of Titus',
      subtitle: 'Gleaming white marble triumphal arch framing the Colosseum at the top of Via Sacra.',
      story: [
        'Descending from the Palatine brings you right to the Arch of Titus (81 AD), built by Emperor Domitian to honor his late brother Titus’s victory in the Jewish War and the sack of Jerusalem in 70 AD. It is the oldest surviving triumphal arch in Rome — and the direct inspiration for Paris’s Arc de Triomphe.',
        'Look through the archway eastward and you get one of Rome’s classic postcard views: the Colosseum framed straight down the ancient basalt stones of the Via Sacra.'
      ],
      look: 'Step up close to inspect the two carved relief panels inside the vault: on the south side, Roman soldiers carry the seven-branched Menorah from the Temple in Jerusalem; on the north, Titus rides a four-horse chariot crowned by Victory.',
      tip: 'Stand slightly west of the arch (on the Forum side) for the iconic photo framing the Colosseum through the arch.'
    },
    pl: {
      title: 'Łuk Tytusa',
      subtitle: 'Biały marmurowy łuk triumfalny na szczycie Via Sacra z widokiem na Koloseum.',
      story: [
        'Zejście z Palatynu prowadzi prosto pod Łuk Tytusa (81 r. n.e.), wzniesiony przez Domicjana na cześć zmarłego brata po zdobyciu Jerozolimy w 70 roku. To najstarszy zachowany łuk triumfalny w Rzymie i pierwowzór paryskiego Łuku Triumfalnego.',
        'Spojrzenie przez przelot łuku na wschód daje jeden z najbardziej pocztówkowych kadrów Rzymu — Koloseum obramowane antycznym łukiem nad bazaltowym brukiem Via Sacra.'
      ],
      look: 'Zajrzyj do wnętrza przejścia i obejrzyj dwie słynne płaskorzeźby: po południowej stronie żołnierze niosą siedmioramienną menorę ze Świątyni Jerozolimskiej, a po północnej Tytus jedzie w czterokonnym rydwanie wieńczony przez boginię Wiktorię.',
      tip: 'Najlepsze zdjęcie wyjdzie od zachodniej strony łuku (od Forum) — wtedy Koloseum pięknie wpisuje się w prześwit.'
    }
  },
  {
    id: 7,
    key: 'basilica-maxentius',
    zone: 'viasacra',
    walkMin: 54,
    pos: [34, 4.2, -26],
    cam: [30, 17, 6],
    target: [34, 12, -26],
    en: {
      title: 'Basilica of Maxentius & Constantine',
      subtitle: 'Three colossal coffered vaults — and amazingly, only one-third of the original hall!',
      story: [
        'Started by Emperor Maxentius in 308 AD and finished by his conqueror Constantine after 312 AD, this was the largest building ever constructed in the Roman Forum — an imperial law court and civic hall whose central nave soared 35 meters high.',
        'What looks gigantic today is merely the surviving north aisle! Toggle “Blend” or “Ancient” to see the full three-aisled basilica that once dwarfed everything around it and later inspired Michelangelo when designing St. Peter’s Basilica.'
      ],
      look: 'Tilt your head back to admire the deeply recessed octagonal ceiling coffers (cassette) — engineers designed those hollows to shave hundreds of tons off the concrete vaults.',
      tip: 'Good sun protection if you walk along the shaded edge; the massive scale shows up best when someone in your group stands below the arches.'
    },
    pl: {
      title: 'Bazylika Maksencjusza i Konstantyna',
      subtitle: 'Trzy kolosalne kasetonowe sklepienia — a to zaledwie jedna trzecia dawnej budowli!',
      story: [
        'Rozpoczęta przez Maksencjusza w 308 r., a ukończona po jego pokonaniu przez Konstantyna Wielkiego, była największą budowlą całego Forum Romanum — potężną halą sądową i publiczną o nawie głównej wysokiej na 35 metrów.',
        'To, co dziś robi tak gigantyczne wrażenie, to jedynie ocalała nawa północna! Przełącz na „Miks” lub „Antyk”, by zobaczyć całą trójnawową bazylikę, którą wieki później inspirował się Michał Anioł przy budowie Bazyliki św. Piotra.'
      ],
      look: 'Zadrzyj głowę, by przyjrzeć się głębokim ośmiokątnym kasetonom na sklepieniach — nie były tylko ozdobą, ale genialnie odciążały betonową konstrukcję o setki ton.',
      tip: 'Skalę tej budowli najlepiej widać na zdjęciu, gdy ktoś z Was stanie u stóp wielkich arkad.'
    }
  },
  {
    id: 8,
    key: 'antoninus-faustina',
    zone: 'viasacra',
    walkMin: 63,
    pos: [-2, 1.2, -24],
    cam: [-4, 12, 2],
    target: [-2, 8, -24],
    en: {
      title: 'Temple of Antoninus & Faustina',
      subtitle: 'Ten green-veined marble columns fronting a 17th-century Baroque church.',
      story: [
        'Emperor Antoninus Pius built this temple in 141 AD to honor his beloved wife Faustina; after his own death twenty years later, the Senate added his name to the inscription above. It is the best-preserved temple on the Forum for one clever reason: in the 7th century, it was converted into a Christian church (San Lorenzo in Miranda).',
        'Notice the door floating awkwardly high up in the wall! That’s where medieval street level sat after centuries of Forum debris and silt piled up — until 19th-century archaeologists dug the valley back down to ancient pavement.'
      ],
      look: 'Look near the tops of the green cipollino marble columns: deep diagonal grooves were worn into the stone by medieval Romans who tied ropes around the columns trying (and failing!) to pull them down for building material.',
      tip: 'Look at the carved frieze along the side wall too — delicate griffins and candelabra carved 1,880 years ago remain crisp.'
    },
    pl: {
      title: 'Świątynia Antoninusa i Faustyny',
      subtitle: 'Dziesięć kolumn z zielonkawego marmuru przed barokowym kościołem z XVII wieku.',
      story: [
        'Cesarz Antoninus Pius wzniósł tę świątynię w 141 r. ku czci ukochanej żony Faustyny, a po jego śmierci Senat dopisał także jego imię w inskrypcji na fryzie. Przetrwała w najlepszym stanie z całego Forum dzięki sprytnej przemianie: już w VII wieku zamieniono ją w kościół św. Wawrzyńca (San Lorenzo in Miranda).',
        'Zwróć uwagę na drzwi kościoła „wiszące” wysoko w ścianie! Na tej wysokości przebiegała średniowieczna ulica, zanim XIX-wieczni archeolodzy odkopali warstwy ziemi i gruzu aż do antycznego poziomu.'
      ],
      look: 'Przyjrzyj się górnym partiom kolumn z zielonkawego marmuru cipollino: widać tam głębokie skośne rowki po linach, którymi w średniowieczu bezskutecznie próbowano ściągnąć kolumny jako budulec.',
      tip: 'Spójrz również na boczny fryz świątyni — po ponad 1880 latach wciąż świetnie widać rzeźbione gryfy i kandelabry.'
    }
  },
  {
    id: 9,
    key: 'vestal-virgins',
    zone: 'viasacra',
    walkMin: 71,
    pos: [8, 1.2, 8],
    cam: [28, 15, 18],
    target: [6, 3, 8],
    en: {
      title: 'House of the Vestal Virgins & Temple of Vesta',
      subtitle: 'Rose-lined courtyard of Rome’s sacred priestesses & the round temple of the eternal flame.',
      story: [
        'Just across Via Sacra sits Rome’s most sacred sanctuary: the circular Temple of Vesta, where six priestesses guarded the eternal fire believed to protect the survival of Rome. Chosen as girls aged 6–10 from noble families, Vestals served for 30 years under a strict vow of chastity — enjoying extraordinary wealth, front-row Colosseum seats, and even the power to pardon condemned prisoners.',
        'Behind the round temple stretches their peaceful 50-room residence (Atrium Vestae), built around long reflecting pools lined with statues of chief Vestals.'
      ],
      look: 'Count the marble statues lining the courtyard — many are missing their heads, and on one pedestal from 364 AD the Vestal’s name was chiseled off, likely because she converted to Christianity.',
      tip: 'One of the prettiest, quietest stretches of the Forum with rose bushes and benches along the south side under the Palatine’s afternoon shade.'
    },
    pl: {
      title: 'Dom Westalek i Świątynia Westy',
      subtitle: 'Dziedziniec z sadzawkami i różami kapłanek strzegących świętego ognia Rzymu.',
      story: [
        'Tuż przy Via Sacra stoi najświętsze sanktuarium Rzymu — okrągła Świątynia Westy, w której sześć kapłanek pilnowało wiecznego ognia gwarantującego bezpieczeństwo państwa. Wybierane w wieku 6–10 lat z arystokratycznych rodów, służyły przez 30 lat w czystości, ciesząc się wielkim majątkiem, honorowymi miejscami w Koloseum i prawem ułaskawiania skazańców.',
        'Za świątynią rozciąga się ich spokojny, 50-pokojowy dom (Atrium Vestae) otaczający podłużne baseny i szpaler posągów naczelnych westalek.'
      ],
      look: 'Przyjrzyj się marmurowym posągom wzdłuż dziedzińca — wiele z nich nie ma głów, a z jednego cokołu z 364 roku skuto imię westalki, prawdopodobnie dlatego, że przeszła na chrześcijaństwo.',
      tip: 'Jeden z najładniejszych i najspokojniejszych zakątków Forum; od południa cień Palatynu daje tu przyjemną ulgę.'
    }
  },
  {
    id: 10,
    key: 'temple-caesar',
    zone: 'forum',
    walkMin: 79,
    pos: [-16, 0.8, -8],
    cam: [-30, 10, -4],
    target: [-16, 3, -8],
    en: {
      title: 'Temple of Julius Caesar',
      subtitle: 'The exact spot where Julius Caesar was cremated in 44 BC — still adorned with flowers.',
      story: [
        'After Julius Caesar was assassinated on the Ides of March (44 BC), his body was carried into the Forum. After Mark Antony’s electrifying funeral speech, grieving citizens stacked wooden benches and shop tables right here to build an impromptu funeral pyre.',
        'Augustus later dedicated this temple over the cremation spot — making Caesar the first Roman officially deified as a god. Even today, over 2,070 years later, visitors tuck fresh roses and coins onto the stone altar beneath the protective roof.'
      ],
      look: 'Peek under the simple modern shelter roof at the curved semicircular niche facing the piazza — inside sits the rounded stone core of Caesar’s altar, almost always holding fresh flowers.',
      tip: 'Step gently up to the low barrier for a close look at the altar; it’s easy to walk right past if you don’t know what the modest roof protects!'
    },
    pl: {
      title: 'Świątynia Boskiego Juliusza Cezara',
      subtitle: 'Dokładne miejsce kremacji Juliusza Cezara w 44 r. p.n.e. — do dziś leżą tu świeże kwiaty.',
      story: [
        'Po zamachu w Idy Marcowe (44 r. p.n.e.) ciało Juliusza Cezara przyniesiono właśnie na Forum. Po poruszającej mowie pogrzebowej Marka Antoniusza zrozpaczony tłum zniósł ławy i drewniane stragany, układając w tym miejscu prowizoryczny stos pogrzebowy.',
        'Później Oktawian August wzniósł nad miejscem kremacji świątynię pierwszego ubóstwionego Rzymianina. Nawet dziś, ponad 2070 lat później, turyści i Rzymianie wciąż zostawiają na kamiennym ołtarzu świeże róże.'
      ],
      look: 'Zajrzyj pod proste współczesne zadaszenie w półkolistej niszy od strony placu — w środku spoczywa zaokrąglony ołtarz Cezara, na którym niemal zawsze leżą świeże kwiaty.',
      tip: 'Łatwo minąć to miejsce, bo z daleka wygląda niepozornie — warto podejść do niskiej barierki tuż przy ołtarzu.'
    }
  },
  {
    id: 11,
    key: 'castor-pollux',
    zone: 'forum',
    walkMin: 84,
    pos: [-16, 0.8, 8],
    cam: [-28, 12, 22],
    target: [-16, 7, 8],
    en: {
      title: 'Temple of Castor & Pollux',
      subtitle: 'The three iconic tall Corinthian columns rising like a postcard silhouette.',
      story: [
        'According to Roman legend, during a desperate battle in 495 BC, the heavenly twin horsemen Castor and Pollux appeared on the battlefield to lead Rome to victory — and were spotted moments later watering their sweat-streaked white horses right here at the Spring of Juturna.',
        'The three soaring 12.5-meter Pentelic marble columns standing today date to Emperor Tiberius’s rebuild (6 AD). Their podium doubled as a speaker’s stage and housed the official Roman Bureau of Weights and Measures — plus safe-deposit vaults for wealthy senators!'
      ],
      look: 'Admire the intricate floral Corinthian capitals and the slender entablature bridging all three columns — they have been the signature visual emblem of the Roman Forum for centuries.',
      tip: 'Look just behind the columns toward the Palatine to spot the small stone basin of the Spring of Juturna where the twins supposedly watered their horses.'
    },
    pl: {
      title: 'Świątynia Kastora i Polluksa',
      subtitle: 'Trzy najsłynniejsze smukłe kolumny korynckie — ikona sylwetki Forum Romanum.',
      story: [
        'Według legendy podczas dramatycznej bitwy w 495 r. p.n.e. boscy bliźniacy Kastor i Polluks pomogli Rzymianom zwyciężyć, a chwilę później widziano ich właśnie tutaj, jak poili swoje białe konie u Źródła Juturny.',
        'Trzy zachowane dziś 12,5-metrowe kolumny z marmuru pentelickiego pochodzą z odbudowy za cesarza Tyberiusza (6 r. n.e.). W wysokim podium świątyni mieścił się urząd miar i wag, a nawet pilnie strzeżone skrytki bankowe senatorów!'
      ],
      look: 'Zwróć uwagę na misternie rzeźbione korynckie kapitele i fragment belkowania spinający wszystkie trzy kolumny — to od stuleci znak rozpoznawczy całego Forum.',
      tip: 'Tuż za kolumnami w stronę Palatynu widać niewielką sadzawkę Źródła Juturny, przy którym według legendy pojawili się bliźniacy.'
    }
  },
  {
    id: 12,
    key: 'basilica-julia',
    zone: 'forum',
    walkMin: 91,
    pos: [-40, 0.5, 2],
    cam: [-30, 14, 24],
    target: [-42, 4, -4],
    en: {
      title: 'Basilica Julia & Column of Phocas',
      subtitle: 'Caesar’s grand law court (with ancient board games!) & the Forum’s final monument.',
      story: [
        'The vast marble platform lining the south side of the piazza is Basilica Julia — begun by Julius Caesar and finished by Augustus to house Rome’s bustling civil courts. Up to four noisy inheritance trials could run simultaneously inside, with spectators leaning over upper balconies cheering their favorite lawyers.',
        'Out in the open piazza rises a single fluted Corinthian column: the Column of Phocas (608 AD), erected for a Byzantine emperor. It was the very last monument ever built in the Roman Forum before the ancient civic center fell silent.'
      ],
      look: 'Scan the white marble steps along the edge of Basilica Julia: bored ancient Romans waiting for trials scratched dozens of circular and grid game boards (tabulae lusoriae) straight into the steps!',
      tip: 'The open piazza has very little shade — hats and sunglasses help here as you cross toward the Senate House.'
    },
    pl: {
      title: 'Bazylika Julijska i Kolumna Fokasa',
      subtitle: 'Wielki sąd cywilny Cezara (z antycznymi planszami do gier!) i ostatni pomnik Forum.',
      story: [
        'Rozległa marmurowa platforma wzdłuż południowego skraju placu to Bazylika Julijska, rozpoczęta przez Juliusza Cezara i ukończona przez Augusta. Działały tu sądy cywilne — w jednej hali potrafiły toczyć się naraz cztery głośne rozprawy spadkowe, a widzowie z górnych galerii dopingowali mówców.',
        'Na środku otwartego placu stoi samotna, kanelowana Kolumna Fokasa (608 r. n.e.) wystawiona ku czci bizantyjskiego cesarza. To absolutnie ostatni pomnik wzniesiony na Forum Romanum w dziejach starożytności.'
      ],
      look: 'Przyjrzyj się białym marmurowym schodom Bazyliki Julijskiej: znudzeni Rzymianie czekający na wyroki wydrapali na nich dziesiątki okrągłych i kratkowanych plansz do gier (tabulae lusoriae)!',
      tip: 'Otwarty plac ma niewiele cienia — okulary przeciwsłoneczne i nakrycie głowy bardzo się tu przydają.'
    }
  },
  {
    id: 13,
    key: 'curia-julia',
    zone: 'forum',
    walkMin: 98,
    pos: [-42, 0.8, -30],
    cam: [-34, 12, -8],
    target: [-42, 7, -30],
    en: {
      title: 'Curia Julia (Roman Senate House)',
      subtitle: 'The remarkably intact brick hall where Roman senators debated the fate of an empire.',
      story: [
        'Started by Julius Caesar and rebuilt in brick by Emperor Diocletian in 283 AD, this tall rectangular hall is the genuine Roman Senate House! Like Antoninus & Faustina, it survived virtually intact because it became a church (Sant’Adriano) in 630 AD.',
        'Roughly 300 senators sat on three broad tiered marble steps lining the left and right walls, facing the presiding magistrate’s platform at the far end. Note: Caesar wasn’t killed here — this building was still under construction in 44 BC, so the Senate met that day in Pompey’s Theatre.'
      ],
      look: 'If the doors are open, peek inside to see the original colorful geometric inlaid marble floor (opus sectile) and the massive replica bronze doors (the originals now hang at St. John Lateran).',
      tip: 'The Curia interior is often open for a quick cool walk-through — a great spot to step out of the sun for two minutes.'
    },
    pl: {
      title: 'Kuria Julijska (Siedziba Senatu Rzymskiego)',
      subtitle: 'Niezwykle dobrze zachowana ceglana sala, w której obradował rzymski Senat.',
      story: [
        'Rozpoczęta przez Juliusza Cezara i odbudowana z cegły przez cesarza Dioklecjana w 283 r., to autentyczny budynek rzymskiego Senatu! Przetrwał niemal w całości, bo w 630 roku przekształcono go w kościół św. Hadriana.',
        'Około 300 senatorów zasiadało wzdłuż lewej i prawej ściany na trzech szerokich stopniach, zwróconych ku podium przewodniczącego. Ciekawostka: Cezar nie zginął w tej sali — w 44 r. p.n.e. była jeszcze w budowie, więc Senat obradował wtedy w Teatrze Pompejusza.'
      ],
      look: 'Jeśli drzwi są otwarte, koniecznie zajrzyj do środka: zobaczysz oryginalną, kolorową posadzkę z marmurowych płyt (opus sectile) oraz wierną kopię ogromnych brązowych wrót (oryginały przeniesiono do Bazyliki na Lateranie).',
      tip: 'Wnętrze Kurii często jest udostępnione do wejścia — to świetny sposób, by na dwie minuty odpocząć od słońca.'
    }
  },
  {
    id: 14,
    key: 'severus-rostra',
    zone: 'forum',
    walkMin: 105,
    pos: [-56, 0.8, -20],
    cam: [-38, 12, -22],
    target: [-56, 7, -19],
    en: {
      title: 'Arch of Septimius Severus & The Rostra',
      subtitle: 'Triple victory arch with an erased brother & the warship-ram speaker’s platform.',
      story: [
        'This gleaming 23-meter triple marble arch (203 AD) celebrated Emperor Septimius Severus’s victories in Parthian Iraq — and holds one of Rome’s pettiest family scandals. Originally dedicated to Severus and both his sons, Caracalla and Geta, Caracalla murdered his younger brother in 211 AD and ordered Geta’s name chiseled off every monument in the empire (damnatio memoriae).',
        'Just in front of the arch stretches the low curved stone platform of the Rostra — Rome’s iconic speaker’s stage, named after the bronze warship prows (rostra) captured at sea and bolted to its front.'
      ],
      look: 'Look up at the fourth line of the big bronze-lettered inscription at the top of the arch: you can literally see the empty bronze pinholes where Geta’s name was hacked out and replaced with extra titles for Caracalla!',
      tip: 'Stand on the east side looking west to frame both the Rostra in the foreground and the towering triple arch behind it.'
    },
    pl: {
      title: 'Łuk Septymiusza Sewera i mównica Rostra',
      subtitle: 'Trójprzelotowy łuk z wymazanym bratem oraz mównica zdobiona taranami okrętów.',
      story: [
        'Ten wysoki na 23 metry marmurowy łuk (203 r. n.e.) sławił zwycięstwa Septymiusza Sewera nad Partami, a przy okazji kryje słynny cesarski skandal. Pierwotnie dedykowano go cesarzowi i obu jego synom — Karakalli i Gecie. W 211 r. Karakalla zamordował młodszego brata i nakazał skuć jego imię ze wszystkich pomników (damnatio memoriae).',
        'Tuż przed łukiem ciągnie się niewysoka platforma Rostra — słynna rzymska mównica, której nazwa pochodzi od zdobytych brązowych taranów okrętów wojennych (rostra) wmurowanych w jej front.'
      ],
      look: 'Spójrz na czwartą linijkę wielkiej inskrypcji na szczycie łuku: widać tam dodatkowe otwory po brązowych literach w miejscu, gdzie skuto imię Gety i wstawiono dodatkowe tytuły Karakalli!',
      tip: 'Stając od strony placu (na wschodzie), uchwycisz na jednym zdjęciu mównicę Rostra na pierwszym planie i cały łuk w tle.'
    }
  },
  {
    id: 15,
    key: 'saturn-tabularium',
    zone: 'forum',
    walkMin: 112,
    pos: [-68, 2.0, -10],
    cam: [-46, 13, 0],
    target: [-74, 9, -14],
    en: {
      title: 'Temple of Saturn & Tabularium',
      subtitle: 'Eight granite columns of Rome’s State Treasury against the dramatic Capitoline cliff.',
      story: [
        'Standing guard at the western end of the Forum, the eight towering grey-and-pink Egyptian granite columns of the Temple of Saturn are among the oldest landmarks here (first founded 497 BC, rebuilt in the 4th century AD). Besides hosting December’s wild Saturnalia gift-giving festival, its massive hollow podium served as the Aerarium — Rome’s gold-filled State Treasury.',
        'Rising right behind it on the Capitoline hillside is the dramatic stone arcade of the Tabularium (78 BC), ancient Rome’s official public records archive — later crowned by Michelangelo’s Renaissance Senate Palace.'
      ],
      look: 'Look closely at the mismatch on the temple’s front: rebuilt hurriedly in late antiquity from salvaged parts, some granite columns are grey, others pink, and the entablature uses recycled marble blocks.',
      tip: 'You’ve completed the loop! The main Via dei Fori Imperiali exit sits right beside the Curia & Severus arch just steps back, or you can walk up onto Capitoline Hill outside the gate for a final sunset view.'
    },
    pl: {
      title: 'Świątynia Saturna i Tabularium',
      subtitle: 'Osiem granitowych kolumn rzymskiego skarbca na tle arkad Kapitolu.',
      story: [
        'Stojąca u zachodniego krańca Forum Świątynia Saturna z ośmioma potężnymi kolumnami z egipskiego granitu należy do najstarszych miejsc w mieście (założona w 497 r. p.n.e., odbudowana w IV w.). Obchodzono tu grudniowe Saturnalia z obdarowywaniem się prezentami, a w masywnym podium mieścił się Aerarium — państwowy skarbiec Rzymu.',
        'Tuż za nią po zboczu Kapitolu pną się wielkie kamienne arkady Tabularium (78 r. p.n.e.) — antycznego archiwum państwowego, na którym w renesansie Michał Anioł nadbudował Pałac Senatorski.'
      ],
      look: 'Przyjrzyj się z bliska kolumnom: ponieważ świątynię odbudowywano pośpiesznie w późnym antyku z odzyskanych elementów, część kolumn ma szary granit, a część różowy, i stoją na różniących się bazach.',
      tip: 'Pętla ukończona! Wyjście na Via dei Fori Imperiali jest tuż obok Kurii i Łuku Sewera; po wyjściu warto też wejść na taras za Kapitolem na ostatnie spojrzenie na całe Forum.'
    }
  }
];
