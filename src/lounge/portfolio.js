import career from './career.json';

export const resumeUrl = './Taqi-Tazwar-Resume.pdf';
export const bots = [
  ['Marketplace bot', 'CA$30,000+ in revenue', 'I built a bot that watches Facebook Marketplace for new listings and sends personal alerts to Discord.'],
  ['eBay bot', 'CA$10,000 in revenue', 'My second commerce bot automates part of my eBay workflow for the Canadian market.'],
];
export const posts = {
  colab: 'https://www.linkedin.com/posts/adammichaelkeating_9-years-ago-jeremy-and-i-started-colab-activity-7482765867051753472-NDdG',
  robotics: 'https://www.linkedin.com/posts/ttazwar_1-week-2-hackathons-2-wins-a-true-team-activity-7374208099563356160-ZJ_T',
  produce: 'https://www.linkedin.com/posts/ttazwar_i-am-honored-to-share-that-our-team-produceperfect-activity-7374042014192984064-D9K7',
};

export const projects = [
  ['MealTrace', 'Airline catering software for tracing food handling and checking compliance from kitchen to aircraft.', 'MealTrace'],
  ['Hacklingo', 'An app for learning to program through short, game-like lessons.', 'hacklingo'],
  ['ZeroWaste', 'A team project in Flutter and Dart focused on reducing waste.', 'gr06-zerowaste-25-intersession', 'https://youtu.be/a64HDa_a4Wc'],
  ['Wordnet Server', 'A multiplayer word guessing game with a threaded Java socket server.', 'Wordnet-Server', 'https://youtu.be/-PH0_Q-QiKM'],
  ['Hiking Adventure', 'A Flutter trail companion with GPS tracking, offline maps and Firebase.', 'hiking-adventure-app', 'https://youtu.be/gmUKBqCLwPQ'],
  ['2D Rubik’s Cube Solver', 'A visual Java solver that walks through each move.', '2D-Rubiks-Cube-Solver', 'https://youtu.be/ydkVJTvn0zc'],
  ['Dear Diary', 'A private Flutter journal with mood tracking and local SQLite storage.', 'dear_diary_app', 'https://youtu.be/ip_eivE_AZY'],
  ['Expense Tracker', 'A mobile app for logging expenses by category and tracking a budget.', 'expense_tracker', 'https://youtu.be/c9j_gt3IjJI'],
  ['Chicago School Data Explorer', 'I used Python, SQL and Jupyter to explore school performance across Chicago.', 'Chicago-SQL-Project'],
  ['Hanoi Explorer', 'A Flutter city guide for Android with location-based recommendations.', 'hanoi_explorer_app', 'https://youtube.com/shorts/cRWeD5Eg4M8'],
  ['Stock Data Analysis', 'A Python notebook pipeline for collecting, analyzing and plotting market data.', 'Stock-Data-Analysis'],
  ['Movie Search', 'A JavaScript movie finder using the TMDb API.', 'Movie-Search-Web-App', 'https://youtu.be/gruYWaM-1tg'],
  ['Kivi Board Game', 'A Java board game with a computer opponent.', 'Kivi-Board-Game'],
];

export const experience = [
  ['Entrepreneurship Training Program', 'Memorial University · Jan – May 2025', 'Completed the Discover and Develop programs, working on business planning, market analysis and venture creation.'],
  ['Brand Ambassador', 'Gap Inc. · Started Sep 2023', 'Earned Employee of the Month after beating my monthly target by 15%. Recognized four times for generating the most leads.'],
  ['Outbound Sales Representative', 'The Sydney Call Centre · Feb – Nov 2023', 'Handled more than 80 customer interactions a day and beat weekly performance targets by 20%.'],
];

const outreach = ['St. John’s outreach', 'The Salvation Army · Nov 2022', 'I visited shelters in St. John’s, spoke with residents about their living conditions and distributed food and warm clothes.'];
const foodBank = ['Campus food bank', 'Memorial University · Oct 2022', 'I collected food and monetary donations for the MUN Food Bank to support students on tight budgets.'];
const sports = [
  ['TLC Memorial softball', 'June 2026', 'I played in the first TLC Memorial Tournament. Turns out I like playing ball even when the table’s gone.'],
  ['CoLab footy tournament', 'CoLab Software · 2026', 'I joined my CoLab teammates on the football pitch. Same team spirit, a lot more running.'],
];

export const community = [
  ...sports,
  ...career.roles.filter(job => job.role.startsWith('Volunteer')).map(job => [job.company, job.dates, job.bullets[0]]),
  ['AI assistant study', 'Memorial University · Mar 2025', 'I participated in a research study comparing the experience of using different AI assistants.'],
  ['Event volunteer', 'Choices for Youth · Feb 2025', 'I served refreshments to participants, organizers and volunteers. Those drinks, unlike the ones in this bar, were real.'],
  ['Ambassador', 'International Youth Math Challenge · Aug 2019 – Sep 2023', 'I led problem-solving sessions and worked with educators to encourage young people to explore math.'],
  ['Community iftar', 'Muslim Association of Newfoundland and Labrador · Apr 2023', 'I helped serve iftar to neighbours of all faiths.'],
  ['Mummers Festival', 'St. John’s · Nov 2022', 'I helped make hobby horses, banners and Newfoundland ugly sticks for the downtown festival.'],
  outreach, foodBank,
  ['Community garden', 'Autism Society NL · Oct 2022', 'I volunteered in the community garden.'],
  ['Canada Day Fun Run', 'Bowring Park · Jul 2022', 'I marshalled the 5K and 10K routes for the Running Room.'],
];

export const artwork = [
  {
    photo: 'colab', print: 0, label: 'COLAB', date: 'JUL 2026',
    alt: 'CoLab teammates gathered outside in St. John’s during team week',
    credit: 'Photo: Adam Keating · LinkedIn',
    details: ['A year at CoLab', 'Software Developer Co-op · Jan – Dec 2026', 'That’s 230 people in St. John’s for team week. I spent the year building tools for engineers using Creo, Windchill and Teamcenter. I wrote a thank-you speech for my last day. My manager described it as a roast. Both accounts are accurate.'],
  },
  {
    photo: 'robotics', print: 1, label: 'ROBOTICS', date: 'SEP 2025',
    alt: 'Taqi and fellow Amazon Robotics hackathon participants in a hallway',
    details: ['The shortest route', 'Amazon Robotics Hackathon · Winner', 'Adnan Rahman, Promit Das and I won by routing packages through a simulated fulfillment network. Dijkstra’s algorithm found the shortest paths. I still use Google Maps to get out of the parking lot.'],
  },
  {
    photo: 'produce', print: 2, label: 'PRODUCEPERFECT', date: 'SEP 2025',
    alt: 'The ProducePerfect team accepting their framed award at NL Eats Food Forward',
    details: ['A second chance for produce', 'NL Eats Food Forward · Second prize', 'Adnan Rahman and I built a marketplace for farmers to sell perfectly edible produce that looks a little odd. A crooked carrot deserves a future. A rotten one gets flagged by the image classifier.'],
  },
  { print: 0, details: outreach },
  { print: 2, details: foodBank },
  { print: 4, details: bots[0] },
  { print: 5, details: bots[1] },
  { print: 6, details: sports[0] },
  { print: 7, details: sports[1] },
  {
    photo: 'resume', print: 0, label: 'RÉSUMÉ', date: '2026',
    alt: 'Taqi Tazwar software developer résumé',
    details: ['Résumé', 'One page · PDF', 'The wall copy of the résumé. Open the PDF if you want the file itself.'],
  },
];
