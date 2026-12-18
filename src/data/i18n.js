function elapsed(m, unit) {
  const hours = Math.floor(m / 60);
  return [hours && hours + ' ' + unit, m % 60 && (m % 60) + ' min'].filter(Boolean).join(' ');
}

export const UI_TEXT = {
  en: {
    pageTitle: 'Roman Forum & Palatine Hill — 3D Walkthrough',
    drawerTitle: 'Roman Forum & Palatine',
    drawerSubtitle: '15 stops · About 4 hours',
    drawerOverview: 'Bird’s-Eye Overview',
    drawerSwitchLang: 'Przełącz na polski (PL)',
    lock: 'Lock here',
    unlock: 'Unlock',
    lockHint: 'Orbit the center of the view',
    unlockHint: 'Release focus and drag to pan',
    drawerHint:
      'Tap a stop or landmark to orbit it with one finger. Press and release on a detail to center it. Tap Unlock to pan freely. Pinch to zoom in either mode.',
    stopOf: (n, total) => `Stop ${n} of ${total}`,
    overviewBadge: 'Full Map',
    overviewTitle: 'Roman Forum & Palatine Hill',
    overviewSubtitle: 'Climb the Palatine, then follow the Via Sacra to the Temple of Saturn. Tap a pin.',
    overviewStory: [
      'Find the oval Colosseum. The Palatine rises to the southwest, and the Forum runs toward the Capitoline Hill. The compass shows which way the camera faces.',
      'Choose Blend to see missing walls and roofs in gold. Ancient combines monuments from different centuries. The models and route are approximate, and times include stops. Allow about 100 minutes for the Palatine, 80 for the Via Sacra and an hour for the western Forum. Take a break at the viewpoint.'
    ],
    overviewLook:
      'Find the three vaults at stop 7 and the round temple at stop 9. They’re useful landmarks from the Palatine viewpoint.',
    overviewTip:
      'Follow park signs for open paths and exits. Short on time? Try the viewpoint (5), Titus (6), Maxentius (7), Vesta (9), Caesar (10) and Saturn (15).',
    prev: '← Prev',
    next: 'Next →',
    startTour: 'Start Walk →',
    detailsMore: 'Story ▲',
    detailsLess: 'Hide ▼',
    factsTitle: 'Did you know?',
    lookClosely: 'Look closely for',
    onsiteTip: 'On-site tip',
    eraNow: 'Now',
    eraBlend: 'Blend',
    eraAncient: 'Ancient',
    eraBadgeNow: 'Present day · Scale varies',
    eraBadgeBlend: 'Ruins + reconstruction',
    eraBadgeAncient: 'Reconstruction · Multiple eras',
    langButton: 'PL',
    langAria: 'Switch to Polish',
    overviewTitleAttr: 'Bird’s-eye overview',
    compassResetTitle: 'Reset view facing North',
    compassN: 'N',
    compassE: 'E',
    compassS: 'S',
    compassW: 'W',
    minWalk: (m) => (m === 0 ? 'Start' : elapsed(m, 'h')),
    visitedLabel: 'Visited',
    zones: {
      palatine: 'Part 1 · Palatine Hill',
      viasacra: 'Part 2 · Descending Via Sacra',
      forum: 'Part 3 · Heart of the Forum'
    },
    zoneShort: {
      palatine: 'Palatine Hill',
      viasacra: 'Via Sacra',
      forum: 'Roman Forum'
    },
    landmarks: {
      colosseum: 'Colosseum',
      constantine: 'Arch of Constantine',
      circusMaximus: 'Circus Maximus',
      tabularium: 'Tabularium (Capitoline)',
      venusRoma: 'Temple of Venus & Roma'
    }
  },
  pl: {
    pageTitle: 'Forum Romanum i Palatyn — Spacer 3D',
    drawerTitle: 'Forum Romanum i Palatyn',
    drawerSubtitle: '15 przystanków · Ok. 4 godz. z przerwami',
    drawerOverview: 'Widok z lotu ptaka',
    drawerSwitchLang: 'Switch to English (EN)',
    lock: 'Zablokuj',
    unlock: 'Odblokuj',
    lockHint: 'Obracaj widok wokół punktu na środku ekranu',
    unlockHint: 'Odblokuj widok, aby przesuwać mapę',
    drawerHint:
      'Dotknij numeru lub zabytku, aby obracać wokół niego widok jednym palcem. Przytrzymaj palec na detalu i puść, aby go wyśrodkować. Wybierz „Odblokuj”, aby przesuwać mapę. W obu trybach zmieniaj powiększenie dwoma palcami.',
    stopOf: (n, total) => `Przystanek ${n} z ${total}`,
    overviewBadge: 'Cała mapa',
    overviewTitle: 'Forum Romanum i Wzgórze Palatyn',
    overviewSubtitle: 'Z Palatynu przez Via Sacra do świątyni Saturna. Dotknij numeru, by wybrać przystanek.',
    overviewStory: [
      'Odszukaj owalne Koloseum. Na południowy zachód od niego wznosi się Palatyn, a Forum ciągnie się w stronę Kapitolu. Kompas pokazuje kierunek patrzenia kamery.',
      'W trybie Miks brakujące ściany i dachy widać na złoto. Antyk łączy zabytki z różnych stuleci. Modele i przebieg trasy są orientacyjne, a czas obejmuje postoje. Na Palatyn przeznacz około 100 minut, na Via Sacra 80 minut, a na zachodnią część Forum godzinę. Warto odpocząć na tarasie widokowym.'
    ],
    overviewLook:
      'Odszukaj trzy sklepienia przy przystanku 7 i okrągłą świątynię przy przystanku 9. To dobre punkty orientacyjne z tarasu na Palatynie.',
    overviewTip:
      'Kieruj się oznaczeniami ścieżek i wyjść w parku. Masz mało czasu? Wybierz taras (5), łuk Tytusa (6), bazylikę Maksencjusza (7), Westę (9), Cezara (10) i Saturna (15).',
    prev: '← Wstecz',
    next: 'Dalej →',
    startTour: 'Start trasy →',
    detailsMore: 'Opis ▲',
    detailsLess: 'Zwiń ▼',
    factsTitle: 'Ciekawostki',
    lookClosely: 'Zwróć uwagę na',
    onsiteTip: 'Wskazówka na miejscu',
    eraNow: 'Dziś',
    eraBlend: 'Miks',
    eraAncient: 'Antyk',
    eraBadgeNow: 'Dziś · Skala umowna',
    eraBadgeBlend: 'Ruiny + rekonstrukcja',
    eraBadgeAncient: 'Rekonstrukcja · Różne epoki',
    langButton: 'EN',
    langAria: 'Przełącz na angielski',
    overviewTitleAttr: 'Widok ogólny z lotu ptaka',
    compassResetTitle: 'Ustaw widok na północ',
    compassN: 'N',
    compassE: 'E',
    compassS: 'S',
    compassW: 'W',
    minWalk: (m) => (m === 0 ? 'Start' : elapsed(m, 'godz.')),
    visitedLabel: 'Odwiedzone',
    zones: {
      palatine: 'Część 1 · Wzgórze Palatyn',
      viasacra: 'Część 2 · Zejście na Via Sacra',
      forum: 'Część 3 · Serce Forum Romanum'
    },
    zoneShort: {
      palatine: 'Palatyn',
      viasacra: 'Via Sacra',
      forum: 'Forum Romanum'
    },
    landmarks: {
      colosseum: 'Koloseum',
      constantine: 'Łuk Konstantyna',
      circusMaximus: 'Circus Maximus',
      tabularium: 'Tabularium (Kapitol)',
      venusRoma: 'Świątynia Wenus i Romy'
    }
  }
};
