require('../config'); // loads .env
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { initSchema, getOne, execute } = require('./index');

// Use the password from the environment, or generate a random one and print it once.
const initialPassword = (envName, email) => {
  if (process.env[envName]) return process.env[envName];
  const password = crypto.randomBytes(12).toString('base64url');
  console.log(`Generated password for ${email}: ${password}  (save it now, it is not shown again)`);
  return password;
};

const seed = async () => {
  try {
    await initSchema();

    // 1. Seed Users
    const adminExists = await getOne('SELECT id FROM users WHERE email = ?', ['admin@nhce.edu']);
    if (!adminExists) {
      const adminHash = await bcrypt.hash(initialPassword('ADMIN_PASSWORD', 'admin@nhce.edu'), 10);
      await execute(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        ['Lit Club Admin', 'admin@nhce.edu', adminHash, 'ADMIN']
      );

      const editorHash = await bcrypt.hash(initialPassword('EDITOR_PASSWORD', 'editor@nhce.edu'), 10);
      await execute(
        'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        ['Lit Club Editor', 'editor@nhce.edu', editorHash, 'EDITOR']
      );
      console.log('Admin users seeded successfully.');
    }

    // 2. Seed Homepage Content
    const hpExists = await getOne('SELECT id FROM homepage_content WHERE id = 1');
    if (!hpExists) {
      await execute(
        `INSERT INTO homepage_content (
          id, hero_overline, hero_title, hero_subtitle, manifesto_quote, 
          metrics_json, verbs_json, dispatch_title, dispatch_subtitle, dispatch_text
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          1,
          'OFFICIAL STUDENT COLLECTIVE // 2026-2027',
          'LITERARY CLUB',
          'Words expressed, Emotions embraced, Literature revolutionised.',
          'NO BORING ESSAYS. NO POLITE SILENCE.',
          JSON.stringify([
            { stat: '420+', label: 'ACTIVE WORDSMITHS' },
            { stat: '₹1L+', label: 'INITIUM \'26 PRIZE POOL' },
            { stat: '10+', label: 'INTER-COLLEGE TITLES' }
          ]),
          JSON.stringify([
            { verb: 'WRITE', badge: 'FLASH FICTION & ZINES', sub: 'INK LAB // ROOM 304', desc: 'Pour unfiltered prose onto pulp. Our creative writing circle publishes the biannual print zine, hosts 20-minute rapid-fire flash fiction sprints, and turns everyday campus rumors into epic anthologies.' },
            { verb: 'ARGUE', badge: 'MODEL UNITED NATIONS', sub: 'DIPLOMATIC WING // AUDI 2', desc: 'Draft multi-state resolutions, survive midnight diplomatic crises, and negotiate global treaties under pressure in the NHMUN wing.' },
            { verb: 'PERFORM', badge: 'SPOKEN WORD & SLAM', sub: 'STAGE GUILD // AMPHITHEATER', desc: 'Grab the open mic. Bangalore performance poets train students in cadence, visceral storytelling, crowd control, and slam pacing.' },
            { verb: 'QUESTION', badge: 'PARLIAMENTARY DEBATES', sub: 'DISPUTATION ROOM // CS BLOCK', desc: 'Tear through fallacies. We challenge geopolitical orthodoxy, AI ethics, and judicial doctrine in 7-minute British Parliamentary format.' },
            { verb: 'DEBATE', badge: 'OXFORD RULES TOURNAMENT', sub: 'CROSSFIRE DERBY // SEMINAR 1', desc: 'Two sides. Zero compromise. Turncoat rounds, cross-examinations, and inter-branch rivalry where only sharp logic survives.' },
            { verb: 'CREATE', badge: 'PRINT CHRONICLES & DESIGN', sub: 'CREATIVE DESK // BELLANDUR', desc: 'Scrapbook layout artists, analog collage illustrators, and type nerds designing physical student publications that smell like real printer ink.' },
            { verb: 'STORYTELL', badge: 'OPEN MIC & ACOUSTIC', sub: 'NO-FILTER FRIDAYS // CANTEEN', desc: 'From hilarious Bangalore auto driver misadventures to heartfelt coming-of-age monologues, this is the student storytelling lounge.' },
            { verb: 'PROVOKE', badge: 'RADICAL THOUGHT LAB', sub: 'THE CRITIQUE CIRCLE', desc: 'Why follow conventional syllabus essays? We hold provocative panel teardowns of censorship, dystopian sci-fi, and intellectual rebellion.' }
          ]),
          'DISPATCH FROM BELLANDUR',
          'Where engineers drop code for cadences.',
          'We are the official literary & debate society of New Horizon College of Engineering. Founded by rebels who believe logic without rhetoric is hollow, we gather poets, policy debaters, slam performers, trivia masters, and storytellers under one chaotic, beautiful roof.'
        ]
      );
      console.log('Homepage content seeded.');
    }

    // 3. Seed Events
    const eventsCount = await getOne('SELECT COUNT(*) as cnt FROM events');
    if (eventsCount.cnt === 0) {
      const eventsData = [
        {
          title: 'TURNCOAT: DUAL STANCE DEBATE',
          slug: 'turncoat-debate',
          date_start: 'OCTOBER 2025',
          date_end: null,
          year: 2025,
          category: 'Debate',
          venue: 'CAMPUS SEMINAR HALL // NHCE',
          short_description: 'Fast-paced turncoat debate where speakers shift allegiance and reverse principles on command.',
          full_description: 'A turncoat is a person who shifts allegiance from one loyalty or ideal to another, reversing principles and challenging logical agility under pressure. 47 participants engaged in fierce rounds of impromptu persuasion across multiple knockout stages.\n\nOFFICIAL RESULTS & WINNERS:\n• 1st Place: Harshil R Kabir (NHPU) — ₹5,000 Cash Prize\n• 2nd Place: Bhavish N (NHPU) — ₹4,000 Cash Prize\n• 3rd Place: Chaitra Shidhalingannavar — ₹3,000 Cash Prize',
          poster_url: '/uploads/turncoat-poster.png',
          report_pdf_url: '/uploads/turncoat-report.pdf',
          prize_info: '₹12,000 CASH PRIZES (₹5K / ₹4K / ₹3K)',
          rules: 'Impromptu topic allotment. Speakers must switch stance between FOR and AGAINST immediately upon the moderator\'s bell. Judged on rhetorical consistency, rebuttal agility, and poise.',
          registration_link: '',
          is_featured: 1,
          status: 'published',
          display_order: 7
        },
        {
          title: 'AMONG US IN REAL LIFE',
          slug: 'among-us-in-real-life',
          date_start: 'OCTOBER 31, 2025',
          date_end: null,
          year: 2025,
          category: 'Activity',
          venue: 'TEJAS SEMINAR HALL & NHCE CAMPUS',
          short_description: 'Social-deduction campus adventure bringing 120 students together for fast-paced missions, puzzles, and impostor investigations.',
          full_description: 'Inspired by the globally popular social-deduction game, 100-120 eager participants assembled at Tejas Seminar Hall HQ before fanning across campus venues. Crewmates completed brainstorming puzzles, lock-opening challenges, crosswords, wheel spins, pick-and-speak, spell-bees, and basketball shots while unmasking saboteurs.\n\nOFFICIAL WINNERS:\n• First Place: Uzair Rizwan (1NH24DS110-T)\n• Second Place: Dheeraj Kumar (1NH23AI158)',
          poster_url: '/uploads/among-us-poster.png',
          report_pdf_url: '/uploads/among-us-report.pdf',
          prize_info: 'WINNER CERTIFICATES & EXCLUSIVE CLUB MERCH',
          rules: 'HQ briefing mandatory at Tejas Seminar Hall. Individual play across multiple checkpoints. Speed, puzzle completion, and deduction determine qualifiers.',
          registration_link: '',
          is_featured: 1,
          status: 'published',
          display_order: 1
        },
        {
          title: 'PEARSON SPECTER LITT: COURTROOM DEBATE',
          slug: 'pearson-specter-litt',
          date_start: 'NOVEMBER 10, 2025',
          date_end: null,
          year: 2025,
          category: 'Debate',
          venue: 'CHANAKYA SEMINAR HALL',
          short_description: 'Suits-themed courtroom battle where 16 advocate duos argue complex litigation, statutory interpretation, and theatrical cross-examination.',
          full_description: 'Transforming Chanakya Seminar Hall into a high-stakes corporate courtroom, 16 duos (32 advocates) argued intricate cases before a live audience and faculty bench. Multiple rounds tested statutory interpretation, courtroom demeanor, and rhetorical sharpness.\n\nOFFICIAL WINNERS:\n• Best Lawyers of Pearson Specter Litt: Anshuman Panda (1NH24AI144-T) & Tanish Renuka Suragihalli (1NH24AI109-T)\n• Runner-Ups: Shildon Max Millan M (1NH24EE035-T) & Mohammad Saqib Junaid Khan (1NH24EE030-T)',
          poster_url: '/uploads/psl-poster.png',
          report_pdf_url: '/uploads/psl-report.pdf',
          prize_info: 'CONFERRED "BEST LAWYERS OF PSL" + TROPHIES',
          rules: 'Teams of 2 advocates representing defense and prosecution. 15 minutes preparation per case dossier. Structure: Opening Arguments (3 min), Rebuttal & Cross (4 min), Closing Submissions (2 min).',
          registration_link: '',
          is_featured: 1,
          status: 'published',
          display_order: 2
        },
        {
          title: 'COLOURS OF CURIOSITY: COVER DESIGN',
          slug: 'colours-of-curiosity',
          date_start: 'NOVEMBER 24, 2025',
          date_end: null,
          year: 2025,
          category: 'Design',
          venue: 'NIRVANA // NHCE CAMPUS',
          short_description: 'Creative book cover design competition exploring visual storytelling, literary symbolism, typography, and aesthetic interpretation.',
          full_description: 'Colours of Curiosity challenged students to visually express narrative essence through cover art. Spanning fiction, fantasy, philosophy, mystery, and contemporary literature, artworks were presented to and evaluated by guest bestselling author Bishhal Paull.\n\nOFFICIAL WINNERS:\n• Winner: Sharikh Khan (1NH24AI553-T)\n• Runner-up: Ashwath Narayan (1NH24ME035-T)',
          poster_url: '/uploads/colours-of-curiosity-poster.png',
          report_pdf_url: '/uploads/colours-of-curiosity-report.pdf',
          prize_info: 'WINNER CITATIONS & AUTHOR RECOGNITION',
          rules: 'Original digital illustration, hand-drawn art, or mixed media. 90-minute design sprint followed by 2-minute concept pitch.',
          registration_link: '',
          is_featured: 0,
          status: 'published',
          display_order: 3
        },
        {
          title: 'INK AND INTRIGUE: AUTHOR EVENING WITH BISHHAL PAULL',
          slug: 'ink-and-intrigue',
          date_start: 'NOVEMBER 26, 2025',
          date_end: null,
          year: 2025,
          category: 'Writing',
          venue: 'FALCONRY SEMINAR HALL',
          short_description: 'An immersive literary evening centered around storytelling, narrative craft, and an exclusive masterclass with bestselling author Bishhal Paull.',
          full_description: 'Falconry Seminar Hall hosted 190 students for an unforgettable literary masterclass with bestselling author Bishhal Paull. Covering narrative discipline, character layering, overcoming writer\'s block, modern publishing routes, a live reading, and book signings.',
          poster_url: '/uploads/ink-and-intrigue-poster.jpeg',
          report_pdf_url: '/uploads/ink-and-intrigue-report.pdf',
          prize_info: 'BOOK SIGNINGS & EXCLUSIVE AUTHOR INTERACTION',
          rules: 'Open to all NHCE students and faculty. Pre-registration recommended for preferred auditorium seating.',
          registration_link: '',
          is_featured: 1,
          status: 'published',
          display_order: 4
        },
        {
          title: 'INITIUM \'26: THEME AND ARTIST REVEAL',
          slug: 'initium-26-reveal',
          date_start: 'MARCH 31, 2026',
          date_end: null,
          year: 2025,
          category: 'Flagship Fest',
          venue: 'OPEN STAGE // NHCE CAMPUS',
          short_description: 'Grand reveal event unveiling the Vegas theme, festival banners, prize pool, and star guest lineup for Initium 2026.',
          full_description: 'Organized by the Literary Club in collaboration with Music, Media, Dance, Fashion and Art Clubs, the grand reveal introduced the glamorous "Vegas" theme of Initium 2026 along with festival teasers, trailer screening, and official festival schedule announcement.',
          poster_url: '/uploads/initium-26-reveal-poster.png',
          report_pdf_url: '/uploads/initium-theme-reveal-report.pdf',
          prize_info: 'FEST MERCH & EARLY ACCESS PASSES',
          rules: 'Open campus celebration. 4:00 PM onwards at the Open Stage.',
          registration_link: 'https://initiumnhce.in',
          is_featured: 0,
          status: 'published',
          display_order: 5
        },
        {
          title: 'INITIUM \'26: VEGAS (INTERCOLLEGIATE FEST)',
          slug: 'initium-2026',
          date_start: 'APRIL 27, 2026',
          date_end: 'APRIL 28, 2026',
          year: 2025,
          category: 'Flagship Fest',
          venue: 'CAMPUS AUDITORIUMS, TEJAS HALL, LIBRARY & QUADRANGLE',
          short_description: 'NHCE\'s premier 2-day intercollegiate festival celebrating ideas, debate, literature, and performing arts with ₹1,00,000+ in prizes.',
          full_description: 'The biggest edition yet! Theme "Vegas". 10+ competitions spanning debate, open mics, esports, ramp walk, dance, and auctions, crowned by a 40-minute stand-up comedy performance by Shamik Chakrabarti to a 450+ crowd.\n\nOFFICIAL EVENT RESULTS:\n1. Open Mic (The Late Night Special): Winner - Lakshmisha R (NHCM), Runner-up - Aden V Godly (NHCE)\n2. Aircrash (Skyfall): Winner - Mohammed Asim (DSCE), Runner-up - Mithil D (NHCE)\n3. IPL Mega Auction: Winners - MKPM RV Institute of Legal Studies; Runners-up - NHCE\n4. Lucky Jenga (Tower Building): Winners - Priya Varshitha & Keerthana J (NHCE); Runners-up - Yashaswini B & Yashas S U (Sapthagiri / Presidency)\n5. Clash Royale (Clash of Kings): Winner - Aryan Gupta (MVJCE), Runner-up - Ashank D (NHCE)\n6. BGMI Esports (BGNS): Winner - Team God X (NHCE); Runner-up - Team RV (NHCE)\n7. Solo Instrumental (The Silver Spotlight): Winner - Leema Rose (Christ University), Runner-up - Immanuel David (MCC)\n8. Solo Ramp Walk (Sin City Silhouettes): Winner - Praykyath Gowda (NHCE), Runner-up - Parimala Shetty (East West)\n9. Solo Dance (All-in Showdown): Winner - Nova / Gowtham (East Point College), Runner-up - Chuckles (National College)\n10. Duet Dance (Two of a Kind): Winner - Newgen Crew (NHCK), Runner-up - Duality (NHCE)',
          poster_url: '/uploads/initium-26-vegas-poster.png',
          report_pdf_url: '/uploads/initium-2026-report.pdf',
          prize_info: '₹1,00,000+ CASH PRIZE POOL',
          rules: 'Intercollegiate registration open to undergraduate and postgraduate students with valid college ID. Cross-institution contingents permitted for esports and auctions.',
          registration_link: 'https://initiumnhce.in',
          is_featured: 1,
          status: 'published',
          display_order: 6
        }
      ];

      for (const e of eventsData) {
        await execute(
          `INSERT INTO events (
            title, slug, date_start, date_end, year, category, venue, short_description,
            full_description, poster_url, report_pdf_url, prize_info, rules, registration_link,
            is_featured, status, display_order
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            e.title, e.slug, e.date_start, e.date_end, e.year, e.category, e.venue,
            e.short_description, e.full_description, e.poster_url, e.report_pdf_url, e.prize_info,
            e.rules, e.registration_link, e.is_featured, e.status, e.display_order
          ]
        );
      }
      console.log('Events seeded.');
    }

    // 4. Seed Initium Editions
    const initiumCount = await getOne('SELECT COUNT(*) as cnt FROM initium_editions');
    if (initiumCount.cnt === 0) {
      await execute(
        `INSERT INTO initium_editions (
          title, year, theme, description, hero_poster_url, prize_categories_json, rules_pdf_url, reports_json, status, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          'INITIUM \'26',
          2026,
          'Vegas',
          'The premier intercollegiate festival of New Horizon College of Engineering. 2 adrenaline-fueled days of debate, slam poetry, esports, and performing arts with ₹1,00,000+ in prizes, culminating in a headline stand-up comedy performance by Shamik Chakrabarti.',
          '/uploads/initium-26-vegas-poster.png',
          JSON.stringify([
            { name: 'STAND-UP COMEDY HEADLINER', bounty: 'LIVE WITH SHAMIK CHAKRABARTI (450+ ATTENDEES)' },
            { name: 'THE LATE NIGHT SPECIAL (OPEN MIC)', bounty: 'WINNER: LAKSHMISHA R (NHCM)' },
            { name: 'SKYFALL: AIRCRASH DRAMA', bounty: 'WINNER: MOHAMMED ASIM (DSCE)' },
            { name: 'IPL MEGA AUCTION DERBY', bounty: 'WINNERS: MKPM RVILS CONTINGENT' },
            { name: 'LUCKY JENGA TOWER BUILDING', bounty: 'WINNERS: PRIYA VARSHITHA & KEERTHANA J' },
            { name: 'CLASH OF KINGS (CLASH ROYALE)', bounty: 'WINNER: ARYAN GUPTA (MVJCE)' },
            { name: 'BGNS: BGMI ESPORTS CHAMPIONSHIP', bounty: 'WINNERS: TEAM GOD X (NHCE)' },
            { name: 'THE SILVER SPOTLIGHT (INSTRUMENTAL)', bounty: 'WINNER: LEEMA ROSE (CHRIST UNIVERSITY)' },
            { name: 'SIN CITY SILHOUETTES (RAMP WALK)', bounty: 'WINNER: PRAYKYATH GOWDA (NHCE)' },
            { name: 'ALL-IN SHOWDOWN (SOLO DANCE)', bounty: 'WINNER: NOVA / GOWTHAM (EAST POINT)' },
            { name: 'TWO OF A KIND (DUET DANCE)', bounty: 'WINNERS: NEWGEN CREW (NHCK)' }
          ]),
          '/uploads/initium-2026-report.pdf',
          JSON.stringify([{ title: 'Initium 2026 Official Report', url: '/uploads/initium-2026-report.pdf' }]),
          'published',
          1
        ]
      );
      await execute(
        `INSERT INTO initium_editions (
          title, year, theme, description, hero_poster_url, prize_categories_json, rules_pdf_url, reports_json, status, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          'INITIUM \'25',
          2025,
          'Theme & Artist Reveal',
          'Official launch of the intercollegiate literary fest with banner unveilings, live performances, and guest artist announcement.',
          '/uploads/initium-26-reveal-poster.png',
          JSON.stringify([
            { name: 'STAND-UP COMEDY SPECIAL', bounty: 'GUEST ARTIST VINEETH SRINIVASAN' },
            { name: 'INTER-CLUB COLLABORATION', bounty: 'LITERARY, MUSIC, MEDIA & ART CLUBS' }
          ]),
          '/uploads/initium-theme-reveal-report.pdf',
          JSON.stringify([{ title: 'Initium 2025 Theme Reveal Report', url: '/uploads/initium-theme-reveal-report.pdf' }]),
          'published',
          2
        ]
      );
      console.log('Initium editions seeded.');
    }

    // 5. Seed NHMUN Editions & Committees
    const nhmunCount = await getOne('SELECT COUNT(*) as cnt FROM nhmun_editions');
    if (nhmunCount.cnt === 0) {
      const nhmunRes = await execute(
        `INSERT INTO nhmun_editions (
          title, year, description, hero_media_url, secretariat_info_json, status
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          'NHMUN 2025',
          2025,
          'The 7th Edition of New Horizon Model United Nations is an arena of diplomatic consensus and strategic crisis resolution.',
          '/uploads/DSC_0082_1790445017740.JPG',
          JSON.stringify({ email: 'secretariat@nhmun.org', phone: '+91 98860 12345', secGen: 'Divya Shankar' }),
          'published'
        ]
      );

      const edId = nhmunRes.lastID;
      const committees = [
        { name: 'GENERAL ASSEMBLY', code: 'UNGA - DISEC', delegate_count: '80 DELEGATES', description: 'Disarmament & International Security: Regulation of Autonomous AI Weapon Systems in Civil Conflicts.', agenda: 'Regulation of Autonomous AI Weapon Systems in Civil Conflicts', moderator: 'CHAIR CO-DIRECTORATE', badge_type: 'PRIMARY' },
        { name: 'SECURITY COUNCIL', code: 'UNSC', delegate_count: 'CRISIS CABAL', description: 'Continuous Crisis Committee: Maritime Sovereignty, Choke-Point Disruptions & Asymmetric Escalation.', agenda: 'Maritime Sovereignty, Choke-Point Disruptions & Asymmetric Escalation', moderator: 'VETO POWERS ACTIVE', badge_type: 'SECONDARY' },
        { name: 'ALL INDIA MEET', code: 'AIPPM', delegate_count: 'INDIAN PARLIAMENT', description: 'Review of Inter-State Water Treaties, Federal Fiscal Autonomy, and Electoral Reform Frameworks.', agenda: 'Inter-State Water Treaties & Federal Fiscal Autonomy', moderator: 'BILINGUAL (EN/HINDI)', badge_type: 'TERTIARY' },
        { name: 'PRESS CORPS', code: 'IPC', delegate_count: 'FOURTH ESTATE', description: 'Investigative journalism, press conferences, leaked communiqués, photojournalism, and midnight gazettes.', agenda: 'Fourth Estate Investigative Coverage & Midnight Gazettes', moderator: 'CHIEF EDITORS BENCH', badge_type: 'PRIMARY' }
      ];

      for (const c of committees) {
        await execute(
          `INSERT INTO nhmun_committees (
            edition_id, name, code, delegate_count, description, agenda, moderator_info, badge_type
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [edId, c.name, c.code, c.delegate_count, c.description, c.agenda, c.moderator, c.badge_type]
        );
      }
      console.log('NHMUN edition & committees seeded.');
    }

    // 6. Seed Literary Pieces
    const piecesCount = await getOne('SELECT COUNT(*) as cnt FROM literary_pieces');
    if (piecesCount.cnt === 0) {
      const pieces = [
        {
          title: 'Metaphors in Bangalore Traffic',
          slug: 'metaphors-in-bangalore-traffic',
          author: 'Ananya R.',
          author_dept: 'CSE 3rd Year',
          category: 'POETRY',
          excerpt: 'We measure patience not in minutes, but in Silk Board traffic lights turning amber twice before our wheels can turn half an inch...',
          content: 'We measure patience not in minutes, but in Silk Board traffic lights turning amber twice before our wheels can turn half an inch. We breathe dust and imagine it is stardust. The auto meter clicks like an anxious heartbeat, ticking against our deadlines, while the rain wipes clean every excuse we prepared for arriving late.',
          publication_date: 'JAN 15, 2025',
          is_featured: 1
        },
        {
          title: 'The Art of Constructive Disagreement',
          slug: 'art-of-constructive-disagreement',
          author: 'Rahul S.',
          author_dept: 'AIML 2nd Year',
          category: 'DEBATE REFLECTION',
          excerpt: 'True debate isn\'t winning an applause meter. It\'s walking into a room convinced of your own thesis, having someone shatter three premises...',
          content: 'True debate isn\'t winning an applause meter. It\'s walking into a room convinced of your own thesis, having someone shatter three of your foundational premises in four minutes, and thanking them because now your argument has to grow backbone. Engineers who cannot handle rebuttal build fragile systems.',
          publication_date: 'JAN 20, 2025',
          is_featured: 1
        }
      ];

      for (const p of pieces) {
        await execute(
          `INSERT INTO literary_pieces (
            title, slug, author, author_dept, category, excerpt, content, publication_date, is_featured
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [p.title, p.slug, p.author, p.author_dept, p.category, p.excerpt, p.content, p.publication_date, p.is_featured]
        );
      }
      console.log('Literary pieces seeded.');
    }

    // 7. Committee Members are preserved and not overwritten!
    console.log('Committee members preserved.');

    // 8. Seed Announcements
    const ancCount = await getOne('SELECT COUNT(*) as cnt FROM announcements');
    if (ancCount.cnt === 0) {
      await execute(
        `INSERT INTO announcements (
          title, message, cta_text, cta_url, status, display_order
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          'INITIUM \'26 VEGAS — INTERCOLLEGIATE FEST RESULTS PUBLISHED',
          'Official festival reports, competition winner rosters, and stand-up comedy highlights with Shamik Chakrabarti are now available in the portal!',
          'EXPLORE FESTIVAL DOSSIER ★',
          '/events/initium-2026',
          'active',
          1
        ]
      );
      await execute(
        `INSERT INTO announcements (
          title, message, cta_text, cta_url, status, display_order
        ) VALUES (?, ?, ?, ?, ?, ?)`,
        [
          'TURNCOAT & PEARSON SPECTER LITT CHAMPIONS HONORED',
          'Congratulations to Harshil R Kabir, Anshuman Panda, and Tanish Renuka Suragihalli for clinching top laurels in our flagship debating battles!',
          'INSPECT EVENT REPORTS ⚡',
          '/events',
          'active',
          2
        ]
      );
      console.log('Announcements seeded.');
    }

    console.log('All database seeds applied successfully!');
  } catch (err) {
    console.error('Error seeding database:', err);
  }
};

seed();
