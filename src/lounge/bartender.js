// A local dialogue tree. Typed questions and suggested replies go through the same scenes.
export const scenes = {
  hello: {
    lines: [
      'I’m Taqi, a software developer in St. John’s. My résumé needed more room. So I built a bar.',
      'Back already? I’ll take that as a second interview.',
    ],
    next: ['about', 'work', 'bots', 'hire'],
  },
  farewell: {
    label: 'You roasted your boss?',
    lines: [
      'I called it a thank-you speech. My manager called it a roast. We both laughed.',
      'I had a whole year of material and they handed me a microphone. That’s on them.',
    ],
    next: ['work', 'roast'],
  },
  bots: {
    label: 'What do your bots do?',
    lines: ['My Marketplace and eBay bots generated CA$30,000+ and CA$10,000 in revenue, respectively. This bar has made $0.'],
    tab: 'Projects', next: ['projects', 'work'],
  },
  work: {
    label: 'A year at CoLab?',
    lines: [
      'I spent 2026 helping engineers start design reviews right inside Creo. I built one installer for five versions.',
      'I also cut a Linux build kit from 2.4 GB to 1.1 GB. I’ve never had that much success cleaning out my own Downloads folder.',
    ],
    tab: 'Experience', next: ['farewell', 'diet'],
  },
  diet: {
    label: 'What happened to the other 1.3 GB?',
    lines: ['I cut a Linux build kit from 2.4 GB to 1.1 GB. My Downloads folder is still a disaster.'],
    tab: 'Experience', next: ['cancel', 'plane'],
  },
  cancel: {
    label: 'Hardest button you ever built?',
    lines: ['Cancel. Ever notice how an upload gets fast the second you try to stop it?'],
    tab: 'Experience', next: ['diet', 'plane', 'projects'],
  },
  plane: {
    label: 'And before CoLab?',
    lines: ['At Harvey Catering I tracked airline meals with QR codes. Some of those sandwiches travelled more than me.'],
    tab: 'Experience', next: ['projects', 'about', 'hire'],
  },
  projects: {
    label: 'Two hackathons in one week?',
    lines: ['My teams won Amazon Robotics and took second at NL Eats in the same week. I slept the next one.'],
    tab: 'Projects', next: ['produce', 'robotics', 'gallery'],
  },
  produce: {
    label: 'What’s ProducePerfect?',
    lines: ['We helped farmers sell odd-looking produce. A crooked carrot still makes good soup.'],
    photo: 2, next: ['robotics', 'community', 'roast'],
  },
  robotics: {
    label: 'Where’s my package?',
    lines: ['We found the shortest route between simulated warehouses. Your real package? Check behind the flowerpot.'],
    photo: 1, next: ['produce', 'work', 'roast'],
  },
  about: {
    label: 'Outside work?',
    lines: ['I study computer science and business at Memorial. I collect stamps and love cars. Stamps are easier to park.'],
    tab: 'About', next: ['sports', 'skills', 'drink'],
  },
  sports: {
    label: 'Do you play sports?',
    lines: ['TLC Memorial softball and the CoLab footy tournament. Very different rules about using your hands.'],
    tab: 'Community', next: ['community', 'roast'],
  },
  skills: {
    label: 'What languages do you speak?',
    lines: [
      'Bengali, English, Hindi, Urdu and some Arabic. At work it’s C++, Java and Go.',
      'I also use Flutter and Dart for mobile apps, Python for routing and data, and React and Three.js for the very normal résumé you’re standing in.',
    ],
    tab: 'About', next: ['skills', 'work', 'projects'],
  },
  community: {
    label: 'What’s an ugly stick?',
    lines: ['A Newfoundland percussion instrument. I helped make them for the Mummers Festival. Loud by design!'],
    tab: 'Community', next: ['about', 'gallery', 'drink'],
  },
  gallery: {
    label: 'Show me the photos.',
    lines: ['The cues stay locked until you look. Unlock one, take it, and shoot with it. The résumé frees Tide.'],
    photo: 0, next: ['farewell', 'projects', 'community'],
  },
  drink: {
    label: 'What’s on tap?',
    lines: [
      'St. John’s Fog: ginger ale, lime, and I open the window for eight seconds.',
      'One Java, coming up. I asked how you take it and you said “21.” You’ve been here before.',
      'You’ve ordered three drinks in a bar with no plumbing. I respect the optimism.',
    ],
    next: ['drink', 'roast', 'about'],
  },
  roast: {
    label: 'Roast my pool game.',
    lines: [
      'You’ve got six pockets to choose from. Stop picking the wall.',
      'I coded six pockets. If you need a seventh, I’ll open a ticket.',
      'Just checked the replay. Beautiful pass to yourself. Wrong sport.',
    ],
    next: ['roast', 'pool', 'drink'],
  },
  pool: {
    label: 'Let me redeem myself.',
    lines: ['Tap the felt to aim. White dots show the cue ball, gold dots show the target. First to three wins!'],
    play: true, next: ['roast', 'drink', 'projects'],
  },
  hire: {
    label: 'Looking for work?',
    lines: ['Yes! Full-time software development after Memorial. I’m open to relocating. The bar comes with me.'],
    contact: true, next: ['work', 'projects', 'about'],
  },
  unknown: {
    lines: [
      'I’m a bartender with a very specific education. Try “CoLab”, “hackathons”, “roast me” or “what’s on tap?”',
      'You’ve reached the edge of my script. Real Taqi has more dialogue options, usually after coffee.',
    ],
    contact: true, next: ['work', 'projects', 'drink'],
  },
};

// Unlike the opt-in roast, the comments from the bar are always on your side.
export function shotComment({ duel, winner, shooter, shots, count, potted, won, scratch, moving, contact, bank }) {
  if (duel) {
    if (winner === 'you') return 'You beat me! A deal’s a deal. Meet the team.';
    if (winner === 'taqi') return 'I won! Best of three? I can stay late.';
    if (!shots) return 'Beat me and I’ll show you my OG Connect team at CoLab.';
    if (shooter === 'taqi') {
      if (moving) return 'Watch this. Actually, no promises.';
      if (scratch) return 'Wrong ball. Let’s pretend you didn’t see that.';
      if (!potted) return 'Just warming up. Your shot!';
      return 'That one’s mine. Your turn!';
    }
  }
  if (!shots) return 'Table’s yours! I’ll cheer you on from here.';
  if (won) return `All 15 in ${shots} shots! I’m naming the table after you.`;
  if (scratch) return moving ? 'I’ve got the white ball. Let’s see where the rest land.' :
    'White ball’s back. Fresh start, same fan club.';
  if (potted > 1) return `${potted} in one shot! I nearly dropped my glass.`;
  if (potted && count === 14) return 'One left. Take your time. I’ll hold my breath.';
  if (potted && bank) return 'Off the cushion and in! That’s worth a replay.';
  if (potted) return ['Right in! You’re making this look easy.', 'Beautiful pot. That one’s going on the highlight reel.',
    'Nicely done! House ginger ale’s on me.'][count % 3];
  if (moving && !contact) return 'Here we go…';
  if (bank && contact) return 'Nice angle off the cushion. You saw that one coming!';
  if (contact && shots === 1) return 'Nice break! Let’s see what opens up.';
  if (moving) return 'Good contact! Keep rolling…';
  if (!contact) return 'Try walking around the table. A fresh angle works wonders.';
  return ['Good touch. You’ve got options now.', 'I like the idea. Take another crack at it!',
    'Nice hit. Plenty of time, the bar’s open late.'][shots % 3];
}

const intents = [
  ['hire', /\b(hir\w*|jobs?|recruit\w*|resume|cv|email|contact|linkedin|github|reach|relocate|available)\b/],
  ['farewell', /farewell|goodbye|manager|boss|speech/],
  ['roast', /roast|joke|funny|insult|trash talk/],
  ['drink', /beer|drink|tap\b|coffee|water|cocktail|menu|order/],
  ['cancel', /cancel|upload|hardest/],
  ['diet', /sdk|1\.3|2\.4|1\.1|build kit/],
  ['plane', /harvey|cater|airline|sandwich|before colab/],
  ['produce', /produce|carrot|nl eats|food forward|zucchini/],
  ['robotics', /robot|package|amazon|dijkstra/],
  ['bots', /ebay|marketplace|\bmp\b|bot|revenue/],
  ['sports', /football|footy|softball|sports?|tlc/],
  ['community', /ugly stick|volunte|communit|mummer|quant society/],
  ['gallery', /photo|picture|gallery|painting|wall/],
  ['projects', /hackathon|project|built|portfolio/],
  ['skills', /skill|language|tech stack|speak|programming|framework/],
  ['work', /work|co[\s-]?op|colab|creo|ship|experience|code|java|c\+\+/],
  ['pool', /pool|game|billiard|play|rules/],
  ['about', /who|about|hobb|school|degree|stud|taqi|stamp|cars?\b|memorial|based|where are you|education/],
  ['hello', /^(hey|hi|hello|yo|sup)\b/],
];

export function topicFor(input) {
  const text = input.trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  return intents.find(([, pattern]) => pattern.test(text))?.[0] ?? 'unknown';
}

export function reply(id, visits, score) {
  if (id === 'roast' && visits === 0) {
    if (score.duel && score.winner) return score.won ? 'You beat the guy who wrote the rules. Fair play.' : 'I did have home advantage.';
    if (score.won) return `You cleared the table in ${score.shots} shots. I’ve looked everywhere for a flaw. Best I can do is you asked a man made of cylinders for validation.`;
    if (!score.shots) return 'You haven’t taken a shot yet. Undefeated. Incredible. Put that on LinkedIn before you touch anything.';
    if (score.moving) return 'The balls are still rolling and you’re already here for emotional support?';
    if (score.scratch) return 'You sank the one ball I specifically needed back. I’ve put it on the table. We’re calling this a learning opportunity.';
    if (!score.count) return `${score.shots} ${score.shots === 1 ? 'shot' : 'shots'}, zero balls sunk. The pockets just asked me if we’re closed.`;
    return `${score.count} down, ${15 - score.count} left. I’ve seen faster clearance at Gap. I used to work there.`;
  }
  const { lines } = scenes[id];
  return lines[(id === 'roast' ? visits - 1 : visits) % lines.length];
}
