import { ROLE_TO_GROUP, type ExactRole, type FootballPlayer } from './types.ts';

interface ClubMove {
  club: string;
  clubEn: string;
  league: string;
  tags?: string[];
}

const CLUB = {
  // Premier League
  arsenal: { club: 'أرسنال', clubEn: 'Arsenal', league: 'Premier League' },
  astonVilla: { club: 'أستون فيلا', clubEn: 'Aston Villa', league: 'Premier League' },
  bournemouth: { club: 'بورنموث', clubEn: 'Bournemouth', league: 'Premier League' },
  chelsea: { club: 'تشيلسي', clubEn: 'Chelsea', league: 'Premier League' },
  everton: { club: 'إيفرتون', clubEn: 'Everton', league: 'Premier League' },
  liverpool: { club: 'ليفربول', clubEn: 'Liverpool', league: 'Premier League' },
  manCity: { club: 'مانشستر سيتي', clubEn: 'Man City', league: 'Premier League' },
  manUnited: { club: 'مانشستر يونايتد', clubEn: 'Man United', league: 'Premier League' },
  newcastle: { club: 'نيوكاسل', clubEn: 'Newcastle', league: 'Premier League' },
  forest: { club: 'نوتنغهام فورست', clubEn: 'Nottingham Forest', league: 'Premier League' },
  sunderland: { club: 'سندرلاند', clubEn: 'Sunderland', league: 'Premier League' },
  tottenham: { club: 'توتنهام', clubEn: 'Tottenham', league: 'Premier League' },
  // La Liga
  atletico: { club: 'أتلتيكو مدريد', clubEn: 'Atletico Madrid', league: 'La Liga' },
  barcelona: { club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga' },
  deportivo: { club: 'ديبورتيفو لا كورونيا', clubEn: 'Deportivo', league: 'La Liga' },
  getafe: { club: 'خيتافي', clubEn: 'Getafe', league: 'La Liga' },
  leganes: { club: 'ليجانيس', clubEn: 'Leganes', league: 'La Liga' },
  realMadrid: { club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga' },
  sevilla: { club: 'إشبيلية', clubEn: 'Sevilla', league: 'La Liga' },
  // Serie A
  acMilan: { club: 'ميلان', clubEn: 'AC Milan', league: 'Serie A' },
  roma: { club: 'روما', clubEn: 'AS Roma', league: 'Serie A' },
  bologna: { club: 'بولونيا', clubEn: 'Bologna', league: 'Serie A' },
  como: { club: 'كومو', clubEn: 'Como', league: 'Serie A' },
  fiorentina: { club: 'فيورنتينا', clubEn: 'Fiorentina', league: 'Serie A' },
  inter: { club: 'إنتر ميلان', clubEn: 'Inter Milan', league: 'Serie A' },
  juventus: { club: 'يوفنتوس', clubEn: 'Juventus', league: 'Serie A' },
  napoli: { club: 'نابولي', clubEn: 'Napoli', league: 'Serie A' },
  udinese: { club: 'أودينيزي', clubEn: 'Udinese', league: 'Serie A' },
  // Bundesliga
  bayern: { club: 'بايرن ميونخ', clubEn: 'Bayern Munich', league: 'Bundesliga' },
  dortmund: { club: 'بوروسيا دورتموند', clubEn: 'Dortmund', league: 'Bundesliga' },
  leverkusen: { club: 'باير ليفركوزن', clubEn: 'Leverkusen', league: 'Bundesliga' },
  leipzig: { club: 'لايبزيج', clubEn: 'RB Leipzig', league: 'Bundesliga' },
  // Ligue 1
  lyon: { club: 'ليون', clubEn: 'Lyon', league: 'Ligue 1' },
  monaco: { club: 'موناكو', clubEn: 'Monaco', league: 'Ligue 1' },
  psg: { club: 'باريس سان جيرمان', clubEn: 'PSG', league: 'Ligue 1' },
} as const satisfies Record<string, ClubMove>;

/**
 * Modern players removed from the Top 5 European Leagues roster for 2026–27
 * (departed to non-Top-5 leagues, retired, or deceased).
 */
export const REMOVED_MODERN_IDS_2026 = new Set<string>([
  'gk-ederson', // Fenerbahçe
  'gk-terstegen', // Ajax (loan)
  'gk-onana', // Trabzonspor (loan)
  'gk-sommer', // Club Brugge
  'cb-acerbi', // Retired
  'cb-ake', // Fenerbahçe
  'cb-inigo', // Al-Nassr
  'lb-theo', // Al-Hilal
  'lb-henrique', // Ajax
  'rb-walker', // Burnley (Championship)
  'cdm-partey', // Al-Shabab
  'cm-reijnders', // Al-Qadsiah
  'cm-gundogan', // Galatasaray
  'cm-depaul', // Inter Miami
  'cam-brandt', // Ajax
  'cam-griezmann', // Orlando City
  'cam-muller', // Vancouver Whitecaps
  'lw-son', // Los Angeles FC
  'lw-leao', // Galatasaray
  'lw-coman', // Al-Nassr
  'lw-trossard', // Beşiktaş
  'lw-martinelli', // Al-Hilal
  'rw-salah', // Trabzonspor
  'rw-sane', // Galatasaray
  'rw-greenwood', // Fenerbahçe
  'st-lewandowski', // Chicago Fire
  'st-nunez', // Al-Hilal / Al-Diriyah
  'st-watkins', // Al-Hilal
  'st-lukaku', // Fenerbahçe
  'st-vlahovic', // Beşiktaş
  'st-retegui', // Al-Qadsiah
  'st-lacazette', // Neom SC
  'st-jota', // Deceased (July 2025)
]);

/**
 * Verified 2026–27 Top 5 League club transfers for existing modern players.
 */
export const TRANSFERS_2026_27: Record<string, ClubMove> = {
  // Goalkeepers
  'gk-donnarumma': CLUB.manCity,
  'gk-rulli': CLUB.manCity,
  'gk-emimartinez': CLUB.chelsea,
  'gk-mamardashvili': CLUB.liverpool,
  'gk-vicario': CLUB.juventus,
  'gk-chevalier': CLUB.psg,
  'gk-hradecky': CLUB.monaco,
  'gk-digregorio': CLUB.bournemouth,

  // Defenders
  'cb-araujo': CLUB.liverpool,
  'cb-konate': CLUB.realMadrid,
  'cb-stones': CLUB.inter,
  'cb-akanji': CLUB.inter,
  'cb-romero': CLUB.atletico,
  'cb-tah': CLUB.bayern,
  'cb-alaba': CLUB.udinese,
  'cb-gimenez': CLUB.deportivo,
  'lb-robertson': CLUB.tottenham,
  'lb-aitnouri': CLUB.manCity,
  'lb-grimaldo': CLUB.atletico,
  'lb-digne': CLUB.psg,
  'rb-trent': CLUB.realMadrid,
  'rb-frimpong': CLUB.liverpool,
  'rb-dumfries': CLUB.realMadrid,
  'rb-carvajal': CLUB.getafe,
  'rb-molina': CLUB.roma,

  // Midfielders
  'cdm-rodri': CLUB.barcelona,
  'cdm-zubimendi': CLUB.arsenal,
  'cdm-tonali': CLUB.tottenham,
  'cdm-xhaka': CLUB.sunderland,
  'cdm-yfofana': CLUB.sevilla,
  'cdm-casado': CLUB.deportivo,
  'cm-debruyne': CLUB.napoli,
  'cm-bernardo': CLUB.realMadrid,
  'cm-guimaraes': CLUB.arsenal,
  'cm-tielemans': CLUB.manUnited,
  'cm-goretzka': CLUB.astonVilla,
  'cm-curtis': CLUB.inter,
  'cm-rabiot': CLUB.acMilan,
  'cam-wirtz': CLUB.liverpool,
  'cam-cherki': CLUB.manCity,
  'cam-eze': CLUB.arsenal,
  'cam-xavisimons': CLUB.tottenham,
  'cam-baena': CLUB.atletico,
  'cam-nkunku': CLUB.leipzig,
  'cam-kangin': CLUB.atletico,

  // Attackers
  'lw-luisdiaz': CLUB.bayern,
  'lw-gordon': CLUB.barcelona,
  'lw-adeyemi': CLUB.barcelona,
  'lw-lookman': CLUB.atletico,
  'lw-garnacho': CLUB.astonVilla,
  'lw-grealish': CLUB.everton,
  'lw-benseghir': CLUB.leverkusen,
  'rw-madueke': CLUB.arsenal,
  'rw-mbeumo': CLUB.manUnited,
  'rw-savinho': CLUB.tottenham,
  'rw-ferran': CLUB.psg,
  'rw-semenyo': CLUB.manCity,
  'st-isak': CLUB.liverpool,
  'st-ekitike': CLUB.liverpool,
  'st-marmoush': CLUB.tottenham,
  'st-sesko': CLUB.manUnited,
  'st-cunha': CLUB.manUnited,
  'st-hojlund': CLUB.napoli,
  'st-jdavid': CLUB.atletico,
  'st-openda': CLUB.lyon,
  'st-ramos-psg': CLUB.acMilan,
  'st-joaopedro': CLUB.chelsea,
  'st-jackson': CLUB.astonVilla,
  'st-jesus': CLUB.barcelona,
  'st-dovbyk': CLUB.bologna,
  'st-kean': CLUB.como,
  'st-morata': CLUB.leganes,
};

function mk(
  id: string,
  nameAr: string,
  nameEn: string,
  aliases: string[],
  roleLabel: ExactRole,
  ovr: number,
  ratings: [number, number, number, number, number],
  move: ClubMove,
  nation: string,
  nationCode: string,
  tags: string[],
  shirtNumber: number
): FootballPlayer {
  return {
    id,
    nameAr,
    nameEn,
    aliases,
    position: ROLE_TO_GROUP[roleLabel],
    roleLabel,
    ovr,
    ratings: {
      pac: ratings[0],
      sho: ratings[1],
      pas: ratings[2],
      def: ratings[3],
      phy: ratings[4],
    },
    club: move.club,
    clubEn: move.clubEn,
    league: move.league,
    nation,
    nationCode,
    era: 'MODERN',
    tags,
    shirtNumber,
  };
}

/**
 * Key 2025–26 & 2026–27 Top 5 League stars added to keep every club & role rich.
 */
export const NEW_STARS_2026_27: FootballPlayer[] = [
  mk('st-gyokeres', 'فيكتور جيوكيريس', 'Viktor Gyokeres', ['جيوكيريس', 'غيوكيريس', 'gyokeres'], 'ST', 88, [88, 89, 76, 40, 88], CLUB.arsenal, 'السويد', 'SWE', ['EUROPE', 'PREMIER'], 14),
  mk('lb-kerkez', 'ميلوش كيركيز', 'Milos Kerkez', ['كيركيز', 'kerkez'], 'LB', 83, [87, 60, 76, 79, 79], CLUB.liverpool, 'المجر', 'HUN', ['EUROPE', 'PREMIER'], 6),
  mk('cb-guehi', 'مارك جيهي', 'Marc Guehi', ['جيهي', 'guehi'], 'CB', 85, [78, 46, 72, 86, 82], CLUB.manCity, 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 6),
  mk('cb-huijsen', 'دين هويسين', 'Dean Huijsen', ['هويسين', 'huijsen'], 'CB', 82, [74, 52, 76, 83, 81], CLUB.realMadrid, 'إسبانيا', 'ESP', ['EUROPE', 'CLASICO'], 24),
  mk('lb-carreras', 'ألفارو كاريراس', 'Alvaro Carreras', ['كاريراس', 'carreras'], 'LB', 82, [85, 62, 78, 78, 77], CLUB.realMadrid, 'إسبانيا', 'ESP', ['EUROPE', 'CLASICO'], 18),
  mk('gk-joangarcia', 'خوان غارسيا', 'Joan Garcia', ['خوان غارسيا', 'joan garcia'], 'GK', 83, [84, 80, 78, 82, 80], CLUB.barcelona, 'إسبانيا', 'ESP', ['EUROPE', 'CLASICO'], 13),
  mk('cam-kudus', 'محمد قدوس', 'Mohammed Kudus', ['قدوس', 'kudus'], 'CAM', 84, [87, 81, 80, 62, 80], CLUB.tottenham, 'غانا', 'GHA', ['EUROPE', 'PREMIER'], 20),
  mk('rw-estevao', 'إستيفاو ويليان', 'Estevao', ['استيفاو', 'estevao'], 'RW', 82, [88, 79, 78, 42, 63], CLUB.chelsea, 'البرازيل', 'BRA', ['EUROPE', 'PREMIER'], 41),
  mk('lw-gittens', 'جيمي جيتنز', 'Jamie Gittens', ['جيتنز', 'gittens'], 'LW', 81, [90, 76, 74, 38, 65], CLUB.chelsea, 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 11),
  mk('rw-elanga', 'أنتوني إيلانجا', 'Anthony Elanga', ['ايلانجا', 'elanga'], 'RW', 81, [92, 74, 74, 42, 72], CLUB.newcastle, 'السويد', 'SWE', ['EUROPE', 'PREMIER'], 20),
  mk('cb-thiaw', 'مالك تياو', 'Malick Thiaw', ['تياو', 'thiaw'], 'CB', 82, [76, 44, 68, 83, 84], CLUB.newcastle, 'ألمانيا', 'GER', ['EUROPE', 'PREMIER'], 12),
  mk('cm-jobe', 'جوب بيلينجهام', 'Jobe Bellingham', ['جوب', 'jobe bellingham'], 'CM', 80, [78, 73, 77, 74, 81], CLUB.dortmund, 'إنجلترا', 'ENG', ['EUROPE'], 7),
  mk('cb-zabarnyi', 'إيليا زابارني', 'Illia Zabarnyi', ['زابارني', 'zabarnyi'], 'CB', 82, [77, 42, 68, 83, 83], CLUB.psg, 'أوكرانيا', 'UKR', ['EUROPE'], 6),
  mk('st-delap', 'ليام ديلاب', 'Liam Delap', ['ديلاب', 'delap'], 'ST', 81, [82, 81, 66, 38, 84], CLUB.forest, 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 9),
  mk('st-woltemade', 'نيك فولتماده', 'Nick Woltemade', ['فولتماده', 'woltemade'], 'ST', 82, [76, 82, 76, 40, 84], CLUB.juventus, 'ألمانيا', 'GER', ['EUROPE'], 11),
  mk('cam-mastantuono', 'فرانكو ماستانتونو', 'Franco Mastantuono', ['ماستانتونو', 'mastantuono'], 'CAM', 80, [81, 76, 80, 48, 66], CLUB.fiorentina, 'الأرجنتين', 'ARG', ['EUROPE'], 30),
];

function updateTagsForMove(existingTags: string[], move: ClubMove): string[] {
  const tags = new Set<string>(existingTags);
  // Keep league/challenge tags consistent with the new club
  if (move.league === 'Premier League') {
    tags.add('PREMIER');
  } else {
    tags.delete('PREMIER');
  }
  if (move.clubEn === 'Real Madrid' || move.clubEn === 'Barcelona') {
    tags.add('CLASICO');
  } else {
    tags.delete('CLASICO');
  }
  return [...tags];
}

/**
 * Applies the verified 2026–27 Top 5 Leagues transfer manifest to the base player list.
 * Legends keep their iconic historical clubs untouched.
 */
export function applyTransfers2026(basePlayers: FootballPlayer[]): FootballPlayer[] {
  const updated: FootballPlayer[] = [];
  for (const player of basePlayers) {
    if (player.era === 'MODERN' && REMOVED_MODERN_IDS_2026.has(player.id)) {
      continue;
    }
    const move = player.era === 'MODERN' ? TRANSFERS_2026_27[player.id] : undefined;
    if (move) {
      updated.push({
        ...player,
        club: move.club,
        clubEn: move.clubEn,
        league: move.league,
        tags: updateTagsForMove(player.tags, move),
      });
    } else {
      updated.push(player);
    }
  }
  return [...updated, ...NEW_STARS_2026_27];
}
