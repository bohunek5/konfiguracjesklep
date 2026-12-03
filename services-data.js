/* PRESCOT Services & System Architecture V5.0 (Local Preview)
   - Transparent box-free PRESCOT cutouts (/assets/cutouts/*.webp)
   - Authentic PRESCOT top-view technical strip drawings (MONO 2-pad, CCT 3-pad, RGB 4-pad, RGBW 5-pad — no Digital/IC)
   - Approved 7-service Giżycko workshop price list & 17 USL-* SKUs */
window.PRESCOT_SERVICES_DATA = {
  hubUrl: '/konfiguracjesklep/store/uslugi.html',
  phone: '+48 87 777 64 82',
  phoneHref: 'tel:+48877776482',
  email: 'info@prescot.com.pl',
  hours: 'Pn–Pt 7:00–16:00',
  vatRate: 1.23,

  systemByType: {
    mono: {
      id: 'mono',
      label: 'MONO',
      shortSub: '2 pady',
      pcbWidth: '8 mm',
      pins: ['+', '−'],
      strip: {
        title: 'Taśma MONO',
        subtitle: '2 pady · + / − · 8 mm',
        more: 'Jedna barwa światła (12 V / 24 V / 48 V), produkcja PRESCOT Giżycko (PL5Y / PL7Y / COB). Dostępna w wersji IP20 oraz w koszulce silikonowej PRO IP65–67.'
      },
      solder: {
        sku: 'USL-LUT-MONO',
        price: 9.00,
        more: 'Przewód 15 cm w cenie każdego lutowania, dobrany fabrycznie przekrój (0,5 / 0,75 / 1,0 mm²), koszulka termokurczliwa i test świecenia. Progi przewodu 50–300 cm (+4 do +17 zł), uszczelnienie IP54–67 (+10 zł).',
        modes: [
          { id: 'single', label: '1 koniec', luts: 1, price: 9.00 },
          { id: 'double', label: 'Dwustronne', luts: 2, price: 18.00 },
          { id: 'bridge', label: 'Mostek', luts: 2, price: 18.00 },
          { id: 'direct', label: 'Na styk', luts: 1, price: 9.00 }
        ]
      },
      connectors: {
        more: 'Złączki zaciskowe bez lutowania sprawdzają się na płasko i przy krótszych odcinkach. Do wąskich profili ≤ 12 mm lub mocy powyżej 60 W zalecamy lutowanie u nas.',
        items: [
          { sku: 'FC8-MONO-MULTI-9IN1', name: 'Multi 9-w-1', img: '/konfiguracjesklep/assets/cutouts/conn-multi-9in1.webp' },
          { sku: 'FC8-MONO-MULTI-TPT', name: 'Mostek 15 cm', img: '/konfiguracjesklep/assets/cutouts/conn-multi-tpt.webp' },
          { sku: 'PR-ZL8L-PCB-MONO', name: 'Narożnik PCB L/T/X', img: '/konfiguracjesklep/assets/cutouts/conn-pcb-mono.webp' },
          { sku: 'WT-DC-5.5/2.1B+15B', name: 'Złącze DC LOCK', img: '/konfiguracjesklep/assets/cutouts/conn-dc-lock-15.webp' }
        ]
      },
      splitter: {
        sku: 'RM-MONO-19',
        title: 'Rozdzielacz MONO',
        subtitle: 'RM-MONO-19 · 1→9 wyjść',
        img: '/konfiguracjesklep/assets/cutouts/rm-mono-19.webp',
        more: 'Podłączasz do 9 linii LED z jednego zasilacza równolegle (DC 5–48 V, 25 A łącznie, 10 A/gałąź). Mniejszy wariant: DC BOX 2P / 3P / 4P (6 A).'
      },
      control: {
        sku: 'PR-MONO-12A',
        title: 'Sterownik i zasilacz',
        subtitle: 'Touch MONO + PR-MAD',
        img: '/konfiguracjesklep/assets/cutouts/touch-mono-kit.webp',
        psuImg: '/konfiguracjesklep/assets/cutouts/pr-mad-150w.webp',
        psuSku: 'PR-MAD150-1224',
        more: 'Zestaw PRESCOT Touch MONO 12A RF (pilot + odbiornik) oraz zasilacz PR-MAD 36–300 W z autodetekcją 12/24 V (opcja: Scharfer IP67). Możemy sparować zestaw i podpiąć zasilacz (29 zł) lub zarobić wtyk DC (9 zł).'
      }
    },

    cct: {
      id: 'cct',
      label: 'CCT',
      shortSub: '3 pady',
      pcbWidth: '8 mm',
      pins: ['+24V', 'CW', 'WW'],
      strip: {
        title: 'Taśma CCT',
        subtitle: '3 pady · +24V / CW / WW · 8 mm',
        more: 'Płynna regulacja barwy światła od ciepłej do zimnej (np. DELUX CCT 160, 24 V, CRI 90+). Wersja SMD 2835 lub COB.'
      },
      solder: {
        sku: 'USL-LUT-CCT',
        price: 12.00,
        more: 'Przewód 3-żyłowy 15 cm w cenie każdego lutowania, koszulka termokurczliwa i test świecenia obu kanałów WW/CW. Progi przewodu 50–300 cm (+4 do +17 zł), uszczelnienie IP54–67 (+10 zł).',
        modes: [
          { id: 'single', label: '1 koniec', luts: 1, price: 12.00 },
          { id: 'double', label: 'Dwustronne', luts: 2, price: 24.00 },
          { id: 'bridge', label: 'Mostek', luts: 2, price: 24.00 },
          { id: 'direct', label: 'Na styk', luts: 1, price: 12.00 }
        ]
      },
      connectors: {
        more: 'Taśmy CCT mają 3 gęste pady na 8 mm PCB — przy profilach aluminiowych najpewniejsze jest lutowanie u nas oraz łączenie przewodów w rozdzielaczu RM-CCT-16 lub złączce hermetycznej IP68.',
        items: [
          { sku: 'RM-CCT-16', name: 'Szybkozłącze RM-CCT', img: '/konfiguracjesklep/assets/cutouts/rm-cct-16.webp' },
          { sku: 'OR-AE-13600', name: 'Złączka 3-PIN IP68', img: '/konfiguracjesklep/assets/cutouts/conn-ip68.webp' },
          { sku: 'TEST-CCT-3050B', name: 'Przewód 3-żyłowy', img: '/konfiguracjesklep/assets/cutouts/wire-mono.webp' }
        ]
      },
      splitter: {
        sku: 'RM-CCT-16',
        title: 'Rozdzielacz CCT',
        subtitle: 'RM-CCT-16 · 1→6 wyjść',
        img: '/konfiguracjesklep/assets/cutouts/rm-cct-16.webp',
        more: 'Sześć niezależnych wyjść W / C / + z jednego sterownika CCT (DC 5–48 V, 25 A łącznie, 10 A/gałąź). Wszystkie odcinki zmieniają barwę synchronicznie.'
      },
      control: {
        sku: 'PR-CCT-12A',
        title: 'Sterownik i zasilacz',
        subtitle: 'Touch CCT + PR-MAD',
        img: '/konfiguracjesklep/assets/cutouts/touch-cct-kit.webp',
        psuImg: '/konfiguracjesklep/assets/cutouts/pr-mad-150w.webp',
        psuSku: 'PR-MAD150-1224',
        more: 'Sterownik PRESCOT Touch CCT 12A RF (pilot + odbiornik) lub MiBoxer z zasilaczem PR-MAD 12/24 V (lub płaskim PR-SAD Slim). Parowanie zestawu i podpięcie zasilacza: 29 zł.'
      }
    },

    rgb: {
      id: 'rgb',
      label: 'RGB',
      shortSub: '4 pady',
      pcbWidth: '10 mm',
      pins: ['+', 'R', 'G', 'B'],
      strip: {
        title: 'Taśma RGB',
        subtitle: '4 pady · + / R / G / B · 10 mm',
        more: 'Taśmy wielokolorowe 12 V / 24 V o szerokości 10 mm z czterema miedzianymi padami (+, R, G, B). Do zabudów G-K, sufitów i podświetleń dekoracyjnych.'
      },
      solder: {
        sku: 'USL-LUT-RGB',
        price: 15.00,
        more: 'Przewód 4-żyłowy TLWY 15 cm w cenie każdego lutowania, koszulka termokurczliwa i test wszystkich trzech kanałów R/G/B. Progi 50–300 cm (+6 do +25,50 zł), IP54–67 (+10 zł).',
        modes: [
          { id: 'single', label: '1 koniec', luts: 1, price: 15.00 },
          { id: 'double', label: 'Dwustronne', luts: 2, price: 30.00 },
          { id: 'bridge', label: 'Mostek', luts: 2, price: 30.00 },
          { id: 'direct', label: 'Na styk', luts: 1, price: 15.00 }
        ]
      },
      connectors: {
        more: 'Złączki PCB L/T/X 10 mm oraz zaciskowe HIPP i hermetyczne 4-pinowe. Powyżej 5 m zasilaj równolegle przez RM-RGB-14 lub wzmacniacz PR-WZ-RGB-18A.',
        items: [
          { sku: 'PR-ZL10T-PCB-RGB', name: 'PCB RGB L/T/X', img: '/konfiguracjesklep/assets/cutouts/conn-pcb-rgb.webp' },
          { sku: 'PR-ZLH10-RGB-TP', name: 'Przewód 4-żyłowy', img: '/konfiguracjesklep/assets/cutouts/wire-rgb.webp' },
          { sku: 'LED-ZIP-M-RGB', name: 'Złączka 4-pin IP', img: '/konfiguracjesklep/assets/cutouts/conn-ip68.webp' }
        ]
      },
      splitter: {
        sku: 'RM-RGB-14',
        title: 'Rozdzielacz RGB',
        subtitle: 'RM-RGB-14 · 1→4 wyjścia',
        img: '/konfiguracjesklep/assets/cutouts/rm-rgb-14.webp',
        more: 'Cztery wyjścia równoległe B / R / G / + z jednego sterownika RGB (25 A łącznie, 10 A/gałąź). Przy dużych mocach opcja wzmacniacza PR-WZ-RGB-18A.'
      },
      control: {
        sku: 'PR-RGB-12A',
        title: 'Sterownik i zasilacz',
        subtitle: 'Touch RGB + PR-MAD',
        img: '/konfiguracjesklep/assets/cutouts/touch-rgb-kit.webp',
        psuImg: '/konfiguracjesklep/assets/cutouts/pr-mad-150w.webp',
        psuSku: 'PR-MAD150-1224',
        more: 'Sterownik PRESCOT Touch RGB 12A RF (pilot dotykowy + odbiornik) z zasilaczem PR-MAD 100–300 W. Parowanie i podpięcie zasilacza u nas: 29 zł.'
      }
    },

    rgbw: {
      id: 'rgbw',
      label: 'RGBW',
      shortSub: '5 padów',
      pcbWidth: '12 mm',
      pins: ['+', 'R', 'G', 'B', 'W'],
      strip: {
        title: 'Taśma RGBW',
        subtitle: '5 padów · + / R / G / B / W · 12 mm',
        more: 'Pełna paleta kolorów RGB plus niezależny kanał czystej bieli W (24 V, 12 mm). Dostępne także warianty 6-żyłowe RGB+CCT.'
      },
      solder: {
        sku: 'USL-LUT-RGBW',
        price: 18.00,
        more: 'Przewód 5-żyłowy TLWY 15 cm w cenie każdego lutowania, koszulka termokurczliwa i test wszystkich 5 torów. Progi 50–300 cm (+6 do +25,50 zł), IP54–67 (+10 zł).',
        modes: [
          { id: 'single', label: '1 koniec', luts: 1, price: 18.00 },
          { id: 'double', label: 'Dwustronne', luts: 2, price: 36.00 },
          { id: 'bridge', label: 'Mostek', luts: 2, price: 36.00 },
          { id: 'direct', label: 'Na styk', luts: 1, price: 18.00 }
        ]
      },
      connectors: {
        more: 'Złączki PCB 12 mm RGBW (L/T/X), przewód 5-żyłowy i złącza hermetyczne 5-pinowe. Do węższych profili rekomendujemy lutowanie u nas.',
        items: [
          { sku: 'PR-ZL12X-PCB-RGBW', name: 'PCB RGBW L/T/X', img: '/konfiguracjesklep/assets/cutouts/conn-pcb-rgbw.webp' },
          { sku: 'PR-ZLH12-RGBW-TP', name: 'Przewód 5-żyłowy', img: '/konfiguracjesklep/assets/cutouts/wire-rgbw.webp' },
          { sku: 'LED-ZIP-M-RGBW', name: 'Złączka 5-pin IP', img: '/konfiguracjesklep/assets/cutouts/conn-ip68.webp' }
        ]
      },
      splitter: {
        sku: 'RM-RGBW-13',
        title: 'Rozdzielacz RGBW',
        subtitle: 'RM-RGBW-13 · 1→3 wyjścia',
        img: '/konfiguracjesklep/assets/cutouts/rm-rgbw-13.webp',
        more: 'Trzy niezależne wyjścia 5-żyłowe (25 A łącznie, 10 A/gałąź). Dla taśm 6-żyłowych RGB+CCT: model RM-RGBCW-13 oraz wzmacniacz PR-WZ-RGBW-24A.'
      },
      control: {
        sku: 'PR-RGBW-12A',
        title: 'Sterownik i zasilacz',
        subtitle: 'Touch RGBW + PR-MAD',
        img: '/konfiguracjesklep/assets/cutouts/touch-rgbw-kit.webp',
        psuImg: '/konfiguracjesklep/assets/cutouts/pr-mad-150w.webp',
        psuSku: 'PR-MAD150-1224',
        more: 'Sterownik PRESCOT Touch RGBW 12A RF (osobny kanał bieli + kolor) z zasilaczem PR-MAD 150–300 W lub hermetycznym Scharfer IP67. Parowanie zestawu: 29 zł.'
      }
    }
  },

  protectionRules: [
    {
      id: 'prepay',
      title: 'Przedpłata',
      badge: 'Bez pobrania',
      desc: 'Usługi na wymiar realizujemy wyłącznie po opłaceniu zamówienia (pobranie jest wyłączone).'
    },
    {
      id: 'noreturn',
      title: 'Brak zwrotu',
      badge: 'Art. 38 pkt 3',
      desc: 'Produkty docięte, polutowane lub złożone na wymiar nie podlegają zwrotowi.'
    },
    {
      id: 'leadtime',
      title: 'Czas i odpady',
      badge: '+1–4 dni rob.',
      desc: 'Cięcie/lutowanie: +1–2 dni rob.; gotowe oprawy: +2–4 dni. Wybierasz: odsyłać odpady (TAK/NIE).'
    },
    {
      id: 'template',
      title: 'Opis wymiarów',
      badge: '3 punkty',
      desc: 'Podaj: 1) długość w cm, 2) stronę i długość przewodu, 3) odpady TAK/NIE.'
    }
  ],

  profileClasses: {
    std: {
      id: 'std',
      name: 'Profil standardowy (≤ 30 mm)',
      shortName: 'Standard ≤ 30 mm',
      widthDesc: 'Szerokość ≤ 30 mm · 1 taśma LED',
      examples: 'KLUŚ MICRO, PDS-4, PIKO, GIZA, P1-1',
      img: '/konfiguracjesklep/assets/cutouts/profile-klus.webp',
      altImg: '/konfiguracjesklep/assets/cutouts/profile-p1-1.webp',
      price90: 9.00,
      net90: 7.32,
      sku90: 'USL-CIE-90-STD',
      price45: 15.00,
      net45: 12.20,
      sku45: 'USL-CIE-45-STD'
    },
    arch: {
      id: 'arch',
      name: 'Profil architektoniczny (> 30 mm)',
      shortName: 'Architektoniczny > 30 mm',
      widthDesc: 'Szerokość > 30 mm · G-K · 2–3 taśmy LED',
      examples: 'KLUŚ KOZEL-50, RAM-TEK-50, LIPOD, LOKOM',
      img: '/konfiguracjesklep/assets/cutouts/ram-tek.webp',
      altImg: '/konfiguracjesklep/assets/cutouts/ram-tek.webp',
      price90: 19.00,
      net90: 15.45,
      sku90: 'USL-CIE-90-ARCH',
      price45: 29.00,
      net45: 23.58,
      sku45: 'USL-CIE-45-ARCH'
    }
  },

  solderRates: {
    mono: { id: 'mono', label: 'MONO (2 pady)', pads: 2, price: 9.00,  net: 7.32,  sku: 'USL-LUT-MONO', wireMult: 1.0, pins: ['+', '−'] },
    cct:  { id: 'cct',  label: 'CCT (3 pady)',  pads: 3, price: 12.00, net: 9.76,  sku: 'USL-LUT-CCT',  wireMult: 1.0, pins: ['+24V', 'CW', 'WW'] },
    rgb:  { id: 'rgb',  label: 'RGB (4 pady)',  pads: 4, price: 15.00, net: 12.20, sku: 'USL-LUT-RGB',  wireMult: 1.5, pins: ['+', 'R', 'G', 'B'] },
    rgbw: { id: 'rgbw', label: 'RGBW (5 padów)',pads: 5, price: 18.00, net: 14.63, sku: 'USL-LUT-RGBW', wireMult: 1.5, pins: ['+', 'R', 'G', 'B', 'W'] }
  },
  ipSealAddon: {
    sku: 'USL-LUT-IP',
    name: 'Uszczelnienie końcówek IP65 / IP67 (silikon PRO + zaślepki)',
    price: 10.00,
    net: 8.13,
    unit: 'pkt'
  },
  lakierRates: {
    ip54: { id: 'ip54', sku: 'USL-LAK-IP54', label: 'Lakierowanie IP54', sub: '1 warstwa · wilgoć i kurz', pricePerM: 0, note: 'Wycena indywidualna / mb' },
    ip65: { id: 'ip65', sku: 'USL-LAK-IP65', label: 'Lakierowanie IP65', sub: 'Podwójna powłoka · łazienka', pricePerM: 0, note: 'Wycena indywidualna / mb' }
  },
  koszulkaRates: {
    sleeveOnly: { id: 'sleeveOnly', sku: 'USL-KOSZ-MB', label: 'Wciągnięcie w koszulkę', sub: 'Bez zaślepek · wycena / mb', endSealPrice: 0 },
    sleeveSealed: { id: 'sleeveSealed', sku: 'USL-LUT-IP', label: 'Koszulka + zaślepki IP65/67', sub: '+10 zł / koniec (uszczelnienie)', endSealPrice: 10.00 }
  },

  wireTiers: [
    { cm: 15,  label: '15 cm (w cenie)', basePrice: 0.00,  rgbPrice: 0.00,  skuBase: null,          skuRgb: null },
    { cm: 50,  label: '50 cm',           basePrice: 4.00,  rgbPrice: 6.00,  skuBase: 'USL-PRZ-50',  skuRgb: 'USL-PRZ-50-RGB' },
    { cm: 100, label: '100 cm',          basePrice: 7.00,  rgbPrice: 10.50, skuBase: 'USL-PRZ-100', skuRgb: 'USL-PRZ-100-RGB' },
    { cm: 200, label: '200 cm',          basePrice: 12.00, rgbPrice: 18.00, skuBase: 'USL-PRZ-200', skuRgb: 'USL-PRZ-200-RGB' },
    { cm: 300, label: '300 cm',          basePrice: 17.00, rgbPrice: 25.50, skuBase: 'USL-PRZ-300', skuRgb: 'USL-PRZ-300-RGB' }
  ],

  accessoryRates: {
    dcPlug: {
      sku: 'USL-AKC-DC',
      name: 'Przylutowanie wtyku / gniazda DC 5.5/2.1 (lub DC LOCK)',
      price: 9.00,
      net: 7.32,
      unit: 'szt.'
    },
    pairing: {
      sku: 'USL-AKC-PAR',
      name: 'Parowanie sterownika MiBoxer / PRESCOT Touch + podpięcie zasilacza',
      price: 29.00,
      net: 23.58,
      unit: 'kpl.'
    },
    customUnit: {
      sku: 'USL-IND-1PLN',
      name: 'Usługa wyceniana indywidualnie (wielokrotność 1 zł)',
      price: 1.00,
      net: 0.81,
      unit: 'szt.'
    }
  },

  skuCatalog: [
    { group: 'Cięcie 90°',        sku: 'USL-CIE-90-STD',  name: 'Cięcie profilu LED + klosza 90° (standard ≤ 30 mm)',             price: 9.00,  net: 7.32,  unit: 'cięcie', scope: 'Profil + osłonka razem (KLUŚ MICRO, PDS, PIKO, GIZA)' },
    { group: 'Cięcie 90°',        sku: 'USL-CIE-90-ARCH', name: 'Cięcie profilu LED + klosza 90° (architektoniczny > 30 mm)',     price: 19.00, net: 15.45, unit: 'cięcie', scope: 'Profile szerokie i G-K > 30 mm (KOZEL-50, RAM-TEK-50, LIPOD)' },
    { group: 'Cięcie 45°',        sku: 'USL-CIE-45-STD',  name: 'Cięcie profilu LED + klosza 45° narożnik (standard ≤ 30 mm)',    price: 15.00, net: 12.20, unit: 'cięcie', scope: 'Cięcie kątowe 45° do łączenia narożnego' },
    { group: 'Cięcie 45°',        sku: 'USL-CIE-45-ARCH', name: 'Cięcie profilu LED + klosza 45° narożnik (architekt. > 30 mm)',  price: 29.00, net: 23.58, unit: 'cięcie', scope: 'Cięcie kątowe 45° profili architektonicznych > 30 mm' },
    { group: 'Lutowanie',         sku: 'USL-LUT-MONO',    name: 'Lutowanie taśmy LED MONO IP20 (przewód 15 cm w cenie)',          price: 9.00,  net: 7.32,  unit: 'pkt',    scope: '1 koniec (2 pady) + koszulka termokurczliwa + test' },
    { group: 'Lutowanie',         sku: 'USL-LUT-CCT',     name: 'Lutowanie taśmy LED CCT IP20 (przewód 15 cm w cenie)',           price: 12.00, net: 9.76,  unit: 'pkt',    scope: '1 koniec (3 pady) + koszulka termokurczliwa + test' },
    { group: 'Lutowanie',         sku: 'USL-LUT-RGB',     name: 'Lutowanie taśmy LED RGB IP20 (przewód 15 cm w cenie)',           price: 15.00, net: 12.20, unit: 'pkt',    scope: '1 koniec (4 pady) + koszulka termokurczliwa + test' },
    { group: 'Lutowanie',         sku: 'USL-LUT-RGBW',    name: 'Lutowanie taśmy LED RGBW IP20 (przewód 15 cm w cenie)',          price: 18.00, net: 14.63, unit: 'pkt',    scope: '1 koniec (5 padów) + koszulka termokurczliwa + test' },
    { group: 'Uszczelnienie IP',  sku: 'USL-LUT-IP',      name: 'Uszczelnienie IP54 / IP65 / IP67 (silikon PRO)',                 price: 10.00, net: 8.13,  unit: 'pkt',    scope: 'Ponowne uszczelnienie lutowania / koszulka silikonowa PRO' },
    { group: 'Przewód',           sku: 'USL-PRZ-50',      name: 'Dłuższy przewód 50 cm (MONO/CCT · 0,5–1,0 mm²)',                 price: 4.00,  net: 3.25,  unit: 'odc.',   scope: 'Przekrój dobrany pod moc (RGB/RGBW × 1,5 = 6,00 zł)' },
    { group: 'Przewód',           sku: 'USL-PRZ-100',     name: 'Dłuższy przewód 100 cm (MONO/CCT · 0,5–1,0 mm²)',                price: 7.00,  net: 5.69,  unit: 'odc.',   scope: 'Przekrój dobrany pod moc (RGB/RGBW × 1,5 = 10,50 zł)' },
    { group: 'Przewód',           sku: 'USL-PRZ-200',     name: 'Dłuższy przewód 200 cm (MONO/CCT · 0,5–1,0 mm²)',                price: 12.00, net: 9.76,  unit: 'odc.',   scope: 'Przekrój dobrany pod moc (RGB/RGBW × 1,5 = 18,00 zł)' },
    { group: 'Przewód',           sku: 'USL-PRZ-300',     name: 'Dłuższy przewód 300 cm (MONO/CCT · 0,5–1,0 mm²)',                price: 17.00, net: 13.82, unit: 'odc.',   scope: 'Przekrój dobrany pod moc (RGB/RGBW × 1,5 = 25,50 zł)' },
    { group: 'Montaż',            sku: 'USL-MON-MB',      name: 'Wklejenie taśmy w profil + złożenie oprawy',                     price: 25.00, net: 20.33, unit: 'mb',     scope: 'Min. 25 zł/oprawę: odtłuszczenie, wklejenie, otwór, klosz, zaślepki, test' },
    { group: 'Zasilanie',         sku: 'USL-AKC-DC',      name: 'Przylutowanie wtyku / gniazda DC 5.5/2.1 (lub DC LOCK)',         price: 9.00,  net: 7.32,  unit: 'szt.',   scope: 'Gotowe złącze DC pod zasilacz' },
    { group: 'Sterowanie',        sku: 'USL-AKC-PAR',     name: 'Parowanie sterownika MiBoxer / PRESCOT Touch + zasilacz',        price: 29.00, net: 23.58, unit: 'kpl.',   scope: 'Gotowy zestaw po wyjęciu z paczki' },
    { group: 'Indywidualna',      sku: 'USL-IND-1PLN',    name: 'Usługa wyceniana indywidualnie (wielokrotność 1 zł)',            price: 1.00,  net: 0.81,  unit: 'szt.',   scope: 'Projekty niestandardowe: zalewanie IP67, ramki, kwadraty' }
  ],

  wiresByType: {
    mono: {
      id: 'mono',
      label: 'MONO (2 żyły)',
      hint: 'Taśmy jednokolorowe 12 V / 24 V / 48 V',
      wires: [
        { sku: 'TLYP2035B', name: 'Przewód TLYp 2×0,35 biały', price: 2.00, unit: 'm', gauge: 0.35, color: 'bialy', img: '/konfiguracjesklep/assets/cutouts/wire-mono.webp' },
        { sku: 'TLYP2050B', name: 'Przewód TLYp 2×0,50 biały', price: 2.70, unit: 'm', gauge: 0.50, color: 'bialy', img: '/konfiguracjesklep/assets/cutouts/wire-mono.webp' }
      ]
    },
    cct: {
      id: 'cct',
      label: 'CCT (3 żyły)',
      hint: 'Taśmy CCT (+24V / CW / WW)',
      wires: [
        { sku: 'TEST-CCT-3050B', name: 'Przewód CCT 3×0,50 biały', price: 3.50, unit: 'm', gauge: 0.50, color: 'bialy', img: '/konfiguracjesklep/assets/cutouts/wire-mono.webp' }
      ]
    },
    rgb: {
      id: 'rgb',
      label: 'RGB (4 żyły)',
      hint: 'Taśmy RGB (+ / R / G / B)',
      wires: [
        { sku: 'TLWY4035', name: 'Przewód RGB TLWY 4×0,35', price: 2.93, unit: 'm', gauge: 0.35, color: null, img: '/konfiguracjesklep/assets/cutouts/wire-rgb.webp' },
        { sku: 'TLWY4050', name: 'Przewód RGB TLWY 4×0,50', price: 3.90, unit: 'm', gauge: 0.50, color: null, img: '/konfiguracjesklep/assets/cutouts/wire-rgb.webp' }
      ]
    },
    rgbw: {
      id: 'rgbw',
      label: 'RGBW (5 żył)',
      hint: 'Taśmy RGBW (+ / R / G / B / W)',
      wires: [
        { sku: 'TLWY5030', name: 'Przewód RGBW TLWY 5×0,30', price: 3.10, unit: 'm', gauge: 0.30, color: null, img: '/konfiguracjesklep/assets/cutouts/wire-rgbw.webp' },
        { sku: 'TLWY5050', name: 'Przewód RGBW TLWY 5×0,50', price: 5.40, unit: 'm', gauge: 0.50, color: null, img: '/konfiguracjesklep/assets/cutouts/wire-rgbw.webp' }
      ]
    }
  },

  services: [
    {
      id: 'lutowanie',
      slug: 'usluga-lutowanie.html',
      url: '/konfiguracjesklep/store/usluga-lutowanie.html',
      short: 'Lutowanie i przewody',
      menuTitle: 'Lutowanie taśm LED',
      menuDesc: 'MONO 9 zł · CCT 12 zł · RGB 15 zł · RGBW 18 zł (15 cm w cenie).',
      title: 'Lutowanie taśm LED',
      priceBadge: 'od 9 zł',
      priceShort: 'od 9,00 zł',
      priceMain: 'MONO 9 zł · CCT 12 zł · RGB 15 zł · RGBW 18 zł',
      priceSub: '15 cm przewodu w cenie',
      pricingRule: { firstFree: false, unitPrice: 9.00, unitLabel: 'lutowanie' },
      photo: '/konfiguracjesklep/assets/cutouts/rm-mono-19.webp',
      alt: 'Lutowanie taśm LED PRESCOT',
      icon: 'solder',
      seoTitle: 'Lutowanie taśm LED — MONO, CCT, RGB, RGBW | PRESCOT',
      seoDesc: 'Lutowanie taśm LED MONO, CCT, RGB i RGBW z przewodem 15 cm w cenie, opcjonalnym uszczelnieniem IP54–67 i testem świecenia.',
      headline: 'Lutowanie taśm LED na wymiar.',
      intro: '15 cm przewodu w cenie, progi do 300 cm, uszczelnienie IP54–67 i test świecenia przed wysyłką.',
      scopeNote: 'MONO 9 zł · CCT 12 zł · RGB 15 zł · RGBW 18 zł. Przewód 15 cm w cenie. IP54–67: +10 zł.',
      benefits: [
        'Przewód 15 cm i koszulka termokurczliwa w cenie',
        'Dobór przekroju przewodu pod moc taśmy',
        'Uszczelnienie IP54–IP67 w koszulce silikonowej PRO',
        'Test świecenia każdej sztuki przed wysyłką'
      ],
      steps: [
        ['Wybierz typ taśmy', 'MONO (2 pady), CCT (3 pady), RGB (4 pady) lub RGBW (5 padów).'],
        ['Wybierz sposób łączenia i długość przewodu', '1 koniec, zasilanie dwustronne, mostek lub łączenie na styk.'],
        ['Dodaj usługę do koszyka', 'Opis parametrów dopisze się automatycznie do zamówienia.']
      ],
      faq: [
        ['Jak liczymy punkty lutowania?', 'Przewód z jednej strony lub łączenie dwóch taśm na styk = 1 lut. Mostek przewodowy lub zasilanie dwustronne = 2 luty.'],
        ['Czy mogę zamówić usługę za pobraniem?', 'Usługi na wymiar realizujemy wyłącznie po przedpłacie i bez prawa zwrotu (art. 38 pkt 3).']
      ]
    },
    {
      id: 'ciecie',
      slug: 'usluga-docinanie.html',
      url: '/konfiguracjesklep/store/usluga-docinanie.html',
      short: 'Docinanie profili',
      menuTitle: 'Docinanie profili 90° / 45°',
      menuDesc: 'Standard ≤30 mm: 9 / 15 zł · Architektoniczne >30 mm: 19 / 29 zł.',
      title: 'Docinanie profili LED',
      priceBadge: 'od 9 zł',
      priceShort: 'od 9,00 zł',
      priceMain: 'Standard 9 / 15 zł · Architektoniczne 19 / 29 zł',
      priceSub: 'profil razem z kloszem',
      pricingRule: { firstFree: false, unitPrice: 9.00, unitLabel: 'cięcie' },
      photo: '/konfiguracjesklep/assets/cutouts/ram-tek.webp',
      alt: 'Docinanie profili aluminiowych KLUŚ',
      icon: 'cut',
      seoTitle: 'Docinanie profili LED 90° i 45° | PRESCOT',
      seoDesc: 'Cięcie profili aluminiowych i kloszy na wymiar 90° oraz narożniki 45°.',
      headline: 'Docinanie profili z kloszem 90° i 45°.',
      intro: 'Cięcie profilu razem z dopasowanym kloszem — standardowe do 30 mm oraz architektoniczne powyżej 30 mm.',
      scopeNote: 'Standard ≤30 mm: 9 zł (90°) / 15 zł (45°). Architektoniczne >30 mm: 19 zł (90°) / 29 zł (45°).',
      benefits: [
        'Jedno cięcie obejmuje profil i klosz razem',
        'Cięcie proste 90° oraz narożniki 45°',
        'Możliwość rezygnacji z odsyłania odpadu (tańsza paczka)'
      ],
      steps: [
        ['Wybierz klasę profilu i kąt cięcia', 'Standard ≤ 30 mm lub Architektoniczny > 30 mm, 90° albo 45°.'],
        ['Podaj długości odcinków i decyzję o odpadzie', 'Zaznacz czy odsyłać odpady (TAK / NIE).'],
        ['Dodaj usługę do koszyka', 'Wymiary zapiszą się przy zamówieniu.']
      ],
      faq: [
        ['Czy klosz jest docięty w tej samej cenie?', 'Tak — jedno cięcie obejmuje profil i klosz razem.'],
        ['Co z odpadem po docięciu?', 'Możesz poprosić o odesłanie odpadu w paczce albo utylizację u nas, co pozwala uniknąć dopłaty za dłużycę.']
      ]
    },
    {
      id: 'montaz',
      slug: 'usluga-montaz.html',
      url: '/konfiguracjesklep/store/usluga-montaz.html',
      short: 'Montaż w profilu',
      menuTitle: 'Montaż gotowej oprawy',
      menuDesc: 'Wklejenie taśmy, otwór na przewód, klosz, zaślepki i test — 25 zł/mb.',
      title: 'Montaż gotowej oprawy LED',
      priceBadge: '25 zł / mb',
      priceShort: '25,00 zł / mb',
      priceMain: '25,00 zł / mb',
      priceSub: 'min. 25 zł za oprawę',
      pricingRule: { firstFree: false, unitPrice: 25.00, minCost: 25.00, unitLabel: 'mb' },
      photo: '/konfiguracjesklep/assets/cutouts/profile-klus.webp',
      alt: 'Montaż taśmy LED w profilu aluminiowym',
      icon: 'profile',
      seoTitle: 'Montaż taśmy LED w profilu — gotowe oprawy | PRESCOT',
      seoDesc: 'Gotowe oprawy LED na wymiar: odtłuszczenie profilu, wklejenie taśmy, otwór na przewód, klosz, zaślepki i test świecenia.',
      headline: 'Gotowe oprawy LED do zamontowania.',
      intro: 'Odtłuszczamy profil, wklejamy taśmę, wiercimy otwór na przewód, zakładamy klosz, zaślepki i testujemy świecenie.',
      scopeNote: '25,00 zł / mb (min. 25 zł za oprawę). Czas realizacji: +2–4 dni robocze.',
      benefits: [
        'Odtłuszczenie profilu i równe wklejenie taśmy',
        'Otwór na przewód z lewej, z prawej lub od spodu',
        'Założony klosz, zaślepki i test świecenia'
      ],
      steps: [
        ['Podaj długość oprawy i wyjście przewodu', 'Lewa, prawa, od spodu lub zasilanie dwustronne.'],
        ['Zaznacz ewentualne cięcie i lutowanie', 'Wszystkie potrzebne usługi doliczą się razem.'],
        ['Odbierz gotową, sprawdzoną oprawę', 'Wyjmujesz z paczki i montujesz.']
      ],
      faq: [
        ['Co obejmuje stawka 25 zł/mb?', 'Odtłuszczenie profilu, wklejenie taśmy, otwór i wyprowadzenie przewodu, montaż klosza, zaślepek oraz test świecenia.'],
        ['Czy cięcie i lutowanie są wliczone w 25 zł/mb?', 'Nie — możesz zaznaczyć je opcjonalnie w konfiguratorze, jeśli zamawiasz pełne przygotowanie.']
      ]
    },
    {
      id: 'akcesoria',
      slug: 'usluga-akcesoria.html',
      url: '/konfiguracjesklep/store/usluga-akcesoria.html',
      short: 'Wtyk DC i parowanie',
      menuTitle: 'Wtyk DC i parowanie zestawu',
      menuDesc: 'Wtyk DC 9 zł · Parowanie sterownika + zasilacz 29 zł · Indywidualna 1 zł.',
      title: 'Zasilanie i parowanie zestawu',
      priceBadge: '9 zł / 29 zł',
      priceShort: 'od 9,00 zł',
      priceMain: 'Wtyk DC 9 zł · Parowanie 29 zł',
      priceSub: 'gotowy zestaw po wyjęciu z paczki',
      pricingRule: { firstFree: false, unitPrice: 9.00, unitLabel: 'szt.' },
      photo: '/konfiguracjesklep/assets/cutouts/touch-mono-kit.webp',
      alt: 'Sterownik PRESCOT Touch i zasilacz PR-MAD',
      icon: 'plug',
      seoTitle: 'Wtyk DC i parowanie sterowników LED | PRESCOT',
      seoDesc: 'Przylutowanie wtyku DC (9 zł), parowanie sterownika PRESCOT Touch / MiBoxer z podpięciem zasilacza (29 zł) oraz usługi indywidualne.',
      headline: 'Gotowy zestaw po wyjęciu z paczki.',
      intro: 'Przylutujemy wtyk DC, sparujemy sterownik z pilotem i podepniemy zasilacz przed wysyłką.',
      scopeNote: 'Wtyk DC: 9 zł · Parowanie zestawu + zasilacz: 29 zł · Wycena indywidualna: 1 zł / szt.',
      benefits: [
        'Przylutowanie wtyku lub gniazda DC (9 zł)',
        'Parowanie sterownika Touch / MiBoxer + podpięcie zasilacza (29 zł)',
        'Rozliczanie zleceń indywidualnych jednostką 1 zł'
      ],
      steps: [
        ['Wybierz usługę zasilania lub parowania', 'Wtyk DC, parowanie sterownika albo wycena indywidualna.'],
        ['Dodaj krótką uwagę', 'Np. podział na strefy pilota lub numer indywidualnej wyceny.'],
        ['Dodaj do koszyka', 'Zestaw dotrze podłączony i sprawdzony.']
      ],
      faq: [
        ['Co obejmuje parowanie zestawu za 29 zł?', 'Podpięcie zasilacza do sterownika, sparowanie pilota lub panelu naściennego ze strefami oraz test działania.'],
        ['Do czego służy usługa 1 zł?', 'Pozwala opłacić w koszyku indywidualną wycenę (np. nietypowa ramka KLUŚ lub zalewanie IP67).']
      ]
    },
    {
      id: 'lakierowanie',
      slug: 'uslugi.html',
      url: '/konfiguracjesklep/store/uslugi.html#lakierowanie',
      short: 'Lakierowanie IP',
      menuTitle: 'Lakierowanie taśmy (IP54 / IP65)',
      menuDesc: 'Cienka powłoka konformalna PCB — pasuje do wąskich profili.',
      title: 'Lakierowanie taśmy LED (powłoka IP)',
      priceBadge: 'wycena / mb',
      priceShort: 'wycena indyw.',
      priceMain: 'Powłoka ochronna IP54 / IP65',
      priceSub: 'cienka warstwa — wchodzi w każdy profil',
      pricingRule: { firstFree: false, unitPrice: 0, unitLabel: 'mb' },
      photo: '/konfiguracjesklep/assets/cutouts/rm-mono-19.webp',
      alt: 'Lakierowanie ochronne taśmy LED PRESCOT',
      icon: 'shield',
      seoTitle: 'Lakierowanie taśm LED IP54 / IP65 | PRESCOT',
      seoDesc: 'Zabezpieczenie taśmy LED cienką powłoką lakieru konformalnego przed wilgocią i kurzem bez pogrubiania taśmy.',
      headline: 'Lakierowanie ochronne PCB (IP54 / IP65).',
      intro: 'Cienka, przezroczysta powłoka ochronna chroni elektronikę przed wilgocią bez zwiększania szerokości taśmy.',
      scopeNote: 'Powłoka IP54 (1 warstwa) lub IP65 (podwójna). Stawka za metr ustalana indywidualnie wg serii taśmy.',
      benefits: [
        'Taśma zachowuje oryginalną szerokość — mieści się w wąskich profilach',
        'Brak żółknięcia i pełne oddawanie ciepła do profilu aluminiowego',
        'Ochrona padów i rezystorów w kuchni, łazience i witrynach'
      ],
      steps: [
        ['Wybierz stopień ochrony', 'IP54 (wilgoć, kuchnia) lub IP65 (podwójna warstwa, łazienka).'],
        ['Podaj długość i liczbę odcinków', 'W metrach, zgodnie z planowanym montażem.'],
        ['Zapisz do wyceny / zamówienia', 'Dobierzemy stawkę i potwierdzimy termin realizacji.']
      ],
      faq: [
        ['Czym różni się lakierowanie od koszulki silikonowej?', 'Lakierowanie to cienka powłoka na PCB (nie pogrubia taśmy i nie blokuje chłodzenia w profilu). Koszulka silikonowa tworzy pełną osłonę IP65/IP67 z zaślepkami.']
      ]
    },
    {
      id: 'koszulka',
      slug: 'uslugi.html',
      url: '/konfiguracjesklep/store/uslugi.html#koszulka',
      short: 'Koszulka silikonowa',
      menuTitle: 'Koszulka silikonowa PRO (IP65/67)',
      menuDesc: 'Wciągnięcie taśmy w koszulkę + opcjonalne zaślepki silikonowe 10 zł/pkt.',
      title: 'Koszulka silikonowa PRO (IP65 / IP67)',
      priceBadge: 'od 10 zł',
      priceShort: '10 zł / koniec',
      priceMain: 'Wciągnięcie + uszczelnienie końcówek 10 zł / pkt',
      priceSub: 'koszulka 8 / 10 / 12 mm + zaślepki',
      pricingRule: { firstFree: false, unitPrice: 10.00, unitLabel: 'pkt' },
      photo: '/konfiguracjesklep/assets/blog/koszulka-silikon.webp',
      alt: 'Koszulka silikonowa PRO PRESCOT',
      icon: 'tube',
      seoTitle: 'Koszulka silikonowa PRO do taśm LED | PRESCOT',
      seoDesc: 'Wciągnięcie taśmy LED w koszulkę silikonową PRO 8/10/12 mm z hermetycznym uszczelnieniem końcówek i zaślepkami.',
      headline: 'Koszulka silikonowa PRO na wymiar.',
      intro: 'Wciągamy taśmę LED w odporną na UV koszulkę silikonową i hermetyzujemy oba końce zaślepkami na silikon.',
      scopeNote: 'Uszczelnienie końcówek (zaślepki + silikon): 10 zł / koniec (USL-LUT-IP). Koszulka dobierana do szerokości 8 / 10 / 12 mm.',
      benefits: [
        'Pełna osłona przed wodą i parą (łazienki, elewacje, strefy mokre)',
        'Dobór szerokości koszulki PRO: 8 mm, 10 mm lub 12 mm',
        'Hermetyczne zakończenie z wyprowadzeniem przewodu i zaślepką końcową'
      ],
      steps: [
        ['Wybierz wariant koszulki', 'Samo wciągnięcie w koszulkę lub komplet z uszczelnieniem końcówek.'],
        ['Podaj szerokość taśmy i długość odcinka', '8 mm, 10 mm lub 12 mm oraz metraż.'],
        ['Dodaj usługę do koszyka', 'Opis i indeksy usługowe zapiszą się przy zamówieniu.']
      ],
      faq: [
        ['Ile kosztuje uszczelnienie końców koszulki?', 'Uszczelnienie jednego końca (zaślepka + silikon PRO) to 10 zł brutto (USL-LUT-IP), czyli 20 zł dla obu końców odcinka.']
      ]
    }
  ]
};
