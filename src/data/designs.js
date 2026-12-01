(function (global) {
  'use strict';

  const DESIGNS = [
    {
      id: 'fox',
      name: 'Origami Fox',
      theme: 'Woodland Spirit',
      subtitle: 'Clever, warm-hearted, and bright-eyed in the midnight woods.',
      closeLoop: true,
      dotsByDifficulty: {
        easy: [
          [200, 108], [242, 114], [310, 56], [305, 205],
          [200, 315], [95, 205], [90, 56], [158, 114]
        ],
        medium: [
          [200, 108], [242, 114], [310, 56], [296, 145],
          [322, 205], [270, 268], [200, 315], [130, 268],
          [78, 205], [104, 145], [90, 56], [158, 114]
        ],
        hard: [
          [200, 104], [238, 112], [278, 82], [314, 52],
          [304, 128], [328, 185], [308, 224], [264, 272],
          [200, 320], [136, 272], [92, 224], [72, 185],
          [96, 128], [86, 52], [122, 82], [162, 112]
        ]
      },
      revealMarkup: `
        <defs>
          <radialGradient id="fox-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#fb923c" stop-opacity="0.34" />
            <stop offset="100%" stop-color="#fb923c" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="fox-fur" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fb923c" />
            <stop offset="55%" stop-color="#ea580c" />
            <stop offset="100%" stop-color="#c2410c" />
          </linearGradient>
          <linearGradient id="fox-cheek" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fff7ed" />
            <stop offset="100%" stop-color="#fed7aa" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="200" r="165" fill="url(#fox-aura)" />
        <!-- Left & Right Ears -->
        <polygon points="90,56 158,114 104,145" fill="#9a3412" />
        <polygon points="310,56 242,114 296,145" fill="#9a3412" />
        <polygon points="100,74 144,114 114,134" fill="#fdba74" opacity="0.7" />
        <polygon points="300,74 256,114 286,134" fill="#fdba74" opacity="0.7" />
        <!-- Main Head Facets -->
        <polygon points="200,104 242,114 296,145 322,205 270,268 200,315 130,268 78,205 104,145 158,114" fill="url(#fox-fur)" />
        <!-- Origami Shading -->
        <polygon points="200,104 242,114 200,248 158,114" fill="#f97316" opacity="0.65" />
        <!-- White Cheeks -->
        <polygon points="78,205 148,215 200,275 200,315 130,268" fill="url(#fox-cheek)" />
        <polygon points="322,205 252,215 200,275 200,315 270,268" fill="url(#fox-cheek)" />
        <!-- Eyes -->
        <ellipse cx="152" cy="186" rx="10" ry="12" fill="#0f172a" />
        <ellipse cx="248" cy="186" rx="10" ry="12" fill="#0f172a" />
        <circle cx="155" cy="182" r="3.5" fill="#ffffff" />
        <circle cx="251" cy="182" r="3.5" fill="#ffffff" />
        <!-- Nose -->
        <polygon points="184,255 216,255 200,276" fill="#0f172a" />
        <ellipse cx="200" cy="259" rx="5" ry="2" fill="#475569" />
      `
    },

    {
      id: 'hearts',
      name: 'Duality Heart',
      theme: 'Two Halves, One Glow',
      subtitle: 'Two distinct colors meeting along one luminous golden bridge.',
      closeLoop: true,
      dotsByDifficulty: {
        easy: [
          [200, 122], [265, 74], [328, 138], [285, 232],
          [200, 326], [115, 232], [72, 138], [135, 74]
        ],
        medium: [
          [200, 125], [242, 82], [296, 84], [334, 138],
          [306, 212], [255, 272], [200, 328], [145, 272],
          [94, 212], [66, 138], [104, 84], [158, 82]
        ],
        hard: [
          [200, 128], [228, 92], [272, 74], [318, 98],
          [336, 148], [314, 204], [276, 252], [238, 292],
          [200, 332], [162, 292], [124, 252], [86, 204],
          [64, 148], [82, 98], [128, 74], [172, 92]
        ]
      },
      revealMarkup: `
        <defs>
          <radialGradient id="hearts-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#f472b6" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="hearts-left" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ff6b6b" />
            <stop offset="100%" stop-color="#e11d48" />
          </linearGradient>
          <linearGradient id="hearts-right" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38bdf8" />
            <stop offset="100%" stop-color="#6366f1" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="200" r="165" fill="url(#hearts-aura)" />
        <!-- Left Half (P1 Coral) -->
        <path d="M200,126 C175,80 120,68 86,98 C56,125 60,175 94,218 C126,258 170,298 200,328 Z" fill="url(#hearts-left)" />
        <!-- Right Half (P2 Cyan-Indigo) -->
        <path d="M200,126 C225,80 280,68 314,98 C344,125 340,175 306,218 C274,258 230,298 200,328 Z" fill="url(#hearts-right)" />
        <!-- Facet Highlights -->
        <polygon points="200,126 135,84 95,142 200,210" fill="#ffffff" opacity="0.14" />
        <polygon points="200,126 265,84 305,142 200,210" fill="#ffffff" opacity="0.14" />
        <!-- Golden Seam & Core Star -->
        <line x1="200" y1="126" x2="200" y2="328" stroke="#fde68a" stroke-width="3" stroke-linecap="round" opacity="0.85" />
        <circle cx="200" cy="206" r="12" fill="#fbbf24" />
        <circle cx="200" cy="206" r="22" fill="#fbbf24" opacity="0.25" />
      `
    },

    {
      id: 'sailboat',
      name: 'Midnight Sailboat',
      theme: 'Ocean Voyage',
      subtitle: 'Two sails catching the same steady breeze across calm water.',
      closeLoop: true,
      dotsByDifficulty: {
        easy: [
          [200, 65], [300, 245], [200, 245], [200, 268],
          [318, 268], [282, 325], [125, 325], [85, 268]
        ],
        medium: [
          [200, 65], [238, 78], [200, 94], [258, 160],
          [300, 245], [200, 245], [200, 268], [318, 268],
          [282, 325], [125, 325], [85, 268], [142, 168]
        ],
        hard: [
          [200, 62], [242, 76], [200, 92], [244, 134],
          [282, 188], [304, 245], [200, 245], [200, 268],
          [318, 268], [302, 298], [282, 326], [200, 326],
          [124, 326], [85, 268], [122, 198], [162, 128]
        ]
      },
      revealMarkup: `
        <defs>
          <radialGradient id="sail-aura" cx="50%" cy="46%" r="50%">
            <stop offset="0%" stop-color="#38bdf8" stop-opacity="0.3" />
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="sail-main" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#fef3c7" />
            <stop offset="100%" stop-color="#fbbf24" />
          </linearGradient>
          <linearGradient id="sail-jib" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#bae6fd" />
            <stop offset="100%" stop-color="#38bdf8" />
          </linearGradient>
          <linearGradient id="sail-hull" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#ff6b6b" />
            <stop offset="100%" stop-color="#be123c" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="195" r="165" fill="url(#sail-aura)" />
        <!-- Moon behind sail -->
        <circle cx="295" cy="108" r="28" fill="#fde68a" opacity="0.22" />
        <circle cx="295" cy="108" r="20" fill="#fef08a" opacity="0.85" />
        <!-- Main Sail & Jib Sail -->
        <path d="M200,72 Q265,155 300,245 L200,245 Z" fill="url(#sail-main)" />
        <path d="M194,88 L194,245 L95,256 Q135,168 194,88 Z" fill="url(#sail-jib)" opacity="0.92" />
        <!-- Pennant Flag & Mast -->
        <polygon points="200,62 238,76 200,90" fill="#ff6b6b" />
        <line x1="200" y1="62" x2="200" y2="268" stroke="#e2e8f0" stroke-width="5" stroke-linecap="round" />
        <!-- Hull -->
        <polygon points="85,268 318,268 282,325 125,325" fill="url(#sail-hull)" />
        <line x1="100" y1="286" x2="305" y2="286" stroke="#fecdd3" stroke-width="3" opacity="0.65" />
        <!-- Water Ripples -->
        <path d="M62,332 Q130,318 200,332 T338,332" fill="none" stroke="#38bdf8" stroke-width="4" stroke-linecap="round" opacity="0.8" />
        <path d="M90,350 Q145,340 200,350 T310,350" fill="none" stroke="#7dd3fc" stroke-width="2.5" stroke-linecap="round" opacity="0.55" />
      `
    },

    {
      id: 'butterfly',
      name: 'Cosmic Butterfly',
      theme: 'Mirrored Wings',
      subtitle: 'Balanced in symmetry—warm embers on one wing, starlight on the other.',
      closeLoop: true,
      dotsByDifficulty: {
        easy: [
          [200, 145], [295, 75], [325, 175], [270, 305],
          [200, 260], [130, 305], [75, 175], [105, 75]
        ],
        medium: [
          [200, 145], [250, 88], [322, 82], [305, 185],
          [318, 258], [255, 312], [200, 262], [145, 312],
          [82, 258], [95, 185], [78, 82], [150, 88]
        ],
        hard: [
          [200, 140], [228, 72], [258, 95], [326, 80],
          [334, 145], [296, 188], [324, 248], [264, 315],
          [200, 268], [136, 315], [76, 248], [104, 188],
          [66, 145], [74, 80], [142, 95], [172, 72]
        ]
      },
      revealMarkup: `
        <defs>
          <radialGradient id="bfly-aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" stop-color="#a855f7" stop-opacity="0.32" />
            <stop offset="100%" stop-color="#a855f7" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="bfly-left" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#ff6b6b" />
            <stop offset="100%" stop-color="#f59e0b" />
          </linearGradient>
          <linearGradient id="bfly-right" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stop-color="#38bdf8" />
            <stop offset="100%" stop-color="#818cf8" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="195" r="165" fill="url(#bfly-aura)" />
        <!-- Left Wings -->
        <path d="M196,160 C155,75 88,65 72,96 C58,125 75,180 120,192 C80,210 74,258 106,294 C136,326 184,300 196,245 Z" fill="url(#bfly-left)" />
        <!-- Right Wings -->
        <path d="M204,160 C245,75 312,65 328,96 C342,125 325,180 280,192 C320,210 326,258 294,294 C264,326 216,300 204,245 Z" fill="url(#bfly-right)" />
        <!-- Wing Spots -->
        <circle cx="122" cy="136" r="18" fill="#fff7ed" opacity="0.35" />
        <circle cx="278" cy="136" r="18" fill="#e0f2fe" opacity="0.35" />
        <circle cx="136" cy="252" r="11" fill="#fde68a" opacity="0.55" />
        <circle cx="264" cy="252" r="11" fill="#fde68a" opacity="0.55" />
        <!-- Antennae & Body -->
        <path d="M196,136 Q182,92 170,74" fill="none" stroke="#fde68a" stroke-width="3" stroke-linecap="round" />
        <path d="M204,136 Q218,92 230,74" fill="none" stroke="#fde68a" stroke-width="3" stroke-linecap="round" />
        <circle cx="170" cy="74" r="4" fill="#fbbf24" />
        <circle cx="230" cy="74" r="4" fill="#fbbf24" />
        <rect x="193" y="136" width="14" height="134" rx="7" fill="#1e293b" stroke="#fbbf24" stroke-width="2" />
      `
    },

    {
      id: 'rocket',
      name: 'Starbound Rocket',
      theme: 'Cosmos Explorer',
      subtitle: 'Built for two—ready to launch past every orbit together.',
      closeLoop: true,
      dotsByDifficulty: {
        easy: [
          [200, 55], [248, 145], [255, 245], [295, 305],
          [200, 275], [105, 305], [145, 245], [152, 145]
        ],
        medium: [
          [200, 52], [235, 105], [252, 175], [252, 232],
          [298, 295], [242, 282], [200, 338], [158, 282],
          [102, 295], [148, 232], [148, 175], [165, 105]
        ],
        hard: [
          [200, 48], [232, 92], [250, 148], [252, 215],
          [298, 272], [286, 305], [236, 278], [222, 322],
          [200, 355], [178, 322], [164, 278], [114, 305],
          [102, 272], [148, 215], [150, 148], [168, 92]
        ]
      },
      revealMarkup: `
        <defs>
          <radialGradient id="rkt-aura" cx="50%" cy="48%" r="50%">
            <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.28" />
            <stop offset="100%" stop-color="#38bdf8" stop-opacity="0" />
          </radialGradient>
          <linearGradient id="rkt-body" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stop-color="#f8fafc" />
            <stop offset="55%" stop-color="#e2e8f0" />
            <stop offset="100%" stop-color="#94a3b8" />
          </linearGradient>
          <linearGradient id="rkt-flame" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stop-color="#fef08a" />
            <stop offset="55%" stop-color="#f97316" />
            <stop offset="100%" stop-color="#ef4444" />
          </linearGradient>
        </defs>
        <circle cx="200" cy="200" r="165" fill="url(#rkt-aura)" />
        <!-- Thruster Flame -->
        <polygon points="168,278 232,278 220,322 200,355 180,322" fill="url(#rkt-flame)" />
        <polygon points="184,278 216,278 200,326" fill="#fef9c3" />
        <!-- Left & Right Fins -->
        <polygon points="150,218 102,272 114,305 162,278" fill="#ff6b6b" />
        <polygon points="250,218 298,272 286,305 238,278" fill="#ff6b6b" />
        <!-- Fuselage -->
        <path d="M200,50 C242,95 256,158 250,278 L150,278 C144,158 158,95 200,50 Z" fill="url(#rkt-body)" />
        <!-- Nose Cone -->
        <path d="M200,50 C222,74 236,102 242,126 L158,126 C164,102 178,74 200,50 Z" fill="#ff6b6b" />
        <!-- Porthole Window -->
        <circle cx="200" cy="182" r="30" fill="#1e293b" stroke="#cbd5e1" stroke-width="5" />
        <circle cx="200" cy="182" r="21" fill="#38bdf8" />
        <circle cx="192" cy="174" r="6" fill="#e0f2fe" opacity="0.8" />
        <!-- Nozzle -->
        <rect x="166" y="274" width="68" height="10" rx="4" fill="#334155" />
      `
    },

    {
      id: 'lantern',
      name: 'Starlight Lantern',
      theme: 'Warm Night Glow',
      subtitle: 'A quiet paper lantern carrying wishes into the evening sky.',
      closeLoop: true,
      dotsByDifficulty: {
        easy: [
          [200, 58], [255, 100], [285, 185], [250, 285],
          [200, 338], [150, 285], [115, 185], [145, 100]
        ],
        medium: [
          [200, 54], [250, 92], [292, 148], [292, 222],
          [248, 282], [215, 310], [200, 348], [185, 310],
          [152, 282], [108, 222], [108, 148], [150, 92]
        ],
        hard: [
          [200, 50], [235, 78], [268, 105], [296, 152],
          [298, 212], [265, 265], [232, 290], [216, 325],
          [200, 354], [184, 325], [168, 290], [135, 265],
          [102, 212], [104, 152], [132, 105], [165, 78]
        ]
      },
      revealMarkup: `
        <defs>
          <radialGradient id="lnt-aura" cx="50%" cy="48%" r="50%">
            <stop offset="0%" stop-color="#fbbf24" stop-opacity="0.42" />
            <stop offset="65%" stop-color="#f97316" stop-opacity="0.12" />
            <stop offset="100%" stop-color="#f97316" stop-opacity="0" />
          </radialGradient>
          <radialGradient id="lnt-glow" cx="50%" cy="50%" r="55%">
            <stop offset="0%" stop-color="#fef9c3" />
            <stop offset="55%" stop-color="#fbbf24" />
            <stop offset="100%" stop-color="#ea580c" />
          </radialGradient>
        </defs>
        <circle cx="200" cy="190" r="168" fill="url(#lnt-aura)" />
        <!-- Top Ring -->
        <circle cx="200" cy="58" r="10" fill="none" stroke="#fbbf24" stroke-width="4" />
        <!-- Lantern Body -->
        <ellipse cx="200" cy="188" rx="96" ry="96" fill="url(#lnt-glow)" />
        <!-- Ribs -->
        <ellipse cx="200" cy="188" rx="58" ry="94" fill="none" stroke="#9a3412" stroke-width="3" opacity="0.5" />
        <line x1="200" y1="92" x2="200" y2="284" stroke="#9a3412" stroke-width="3" opacity="0.45" />
        <path d="M112,155 Q200,172 288,155" fill="none" stroke="#9a3412" stroke-width="2.5" opacity="0.45" />
        <path d="M112,222 Q200,238 288,222" fill="none" stroke="#9a3412" stroke-width="2.5" opacity="0.45" />
        <!-- Caps -->
        <rect x="148" y="84" width="104" height="18" rx="6" fill="#1e293b" stroke="#fbbf24" stroke-width="2" />
        <rect x="156" y="274" width="88" height="18" rx="6" fill="#1e293b" stroke="#fbbf24" stroke-width="2" />
        <!-- Tassel -->
        <polygon points="188,292 212,292 200,352" fill="#ff6b6b" />
        <circle cx="200" cy="298" r="7" fill="#fbbf24" />
      `
    }
  ];

  global.Duality = global.Duality || {};
  global.Duality.DESIGNS = DESIGNS;
})(window);
