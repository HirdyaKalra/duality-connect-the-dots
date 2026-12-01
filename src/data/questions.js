(function (global) {
  'use strict';

  const QUESTIONS = [
    // ==================== EASY (3 options, 20 questions) ====================
    {
      id: 'e1',
      difficulty: 'easy',
      category: 'lifestyle',
      prompt: 'What is my ideal morning drink to start the day?',
      options: ['Hot coffee or espresso', 'Tea or matcha', 'Juice, smoothie, or water']
    },
    {
      id: 'e2',
      difficulty: 'easy',
      category: 'fun',
      prompt: 'If we got a free weekend trip right now, where would I pick?',
      options: ['Cozy mountain cabin', 'Sunny coastal beach', 'Bustling big city']
    },
    {
      id: 'e3',
      difficulty: 'easy',
      category: 'lifestyle',
      prompt: 'How do I usually behave with my phone alarm in the morning?',
      options: ['Up on the very first ring', 'Snooze once or twice', 'Five alarms minimum']
    },
    {
      id: 'e4',
      difficulty: 'easy',
      category: 'fun',
      prompt: 'Which movie night snack is non-negotiable for me?',
      options: ['Buttered popcorn', 'Sweet candy or chocolate', 'Chips & savory snacks']
    },
    {
      id: 'e5',
      difficulty: 'easy',
      category: 'lifestyle',
      prompt: 'Which season brings out the happiest version of me?',
      options: ['Crisp Autumn', 'Warm Summer', 'Blooming Spring or Cozy Winter']
    },
    {
      id: 'e6',
      difficulty: 'easy',
      category: 'fun',
      prompt: 'If I could adopt any magical pet, which would I choose?',
      options: ['A pocket-sized dragon', 'A talking owl', 'A glowing fox']
    },
    {
      id: 'e7',
      difficulty: 'easy',
      category: 'lifestyle',
      prompt: 'How do I prefer to spend a rainy Sunday afternoon?',
      options: ['Reading or gaming indoors', 'Cooking or baking something warm', 'Watching a comfort show marathon']
    },
    {
      id: 'e8',
      difficulty: 'easy',
      category: 'fun',
      prompt: 'When we listen to music in the car, what role do I take?',
      options: ['Passionate DJ & singer', 'Calm passenger vibing', 'Podcast or audiobook fan']
    },
    {
      id: 'e9',
      difficulty: 'easy',
      category: 'lifestyle',
      prompt: 'Which flavor profile wins my heart every time?',
      options: ['Sweet & chocolatey', 'Spicy & bold', 'Salty & crunchy']
    },
    {
      id: 'e10',
      difficulty: 'easy',
      category: 'fun',
      prompt: 'Which superpower would I pick just for everyday convenience?',
      options: ['Teleportation', 'Stopping time for extra sleep', 'Speaking every language']
    },
    {
      id: 'e11',
      difficulty: 'easy',
      category: 'lifestyle',
      prompt: 'What is my natural energy peak during the day?',
      options: ['Early bird morning', 'Steady afternoon', 'Night owl after dark']
    },
    {
      id: 'e12',
      difficulty: 'easy',
      category: 'fun',
      prompt: 'At an amusement park, where do you find me first?',
      options: ['Biggest roller coaster', 'Arcade & carnival games', 'Food stand & scenic ride']
    },
    {
      id: 'e13',
      difficulty: 'easy',
      category: 'deep',
      prompt: 'Which small gesture from someone makes my whole day better?',
      options: ['A thoughtful handwritten note', 'Surprise favorite treat', 'Undivided listening time']
    },
    {
      id: 'e14',
      difficulty: 'easy',
      category: 'lifestyle',
      prompt: 'How tidy is my workspace or desk right now?',
      options: ['Minimalist & spotless', 'Organized chaos', 'A creative hurricane']
    },
    {
      id: 'e15',
      difficulty: 'easy',
      category: 'fun',
      prompt: 'If I opened a tiny cozy shop, what would it sell?',
      options: ['Books & coffee', 'Plants & ceramics', 'Pastries & desserts']
    },
    {
      id: 'e16',
      difficulty: 'easy',
      category: 'deep',
      prompt: 'When I am stressed, what helps me reset fastest?',
      options: ['Going for a quiet walk', 'Venting it out together', 'Distracting myself with a hobby']
    },
    {
      id: 'e17',
      difficulty: 'easy',
      category: 'lifestyle',
      prompt: 'How do I eat a bowl of fries or nachos?',
      options: ['Dip each one carefully', 'Drizzle sauce all over', 'Plain or light salt only']
    },
    {
      id: 'e18',
      difficulty: 'easy',
      category: 'fun',
      prompt: 'Which view would I wake up to if I could pick anywhere?',
      options: ['Ocean waves from a balcony', 'Misty pine forest', 'Twinkling city skyline']
    },
    {
      id: 'e19',
      difficulty: 'easy',
      category: 'deep',
      prompt: 'What kind of compliment sticks with me longest?',
      options: ['Praising my kindness or warmth', 'Noticing my hard work & effort', 'Loving my humor or creativity']
    },
    {
      id: 'e20',
      difficulty: 'easy',
      category: 'lifestyle',
      prompt: 'In a board game night, what is my true playstyle?',
      options: ['Quiet strategist', 'Chaotic wild card', 'Just here for snacks & laughs']
    },

    // ==================== MEDIUM (4 options, 20 questions) ====================
    {
      id: 'm1',
      difficulty: 'medium',
      category: 'lifestyle',
      prompt: 'When packing for a 4-day trip, when do I actually pack?',
      options: ['A full week ahead with a checklist', 'The evening before', 'Morning of departure', 'I forget one essential every time']
    },
    {
      id: 'm2',
      difficulty: 'medium',
      category: 'fun',
      prompt: 'If we entered a talent show together, what would I volunteer us for?',
      options: ['Acoustic duet or karaoke', 'Comedy sketch or improv', 'Cooking or speed-craft challenge', 'Audience judges—no stage for me']
    },
    {
      id: 'm3',
      difficulty: 'medium',
      category: 'deep',
      prompt: 'Which quality in a partner or best friend do I admire most?',
      options: ['Unshakable loyalty', 'Playful sense of humor', 'Calmness under pressure', 'Deep curiosity about the world']
    },
    {
      id: 'm4',
      difficulty: 'medium',
      category: 'lifestyle',
      prompt: 'How do I handle picking a restaurant when everyone is hungry?',
      options: ['Already have three pinned spots', 'Narrow it down to two choices', 'Wait to hear everyone else first', 'Vote for our reliable favorite']
    },
    {
      id: 'm5',
      difficulty: 'medium',
      category: 'fun',
      prompt: 'Which creative skill do I secretly wish I mastered overnight?',
      options: ['Playing piano or guitar', 'Oil painting or illustration', 'Speaking three languages fluently', 'Gourmet pastry chef skills']
    },
    {
      id: 'm6',
      difficulty: 'medium',
      category: 'deep',
      prompt: 'After a tough day, what do I want from you before advice?',
      options: ['Just listen without fixing it', 'A long hug and quiet company', 'Make me laugh to break the mood', 'Help me brainstorm a solution']
    },
    {
      id: 'm7',
      difficulty: 'medium',
      category: 'lifestyle',
      prompt: 'What is my most reliable impulse purchase?',
      options: ['Books, notebooks, or stationery', 'Specialty drinks or snacks', 'Cozy clothes or socks', 'Tech gadgets or home decor']
    },
    {
      id: 'm8',
      difficulty: 'medium',
      category: 'fun',
      prompt: 'If I lived inside a movie genre for a month, which would it be?',
      options: ['Whimsical Studio Ghibli adventure', 'Clever heist or mystery', 'Cozy rom-com in autumn', 'Space exploration sci-fi']
    },
    {
      id: 'm9',
      difficulty: 'medium',
      category: 'deep',
      prompt: 'Which milestone or memory makes me feel most alive?',
      options: ['Traveling somewhere totally unfamiliar', 'Late-night heartfelt conversations', 'Finishing a project I built myself', 'Celebrating big moments with loved ones']
    },
    {
      id: 'm10',
      difficulty: 'medium',
      category: 'lifestyle',
      prompt: 'How many browser tabs or open apps do I usually have running?',
      options: ['1 to 3 — super clean', 'Around 10 — controlled', '25+ — do not close anything!', 'I restart weekly to purge them']
    },
    {
      id: 'm11',
      difficulty: 'medium',
      category: 'fun',
      prompt: 'What kind of surprise would genuinely delight me most?',
      options: ['A planned mystery day out', 'Tickets to a concert or show', 'A homemade dinner by candlelight', 'A spontaneous road trip']
    },
    {
      id: 'm12',
      difficulty: 'medium',
      category: 'deep',
      prompt: 'When making a major life choice, what guides me first?',
      options: ['Gut instinct and emotion', 'Pros/cons spreadsheet logic', 'Advice from people I trust', 'Long-term stability and safety']
    },
    {
      id: 'm13',
      difficulty: 'medium',
      category: 'lifestyle',
      prompt: 'At a museum or gallery, how do I move through the exhibits?',
      options: ['Read every single plaque carefully', 'Drift toward whatever catches my eye', 'Snap photos and sketch ideas', 'Head straight to the gift shop or cafe']
    },
    {
      id: 'm14',
      difficulty: 'medium',
      category: 'fun',
      prompt: 'Which tiny inconvenience annoys me way more than it should?',
      options: ['Slow Wi-Fi or buffering', 'Loud chewing or tapping', 'Getting stuck behind slow walkers', 'Cold food that should be hot']
    },
    {
      id: 'm15',
      difficulty: 'medium',
      category: 'deep',
      prompt: 'How do I naturally show care when words feel hard?',
      options: ['Doing practical errands or favors', 'Sending memes, songs, or links', 'Making sure they have eaten and rested', 'Being physically present nearby']
    },
    {
      id: 'm16',
      difficulty: 'medium',
      category: 'lifestyle',
      prompt: 'What is my favorite kind of weather for a walk?',
      options: ['Golden hour just before sunset', 'Cool foggy morning', 'Warm breeze after summer rain', 'Crisp starry night']
    },
    {
      id: 'm17',
      difficulty: 'medium',
      category: 'fun',
      prompt: 'If I could time-travel for one afternoon as an observer, where would I go?',
      options: ['Ancient library or wonder of the world', 'A legendary music festival in the past', '100 years into the future', 'My own childhood neighborhood']
    },
    {
      id: 'm18',
      difficulty: 'medium',
      category: 'deep',
      prompt: 'What helps me trust someone completely?',
      options: ['Consistency between words and actions', 'Being honest even when it is awkward', 'Remembering tiny details I mentioned', 'Never judging my weirdest side']
    },
    {
      id: 'm19',
      difficulty: 'medium',
      category: 'lifestyle',
      prompt: 'How do I feel about celebrating my own birthday?',
      options: ['Love a big lively gathering', 'Prefer an intimate dinner for two or few', 'Low-key treat-myself day', 'Rather skip the spotlight altogether']
    },
    {
      id: 'm20',
      difficulty: 'medium',
      category: 'fun',
      prompt: 'Which midnight kitchen raid sounds most accurate for me?',
      options: ['Cereal straight from the box', 'Toast, cheese, or quick quesadilla', 'Ice cream or leftover dessert', 'Herbal tea and nothing else']
    },

    // ==================== HARD (5 options, 20 questions) ====================
    {
      id: 'h1',
      difficulty: 'hard',
      category: 'deep',
      prompt: 'Which fear or vulnerability am I quietest about?',
      options: [
        'Letting down people who count on me',
        'Outgrowing a chapter I still love',
        'Wasting time on the wrong priorities',
        'Being misunderstood when I mean well',
        'Never feeling fully settled'
      ]
    },
    {
      id: 'h2',
      difficulty: 'hard',
      category: 'deep',
      prompt: 'If we built a dream home from scratch, what room gets my biggest budget?',
      options: [
        'Sunlit kitchen & dining space',
        'Wrap-around porch or garden',
        'Library, studio, or creative loft',
        'Cozy sunken living room with fireplace',
        'Rooftop stargazing deck'
      ]
    },
    {
      id: 'h3',
      difficulty: 'hard',
      category: 'lifestyle',
      prompt: 'When two plans clash on a busy week, how do I silently decide?',
      options: [
        'Honor whichever commitment came first',
        'Pick whichever restores my energy most',
        'Choose the one with the person who needs me',
        'Reschedule both and take a breather',
        'Try to squeeze both in anyway'
      ]
    },
    {
      id: 'h4',
      difficulty: 'hard',
      category: 'fun',
      prompt: 'Which childhood habit or daydream still secretly lives inside me?',
      options: [
        'Building cozy forts or hideouts',
        'Collecting shiny rocks, shells, or trinkets',
        'Inventing imaginary worlds or stories',
        'Wanting to explore caves, ships, or space',
        'Pretending life is a soundtracked movie'
      ]
    },
    {
      id: 'h5',
      difficulty: 'hard',
      category: 'deep',
      prompt: 'What do I think makes two very different people click long-term?',
      options: [
        'Shared humor during chaotic moments',
        'Aligned core values about kindness & growth',
        'Giving each other room to breathe and evolve',
        'Curiosity to keep learning each other',
        'Showing up reliably on ordinary Tuesdays'
      ]
    },
    {
      id: 'h6',
      difficulty: 'hard',
      category: 'lifestyle',
      prompt: 'If I received a surprise sabbatical year with all bills paid, month 1 goes to:',
      options: [
        'Slow travel in one foreign country',
        'Deeply learning an art or craft',
        'Complete rest, reading, and health reset',
        'Building a passion project from zero',
        'Spending unhurried time with family & friends'
      ]
    },
    {
      id: 'h7',
      difficulty: 'hard',
      category: 'deep',
      prompt: 'When we disagree about something meaningful, what matters most to me?',
      options: [
        'Feeling heard before reaching a compromise',
        'Keeping our tone gentle and respectful',
        'Taking 20 minutes to cool down first',
        'Remembering we are on the same team',
        'Not sweeping it under the rug'
      ]
    },
    {
      id: 'h8',
      difficulty: 'hard',
      category: 'fun',
      prompt: 'If a documentary crew followed me for a week, what would surprise viewers?',
      options: [
        'How much I talk to myself or pets',
        'My hyper-specific niche obsessions',
        'How calm I look vs how fast my mind races',
        'My wildly inconsistent sleep & snack schedule',
        'How sentimental I am about tiny keepsakes'
      ]
    },
    {
      id: 'h9',
      difficulty: 'hard',
      category: 'deep',
      prompt: 'Which compliment would make me pause and feel truly seen?',
      options: [
        '"You make rooms feel safer just by being there"',
        '"Your mind connects dots nobody else notices"',
        '"You stay genuine no matter who is watching"',
        '"You turn ordinary moments into memories"',
        '"You are braver than you give yourself credit for"'
      ]
    },
    {
      id: 'h10',
      difficulty: 'hard',
      category: 'lifestyle',
      prompt: 'How has my taste changed most over the last five years?',
      options: [
        'I value peace and simplicity way more',
        'I am bolder about trying unfamiliar things',
        'I care less about impressing strangers',
        'I protect my sleep and boundaries fiercely',
        'I appreciate nostalgia and roots more'
      ]
    },
    {
      id: 'h11',
      difficulty: 'hard',
      category: 'fun',
      prompt: 'If I could keep only ONE sensory memory crystal-clear forever, which is it?',
      options: [
        'Sound of rain or ocean waves at night',
        'Smell of fresh bread, coffee, or rain on asphalt',
        'Laughter of someone I love from the next room',
        'Warmth of sunlight on a late summer afternoon',
        'First crisp breath of autumn air'
      ]
    },
    {
      id: 'h12',
      difficulty: 'hard',
      category: 'deep',
      prompt: 'What is my honest relationship with asking for help?',
      options: [
        'I try ten times myself before finally asking',
        'Easy for small things, tough for emotional ones',
        'I ask freely if I trust the person completely',
        'I offer help instantly yet deflect receiving it',
        'I prefer trading favors so it feels balanced'
      ]
    },
    {
      id: 'h13',
      difficulty: 'hard',
      category: 'lifestyle',
      prompt: 'Which daily ritual anchors me when life gets hectic?',
      options: [
        'First quiet 15 minutes with a warm drink',
        'A playlist or podcast while moving around',
        'Writing lists or journaling my thoughts',
        'Cooking a real meal from scratch',
        'Stepping outside to look at the sky'
      ]
    },
    {
      id: 'h14',
      difficulty: 'hard',
      category: 'deep',
      prompt: 'What kind of legacy or impression do I hope to leave with people?',
      options: [
        'That I made people feel valued and listened to',
        'That I brought light and laughter into heavy days',
        'That I stayed curious and kept creating things',
        'That I was fiercely dependable in hard times',
        'That I encouraged others to bet on themselves'
      ]
    },
    {
      id: 'h15',
      difficulty: 'hard',
      category: 'fun',
      prompt: 'At a cozy bookstore with unlimited budget, which aisle hooks me first?',
      options: [
        'Sci-fi, fantasy, or myth',
        'Art, design, or photography monographs',
        'Psychology, philosophy, or essays',
        'Cookbooks, travel guides, or maps',
        'Mystery thrillers or graphic novels'
      ]
    },
    {
      id: 'h16',
      difficulty: 'hard',
      category: 'deep',
      prompt: 'Which tiny habit of someone else instantly wins my respect?',
      options: [
        'Being kind to service staff and strangers',
        'Admitting "I was wrong" cleanly without ego',
        'Following through on tiny promises',
        'Putting their phone face-down during a chat',
        'Celebrating others’ wins without comparison'
      ]
    },
    {
      id: 'h17',
      difficulty: 'hard',
      category: 'lifestyle',
      prompt: 'When I look at an old photo of myself, what do I usually think first?',
      options: [
        '"I wish I worried less back then"',
        '"Look how much I have grown since that day"',
        '"I miss how carefree that moment felt"',
        '"What was I thinking with that outfit?!"',
        '"I remember the exact feeling behind that smile"'
      ]
    },
    {
      id: 'h18',
      difficulty: 'hard',
      category: 'fun',
      prompt: 'If we co-authored a tiny café menu together, my signature item would be:',
      options: [
        'Spiced honey lavender latte',
        'Warm brown-butter salted cookie',
        'Midnight dark-chocolate espresso tart',
        'Sparkling yuzu-mint cooler',
        'Toasted sourdough & herbed melt'
      ]
    },
    {
      id: 'h19',
      difficulty: 'hard',
      category: 'deep',
      prompt: 'What does a "perfect ordinary day" five years from now look like to me?',
      options: [
        'Slow morning, meaningful work, sunset walk together',
        'Busy creative studio, lively dinner with friends',
        'Quiet countryside pace, garden, and zero rush',
        'City energy, culture, and spontaneous late nights',
        'Flexible nomadic rhythm exploring new places'
      ]
    },
    {
      id: 'h20',
      difficulty: 'hard',
      category: 'deep',
      prompt: 'Right now, which feeling describes what I value most between us?',
      options: [
        'Ease — being completely myself without armor',
        'Spark — still surprising and teasing each other',
        'Teamwork — tackling life side by side',
        'Trust — knowing we always have each other’s back',
        'Wonder — always discovering new sides of each other'
      ]
    }
  ];

  global.Duality = global.Duality || {};
  global.Duality.QUESTIONS = QUESTIONS;
})(window);
