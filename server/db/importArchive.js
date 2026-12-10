const fs = require('fs');
const path = require('path');
const { initSchema, getOne, execute } = require('./index');

const ROOT_DIR = path.resolve(__dirname, '../..');
const SRC_BASE = path.join(ROOT_DIR, 'litclub_website', 'litclub_website');
const DEST_BASE = path.join(ROOT_DIR, 'public', 'uploads', 'archive');

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function copyAsset(relSrc, relDest) {
  const srcPath = path.join(SRC_BASE, relSrc);
  const destPath = path.join(DEST_BASE, relDest);
  if (!fs.existsSync(srcPath)) {
    throw new Error(`Source file missing: ${srcPath}`);
  }
  ensureDir(path.dirname(destPath));
  fs.copyFileSync(srcPath, destPath);
  return '/uploads/archive/' + relDest.replace(/\\/g, '/');
}

const committeeData = [
  // 2025-26 Tenure
  {
    academic_year: '2025-26',
    members: [
      { name: 'Aditya P V', role: 'PRESIDENT // LIT CLUB', src: 'Commetes/25-26/aditya-_President.jpg', dest: 'committee/25-26/aditya-pv-president.jpg', order: 1 },
      { name: 'Arya Singh', role: 'VICE PRESIDENT // LIT CLUB', src: 'Commetes/25-26/Arya Singh_VP.jpg', dest: 'committee/25-26/arya-singh-vp.jpg', order: 2 },
      { name: 'Rushil S', role: 'SECRETARY // LIT CLUB', src: 'Commetes/25-26/Rushil S_Secretary.jpg', dest: 'committee/25-26/rushil-s-secretary.jpg', order: 3 },
      { name: 'Sudhi', role: 'TREASURER // LIT CLUB', src: 'Commetes/25-26/sudhi_Treasurer.jpg', dest: 'committee/25-26/sudhi-treasurer.jpg', order: 4 },
      { name: 'Aadish Raghuraman', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/25-26/aadish_board.jpg', dest: 'committee/25-26/aadish-board.jpg', order: 5 },
      { name: 'Dhanyashree A.V', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/25-26/Dhanyashree A.V .jpg', dest: 'committee/25-26/dhanyashree-av-board.jpg', order: 6 },
      { name: 'Malavika S Nair', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/25-26/Malavika S Nair.jpg', dest: 'committee/25-26/malavika-s-nair-board.jpg', order: 7 },
      { name: 'Monal A Keskar', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/25-26/Monal A Keskar_Board.jpg', dest: 'committee/25-26/monal-a-keskar-board.jpg', order: 8 },
      { name: 'Naveen Jidri', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/25-26/Naveen Jidri_Board.jpg', dest: 'committee/25-26/naveen-jidri-board.jpg', order: 9 },
      { name: 'Shivani Mallikarjun Handral', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/25-26/Shivani Mallikarjun Handral.jpg', dest: 'committee/25-26/shivani-handral-board.jpg', order: 10 }
    ]
  },
  // 2024-25 Tenure
  {
    academic_year: '2024-25',
    members: [
      { name: 'Chiranth Yadav', role: 'PRESIDENT // LIT CLUB', src: 'Commetes/24-25/Chiranth Yadav_President.jpeg', dest: 'committee/24-25/chiranth-yadav-president.jpeg', order: 1 },
      { name: 'Jayaadhitya J', role: 'VICE PRESIDENT // LIT CLUB', src: 'Commetes/24-25/Jayaadhitya J_VP.jpeg', dest: 'committee/24-25/jayaadhitya-j-vp.jpeg', order: 2 },
      { name: 'Anish B', role: 'SECRETARY // LIT CLUB', src: 'Commetes/24-25/Anish B_secratary.jpeg', dest: 'committee/24-25/anish-b-secretary.jpeg', order: 3 },
      { name: 'Aditya P V', role: 'TREASURER // LIT CLUB', src: 'Commetes/24-25/Aditya P V_Treasure.jpeg', dest: 'committee/24-25/aditya-pv-treasurer.jpeg', order: 4 },
      { name: 'Abhijna', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/24-25/Abhijna_Board.jpeg', dest: 'committee/24-25/abhijna-board.jpeg', order: 5 },
      { name: 'Anisha A U', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/24-25/Anisha A U _board.jpeg', dest: 'committee/24-25/anisha-au-board.jpeg', order: 6 },
      { name: 'Arya Singh', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/24-25/Arya Singh_Board.jpeg', dest: 'committee/24-25/arya-singh-board.jpeg', order: 7 },
      { name: 'Darshan P D', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/24-25/Darshan P D_Board.jpeg', dest: 'committee/24-25/darshan-pd-board.jpeg', order: 8 },
      { name: 'Ishita Ashit Sampat', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/24-25/Ishita Ashit Sampat_board.jpeg', dest: 'committee/24-25/ishita-ashit-sampat-board.jpeg', order: 9 },
      { name: 'Pratyush Mangal', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/24-25/Pratyush Mangal_Board.jpeg', dest: 'committee/24-25/pratyush-mangal-board.jpeg', order: 10 },
      { name: 'Reyhan Singh Yadav', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/24-25/Reyhan Singh Yadav_Board.jpeg', dest: 'committee/24-25/reyhan-singh-yadav-board.jpeg', order: 11 }
    ]
  },
  // 2023-24 Tenure
  {
    academic_year: '2023-24',
    members: [
      { name: 'Fatima Zehra Minni', role: 'PRESIDENT // LIT CLUB', src: 'Commetes/23-24/Fatima Zehra Minni_Pres.jpeg', dest: 'committee/23-24/fatima-zehra-minni-president.jpeg', order: 1 },
      { name: 'Niharikaa Bhattacharayaa', role: 'VICE PRESIDENT // LIT CLUB', src: 'Commetes/23-24/Niharikaa Bhattacharayaa_VP.jpeg', dest: 'committee/23-24/niharikaa-bhattacharayaa-vp.jpeg', order: 2 },
      { name: 'Ruchir Nayak', role: 'SECRETARY // LIT CLUB', src: 'Commetes/23-24/Ruchir Nayak_Seecretary.jpeg', dest: 'committee/23-24/ruchir-nayak-secretary.jpeg', order: 3 },
      { name: 'Abdul Manan', role: 'TREASURER // LIT CLUB', src: 'Commetes/23-24/Abdul Manan_Treasurer.jpeg', dest: 'committee/23-24/abdul-manan-treasurer.jpeg', order: 4 },
      { name: 'Aditya P. V.', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/23-24/Aditya P. V._Board.jpeg', dest: 'committee/23-24/aditya-pv-board.jpeg', order: 5 },
      { name: 'Amey Gautam', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/23-24/Amey Gautam_Board.jpeg', dest: 'committee/23-24/amey-gautam-board.jpeg', order: 6 },
      { name: 'Anish B', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/23-24/Anish B_Board.jpeg', dest: 'committee/23-24/anish-b-board.jpeg', order: 7 },
      { name: 'Anisha Agarkhed', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/23-24/Anisha Agarkhed _Board.jpeg', dest: 'committee/23-24/anisha-agarkhed-board.jpeg', order: 8 },
      { name: 'Arya Singh', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/23-24/Arya Singh_Board.jpeg', dest: 'committee/23-24/arya-singh-board.jpeg', order: 9 },
      { name: 'Chiranth Yadav', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/23-24/Chiranth Yadav_Board.jpeg', dest: 'committee/23-24/chiranth-yadav-board.jpeg', order: 10 },
      { name: 'Jayaadhithya J', role: 'BOARD MEMBER // LIT CLUB', src: 'Commetes/23-24/Jayaadhithya J_Board.jpeg', dest: 'committee/23-24/jayaadhithya-j-board.jpeg', order: 11 }
    ]
  }
];

const archiveEvents = [
  // 2024-25 Academic Year
  {
    title: "INITIUM '25: WIZARDING WORLD (INTERCOLLEGIATE FEST)",
    slug: 'initium-2025',
    date_start: 'MAY 16, 2025',
    date_end: null,
    year: 2025,
    category: 'Flagship Fest',
    venue: 'NHCE CAMPUS',
    short_description: 'The 4th edition of NHCE\'s intercollegiate literary fest themed "Wizarding World" featuring 10 events and a 40-minute stand-up comedy finale by Vineeth Sreenivasan.',
    full_description: 'The grand inauguration of INITIUM 2025 on 16th May 2025 celebrated ideas, innovation, and student spirit under the theme "Wizarding World". Former President Ms. Fatima Zehra delivered the alumni address before Principal Dr. Manjunatha declared the fest open.\n\nOFFICIAL EVENT RESULTS:\n1. Monochromancy: Winner - Debajyoti (AIT), Runner-Up - Sharikh Khan (NHCE)\n2. Wizards\' Whisper (Open Mic, 31 participants): 1st - Varun Adithya (MVJ), 2nd - Ashray Krishna (SJU)\n3. Parliamentary Debate (13 teams): Winners - Siddharth & Charith, Runners-Up - Maanya & Jeeya\n4. Photography (Hocus Focus): 1st - Jyotismita Das (MSRUAS), 2nd - Yashwin (NHCE)\n5. Quizzith (Pop Culture Quiz, 11 teams): 1st - Team Shailesh, 2nd - Team Eshani\n6. Pitch the Snitch! (Mad Ads): 1st - Thukkali Gang (UVCE), 2nd - Nicale & Team (NHCE)\n7. The Pensive Paint-Off (10 teams): 1st - Khushi Ganesh Palankar & Madhura Chandrashekhar Naik (MVJ), 2nd - S. Arya Vardhan & G. H. Pawan Khoushik (NHCE)\n8. Aircrash (18 participants): 1st - Abhay S (SJU), 2nd - Kushit Gowda (NHCE)\n9. Solo Instrumental (Accio Acoustic): 1st - Sanket Mane (DSCE), 2nd - Emmanuel Joseph (MVJ)\n10. Stand-Up Comedy Mega Event: 40-minute headliner set by Vineeth Sreenivasan.',
    posterSrc: 'Events_Academic_yearwise/2024-25/Initium.jpg',
    posterDest: 'events/2024-25/initium-2025-poster.jpg',
    reportSrc: 'Events_Academic_yearwise/2024-25/initium_2025_report-2.pdf',
    reportDest: 'events/2024-25/initium-2025-report.pdf',
    prize_info: 'INTERCOLLEGIATE TROPHIES & HEADLINER SHOW',
    rules: 'Intercollegiate festival open to undergraduate students across Bengaluru. Valid college ID mandatory.',
    is_featured: 1,
    display_order: 6
  },
  {
    title: "INITIUM '25: THEME & ARTIST REVEAL",
    slug: 'initium-25-theme-reveal',
    date_start: 'APRIL 24, 2025',
    date_end: null,
    year: 2025,
    category: 'Flagship Fest',
    venue: 'OPEN STAGE // NHCE CAMPUS',
    short_description: 'Official launch of Initium 2025 unveiling the "Wizarding World" theme, banner, trailer, and stand-up headliner Vineeth Sreenivasan.',
    full_description: 'Organized by the Literary Club in collaboration with Music, Media, and Art Clubs of NHCE, the Initium 2025 Theme, Banner, and Artist Reveal opened with guitar by Noel David and beatboxing by Asghar Murthuza, followed by Music, Dance, and Fashion Club showcases. Dr. Anitha S Rai and former President Fatima Zehra Minni unveiled the "Wizarding World" banner, followed by the cinematic reveal of guest stand-up artist Vineeth Sreenivasan.',
    posterSrc: 'Events_Academic_yearwise/2024-25/Initium_theme.jpg',
    posterDest: 'events/2024-25/initium-25-theme-reveal-poster.jpg',
    reportSrc: 'Events_Academic_yearwise/2024-25/INITIUM-25-Theme-Reveal-Report-2.pdf',
    reportDest: 'events/2024-25/initium-25-theme-reveal-report.pdf',
    prize_info: 'THEME & ARTIST UNVEILING',
    rules: 'Open campus celebration organized jointly by Literary, Music, Media, and Art Clubs.',
    is_featured: 0,
    display_order: 7
  },
  {
    title: 'NHMUN 2025: INTERCOLLEGIATE MODEL UNITED NATIONS',
    slug: 'nhmun-2025',
    date_start: 'APRIL 7, 2025',
    date_end: 'APRIL 8, 2025',
    year: 2025,
    category: 'MUN',
    venue: 'MBA BLOCK // NHCE CAMPUS',
    short_description: 'Two-day intercollegiate Model United Nations conference simulating AIPPM, UNHRC, and UNSC with delegates from across Bengaluru.',
    full_description: 'NHMUN 2025 brought together student delegates from multiple institutions for two days of intense diplomacy and resolution drafting in the MBA Block, inaugurated by Dr. Anitha S Rai.\n\nSIMULATED COMMITTEES:\n• AIPPM (Chairs: Soham Siddhanta, Tejas P V; Mod: Ishita A Sampat) — Security situation in the Northeast, AFSPA & Bangladesh-Myanmar border crisis.\n• UNHRC (Chairs: Alby Mathew, Bhaavan Prabhakar; Mod: Anish B) — Impact of religious extremism on minority rights in South-East Asia.\n• UNSC (Co-Chairs: Uddeshya Pandey, Sumit Shingare; Mod: Aadhya Sharma) — Strengthening UNSC peacekeeping missions & rules of engagement in Syria.\n\nAWARDS:\n• Best Delegation: CMRIT\n• Best Delegate (AIPPM): Delegate representing Laludhoma\n• Best Delegate (UNHRC): Delegate of Brazil\n• Best Delegate (UNSC): Delegate of United Kingdom',
    posterSrc: 'Events_Academic_yearwise/2024-25/NHMUN.jpg',
    posterDest: 'events/2024-25/nhmun-2025-poster.jpg',
    reportSrc: 'Events_Academic_yearwise/2024-25/NHMUN-2025-Report-.pdf',
    reportDest: 'events/2024-25/nhmun-2025-report.pdf',
    prize_info: 'BEST DELEGATION & COMMITTEE GAVELS',
    rules: 'Standard UNA-USA / Indian Parliamentary Rules of Procedure across 2 conference days.',
    is_featured: 1,
    display_order: 8
  },
  {
    title: 'MUNSOC ORIENTATION 2024',
    slug: 'munsoc-orientation-2024',
    date_start: 'DECEMBER 19, 2024',
    date_end: null,
    year: 2024,
    category: 'MUN',
    venue: 'TEJAS SEMINAR HALL',
    short_description: 'Inaugural orientation session of the NHCE Model United Nations Society introducing Rules of Procedure, committees, and a live mock MUN.',
    full_description: 'On December 19, 2024, the Model United Nations Society (MUNSOC) of NHCE hosted its inaugural orientation session at Tejas Seminar Hall. The executive team briefed newcomers on MUN structure, committees such as AIPPM and international bodies, executive board roles, and Rules of Procedure (ROP), concluding with a hands-on mock MUN session covering debate flow and resolution drafting.',
    posterSrc: 'Events_Academic_yearwise/2024-25/NHMUN orien.jpeg',
    posterDest: 'events/2024-25/munsoc-orientation-2024-poster.jpeg',
    reportSrc: 'Events_Academic_yearwise/2024-25/Report-munsoc_orien.pdf',
    reportDest: 'events/2024-25/munsoc-orientation-2024-report.pdf',
    prize_info: 'OPEN DIPLOMACY WORKSHOP & MOCK MUN',
    rules: 'Open to all NHCE students interested in diplomacy, debate, and Model UN.',
    is_featured: 0,
    display_order: 1
  },
  {
    title: 'HOUSE OF SECRETS: MURDER MYSTERY TREASURE HUNT',
    slug: 'house-of-secrets-2024',
    date_start: 'NOVEMBER 20, 2024',
    date_end: null,
    year: 2024,
    category: 'Activity',
    venue: 'TEJAS SEMINAR HALL & NHCE CAMPUS',
    short_description: 'High-stakes campus treasure hunt and murder mystery with 100 participants decoding Morse code, puzzles, and crime-scene clues across 5 checkpoints.',
    full_description: 'Hosted across two batches of 10 teams (5 members per team, 100 participants total), House of Secrets combined a campus-wide treasure hunt with an intricate murder mystery. Teams tackled 5 tasks—including Morse code decoding and aptitude puzzles—to earn evidence before the top 5 teams from each batch advanced to the final deduction round to crack the murder case.',
    posterSrc: 'Events_Academic_yearwise/2024-25/House_of_secrets.jpeg',
    posterDest: 'events/2024-25/house-of-secrets-poster.jpeg',
    reportSrc: 'Events_Academic_yearwise/2024-25/House-of-secrects_report.pdf',
    reportDest: 'events/2024-25/house-of-secrets-report.pdf',
    prize_info: 'CHAMPION DETECTIVE CITATIONS',
    rules: 'Teams of 5 members. Complete 5 campus checkpoints to collect evidence; top 5 teams per batch qualify for the final case-cracking round.',
    is_featured: 1,
    display_order: 2
  },
  // 2023-24 Academic Year
  {
    title: "INITIUM '24: RETRO (INTERCOLLEGIATE FEST)",
    slug: 'initium-2024',
    date_start: 'JUNE 7, 2024',
    date_end: null,
    year: 2024,
    category: 'Flagship Fest',
    venue: 'NHCE CAMPUS',
    short_description: 'NHCE\'s intercollegiate literary fest themed "Retro" uniting Bengaluru colleges across 9 literary, debating, music, quiz, and art competitions.',
    full_description: 'Held on 7th June 2024 under the theme "Retro", INITIUM 2024 was organized by the Literary Club and Art Club of NHCE, bringing together colleges from across Bengaluru.\n\nOFFICIAL EVENT RESULTS:\n1. Open Mic (Vintage Showdown, 21 participants): Winner - Nicale J, Runner-Up - Deepak Singh\n2. Aircrash (Hiroshima Nagasaki, 20 participants): Winners - Tom Alben & Abhay S (SJU)\n3. Declamation (Echoes of Eras): Winner - Aaryan Aayush (SJU), Runner-Up - Senorita Paul (MVJCE)\n4. Cosplay (Retro Rendezvous): Winners - Samrichard & Spoorthi S\n5. F for Feud Quiz (20 teams / 40 participants): Winners - Anirudh & Dikshit M (BNMIT), Runners-Up - Prajwal & Gagan (NHCE)\n6. Parliamentary Debate (Chamber of the People): Intercollegiate policy & economics rounds\n7. Art Charades (11 teams): Winners - Pratyush Mangal & Ishita Sampat (NHCE), Runners-Up - Bhoomi Yadav & Sai Kruthi T (NHCE)\n8. Group Singing (Treble Makers): Winner - Aarohan (CMRIT), Runner-Up - BMSCE\n9. Solo Instrumental (Game of Tones): Winner - Kanishk (NHCE), Runner-Up - Varun (MVJCE)',
    posterSrc: 'Events_Academic_yearwise/2023-24/Initium24.jpeg',
    posterDest: 'events/2023-24/initium-2024-poster.jpeg',
    reportSrc: 'Events_Academic_yearwise/2023-24/INITIUM_2024_Combined_Report final 23.pdf',
    reportDest: 'events/2023-24/initium-2024-report.pdf',
    prize_info: 'INTERCOLLEGIATE TROPHIES & CASH PRIZES',
    rules: 'Intercollegiate competitions across Open Stage, Tejas Hall, Chanakya Hall, MBA Classrooms, Umbrella Canteen, and Auditorium.',
    is_featured: 1,
    display_order: 3
  },
  {
    title: 'CHAI PE CHARCHA 2024',
    slug: 'chai-pe-charcha-2024',
    date_start: 'MAY 27, 2024',
    date_end: null,
    year: 2024,
    category: 'Debate',
    venue: 'UMBRELLA CANTEEN // NHCE',
    short_description: 'The Literary Club\'s signature open-air dialogue and three-round debate over cups of hot chai at Umbrella Canteen.',
    full_description: 'Chai Pe Charcha brought students from diverse backgrounds together over tea to discuss pressing societal issues across three progressive rounds—starting with 1-minute JAM openings and escalating into unmoderated medium and high-difficulty debates.\n\nOFFICIAL WINNERS:\n• 1st Place: Amay Gautam\n• 3rd Place: Aum Patel',
    posterSrc: 'Events_Academic_yearwise/2023-24/chaipecharcha.jpeg',
    posterDest: 'events/2023-24/chai-pe-charcha-2024-poster.jpeg',
    reportSrc: 'Events_Academic_yearwise/2023-24/CPC_REPORT-compressed-2.pdf',
    reportDest: 'events/2023-24/chai-pe-charcha-2024-report.pdf',
    prize_info: 'WINNER CITATIONS & CHAI ON THE HOUSE',
    rules: 'Three elimination rounds: Round 1 (1-min JAM + open floor), Round 2 (medium-difficulty open debate), Final Round (high-stakes societal debate).',
    is_featured: 0,
    display_order: 4
  },
  {
    title: "INITIUM '24: RETRO THEME REVEAL",
    slug: 'initium-24-theme-reveal',
    date_start: 'MAY 7, 2024',
    date_end: null,
    year: 2024,
    category: 'Flagship Fest',
    venue: 'OPEN STAGE // NHCE',
    short_description: 'Retro-themed banner unveiling on the Open Stage featuring Dance, Music, and Fashion Club performances to launch Initium \'24.',
    full_description: 'Organized jointly by the Literary, Media, Art, and Music Clubs on May 7, 2024, the Initium \'24 Theme Reveal featured retro dance, classic live music, and vintage fashion showcases. Emcees Arya and Anish invited Principal Dr. Manjunatha and Director Dr. Anitha S Rai to unveil the "Retro" theme banner, closing with a keynote speech by Literary Club President Fatima Zehra Minni.',
    posterSrc: 'Events_Academic_yearwise/2023-24/Initium_theme.jpeg',
    posterDest: 'events/2023-24/initium-24-theme-reveal-poster.jpeg',
    reportSrc: 'Events_Academic_yearwise/2023-24/Initium_theme_reveal_report24.pdf',
    reportDest: 'events/2023-24/initium-24-theme-reveal-report.pdf',
    prize_info: 'OFFICIAL FEST LAUNCH',
    rules: 'Open campus launch event at NHCE Open Stage from 3:30 PM to 4:30 PM.',
    is_featured: 0,
    display_order: 5
  },
  {
    title: 'JERSEY DAY: SPORTS QUIZ & DEBATE',
    slug: 'jersey-day-2024',
    date_start: 'MAY 6, 2024',
    date_end: null,
    year: 2024,
    category: 'Quiz',
    venue: 'VC ROOM // NHCE',
    short_description: '30 teams (60 students) in their favorite team jerseys battled through sports trivia, audio-visual rounds, and a 2v2 primetime debate.',
    full_description: 'Students donned their favorite club and national jerseys for three high-energy elimination rounds: Round 1 "Field and Track IQ" (20-question pen-and-paper sprint), Round 2 "Stump the Chump!" (audio-visual round-robin), and Round 3 "Final Primetime Showdown" (2v2 controversial sports debate and 30-minute group discussion), plus an open-stage campus jersey photo.\n\nOFFICIAL WINNERS:\n• Winners: Burhan & Musab\n• Runners-Up: Ilhaan & Siddarth',
    posterSrc: 'Events_Academic_yearwise/2023-24/JerseyDay.png',
    posterDest: 'events/2023-24/jersey-day-2024-poster.png',
    reportSrc: 'Events_Academic_yearwise/2023-24/jersey-day-report-24.pdf',
    reportDest: 'events/2023-24/jersey-day-2024-report.pdf',
    prize_info: 'CHAMPION CERTIFICATES & SPORTS BRAGGING RIGHTS',
    rules: 'Teams of 2. Three elimination stages: Written Quiz -> Audio-Visual Quiz -> 2v2 Debate & Group Discussion.',
    is_featured: 0,
    display_order: 6
  },
  {
    title: "AMONG US IN REAL LIFE '23",
    slug: 'among-us-in-real-life-2023',
    date_start: 'DECEMBER 15, 2023',
    date_end: null,
    year: 2023,
    category: 'Activity',
    venue: 'NHCE CAMPUS',
    short_description: 'Over 100 students became Crewmates and Imposters across campus venues completing Twister, Word Games, Pop Culture Quizzes, Key Hunts, and JAM.',
    full_description: 'Held on 15th December 2023 across NHCE campus venues, over 100 participants played in pods of 10 (1 Imposter, 9 Crewmates). Tasks included Twister, Word Game, Spin the Wheel, Pop Culture Quiz, Key Hunt, Logo Guessing, and JAM, while Imposters tried to eliminate 6 Crewmates undetected.\n\nOFFICIAL WINNERS:\n• Winner: P Lakshmi (23AI188)\n• Runner-Up: Adrian Brine (23IS010)',
    posterSrc: 'Events_Academic_yearwise/2023-24/Amongus.jpeg',
    posterDest: 'events/2023-24/among-us-2023-poster.jpeg',
    reportSrc: 'Events_Academic_yearwise/2023-24/Among-Us-Report-compressed.pdf',
    reportDest: 'events/2023-24/among-us-2023-report.pdf',
    prize_info: 'WINNER CERTIFICATES',
    rules: '1 Imposter vs 9 Crewmates per pod. Imposter wins upon 6 eliminations; Crewmates win by completing all campus tasks first.',
    is_featured: 1,
    display_order: 1
  },
  {
    title: "TURNCOAT: SARGAM DEBATE '23",
    slug: 'turncoat-sargam-2023',
    date_start: 'NOVEMBER 2023',
    date_end: null,
    year: 2023,
    category: 'Debate',
    venue: 'NHCE CAMPUS',
    short_description: '47 speakers tested their rhetorical agility by flipping allegiance mid-speech in the Sargam Turncoat Debate for ₹12,000 in cash prizes.',
    full_description: 'Organized as part of Sargam, Turncoat challenged 47 participants to argue both sides of a motion seamlessly—reversing principles and countering their own points on cue.\n\nOFFICIAL WINNERS:\n• 1st Place: Harshil R Kabir (NHPU) — ₹5,000\n• 2nd Place: Bhavish N (NHPU) — ₹4,000\n• 3rd Place: Chaitra Shidhalingannavar — ₹3,000',
    posterSrc: 'Events_Academic_yearwise/2023-24/turncoat.jpeg',
    posterDest: 'events/2023-24/turncoat-2023-poster.jpeg',
    reportSrc: 'Events_Academic_yearwise/2023-24/turncoat-report-3.pdf',
    reportDest: 'events/2023-24/turncoat-2023-report.pdf',
    prize_info: '₹12,000 CASH PRIZES (₹5K / ₹4K / ₹3K)',
    rules: 'Individual impromptu debate. Speakers switch stance between FOR and AGAINST on moderator signal.',
    is_featured: 0,
    display_order: 2
  },
  {
    title: 'OPEN MIC: SARGAM PROMOTIONAL EVENT',
    slug: 'open-mic-sargam-2023',
    date_start: 'OCTOBER 31, 2023',
    date_end: null,
    year: 2023,
    category: 'Open Mic',
    venue: 'TACO STREET, INDIRANAGAR',
    short_description: 'Off-campus open mic in Indiranagar hosted by the Literary and Media Clubs featuring stand-up comedy, beatboxing, hip-hop, and acoustic sets.',
    full_description: 'The Literary Club and Media Club took campus culture to Taco Street in Indiranagar for a high-energy promotional open mic celebrating Sargam\'s debut as a national-level fest. Performers captivated the crowd with stand-up comedy, beatboxing, hip-hop vocals, and live guitar sets.',
    posterSrc: 'Events_Academic_yearwise/2023-24/Sargam_Openmic.jpeg',
    posterDest: 'events/2023-24/sargam-openmic-2023-poster.jpeg',
    reportSrc: 'Events_Academic_yearwise/2023-24/Open-Mic-Report-23.pdf',
    reportDest: 'events/2023-24/sargam-openmic-2023-report.pdf',
    prize_info: 'OPEN STAGE SHOWCASE',
    rules: 'Open mic slots for stand-up comedy, poetry, beatboxing, singing, and acoustic performances.',
    is_featured: 0,
    display_order: 3
  }
];

async function run() {
  await initSchema();

  // 1. Copy & Import Previous Tenure Committee Members
  let committeeAdded = 0;
  let committeeUpdated = 0;
  for (const tenure of committeeData) {
    for (const m of tenure.members) {
      const photoUrl = copyAsset(m.src, m.dest);
      const existing = await getOne(
        'SELECT id FROM committee_members WHERE name = ? AND academic_year = ?',
        [m.name, tenure.academic_year]
      );
      const shortBio = `Served on the NHCE Literary Club Executive Cabinet during the ${tenure.academic_year} tenure as ${m.role.replace(' // LIT CLUB', '')}.`;
      const deptLabel = `TENURE ${tenure.academic_year}`;

      if (existing) {
        await execute(
          `UPDATE committee_members SET role = ?, photograph_url = ?, display_order = ?, department = ?, short_bio = ?, status = 'active', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
          [m.role, photoUrl, m.order, deptLabel, shortBio, existing.id]
        );
        committeeUpdated++;
      } else {
        await execute(
          `INSERT INTO committee_members (name, role, academic_year, department, photograph_url, short_bio, quote, favorite_book, social_links_json, display_order, status)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'active')`,
          [m.name, m.role, tenure.academic_year, deptLabel, photoUrl, shortBio, '', '', '{}', m.order]
        );
        committeeAdded++;
      }
    }
  }
  console.log(`Committee archive synced: ${committeeAdded} inserted, ${committeeUpdated} updated.`);

  // 2. Copy & Import Historical Events (2023-24 & 2024-25)
  let eventsAdded = 0;
  let eventsUpdated = 0;
  for (const ev of archiveEvents) {
    const posterUrl = copyAsset(ev.posterSrc, ev.posterDest);
    const reportUrl = copyAsset(ev.reportSrc, ev.reportDest);
    const existing = await getOne('SELECT id FROM events WHERE slug = ?', [ev.slug]);

    if (existing) {
      await execute(
        `UPDATE events SET
          title = ?, date_start = ?, date_end = ?, year = ?, category = ?, venue = ?,
          short_description = ?, full_description = ?, poster_url = ?, report_pdf_url = ?,
          prize_info = ?, rules = ?, is_featured = ?, status = 'published', display_order = ?,
          updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [
          ev.title, ev.date_start, ev.date_end, ev.year, ev.category, ev.venue,
          ev.short_description, ev.full_description, posterUrl, reportUrl,
          ev.prize_info, ev.rules, ev.is_featured, ev.display_order, existing.id
        ]
      );
      eventsUpdated++;
    } else {
      await execute(
        `INSERT INTO events (
          title, slug, date_start, date_end, year, category, venue, short_description,
          full_description, poster_url, report_pdf_url, prize_info, rules, registration_link,
          is_featured, status, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?, 'published', ?)`,
        [
          ev.title, ev.slug, ev.date_start, ev.date_end, ev.year, ev.category, ev.venue,
          ev.short_description, ev.full_description, posterUrl, reportUrl,
          ev.prize_info, ev.rules, ev.is_featured, ev.display_order
        ]
      );
      eventsAdded++;
    }
  }
  console.log(`Events archive synced: ${eventsAdded} inserted, ${eventsUpdated} updated.`);

  // 3. Sync Initium Editions ('25 updated with real Wizarding World data + '24 Retro added)
  const initium25Poster = '/uploads/archive/events/2024-25/initium-2025-poster.jpg';
  const initium25Report = '/uploads/archive/events/2024-25/initium-2025-report.pdf';
  const initium25RevealReport = '/uploads/archive/events/2024-25/initium-25-theme-reveal-report.pdf';

  const initium25Categories = JSON.stringify([
    { name: 'STAND-UP COMEDY MEGA EVENT', bounty: 'HEADLINER: VINEETH SREENIVASAN (40-MIN LIVE SET)' },
    { name: 'MONOCHROMANCY (ART)', bounty: 'WINNER: DEBAJYOTI (AIT) • RUNNER-UP: SHARIKH KHAN (NHCE)' },
    { name: "WIZARDS' WHISPER (OPEN MIC)", bounty: '1ST: VARUN ADITHYA (MVJ) • 2ND: ASHRAY KRISHNA (SJU)' },
    { name: 'PARLIAMENTARY DEBATE', bounty: 'WINNERS: SIDDHARTH & CHARITH • RUNNERS-UP: MAANYA & JEEYA' },
    { name: 'HOCUS FOCUS (PHOTOGRAPHY)', bounty: '1ST: JYOTISMITA DAS (MSRUAS) • 2ND: YASHWIN (NHCE)' },
    { name: 'QUIZZITH (POP CULTURE QUIZ)', bounty: '1ST: TEAM SHAILESH • 2ND: TEAM ESHANI' },
    { name: 'PITCH THE SNITCH! (MAD ADS)', bounty: '1ST: THUKKALI GANG (UVCE) • 2ND: NICALE & TEAM (NHCE)' },
    { name: 'THE PENSIVE PAINT-OFF', bounty: '1ST: KHUSHI & MADHURA (MVJ) • 2ND: ARYA & PAWAN (NHCE)' },
    { name: 'AIRCRASH', bounty: '1ST: ABHAY S (SJU) • 2ND: KUSHIT GOWDA (NHCE)' },
    { name: 'ACCIO ACOUSTIC (INSTRUMENTAL)', bounty: '1ST: SANKET MANE (DSCE) • 2ND: EMMANUEL JOSEPH (MVJ)' }
  ]);
  const initium25Reports = JSON.stringify([
    { title: 'Initium 2025 Official Report', url: initium25Report },
    { title: 'Initium 2025 Theme Reveal Report', url: initium25RevealReport }
  ]);

  const existingInitium25 = await getOne('SELECT id FROM initium_editions WHERE year = 2025');
  if (existingInitium25) {
    await execute(
      `UPDATE initium_editions SET title = ?, theme = ?, description = ?, hero_poster_url = ?, prize_categories_json = ?, rules_pdf_url = ?, reports_json = ?, display_order = 2, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [
        "INITIUM '25",
        'Wizarding World',
        'Held on 16th May 2025, the 4th edition of NHCE\'s flagship intercollegiate literary fest brought "Wizarding World" to life with 10 creative competitions across literature, debate, art, and music, closing with a 40-minute stand-up comedy finale by Vineeth Sreenivasan.',
        initium25Poster,
        initium25Categories,
        initium25Report,
        initium25Reports,
        existingInitium25.id
      ]
    );
  } else {
    await execute(
      `INSERT INTO initium_editions (title, year, theme, description, hero_poster_url, prize_categories_json, rules_pdf_url, reports_json, status, display_order)
       VALUES (?, 2025, ?, ?, ?, ?, ?, ?, 'published', 2)`,
      [
        "INITIUM '25",
        'Wizarding World',
        'Held on 16th May 2025, the 4th edition of NHCE\'s flagship intercollegiate literary fest brought "Wizarding World" to life with 10 creative competitions across literature, debate, art, and music, closing with a 40-minute stand-up comedy finale by Vineeth Sreenivasan.',
        initium25Poster,
        initium25Categories,
        initium25Report,
        initium25Reports
      ]
    );
  }

  const initium24Poster = '/uploads/archive/events/2023-24/initium-2024-poster.jpeg';
  const initium24Report = '/uploads/archive/events/2023-24/initium-2024-report.pdf';
  const initium24RevealReport = '/uploads/archive/events/2023-24/initium-24-theme-reveal-report.pdf';

  const initium24Categories = JSON.stringify([
    { name: 'OPEN MIC — VINTAGE SHOWDOWN', bounty: 'WINNER: NICALE J • RUNNER-UP: DEEPAK SINGH' },
    { name: 'AIRCRASH — HIROSHIMA NAGASAKI', bounty: 'WINNERS: TOM ALBEN & ABHAY S (SJU)' },
    { name: 'DECLAMATION — ECHOES OF ERAS', bounty: 'WINNER: AARYAN AAYUSH (SJU) • RUNNER-UP: SENORITA PAUL (MVJCE)' },
    { name: 'COSPLAY — RETRO RENDEZVOUS', bounty: 'WINNERS: SAMRICHARD & SPOORTHI S' },
    { name: 'F FOR FEUD — QUIZ (20 TEAMS)', bounty: 'WINNERS: ANIRUDH & DIKSHIT M (BNMIT) • RUNNERS-UP: PRAJWAL & GAGAN (NHCE)' },
    { name: 'PARLIAMENTARY DEBATE', bounty: 'CHAMBER OF THE PEOPLE — INTERCOLLEGIATE POLICY CLASH' },
    { name: 'ART CHARADES — PAINTING', bounty: 'WINNERS: PRATYUSH MANGAL & ISHITA SAMPAT (NHCE)' },
    { name: 'TREBLE MAKERS (GROUP SINGING)', bounty: 'WINNER: AAROHAN (CMRIT) • RUNNER-UP: BMSCE' },
    { name: 'GAME OF TONES (INSTRUMENTAL)', bounty: 'WINNER: KANISHK (NHCE) • RUNNER-UP: VARUN (MVJCE)' }
  ]);
  const initium24Reports = JSON.stringify([
    { title: 'Initium 2024 Combined Report', url: initium24Report },
    { title: 'Initium 2024 Theme Reveal Report', url: initium24RevealReport }
  ]);

  const existingInitium24 = await getOne('SELECT id FROM initium_editions WHERE year = 2024');
  if (existingInitium24) {
    await execute(
      `UPDATE initium_editions SET title = ?, theme = ?, description = ?, hero_poster_url = ?, prize_categories_json = ?, rules_pdf_url = ?, reports_json = ?, display_order = 3, updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [
        "INITIUM '24",
        'Retro',
        'Held on 7th June 2024 by the Literary Club and Art Club of NHCE, INITIUM \'24 celebrated the "Retro" era with 9 intercollegiate competitions spanning open mic, parliamentary debate, declamation, cosplay, quizzing, painting, and music.',
        initium24Poster,
        initium24Categories,
        initium24Report,
        initium24Reports,
        existingInitium24.id
      ]
    );
  } else {
    await execute(
      `INSERT INTO initium_editions (title, year, theme, description, hero_poster_url, prize_categories_json, rules_pdf_url, reports_json, status, display_order)
       VALUES (?, 2024, ?, ?, ?, ?, ?, ?, 'published', 3)`,
      [
        "INITIUM '24",
        'Retro',
        'Held on 7th June 2024 by the Literary Club and Art Club of NHCE, INITIUM \'24 celebrated the "Retro" era with 9 intercollegiate competitions spanning open mic, parliamentary debate, declamation, cosplay, quizzing, painting, and music.',
        initium24Poster,
        initium24Categories,
        initium24Report,
        initium24Reports
      ]
    );
  }
  console.log('Initium editions synced (2026, 2025, 2024).');

  // 4. Sync NHMUN 2025 edition & real committees from official NHMUN-2025-Report-.pdf
  const nhmunPoster = '/uploads/archive/events/2024-25/nhmun-2025-poster.jpg';
  const nhmunReport = '/uploads/archive/events/2024-25/nhmun-2025-report.pdf';
  const nhmunOrienPoster = '/uploads/archive/events/2024-25/munsoc-orientation-2024-poster.jpeg';
  const nhmunOrienReport = '/uploads/archive/events/2024-25/munsoc-orientation-2024-report.pdf';

  const nhmunSecretariat = JSON.stringify({
    email: 'secretariat@nhmun.org',
    dates: '7th & 8th April 2025',
    venue: 'MBA Block, NHCE Campus',
    bestDelegation: 'CMRIT',
    reportPdfUrl: nhmunReport,
    orientationReportUrl: nhmunOrienReport,
    orientationPosterUrl: nhmunOrienPoster
  });

  const existingNhmun = await getOne('SELECT id FROM nhmun_editions WHERE year = 2025');
  let nhmunId;
  if (existingNhmun) {
    nhmunId = existingNhmun.id;
    await execute(
      `UPDATE nhmun_editions SET title = ?, description = ?, hero_media_url = ?, secretariat_info_json = ?, status = 'published', updated_at = CURRENT_TIMESTAMP WHERE id = ?`,
      [
        'NHMUN 2025',
        'Held on 7th & 8th April 2025 at NHCE Campus (MBA Block), New Horizon Model United Nations 2025 brought delegates from across Bengaluru together to debate national and international crises across AIPPM, UNHRC, and UNSC. Best Delegation: CMRIT.',
        nhmunPoster,
        nhmunSecretariat,
        nhmunId
      ]
    );
  } else {
    const res = await execute(
      `INSERT INTO nhmun_editions (title, year, description, hero_media_url, secretariat_info_json, status)
       VALUES ('NHMUN 2025', 2025, ?, ?, ?, 'published')`,
      [
        'Held on 7th & 8th April 2025 at NHCE Campus (MBA Block), New Horizon Model United Nations 2025 brought delegates from across Bengaluru together to debate national and international crises across AIPPM, UNHRC, and UNSC. Best Delegation: CMRIT.',
        nhmunPoster,
        nhmunSecretariat
      ]
    );
    nhmunId = res.lastID;
  }

  // Replace committees for NHMUN 2025 with the exact 3 simulated committees from the official report
  await execute('DELETE FROM nhmun_committees WHERE edition_id = ?', [nhmunId]);
  const realCommittees = [
    {
      name: 'ALL INDIA POLITICAL PARTIES MEET',
      code: 'AIPPM',
      delegate_count: 'BEST DELEGATE: LALUDHOMA',
      description: 'Deliberation on the sensitive security situation in the Northeast with special emphasis on AFSPA and the immigrant crisis across the Bangladesh and Myanmar border.',
      agenda: 'Security situation in the Northeast, AFSPA & Bangladesh-Myanmar border crisis',
      moderator_info: 'CHAIR: SOHAM SIDDHANTA • VC: TEJAS P V • MOD: ISHITA A SAMPAT',
      badge_type: 'PRIMARY'
    },
    {
      name: 'UNITED NATIONS HUMAN RIGHTS COUNCIL',
      code: 'UNHRC',
      delegate_count: 'BEST DELEGATE: BRAZIL',
      description: 'Addressing the impact of religious extremism on minority rights in South-East Asia and ensuring equal protection under international law.',
      agenda: 'Impact of religious extremism on minority rights in South-East Asia',
      moderator_info: 'CHAIR: ALBY MATHEW • VC: BHAAVAN PRABHAKAR • MOD: ANISH B',
      badge_type: 'SECONDARY'
    },
    {
      name: 'UNITED NATIONS SECURITY COUNCIL',
      code: 'UNSC',
      delegate_count: 'BEST DELEGATE: UNITED KINGDOM',
      description: 'Strengthening UNSC peacekeeping missions: reforming the rules of engagement and accountability with special emphasis on the Syrian conflict.',
      agenda: 'Strengthening UNSC peacekeeping missions & Syrian conflict accountability',
      moderator_info: 'CO-CHAIRS: UDDESHYA PANDEY & SUMIT SHINGARE • MOD: AADHYA SHARMA',
      badge_type: 'TERTIARY'
    }
  ];

  for (const c of realCommittees) {
    await execute(
      `INSERT INTO nhmun_committees (edition_id, name, code, delegate_count, description, agenda, moderator_info, badge_type)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [nhmunId, c.name, c.code, c.delegate_count, c.description, c.agenda, c.moderator_info, c.badge_type]
    );
  }
  console.log('NHMUN 2025 edition & 3 official committees synced.');
  process.exit(0);
}

run().catch((err) => {
  console.error('Archive import failed:', err);
  process.exit(1);
});
