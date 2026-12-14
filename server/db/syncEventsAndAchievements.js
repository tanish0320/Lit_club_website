const fs = require('fs');
const path = require('path');
const { initSchema, getOne, execute, query } = require('./index');

const ROOT_DIR = path.resolve(__dirname, '../..');

async function upsertEvent(ev) {
  const existing = await getOne('SELECT id FROM events WHERE slug = ?', [ev.slug]);
  if (existing) {
    await execute(
      `UPDATE events SET
        title = ?, date_start = ?, date_end = ?, year = ?, category = ?, venue = ?,
        short_description = ?, full_description = ?, poster_url = ?, report_pdf_url = ?,
        prize_info = ?, rules = ?, registration_link = ?, is_featured = ?, status = 'published',
        display_order = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        ev.title,
        ev.date_start,
        ev.date_end || null,
        ev.year,
        ev.category,
        ev.venue,
        ev.short_description,
        ev.full_description,
        ev.poster_url,
        ev.report_pdf_url,
        ev.prize_info || '',
        ev.rules || '',
        ev.registration_link || '',
        ev.is_featured ? 1 : 0,
        ev.display_order,
        existing.id
      ]
    );
    return existing.id;
  } else {
    const res = await execute(
      `INSERT INTO events (
        title, slug, date_start, date_end, year, category, venue, short_description,
        full_description, poster_url, report_pdf_url, prize_info, rules, registration_link,
        is_featured, status, display_order
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)`,
      [
        ev.title,
        ev.slug,
        ev.date_start,
        ev.date_end || null,
        ev.year,
        ev.category,
        ev.venue,
        ev.short_description,
        ev.full_description,
        ev.poster_url,
        ev.report_pdf_url,
        ev.prize_info || '',
        ev.rules || '',
        ev.registration_link || '',
        ev.is_featured ? 1 : 0,
        ev.display_order
      ]
    );
    return res.lastID;
  }
}

async function upsertAlbumWithPhotos(album, photos) {
  let existing = await getOne('SELECT id FROM gallery_albums WHERE slug = ?', [album.slug]);
  let albumId;
  if (existing) {
    albumId = existing.id;
    await execute(
      `UPDATE gallery_albums SET
        title = ?, date_str = ?, description = ?, event_id = ?, cover_image_url = ?,
        status = 'published', display_order = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [
        album.title,
        album.date_str,
        album.description,
        album.event_id || null,
        album.cover_image_url,
        album.display_order,
        albumId
      ]
    );
  } else {
    const res = await execute(
      `INSERT INTO gallery_albums (title, slug, date_str, description, event_id, cover_image_url, status, display_order)
       VALUES (?, ?, ?, ?, ?, ?, 'published', ?)`,
      [
        album.title,
        album.slug,
        album.date_str,
        album.description,
        album.event_id || null,
        album.cover_image_url,
        album.display_order
      ]
    );
    albumId = res.lastID;
  }

  for (const photo of photos) {
    const mediaExists = await getOne('SELECT id FROM media WHERE url = ?', [photo.url]);
    if (!mediaExists) {
      const diskPath = path.join(ROOT_DIR, 'public', photo.url.replace(/^\//, ''));
      const size = fs.existsSync(diskPath) ? fs.statSync(diskPath).size : 0;
      const ext = path.extname(photo.url).toLowerCase();
      const mime = ext === '.png' ? 'image/png' : 'image/jpeg';
      await execute(
        `INSERT INTO media (filename, original_name, file_type, file_size, url, alt_text, album_id)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [path.basename(photo.url), path.basename(photo.url), mime, size, photo.url, photo.alt_text, albumId]
      );
    } else {
      await execute('UPDATE media SET album_id = ?, alt_text = ? WHERE id = ?', [albumId, photo.alt_text, mediaExists.id]);
    }
  }
}

async function run() {
  await initSchema();

  // 1. Reorder existing events to match exact academic year & screenshot chronology
  const eventOrdering = [
    // 2026 - 2027 (year = 2026)
    { slug: 'traitors-doomsday-2026', year: 2026, display_order: 1, date_start: 'OCTOBER 7, 2026', category: 'Activity' },

    // 2025 - 2026 (year = 2025) — Screenshot 1 order
    { slug: 'among-us-in-real-life', year: 2025, display_order: 1 },
    { slug: 'pearson-specter-litt', year: 2025, display_order: 2 },
    { slug: 'colours-of-curiosity', year: 2025, display_order: 3 },
    { slug: 'ink-and-intrigue', year: 2025, display_order: 4 },
    { slug: 'initium-26-reveal', year: 2025, display_order: 5 },
    { slug: 'initium-2026', year: 2025, display_order: 6 },
    { slug: 'turncoat-debate', year: 2025, display_order: 7 },

    // 2024 - 2025 (year = 2024) — Screenshot 2 order
    { slug: 'house-of-secrets-2024', year: 2024, display_order: 1 },
    { slug: 'munsoc-orientation-2024', year: 2024, display_order: 2 },
    { slug: 'nhmun-2025', year: 2024, display_order: 3 },
    { slug: 'initium-25-theme-reveal', year: 2024, display_order: 4 },
    { slug: 'initium-2025', year: 2024, display_order: 5 },

    // 2023 - 2024 (year = 2023) — Screenshot 3 order
    { slug: 'open-mic-sargam-2023', year: 2023, display_order: 1 },
    { slug: 'turncoat-sargam-2023', year: 2023, display_order: 2 },
    { slug: 'among-us-in-real-life-2023', year: 2023, display_order: 3 },
    { slug: 'jersey-day-2024', year: 2023, display_order: 4 },
    { slug: 'chai-pe-charcha-2024', year: 2023, display_order: 5 },
    { slug: 'initium-24-theme-reveal', year: 2023, display_order: 6 },
    { slug: 'initium-2024', year: 2023, display_order: 7 }
  ];

  for (const item of eventOrdering) {
    if (item.date_start && item.category) {
      await execute(
        'UPDATE events SET year = ?, display_order = ?, date_start = ?, category = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = ?',
        [item.year, item.display_order, item.date_start, item.category, item.slug]
      );
    } else {
      await execute(
        'UPDATE events SET year = ?, display_order = ?, updated_at = CURRENT_TIMESTAMP WHERE slug = ?',
        [item.year, item.display_order, item.slug]
      );
    }
  }
  console.log('Reordered all existing events across 2023-24, 2024-25, 2025-26, and 2026-27.');

  // 2. Add/Update 2026-27 Events: Turncoat (Sargam 2026) & Pearson Specter Litt: Season Two
  const turncoat26Id = await upsertEvent({
    title: "TURNCOAT: SARGAM DEBATE '26",
    slug: 'turncoat-sargam-2026',
    date_start: 'OCTOBER 31, 2026',
    date_end: null,
    year: 2026,
    category: 'Debate',
    venue: 'CHANAKYA SEMINAR HALL',
    short_description:
      'Intercollegiate Senior Category turncoat debate at Sargam 2026 drawing 63 registrations from over 30 external colleges to argue both sides on cue.',
    full_description:
      'The art of argumentation took centre stage at Sargam 2026 as the Literary Club, NHCE hosted Turncoat, an intercollegiate debate competition for the Senior Category at Chanakya Seminar Hall. Challenging the conventional format of debate, participants argued both sides of a given topic, defending opposing viewpoints and switching stance at a moment\'s notice.\n\nWith 63 students registered from over 30 external colleges as well as other New Horizon institutions, each round demanded clarity of thought, persuasive expression, and rapid counterargument.\n\nOFFICIAL WINNERS:\n• First Place: Harlton Lejo Joseph (St. Joseph\'s College of Law)\n• Second Place: Jeeya Thapa (Kristu Jayanti University)\n• Third Place: Ananya Vinod (REVA University)',
    poster_url: '/uploads/turncoat-2026-poster.jpeg',
    report_pdf_url: '/uploads/turncoat-2026-report.pdf',
    prize_info: 'SARGAM 2026 SENIOR CATEGORY TROPHIES',
    rules:
      'Individual intercollegiate Senior Category debate. Speakers argue FOR and AGAINST the allotted topic, reversing stance immediately on moderator cue.',
    registration_link: '',
    is_featured: 1,
    display_order: 2
  });

  const psl2Id = await upsertEvent({
    title: 'PEARSON SPECTER LITT: SEASON TWO',
    slug: 'pearson-specter-litt-season-2',
    date_start: 'NOVEMBER 18, 2026',
    date_end: null,
    year: 2026,
    category: 'Debate',
    venue: 'CHANAKYA SEMINAR HALL & VC ROOM',
    short_description:
      'The courtroom debate returns! 16 advocate duos (32 participants) examined controversial cases, flipped coins for their side, and argued towards a verdict.',
    full_description:
      'The art of persuasion took centre stage as Pearson Specter Litt: Season 2 brought the intensity of a courtroom back to NHCE. Inspired by legal drama, the event challenged 32 students (16 duos) to research controversial cases and prepare to defend either side depending on the flip of a coin.\n\nCommencing at Chanakya Seminar Hall ("HQ") for rules briefing before moving into courtrooms across Chanakya Seminar Hall and the VC Room, teams presented evidence-backed cases, responded to rapid counterarguments, and demonstrated sharp reasoning, articulation, and poise.\n\nOFFICIAL WINNERS:\n• First Place: Narun Prajwal (1NH25AI096-T) & Pramod R (1NH24EE072)\n• Second Place: Mohammed Anas (1NH25CS338-T) & Mohit Kumar (1NH25CS342-T)',
    poster_url: '/uploads/psl-season-2-poster.jpeg',
    report_pdf_url: '/uploads/psl-season-2-report.pdf',
    prize_info: 'CHAMPION CERTIFICATES & COURTROOM HONORS',
    rules:
      'Teams of 2 advocates. Cases researched in advance; stance decided by coin toss before courtroom arguments across Chanakya Seminar Hall and VC Room.',
    registration_link: '',
    is_featured: 1,
    display_order: 3
  });

  console.log(`Synced 2026-27 events: Turncoat '26 (id=${turncoat26Id}), PSL Season Two (id=${psl2Id}).`);

  // 3. Add/Update Gallery Albums for PSL Season Two, Turncoat '26, and Kavyakatha Fest
  await upsertAlbumWithPhotos(
    {
      title: 'Pearson Specter Litt: Season Two',
      slug: 'psl-season-2-2026',
      date_str: 'NOVEMBER 18, 2026',
      description: 'Courtroom clashes, case arguments, and winner felicitations from Pearson Specter Litt: Season 2.',
      event_id: psl2Id,
      cover_image_url: '/uploads/psl-season-2-poster.jpeg',
      display_order: 0
    },
    [
      { url: '/uploads/gallery/psl2_1.png', alt_text: 'PSL Season 2 Winner Certificate Presentation' },
      { url: '/uploads/gallery/psl2_2.png', alt_text: 'PSL Season 2 Award Felicitation' },
      { url: '/uploads/gallery/psl2_3.jpeg', alt_text: 'PSL Season 2 Courtroom Session' },
      { url: '/uploads/gallery/psl2_4.jpeg', alt_text: 'PSL Season 2 Advocates Arguing Case' },
      { url: '/uploads/gallery/psl2_5.jpeg', alt_text: 'PSL Season 2 Cross-Examination Round' },
      { url: '/uploads/gallery/psl2_6.jpeg', alt_text: 'PSL Season 2 Participants Briefing' }
    ]
  );

  await upsertAlbumWithPhotos(
    {
      title: "Turncoat: Sargam '26 Highlights",
      slug: 'turncoat-sargam-2026',
      date_str: 'OCTOBER 31, 2026',
      description: 'Intercollegiate Senior Category turncoat debate moments and winners at Sargam 2026.',
      event_id: turncoat26Id,
      cover_image_url: '/uploads/turncoat-2026-poster.jpeg',
      display_order: 1
    },
    [
      { url: '/uploads/gallery/turncoat26_3.png', alt_text: 'Turncoat Sargam 2026 Winners & Judges' },
      { url: '/uploads/gallery/turncoat26_1.png', alt_text: 'Turncoat Sargam 2026 Trophy Presentation' },
      { url: '/uploads/gallery/turncoat26_2.png', alt_text: 'Turncoat Sargam 2026 Podium Speech' },
      { url: '/uploads/gallery/turncoat26_4.png', alt_text: 'Turncoat Sargam 2026 Organizing Team' },
      { url: '/uploads/gallery/turncoat26_5.png', alt_text: 'Turncoat Sargam 2026 Debate Round' }
    ]
  );

  await upsertAlbumWithPhotos(
    {
      title: 'Kavyakatha Intercollegiate Literary Fest (JAIN)',
      slug: 'jain-kavyakatha-2026',
      date_str: 'NOVEMBER 12-13, 2026',
      description: 'NHCE Literary Club contingent winning 4 intercollegiate titles at Kavyakatha, JAIN (Deemed-to-be University).',
      event_id: null,
      cover_image_url: '/uploads/achievements/kavyakatha_1.png',
      display_order: 1
    },
    [
      { url: '/uploads/achievements/kavyakatha_1.png', alt_text: 'NHCE Literary Club Winners at Kavyakatha Fest' },
      { url: '/uploads/achievements/kavyakatha_4.png', alt_text: 'Kavyakatha Winners with Faculty & Certificates' },
      { url: '/uploads/achievements/kavyakatha_5.png', alt_text: 'Malavika S Nair — 1st Place Debate (The Mad Hatter\'s Tea Party)' },
      { url: '/uploads/achievements/kavyakatha_3.png', alt_text: 'Sharon Davis — 1st Place Blackout Poetry Award' },
      { url: '/uploads/achievements/kavyakatha_2.png', alt_text: 'Literary Hunt Team Solving Clues at Kavyakatha' },
      { url: '/uploads/achievements/kavyakatha_6.png', alt_text: 'NHCE Participant Speaking at Kavyakatha' }
    ]
  );

  // 4. Add/Update Achievements from Literary_Club_Jain Fest Achuevement Report.pdf
  const kavyakathaAchievements = [
    {
      title: "The Mad Hatter's Tea Party — Debate",
      award_title: '1st Place',
      event_name: 'JAIN College – Kavyakatha Intercollegiate Literary Fest',
      recipients: 'Malavika S Nair (1NH24CS121)',
      academic_year: '2026 - 2027',
      achievement_date: 'NOVEMBER 12–13, 2026',
      category: 'Debate',
      description:
        "Secured First Place in 'The Mad Hatter's Tea Party' (Debate) at Kavyakatha, the two-day intercollegiate literary fest themed 'Once Upon a Time' organised by Etherea, The English Forum of JAIN (Deemed-to-be University), School of Sciences, Bengaluru. Competing against contingents from across Bengaluru, Malavika S Nair defended complex perspectives with eloquence and sharp rebuttal.\n\nVenue: JAIN (Deemed-to-be University), School of Sciences, Bengaluru\nNHCE Contingent Size: 13 Registered Students (4 Competition Victories)",
      image_url: '/uploads/achievements/kavyakatha_5.png',
      report_pdf_url: '/uploads/jain-fest-kavyakatha-achievement-report.pdf',
      is_featured: 1,
      display_order: 1
    },
    {
      title: 'Between the Lines — Blackout Poetry',
      award_title: '1st Place',
      event_name: 'JAIN College – Kavyakatha Intercollegiate Literary Fest',
      recipients: 'Sharon Davis (1NH25CS237-T)',
      academic_year: '2026 - 2027',
      achievement_date: 'NOVEMBER 12–13, 2026',
      category: 'Poetry',
      description:
        "Secured First Place in 'Between the Lines' (Blackout Poetry) at Kavyakatha, JAIN (Deemed-to-be University), School of Sciences, Bengaluru. Transforming ordinary newspaper excerpts into striking original poetic compositions under the fest theme 'Once Upon a Time', Sharon Davis brought home a top intercollegiate laurel for NHCE Literary Club.\n\nVenue: JAIN (Deemed-to-be University), School of Sciences, Bengaluru\nNHCE Contingent Size: 13 Registered Students (4 Competition Victories)",
      image_url: '/uploads/achievements/kavyakatha_3.png',
      report_pdf_url: '/uploads/jain-fest-kavyakatha-achievement-report.pdf',
      is_featured: 1,
      display_order: 2
    },
    {
      title: "The Marauder's Quest — Literary Hunt",
      award_title: 'Runner-Up',
      event_name: 'JAIN College – Kavyakatha Intercollegiate Literary Fest',
      recipients:
        'Tanish Renuka Suragihalli (1NH24AI176), Aadish Elijah Raghuraman (1NH23AI003), Malavika S Nair (1NH24CS121), Sai Alekhya Kakumanu (1NH25CS266-T)',
      academic_year: '2026 - 2027',
      achievement_date: 'NOVEMBER 12–13, 2026',
      category: 'General',
      description:
        "Clinched the Runner-Up position in 'The Marauder's Quest' (Literary Hunt) at Kavyakatha, JAIN (Deemed-to-be University), School of Sciences, Bengaluru. Navigating clues and literary riddles inspired by fictional worlds, the four-member NHCE team showcased deep literary knowledge, creative deduction, and seamless teamwork.\n\nVenue: JAIN (Deemed-to-be University), School of Sciences, Bengaluru",
      image_url: '/uploads/achievements/kavyakatha_1.png',
      report_pdf_url: '/uploads/jain-fest-kavyakatha-achievement-report.pdf',
      is_featured: 0,
      display_order: 3
    },
    {
      title: 'Isekai — Script Writing',
      award_title: 'Runner-Up',
      event_name: 'JAIN College – Kavyakatha Intercollegiate Literary Fest',
      recipients:
        'Mokshada Nilesh Sonar (1NH24AI088), Kenneth Joshua D (1NH25EE040-T), Shivani Mallikarjun Handral (1NH24CS198)',
      academic_year: '2026 - 2027',
      achievement_date: 'NOVEMBER 12–13, 2026',
      category: 'Writing',
      description:
        "Earned the Runner-Up finish in 'Isekai' (Script Writing) at Kavyakatha, JAIN (Deemed-to-be University), School of Sciences, Bengaluru. Crafting a nostalgic narrative journey through beloved fictional characters and stories under the 'Once Upon a Time' theme, the trio rounded out NHCE Literary Club's four-event medal haul.\n\nVenue: JAIN (Deemed-to-be University), School of Sciences, Bengaluru",
      image_url: '/uploads/achievements/kavyakatha_4.png',
      report_pdf_url: '/uploads/jain-fest-kavyakatha-achievement-report.pdf',
      is_featured: 0,
      display_order: 4
    }
  ];

  for (const ach of kavyakathaAchievements) {
    const existing = await getOne(
      'SELECT id FROM achievements WHERE title = ? AND event_name = ?',
      [ach.title, ach.event_name]
    );
    if (existing) {
      await execute(
        `UPDATE achievements SET
          award_title = ?, recipients = ?, academic_year = ?, achievement_date = ?,
          category = ?, description = ?, image_url = ?, report_pdf_url = ?,
          is_featured = ?, status = 'published', display_order = ?, updated_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [
          ach.award_title,
          ach.recipients,
          ach.academic_year,
          ach.achievement_date,
          ach.category,
          ach.description,
          ach.image_url,
          ach.report_pdf_url,
          ach.is_featured,
          ach.display_order,
          existing.id
        ]
      );
    } else {
      await execute(
        `INSERT INTO achievements (
          title, award_title, event_name, recipients, academic_year, achievement_date,
          category, description, image_url, report_pdf_url, is_featured, status, display_order
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?)`,
        [
          ach.title,
          ach.award_title,
          ach.event_name,
          ach.recipients,
          ach.academic_year,
          ach.achievement_date,
          ach.category,
          ach.description,
          ach.image_url,
          ach.report_pdf_url,
          ach.is_featured,
          ach.display_order
        ]
      );
    }
  }
  console.log('Synced 4 Kavyakatha Intercollegiate Literary Fest achievements.');

  // Print verification summary
  const allEvents = await query('SELECT year, display_order, title, date_start FROM events ORDER BY year DESC, display_order ASC, id DESC');
  console.log('\n--- VERIFIED EVENT ORDER ---');
  for (const e of allEvents) {
    console.log(`[${e.year}-${e.year + 1}] #${e.display_order} | ${e.title} (${e.date_start})`);
  }

  const allAch = await query('SELECT academic_year, display_order, award_title, title, category FROM achievements ORDER BY is_featured DESC, academic_year DESC, display_order ASC');
  console.log('\n--- VERIFIED ACHIEVEMENTS ---');
  for (const a of allAch) {
    console.log(`[${a.academic_year}] #${a.display_order} | ${a.award_title} | ${a.title} (${a.category})`);
  }

  process.exit(0);
}

run().catch((err) => {
  console.error('Sync failed:', err);
  process.exit(1);
});
