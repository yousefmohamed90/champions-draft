import type { DraftChallenge, ExactRole, FootballPlayer } from './types.ts';
import { TOP5_EXTRA_PLAYERS } from './top5PlayersExtra.ts';
import { TOP5_CLUBS_EXPANSION } from './top5ClubsExpansion.ts';
import { applyTransfers2026 } from './transfers2026.ts';

const CORE_PLAYERS: FootballPlayer[] = [
  // ================= GK (10) =================
  {
    id: 'gk-courtois', nameAr: 'تيبو كورتوا', nameEn: 'Thibaut Courtois', aliases: ['كورتوا', 'courtois'],
    position: 'GK', roleLabel: 'GK', ovr: 90, ratings: { pac: 85, sho: 89, pas: 76, def: 91, phy: 88 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'بلجيكا', nationCode: 'BEL',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'REAL_MADRID'], shirtNumber: 1,
  },
  {
    id: 'gk-alisson', nameAr: 'أليسون بيكر', nameEn: 'Alisson Becker', aliases: ['اليسون', 'alisson'],
    position: 'GK', roleLabel: 'GK', ovr: 89, ratings: { pac: 86, sho: 85, pas: 86, def: 90, phy: 89 },
    club: 'ليفربول', clubEn: 'Liverpool', league: 'Premier League', nation: 'البرازيل', nationCode: 'BRA',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 1,
  },
  {
    id: 'gk-terstegen', nameAr: 'تير شتيجن', nameEn: 'Marc-Andre ter Stegen', aliases: ['شتيجن', 'ter stegen'],
    position: 'GK', roleLabel: 'GK', ovr: 88, ratings: { pac: 86, sho: 84, pas: 89, def: 88, phy: 86 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'ألمانيا', nationCode: 'GER',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'BARCELONA'], shirtNumber: 1,
  },
  {
    id: 'gk-ederson', nameAr: 'إيدرسون', nameEn: 'Ederson Moraes', aliases: ['ادرسون', 'ederson'],
    position: 'GK', roleLabel: 'GK', ovr: 88, ratings: { pac: 87, sho: 82, pas: 91, def: 86, phy: 87 },
    club: 'مانشستر سيتي', clubEn: 'Man City', league: 'Premier League', nation: 'البرازيل', nationCode: 'BRA',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 31,
  },
  {
    id: 'gk-donnarumma', nameAr: 'جانلويجي دوناروما', nameEn: 'Gianluigi Donnarumma', aliases: ['دوناروما', 'donnarumma'],
    position: 'GK', roleLabel: 'GK', ovr: 89, ratings: { pac: 90, sho: 83, pas: 79, def: 89, phy: 90 },
    club: 'باريس سان جيرمان', clubEn: 'PSG', league: 'Ligue 1', nation: 'إيطاليا', nationCode: 'ITA',
    era: 'MODERN', tags: ['EUROPE'], shirtNumber: 99,
  },
  {
    id: 'gk-neuer', nameAr: 'مانويل نوير', nameEn: 'Manuel Neuer', aliases: ['نوير', 'neuer'],
    position: 'GK', roleLabel: 'GK', ovr: 90, ratings: { pac: 87, sho: 88, pas: 92, def: 90, phy: 88 },
    club: 'بايرن ميونخ', clubEn: 'Bayern Munich', league: 'Bundesliga', nation: 'ألمانيا', nationCode: 'GER',
    era: 'LEGEND', tags: ['EUROPE', 'LEGENDS'], shirtNumber: 1,
  },
  {
    id: 'gk-buffon', nameAr: 'جانلويجي بوفون', nameEn: 'Gianluigi Buffon', aliases: ['بوفون', 'buffon'],
    position: 'GK', roleLabel: 'GK', ovr: 93, ratings: { pac: 91, sho: 90, pas: 80, def: 94, phy: 92 },
    club: 'يوفنتوس', clubEn: 'Juventus', league: 'Serie A', nation: 'إيطاليا', nationCode: 'ITA',
    era: 'LEGEND', tags: ['LEGENDS'], shirtNumber: 1,
  },
  {
    id: 'gk-casillas', nameAr: 'إيكر كاسياس', nameEn: 'Iker Casillas', aliases: ['كاسياس', 'casillas'],
    position: 'GK', roleLabel: 'GK', ovr: 92, ratings: { pac: 92, sho: 88, pas: 81, def: 93, phy: 87 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'REAL_MADRID'], shirtNumber: 1,
  },
  {
    id: 'gk-schmeichel', nameAr: 'بيتر شمايكل', nameEn: 'Peter Schmeichel', aliases: ['شمايكل', 'schmeichel'],
    position: 'GK', roleLabel: 'GK', ovr: 92, ratings: { pac: 90, sho: 88, pas: 82, def: 93, phy: 91 },
    club: 'مانشستر يونايتد', clubEn: 'Man United', league: 'Premier League', nation: 'الدنمارك', nationCode: 'DEN',
    era: 'LEGEND', tags: ['EUROPE', 'PREMIER', 'LEGENDS'], shirtNumber: 1,
  },
  {
    id: 'gk-cech', nameAr: 'بيتر تشيك', nameEn: 'Petr Cech', aliases: ['تشيك', 'cech'],
    position: 'GK', roleLabel: 'GK', ovr: 90, ratings: { pac: 89, sho: 86, pas: 78, def: 91, phy: 90 },
    club: 'تشيلسي', clubEn: 'Chelsea', league: 'Premier League', nation: 'التشيك', nationCode: 'CZE',
    era: 'LEGEND', tags: ['PREMIER', 'LEGENDS'], shirtNumber: 1,
  },

  // ================= CB (12) =================
  {
    id: 'cb-vandijk', nameAr: 'فيرجيل فان دايك', nameEn: 'Virgil van Dijk', aliases: ['فان دايك', 'van dijk', 'vvd'],
    position: 'DEF', roleLabel: 'CB', ovr: 90, ratings: { pac: 80, sho: 61, pas: 73, def: 91, phy: 88 },
    club: 'ليفربول', clubEn: 'Liverpool', league: 'Premier League', nation: 'هولندا', nationCode: 'NED',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 4,
  },
  {
    id: 'cb-rudiger', nameAr: 'أنطونيو روديجر', nameEn: 'Antonio Rudiger', aliases: ['روديجر', 'rudiger'],
    position: 'DEF', roleLabel: 'CB', ovr: 88, ratings: { pac: 84, sho: 56, pas: 72, def: 87, phy: 88 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'ألمانيا', nationCode: 'GER',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'REAL_MADRID'], shirtNumber: 22,
  },
  {
    id: 'cb-dias', nameAr: 'روبن دياز', nameEn: 'Ruben Dias', aliases: ['روبن دياز', 'ruben dias'],
    position: 'DEF', roleLabel: 'CB', ovr: 88, ratings: { pac: 71, sho: 45, pas: 73, def: 89, phy: 88 },
    club: 'مانشستر سيتي', clubEn: 'Man City', league: 'Premier League', nation: 'البرتغال', nationCode: 'POR',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 3,
  },
  {
    id: 'cb-saliba', nameAr: 'ويليام ساليبا', nameEn: 'William Saliba', aliases: ['ساليبا', 'saliba'],
    position: 'DEF', roleLabel: 'CB', ovr: 88, ratings: { pac: 83, sho: 44, pas: 72, def: 88, phy: 84 },
    club: 'أرسنال', clubEn: 'Arsenal', league: 'Premier League', nation: 'فرنسا', nationCode: 'FRA',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 2,
  },
  {
    id: 'cb-araujo', nameAr: 'رونالد أراوخو', nameEn: 'Ronald Araujo', aliases: ['اراوخو', 'araujo'],
    position: 'DEF', roleLabel: 'CB', ovr: 86, ratings: { pac: 82, sho: 52, pas: 68, def: 86, phy: 85 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'أوروجواي', nationCode: 'URU',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'BARCELONA'], shirtNumber: 4,
  },
  {
    id: 'cb-militao', nameAr: 'إيدر ميليتاو', nameEn: 'Eder Militao', aliases: ['ميليتاو', 'militao'],
    position: 'DEF', roleLabel: 'CB', ovr: 86, ratings: { pac: 86, sho: 50, pas: 71, def: 86, phy: 84 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'البرازيل', nationCode: 'BRA',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'REAL_MADRID'], shirtNumber: 3,
  },
  {
    id: 'cb-maldini', nameAr: 'باولو مالديني', nameEn: 'Paolo Maldini', aliases: ['مالديني', 'maldini'],
    position: 'DEF', roleLabel: 'CB', ovr: 94, ratings: { pac: 86, sho: 58, pas: 79, def: 96, phy: 87 },
    club: 'ميلان', clubEn: 'AC Milan', league: 'Serie A', nation: 'إيطاليا', nationCode: 'ITA',
    era: 'LEGEND', tags: ['LEGENDS'], shirtNumber: 3,
  },
  {
    id: 'cb-ramos', nameAr: 'سيرخيو راموس', nameEn: 'Sergio Ramos', aliases: ['راموس', 'ramos'],
    position: 'DEF', roleLabel: 'CB', ovr: 92, ratings: { pac: 83, sho: 72, pas: 78, def: 92, phy: 91 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'REAL_MADRID'], shirtNumber: 4,
  },
  {
    id: 'cb-puyol', nameAr: 'كارليس بويول', nameEn: 'Carles Puyol', aliases: ['بويول', 'puyol'],
    position: 'DEF', roleLabel: 'CB', ovr: 91, ratings: { pac: 79, sho: 49, pas: 72, def: 93, phy: 92 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'BARCELONA'], shirtNumber: 5,
  },
  {
    id: 'cb-pique', nameAr: 'جيرارد بيكيه', nameEn: 'Gerard Pique', aliases: ['بيكيه', 'pique'],
    position: 'DEF', roleLabel: 'CB', ovr: 89, ratings: { pac: 72, sho: 60, pas: 79, def: 90, phy: 85 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'LEGEND', tags: ['CLASICO', 'BARCELONA', 'LEGENDS'], shirtNumber: 3,
  },
  {
    id: 'cb-ferdinand', nameAr: 'ريو فرديناند', nameEn: 'Rio Ferdinand', aliases: ['فرديناند', 'ferdinand'],
    position: 'DEF', roleLabel: 'CB', ovr: 90, ratings: { pac: 84, sho: 46, pas: 72, def: 91, phy: 87 },
    club: 'مانشستر يونايتد', clubEn: 'Man United', league: 'Premier League', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'LEGEND', tags: ['LEGENDS', 'PREMIER'], shirtNumber: 5,
  },
  {
    id: 'cb-vidic', nameAr: 'نيمانيا فيديتش', nameEn: 'Nemanja Vidic', aliases: ['فيديتش', 'vidic'],
    position: 'DEF', roleLabel: 'CB', ovr: 90, ratings: { pac: 78, sho: 52, pas: 64, def: 92, phy: 93 },
    club: 'مانشستر يونايتد', clubEn: 'Man United', league: 'Premier League', nation: 'صربيا', nationCode: 'SRB',
    era: 'LEGEND', tags: ['LEGENDS', 'PREMIER'], shirtNumber: 15,
  },

  // ================= LB (9) =================
  {
    id: 'lb-theo', nameAr: 'ثيو هيرنانديز', nameEn: 'Theo Hernandez', aliases: ['ثيو', 'theo'],
    position: 'DEF', roleLabel: 'LB', ovr: 87, ratings: { pac: 94, sho: 76, pas: 80, def: 79, phy: 85 },
    club: 'ميلان', clubEn: 'AC Milan', league: 'Serie A', nation: 'فرنسا', nationCode: 'FRA',
    era: 'MODERN', tags: ['EUROPE'], shirtNumber: 19,
  },
  {
    id: 'lb-davies', nameAr: 'ألفونسو ديفيز', nameEn: 'Alphonso Davies', aliases: ['ديفيز', 'davies'],
    position: 'DEF', roleLabel: 'LB', ovr: 85, ratings: { pac: 95, sho: 68, pas: 79, def: 78, phy: 78 },
    club: 'بايرن ميونخ', clubEn: 'Bayern Munich', league: 'Bundesliga', nation: 'كندا', nationCode: 'CAN',
    era: 'MODERN', tags: ['EUROPE'], shirtNumber: 19,
  },
  {
    id: 'lb-rcarlos', nameAr: 'روبرتو كارلوس', nameEn: 'Roberto Carlos', aliases: ['روبرتو كارلوس', 'carlos'],
    position: 'DEF', roleLabel: 'LB', ovr: 92, ratings: { pac: 94, sho: 87, pas: 85, def: 86, phy: 87 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'البرازيل', nationCode: 'BRA',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'REAL_MADRID'], shirtNumber: 3,
  },
  {
    id: 'lb-marcelo', nameAr: 'مارسيلو', nameEn: 'Marcelo', aliases: ['مارسيلو', 'marcelo'],
    position: 'DEF', roleLabel: 'LB', ovr: 89, ratings: { pac: 86, sho: 76, pas: 88, def: 81, phy: 80 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'البرازيل', nationCode: 'BRA',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'REAL_MADRID'], shirtNumber: 12,
  },
  {
    id: 'lb-ashley', nameAr: 'أشلي كول', nameEn: 'Ashley Cole', aliases: ['اشلي كول', 'ashley cole'],
    position: 'DEF', roleLabel: 'LB', ovr: 89, ratings: { pac: 90, sho: 62, pas: 82, def: 88, phy: 83 },
    club: 'تشيلسي', clubEn: 'Chelsea', league: 'Premier League', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'LEGEND', tags: ['LEGENDS', 'PREMIER'], shirtNumber: 3,
  },
  {
    id: 'lb-robertson', nameAr: 'أندي روبرتسون', nameEn: 'Andy Robertson', aliases: ['روبرتسون', 'robertson'],
    position: 'DEF', roleLabel: 'LB', ovr: 86, ratings: { pac: 84, sho: 62, pas: 83, def: 82, phy: 78 },
    club: 'ليفربول', clubEn: 'Liverpool', league: 'Premier League', nation: 'اسكتلندا', nationCode: 'SCO',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 26,
  },
  {
    id: 'lb-nuno', nameAr: 'نونو مينديز', nameEn: 'Nuno Mendes', aliases: ['نونو مينديز', 'nuno mendes'],
    position: 'DEF', roleLabel: 'LB', ovr: 85, ratings: { pac: 91, sho: 66, pas: 79, def: 80, phy: 77 },
    club: 'باريس سان جيرمان', clubEn: 'PSG', league: 'Ligue 1', nation: 'البرتغال', nationCode: 'POR',
    era: 'MODERN', tags: ['EUROPE'], shirtNumber: 25,
  },
  {
    id: 'lb-balde', nameAr: 'أليخاندرو بالدي', nameEn: 'Alejandro Balde', aliases: ['بالدي', 'balde'],
    position: 'DEF', roleLabel: 'LB', ovr: 83, ratings: { pac: 91, sho: 55, pas: 75, def: 77, phy: 72 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'BARCELONA'], shirtNumber: 3,
  },
  {
    id: 'lb-alba', nameAr: 'جوردي ألبا', nameEn: 'Jordi Alba', aliases: ['البا', 'jordi alba'],
    position: 'DEF', roleLabel: 'LB', ovr: 88, ratings: { pac: 90, sho: 69, pas: 84, def: 80, phy: 73 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'BARCELONA'], shirtNumber: 18,
  },

  // ================= RB (9) =================
  {
    id: 'rb-hakimi', nameAr: 'أشرف حكيمي', nameEn: 'Achraf Hakimi', aliases: ['حكيمي', 'hakimi'],
    position: 'DEF', roleLabel: 'RB', ovr: 86, ratings: { pac: 93, sho: 76, pas: 81, def: 78, phy: 79 },
    club: 'باريس سان جيرمان', clubEn: 'PSG', league: 'Ligue 1', nation: 'المغرب', nationCode: 'MAR',
    era: 'MODERN', tags: ['EUROPE', 'ARAB', 'REAL_MADRID'], shirtNumber: 2,
  },
  {
    id: 'rb-carvajal', nameAr: 'داني كارفاخال', nameEn: 'Dani Carvajal', aliases: ['كارفاخال', 'carvajal'],
    position: 'DEF', roleLabel: 'RB', ovr: 87, ratings: { pac: 82, sho: 62, pas: 80, def: 85, phy: 82 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'REAL_MADRID'], shirtNumber: 2,
  },
  {
    id: 'rb-trent', nameAr: 'ألكسندر أرنولد', nameEn: 'Trent Alexander-Arnold', aliases: ['ارنولد', 'ترينت', 'trent'],
    position: 'DEF', roleLabel: 'RB', ovr: 87, ratings: { pac: 78, sho: 73, pas: 91, def: 77, phy: 74 },
    club: 'ليفربول', clubEn: 'Liverpool', league: 'Premier League', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 66,
  },
  {
    id: 'rb-kounde', nameAr: 'جول كوندي', nameEn: 'Jules Kounde', aliases: ['كوندي', 'kounde'],
    position: 'DEF', roleLabel: 'RB', ovr: 86, ratings: { pac: 85, sho: 54, pas: 76, def: 86, phy: 81 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'فرنسا', nationCode: 'FRA',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'BARCELONA'], shirtNumber: 23,
  },
  {
    id: 'rb-cafu', nameAr: 'كافو', nameEn: 'Cafu', aliases: ['كافو', 'cafu'],
    position: 'DEF', roleLabel: 'RB', ovr: 92, ratings: { pac: 92, sho: 72, pas: 86, def: 88, phy: 88 },
    club: 'ميلان', clubEn: 'AC Milan', league: 'Serie A', nation: 'البرازيل', nationCode: 'BRA',
    era: 'LEGEND', tags: ['LEGENDS'], shirtNumber: 2,
  },
  {
    id: 'rb-alves', nameAr: 'داني ألفيس', nameEn: 'Dani Alves', aliases: ['الفيس', 'dani alves'],
    position: 'DEF', roleLabel: 'RB', ovr: 90, ratings: { pac: 90, sho: 78, pas: 87, def: 82, phy: 81 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'البرازيل', nationCode: 'BRA',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'BARCELONA'], shirtNumber: 2,
  },
  {
    id: 'rb-walker', nameAr: 'كايل ووكر', nameEn: 'Kyle Walker', aliases: ['ووكر', 'walker'],
    position: 'DEF', roleLabel: 'RB', ovr: 85, ratings: { pac: 91, sho: 63, pas: 76, def: 82, phy: 82 },
    club: 'مانشستر سيتي', clubEn: 'Man City', league: 'Premier League', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 2,
  },
  {
    id: 'rb-lahm', nameAr: 'فيليب لام', nameEn: 'Philipp Lahm', aliases: ['لام', 'lahm'],
    position: 'DEF', roleLabel: 'RB', ovr: 91, ratings: { pac: 85, sho: 65, pas: 87, def: 90, phy: 76 },
    club: 'بايرن ميونخ', clubEn: 'Bayern Munich', league: 'Bundesliga', nation: 'ألمانيا', nationCode: 'GER',
    era: 'LEGEND', tags: ['LEGENDS'], shirtNumber: 21,
  },
  {
    id: 'rb-james', nameAr: 'ريس جيمس', nameEn: 'Reece James', aliases: ['ريس جيمس', 'reece james'],
    position: 'DEF', roleLabel: 'RB', ovr: 84, ratings: { pac: 81, sho: 70, pas: 82, def: 82, phy: 83 },
    club: 'تشيلسي', clubEn: 'Chelsea', league: 'Premier League', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 24,
  },

  // ================= CDM (9) =================
  {
    id: 'cdm-rodri', nameAr: 'رودري', nameEn: 'Rodri', aliases: ['رودري', 'rodri'],
    position: 'MID', roleLabel: 'CDM', ovr: 91, ratings: { pac: 68, sho: 80, pas: 88, def: 88, phy: 86 },
    club: 'مانشستر سيتي', clubEn: 'Man City', league: 'Premier League', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 16,
  },
  {
    id: 'cdm-rice', nameAr: 'ديكلان رايس', nameEn: 'Declan Rice', aliases: ['رايس', 'rice'],
    position: 'MID', roleLabel: 'CDM', ovr: 87, ratings: { pac: 77, sho: 72, pas: 83, def: 85, phy: 86 },
    club: 'أرسنال', clubEn: 'Arsenal', league: 'Premier League', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 41,
  },
  {
    id: 'cdm-busquets', nameAr: 'سيرجيو بوسكيتس', nameEn: 'Sergio Busquets', aliases: ['بوسكيتس', 'busquets'],
    position: 'MID', roleLabel: 'CDM', ovr: 90, ratings: { pac: 55, sho: 64, pas: 88, def: 89, phy: 81 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'BARCELONA'], shirtNumber: 5,
  },
  {
    id: 'cdm-casemiro', nameAr: 'كاسيميرو', nameEn: 'Casemiro', aliases: ['كاسيميرو', 'casemiro'],
    position: 'MID', roleLabel: 'CDM', ovr: 89, ratings: { pac: 68, sho: 76, pas: 79, def: 90, phy: 91 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'البرازيل', nationCode: 'BRA',
    era: 'LEGEND', tags: ['CLASICO', 'REAL_MADRID', 'PREMIER'], shirtNumber: 14,
  },
  {
    id: 'cdm-kante', nameAr: 'نغولو كانتي', nameEn: 'N Golo Kante', aliases: ['كانتي', 'kante'],
    position: 'MID', roleLabel: 'CDM', ovr: 90, ratings: { pac: 84, sho: 68, pas: 80, def: 91, phy: 87 },
    club: 'تشيلسي', clubEn: 'Chelsea', league: 'Premier League', nation: 'فرنسا', nationCode: 'FRA',
    era: 'LEGEND', tags: ['LEGENDS', 'PREMIER'], shirtNumber: 7,
  },
  {
    id: 'cdm-vieira', nameAr: 'باتريك فييرا', nameEn: 'Patrick Vieira', aliases: ['فييرا', 'vieira'],
    position: 'MID', roleLabel: 'CDM', ovr: 91, ratings: { pac: 83, sho: 79, pas: 83, def: 91, phy: 92 },
    club: 'أرسنال', clubEn: 'Arsenal', league: 'Premier League', nation: 'فرنسا', nationCode: 'FRA',
    era: 'LEGEND', tags: ['LEGENDS', 'PREMIER'], shirtNumber: 4,
  },
  {
    id: 'cdm-tchouameni', nameAr: 'أوريلين تشواميني', nameEn: 'Aurelien Tchouameni', aliases: ['تشواميني', 'tchouameni'],
    position: 'MID', roleLabel: 'CDM', ovr: 85, ratings: { pac: 75, sho: 71, pas: 80, def: 84, phy: 85 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'فرنسا', nationCode: 'FRA',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'REAL_MADRID'], shirtNumber: 14,
  },
  {
    id: 'cdm-kimmich', nameAr: 'جوشوا كيميش', nameEn: 'Joshua Kimmich', aliases: ['كيميش', 'kimmich'],
    position: 'MID', roleLabel: 'CDM', ovr: 88, ratings: { pac: 72, sho: 75, pas: 89, def: 84, phy: 79 },
    club: 'بايرن ميونخ', clubEn: 'Bayern Munich', league: 'Bundesliga', nation: 'ألمانيا', nationCode: 'GER',
    era: 'MODERN', tags: ['EUROPE'], shirtNumber: 6,
  },
  {
    id: 'cdm-xabialonso', nameAr: 'تشابي ألونسو', nameEn: 'Xabi Alonso', aliases: ['الونسو', 'xabi alonso'],
    position: 'MID', roleLabel: 'CDM', ovr: 90, ratings: { pac: 70, sho: 81, pas: 92, def: 85, phy: 79 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'REAL_MADRID', 'PREMIER'], shirtNumber: 14,
  },

  // ================= CM (12) =================
  {
    id: 'cm-debruyne', nameAr: 'كيفين دي بروين', nameEn: 'Kevin De Bruyne', aliases: ['دي بروين', 'debruyne', 'kdb'],
    position: 'MID', roleLabel: 'CM', ovr: 91, ratings: { pac: 74, sho: 87, pas: 95, def: 67, phy: 78 },
    club: 'مانشستر سيتي', clubEn: 'Man City', league: 'Premier League', nation: 'بلجيكا', nationCode: 'BEL',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 17,
  },
  {
    id: 'cm-valverde', nameAr: 'فيديريكو فالفيردي', nameEn: 'Federico Valverde', aliases: ['فالفيردي', 'valverde'],
    position: 'MID', roleLabel: 'CM', ovr: 89, ratings: { pac: 89, sho: 84, pas: 85, def: 82, phy: 85 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'أوروجواي', nationCode: 'URU',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'REAL_MADRID'], shirtNumber: 8,
  },
  {
    id: 'cm-pedri', nameAr: 'بيدري', nameEn: 'Pedri', aliases: ['بيدري', 'pedri'],
    position: 'MID', roleLabel: 'CM', ovr: 88, ratings: { pac: 80, sho: 74, pas: 88, def: 74, phy: 75 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'BARCELONA'], shirtNumber: 8,
  },
  {
    id: 'cm-macallister', nameAr: 'ماك أليستر', nameEn: 'Alexis Mac Allister', aliases: ['ماك اليستر', 'mac allister'],
    position: 'MID', roleLabel: 'CM', ovr: 86, ratings: { pac: 71, sho: 82, pas: 86, def: 77, phy: 78 },
    club: 'ليفربول', clubEn: 'Liverpool', league: 'Premier League', nation: 'الأرجنتين', nationCode: 'ARG',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 10,
  },
  {
    id: 'cm-gavi', nameAr: 'جافي', nameEn: 'Gavi', aliases: ['جافي', 'gavi'],
    position: 'MID', roleLabel: 'CM', ovr: 85, ratings: { pac: 79, sho: 68, pas: 82, def: 78, phy: 79 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'BARCELONA'], shirtNumber: 6,
  },
  {
    id: 'cm-modric', nameAr: 'لوكا مودريتش', nameEn: 'Luka Modric', aliases: ['مودريتش', 'modric'],
    position: 'MID', roleLabel: 'CM', ovr: 92, ratings: { pac: 78, sho: 80, pas: 93, def: 76, phy: 71 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'كرواتيا', nationCode: 'CRO',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'REAL_MADRID', 'EUROPE'], shirtNumber: 10,
  },
  {
    id: 'cm-kroos', nameAr: 'توني كروس', nameEn: 'Toni Kroos', aliases: ['كروس', 'kroos'],
    position: 'MID', roleLabel: 'CM', ovr: 91, ratings: { pac: 64, sho: 82, pas: 95, def: 74, phy: 72 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'ألمانيا', nationCode: 'GER',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'REAL_MADRID'], shirtNumber: 8,
  },
  {
    id: 'cm-iniesta', nameAr: 'أندريس إنييستا', nameEn: 'Andres Iniesta', aliases: ['انييستا', 'iniesta'],
    position: 'MID', roleLabel: 'CM', ovr: 93, ratings: { pac: 80, sho: 76, pas: 95, def: 68, phy: 66 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'BARCELONA'], shirtNumber: 8,
  },
  {
    id: 'cm-xavi', nameAr: 'تشافي هيرنانديز', nameEn: 'Xavi Hernandez', aliases: ['تشافي', 'xavi'],
    position: 'MID', roleLabel: 'CM', ovr: 93, ratings: { pac: 76, sho: 74, pas: 96, def: 72, phy: 65 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'BARCELONA'], shirtNumber: 6,
  },
  {
    id: 'cm-gerrard', nameAr: 'ستيفن جيرارد', nameEn: 'Steven Gerrard', aliases: ['جيرارد', 'gerrard'],
    position: 'MID', roleLabel: 'CM', ovr: 91, ratings: { pac: 80, sho: 90, pas: 90, def: 80, phy: 86 },
    club: 'ليفربول', clubEn: 'Liverpool', league: 'Premier League', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'LEGEND', tags: ['LEGENDS', 'PREMIER'], shirtNumber: 8,
  },
  {
    id: 'cm-lampard', nameAr: 'فرانك لامبارد', nameEn: 'Frank Lampard', aliases: ['لامبارد', 'lampard'],
    position: 'MID', roleLabel: 'CM', ovr: 90, ratings: { pac: 75, sho: 91, pas: 89, def: 71, phy: 81 },
    club: 'تشيلسي', clubEn: 'Chelsea', league: 'Premier League', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'LEGEND', tags: ['LEGENDS', 'PREMIER'], shirtNumber: 8,
  },
  {
    id: 'cm-pirlo', nameAr: 'أندريا بيرلو', nameEn: 'Andrea Pirlo', aliases: ['بيرلو', 'pirlo'],
    position: 'MID', roleLabel: 'CM', ovr: 92, ratings: { pac: 73, sho: 83, pas: 96, def: 71, phy: 68 },
    club: 'يوفنتوس', clubEn: 'Juventus', league: 'Serie A', nation: 'إيطاليا', nationCode: 'ITA',
    era: 'LEGEND', tags: ['LEGENDS'], shirtNumber: 21,
  },

  // ================= CAM (9) =================
  {
    id: 'cam-bellingham', nameAr: 'جود بيلينجهام', nameEn: 'Jude Bellingham', aliases: ['بيلينجهام', 'bellingham'],
    position: 'MID', roleLabel: 'CAM', ovr: 91, ratings: { pac: 82, sho: 87, pas: 85, def: 79, phy: 85 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'REAL_MADRID'], shirtNumber: 5,
  },
  {
    id: 'cam-odegaard', nameAr: 'مارتن أوديغارد', nameEn: 'Martin Odegaard', aliases: ['اوديجارد', 'odegaard'],
    position: 'MID', roleLabel: 'CAM', ovr: 89, ratings: { pac: 78, sho: 82, pas: 90, def: 67, phy: 70 },
    club: 'أرسنال', clubEn: 'Arsenal', league: 'Premier League', nation: 'النرويج', nationCode: 'NOR',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER', 'REAL_MADRID'], shirtNumber: 8,
  },
  {
    id: 'cam-musiala', nameAr: 'جمال موسيالا', nameEn: 'Jamal Musiala', aliases: ['موسيالا', 'musiala'],
    position: 'MID', roleLabel: 'CAM', ovr: 88, ratings: { pac: 86, sho: 82, pas: 84, def: 65, phy: 69 },
    club: 'بايرن ميونخ', clubEn: 'Bayern Munich', league: 'Bundesliga', nation: 'ألمانيا', nationCode: 'GER',
    era: 'MODERN', tags: ['EUROPE'], shirtNumber: 42,
  },
  {
    id: 'cam-wirtz', nameAr: 'فلوريان فيرتز', nameEn: 'Florian Wirtz', aliases: ['فيرتز', 'wirtz'],
    position: 'MID', roleLabel: 'CAM', ovr: 88, ratings: { pac: 82, sho: 82, pas: 88, def: 58, phy: 68 },
    club: 'باير ليفركوزن', clubEn: 'Leverkusen', league: 'Bundesliga', nation: 'ألمانيا', nationCode: 'GER',
    era: 'MODERN', tags: ['EUROPE'], shirtNumber: 10,
  },
  {
    id: 'cam-bruno', nameAr: 'برونو فيرنانديز', nameEn: 'Bruno Fernandes', aliases: ['برونو', 'bruno'],
    position: 'MID', roleLabel: 'CAM', ovr: 88, ratings: { pac: 72, sho: 86, pas: 90, def: 68, phy: 77 },
    club: 'مانشستر يونايتد', clubEn: 'Man United', league: 'Premier League', nation: 'البرتغال', nationCode: 'POR',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 8,
  },
  {
    id: 'cam-palmer', nameAr: 'كول بالمر', nameEn: 'Cole Palmer', aliases: ['بالمر', 'palmer'],
    position: 'MID', roleLabel: 'CAM', ovr: 87, ratings: { pac: 80, sho: 85, pas: 86, def: 52, phy: 68 },
    club: 'تشيلسي', clubEn: 'Chelsea', league: 'Premier League', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 20,
  },
  {
    id: 'cam-zidane', nameAr: 'زين الدين زيدان', nameEn: 'Zinedine Zidane', aliases: ['زيدان', 'زيزو', 'zidane'],
    position: 'MID', roleLabel: 'CAM', ovr: 95, ratings: { pac: 85, sho: 90, pas: 96, def: 75, phy: 86 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'فرنسا', nationCode: 'FRA',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'REAL_MADRID'], shirtNumber: 5,
  },
  {
    id: 'cam-kaka', nameAr: 'ريكاردو كاكا', nameEn: 'Kaka', aliases: ['كاكا', 'kaka'],
    position: 'MID', roleLabel: 'CAM', ovr: 93, ratings: { pac: 92, sho: 89, pas: 91, def: 46, phy: 74 },
    club: 'ميلان', clubEn: 'AC Milan', league: 'Serie A', nation: 'البرازيل', nationCode: 'BRA',
    era: 'LEGEND', tags: ['LEGENDS', 'REAL_MADRID'], shirtNumber: 22,
  },
  {
    id: 'cam-olmo', nameAr: 'داني أولمو', nameEn: 'Dani Olmo', aliases: ['اولمو', 'olmo'],
    position: 'MID', roleLabel: 'CAM', ovr: 86, ratings: { pac: 79, sho: 81, pas: 85, def: 55, phy: 69 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'BARCELONA'], shirtNumber: 20,
  },

  // ================= LW (9) =================
  {
    id: 'lw-vini', nameAr: 'فينيسيوس جونيور', nameEn: 'Vinicius Junior', aliases: ['فينيسيوس', 'فيني', 'vinicius'],
    position: 'FWD', roleLabel: 'LW', ovr: 91, ratings: { pac: 96, sho: 86, pas: 83, def: 32, phy: 72 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'البرازيل', nationCode: 'BRA',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'REAL_MADRID'], shirtNumber: 7,
  },
  {
    id: 'lw-raphinha', nameAr: 'رافينيا', nameEn: 'Raphinha', aliases: ['رافينيا', 'raphinha'],
    position: 'FWD', roleLabel: 'LW', ovr: 88, ratings: { pac: 91, sho: 85, pas: 83, def: 54, phy: 74 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'البرازيل', nationCode: 'BRA',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'BARCELONA'], shirtNumber: 11,
  },
  {
    id: 'lw-son', nameAr: 'هيونج مين سون', nameEn: 'Heung-min Son', aliases: ['سون', 'son'],
    position: 'FWD', roleLabel: 'LW', ovr: 87, ratings: { pac: 88, sho: 88, pas: 82, def: 42, phy: 70 },
    club: 'توتنهام', clubEn: 'Tottenham', league: 'Premier League', nation: 'كوريا الجنوبية', nationCode: 'KOR',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 7,
  },
  {
    id: 'lw-ronaldinho', nameAr: 'رونالدينيو', nameEn: 'Ronaldinho', aliases: ['رونالدينيو', 'ronaldinho'],
    position: 'FWD', roleLabel: 'LW', ovr: 94, ratings: { pac: 92, sho: 90, pas: 92, def: 37, phy: 80 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'البرازيل', nationCode: 'BRA',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'BARCELONA'], shirtNumber: 10,
  },
  {
    id: 'lw-neymar', nameAr: 'نيمار جونيور', nameEn: 'Neymar Jr', aliases: ['نيمار', 'neymar'],
    position: 'FWD', roleLabel: 'LW', ovr: 92, ratings: { pac: 91, sho: 87, pas: 89, def: 36, phy: 66 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'البرازيل', nationCode: 'BRA',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'BARCELONA'], shirtNumber: 11,
  },
  {
    id: 'lw-ribery', nameAr: 'فرانك ريبيري', nameEn: 'Franck Ribery', aliases: ['ريبيري', 'ribery'],
    position: 'FWD', roleLabel: 'LW', ovr: 91, ratings: { pac: 92, sho: 84, pas: 87, def: 42, phy: 72 },
    club: 'بايرن ميونخ', clubEn: 'Bayern Munich', league: 'Bundesliga', nation: 'فرنسا', nationCode: 'FRA',
    era: 'LEGEND', tags: ['EUROPE', 'LEGENDS'], shirtNumber: 7,
  },
  {
    id: 'lw-leao', nameAr: 'رافائيل لياو', nameEn: 'Rafael Leao', aliases: ['لياو', 'leao'],
    position: 'FWD', roleLabel: 'LW', ovr: 87, ratings: { pac: 95, sho: 81, pas: 79, def: 35, phy: 78 },
    club: 'ميلان', clubEn: 'AC Milan', league: 'Serie A', nation: 'البرتغال', nationCode: 'POR',
    era: 'MODERN', tags: ['EUROPE'], shirtNumber: 10,
  },
  {
    id: 'lw-hazard', nameAr: 'إيدين هازارد', nameEn: 'Eden Hazard', aliases: ['هازارد', 'hazard'],
    position: 'FWD', roleLabel: 'LW', ovr: 91, ratings: { pac: 91, sho: 85, pas: 87, def: 35, phy: 70 },
    club: 'تشيلسي', clubEn: 'Chelsea', league: 'Premier League', nation: 'بلجيكا', nationCode: 'BEL',
    era: 'LEGEND', tags: ['LEGENDS', 'PREMIER', 'REAL_MADRID'], shirtNumber: 10,
  },
  {
    id: 'lw-foden', nameAr: 'فيل فودين', nameEn: 'Phil Foden', aliases: ['فودين', 'foden'],
    position: 'FWD', roleLabel: 'LW', ovr: 88, ratings: { pac: 86, sho: 86, pas: 85, def: 58, phy: 64 },
    club: 'مانشستر سيتي', clubEn: 'Man City', league: 'Premier League', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 47,
  },

  // ================= RW (9) =================
  {
    id: 'rw-salah', nameAr: 'محمد صلاح', nameEn: 'Mohamed Salah', aliases: ['صلاح', 'salah', 'مو صلاح'],
    position: 'FWD', roleLabel: 'RW', ovr: 91, ratings: { pac: 91, sho: 90, pas: 84, def: 45, phy: 76 },
    club: 'ليفربول', clubEn: 'Liverpool', league: 'Premier League', nation: 'مصر', nationCode: 'EGY',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER', 'ARAB'], shirtNumber: 11,
  },
  {
    id: 'rw-yamal', nameAr: 'لامين يامال', nameEn: 'Lamine Yamal', aliases: ['يامال', 'yamal'],
    position: 'FWD', roleLabel: 'RW', ovr: 87, ratings: { pac: 88, sho: 82, pas: 86, def: 35, phy: 61 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'إسبانيا', nationCode: 'ESP',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'BARCELONA'], shirtNumber: 19,
  },
  {
    id: 'rw-saka', nameAr: 'بوكايو ساكا', nameEn: 'Bukayo Saka', aliases: ['ساكا', 'saka'],
    position: 'FWD', roleLabel: 'RW', ovr: 88, ratings: { pac: 86, sho: 84, pas: 84, def: 62, phy: 72 },
    club: 'أرسنال', clubEn: 'Arsenal', league: 'Premier League', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 7,
  },
  {
    id: 'rw-rodrygo', nameAr: 'رودريجو', nameEn: 'Rodrygo', aliases: ['رودريجو', 'rodrygo'],
    position: 'FWD', roleLabel: 'RW', ovr: 87, ratings: { pac: 89, sho: 83, pas: 81, def: 40, phy: 66 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'البرازيل', nationCode: 'BRA',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'REAL_MADRID'], shirtNumber: 11,
  },
  {
    id: 'rw-figo', nameAr: 'لويس فيجو', nameEn: 'Luis Figo', aliases: ['فيجو', 'figo'],
    position: 'FWD', roleLabel: 'RW', ovr: 91, ratings: { pac: 89, sho: 86, pas: 89, def: 40, phy: 78 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'البرتغال', nationCode: 'POR',
    era: 'LEGEND', tags: ['EUROPE', 'CLASICO', 'REAL_MADRID', 'BARCELONA', 'LEGENDS'], shirtNumber: 10,
  },
  {
    id: 'rw-dembele', nameAr: 'عثمان ديمبيلي', nameEn: 'Ousmane Dembele', aliases: ['ديمبيلي', 'dembele'],
    position: 'FWD', roleLabel: 'RW', ovr: 88, ratings: { pac: 94, sho: 82, pas: 84, def: 38, phy: 65 },
    club: 'باريس سان جيرمان', clubEn: 'PSG', league: 'Ligue 1', nation: 'فرنسا', nationCode: 'FRA',
    era: 'MODERN', tags: ['EUROPE', 'BARCELONA'], shirtNumber: 10,
  },
  {
    id: 'rw-messi', nameAr: 'ليونيل ميسي', nameEn: 'Lionel Messi', aliases: ['ميسي', 'البرغوث', 'messi'],
    position: 'FWD', roleLabel: 'RW', ovr: 97, ratings: { pac: 92, sho: 95, pas: 96, def: 38, phy: 69 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'الأرجنتين', nationCode: 'ARG',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'BARCELONA'], shirtNumber: 10,
  },
  {
    id: 'rw-bale', nameAr: 'جاريث بيل', nameEn: 'Gareth Bale', aliases: ['بيل', 'bale'],
    position: 'FWD', roleLabel: 'RW', ovr: 91, ratings: { pac: 95, sho: 90, pas: 84, def: 58, phy: 81 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'ويلز', nationCode: 'WAL',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'REAL_MADRID', 'PREMIER'], shirtNumber: 11,
  },
  {
    id: 'rw-robben', nameAr: 'آريين روبن', nameEn: 'Arjen Robben', aliases: ['روبن', 'robben'],
    position: 'FWD', roleLabel: 'RW', ovr: 91, ratings: { pac: 94, sho: 88, pas: 84, def: 34, phy: 68 },
    club: 'بايرن ميونخ', clubEn: 'Bayern Munich', league: 'Bundesliga', nation: 'هولندا', nationCode: 'NED',
    era: 'LEGEND', tags: ['LEGENDS'], shirtNumber: 10,
  },

  // ================= ST (12) =================
  {
    id: 'st-mbappe', nameAr: 'كيليان مبابي', nameEn: 'Kylian Mbappe', aliases: ['مبابي', 'mbappe'],
    position: 'FWD', roleLabel: 'ST', ovr: 92, ratings: { pac: 97, sho: 90, pas: 81, def: 38, phy: 79 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'فرنسا', nationCode: 'FRA',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'REAL_MADRID'], shirtNumber: 9,
  },
  {
    id: 'st-haaland', nameAr: 'إيرلينج هالاند', nameEn: 'Erling Haaland', aliases: ['هالاند', 'haaland'],
    position: 'FWD', roleLabel: 'ST', ovr: 91, ratings: { pac: 89, sho: 93, pas: 70, def: 45, phy: 90 },
    club: 'مانشستر سيتي', clubEn: 'Man City', league: 'Premier League', nation: 'النرويج', nationCode: 'NOR',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 9,
  },
  {
    id: 'st-lewandowski', nameAr: 'روبرت ليفاندوفسكي', nameEn: 'Robert Lewandowski', aliases: ['ليفاندوفسكي', 'ليفا', 'lewandowski'],
    position: 'FWD', roleLabel: 'ST', ovr: 89, ratings: { pac: 77, sho: 91, pas: 80, def: 44, phy: 84 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'بولندا', nationCode: 'POL',
    era: 'MODERN', tags: ['EUROPE', 'CLASICO', 'BARCELONA'], shirtNumber: 9,
  },
  {
    id: 'st-kane', nameAr: 'هاري كين', nameEn: 'Harry Kane', aliases: ['كين', 'harry kane'],
    position: 'FWD', roleLabel: 'ST', ovr: 90, ratings: { pac: 70, sho: 93, pas: 86, def: 49, phy: 83 },
    club: 'بايرن ميونخ', clubEn: 'Bayern Munich', league: 'Bundesliga', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER'], shirtNumber: 9,
  },
  {
    id: 'st-marmoush', nameAr: 'عمر مرموش', nameEn: 'Omar Marmoush', aliases: ['مرموش', 'marmoush'],
    position: 'FWD', roleLabel: 'ST', ovr: 86, ratings: { pac: 90, sho: 85, pas: 79, def: 42, phy: 76 },
    club: 'مانشستر سيتي', clubEn: 'Man City', league: 'Premier League', nation: 'مصر', nationCode: 'EGY',
    era: 'MODERN', tags: ['EUROPE', 'PREMIER', 'ARAB'], shirtNumber: 7,
  },
  {
    id: 'st-cr7', nameAr: 'كريستيانو رونالدو', nameEn: 'Cristiano Ronaldo', aliases: ['رونالدو', 'كريستيانو', 'cr7', 'الدون'],
    position: 'FWD', roleLabel: 'ST', ovr: 96, ratings: { pac: 93, sho: 97, pas: 84, def: 36, phy: 88 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'البرتغال', nationCode: 'POR',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'REAL_MADRID', 'PREMIER'], shirtNumber: 7,
  },
  {
    id: 'st-r9', nameAr: 'رونالدو الظاهرة', nameEn: 'Ronaldo Nazario', aliases: ['الظاهرة', 'r9', 'ronaldo nazario'],
    position: 'FWD', roleLabel: 'ST', ovr: 96, ratings: { pac: 97, sho: 96, pas: 82, def: 45, phy: 82 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'البرازيل', nationCode: 'BRA',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'REAL_MADRID'], shirtNumber: 9,
  },
  {
    id: 'st-henry', nameAr: 'تييري هنري', nameEn: 'Thierry Henry', aliases: ['هنري', 'henry'],
    position: 'FWD', roleLabel: 'ST', ovr: 94, ratings: { pac: 95, sho: 93, pas: 84, def: 48, phy: 81 },
    club: 'أرسنال', clubEn: 'Arsenal', league: 'Premier League', nation: 'فرنسا', nationCode: 'FRA',
    era: 'LEGEND', tags: ['LEGENDS', 'PREMIER', 'BARCELONA'], shirtNumber: 14,
  },
  {
    id: 'st-suarez', nameAr: 'لويس سواريز', nameEn: 'Luis Suarez', aliases: ['سواريز', 'suarez'],
    position: 'FWD', roleLabel: 'ST', ovr: 92, ratings: { pac: 84, sho: 93, pas: 84, def: 52, phy: 85 },
    club: 'برشلونة', clubEn: 'Barcelona', league: 'La Liga', nation: 'أوروجواي', nationCode: 'URU',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'BARCELONA', 'PREMIER'], shirtNumber: 9,
  },
  {
    id: 'st-benzema', nameAr: 'كريم بنزيما', nameEn: 'Karim Benzema', aliases: ['بنزيما', 'benzema'],
    position: 'FWD', roleLabel: 'ST', ovr: 92, ratings: { pac: 83, sho: 91, pas: 86, def: 41, phy: 82 },
    club: 'ريال مدريد', clubEn: 'Real Madrid', league: 'La Liga', nation: 'فرنسا', nationCode: 'FRA',
    era: 'LEGEND', tags: ['LEGENDS', 'CLASICO', 'REAL_MADRID'], shirtNumber: 9,
  },
  {
    id: 'st-drogba', nameAr: 'ديدييه دروجبا', nameEn: 'Didier Drogba', aliases: ['دروجبا', 'drogba'],
    position: 'FWD', roleLabel: 'ST', ovr: 91, ratings: { pac: 87, sho: 91, pas: 75, def: 46, phy: 92 },
    club: 'تشيلسي', clubEn: 'Chelsea', league: 'Premier League', nation: 'كوت ديفوار', nationCode: 'CIV',
    era: 'LEGEND', tags: ['LEGENDS', 'PREMIER'], shirtNumber: 11,
  },
  {
    id: 'st-rooney', nameAr: 'واين روني', nameEn: 'Wayne Rooney', aliases: ['روني', 'rooney'],
    position: 'FWD', roleLabel: 'ST', ovr: 91, ratings: { pac: 85, sho: 90, pas: 85, def: 54, phy: 89 },
    club: 'مانشستر يونايتد', clubEn: 'Man United', league: 'Premier League', nation: 'إنجلترا', nationCode: 'ENG',
    era: 'LEGEND', tags: ['LEGENDS', 'PREMIER'], shirtNumber: 10,
  },
];

export const BUILT_IN_PLAYERS: FootballPlayer[] = applyTransfers2026([
  ...CORE_PLAYERS,
  ...TOP5_EXTRA_PLAYERS,
  ...TOP5_CLUBS_EXPANSION,
]);

export const BUILT_IN_CHALLENGES: DraftChallenge[] = [
  {
    id: 'world_legends_11',
    title: 'أساطير العالم',
    subtitle: '',
    description: '',
    squadSize: 11,
  },
  {
    id: 'europe_stars_11',
    title: 'نجوم الدوريات الخمسة الكبرى',
    subtitle: '',
    description: '',
    squadSize: 11,
    filterTags: ['EUROPE'],
    eraOnly: 'MODERN',
  },
  {
    id: 'el_clasico_7',
    title: 'كلاسيكو إسبانيا',
    subtitle: '',
    description: '',
    squadSize: 7,
    filterTags: ['CLASICO'],
  },
  {
    id: 'premier_kings_7',
    title: 'ملوك البريميرليج',
    subtitle: '',
    description: '',
    squadSize: 7,
    filterTags: ['PREMIER'],
  },
  {
    id: 'blitz_5',
    title: 'درافت الحسم السريع',
    subtitle: '',
    description: '',
    squadSize: 5,
  },
];

export function filterPlayersForChallenge(
  pool: FootballPlayer[],
  challenge: DraftChallenge
): FootballPlayer[] {
  let filtered = pool;
  if (challenge.eraOnly) {
    filtered = filtered.filter((p) => p.era === challenge.eraOnly);
  }
  if (challenge.filterTags && challenge.filterTags.length > 0) {
    filtered = filtered.filter((p) =>
      p.tags.some((t) => challenge.filterTags!.includes(t))
    );
  }
  if (challenge.filterLeagues && challenge.filterLeagues.length > 0) {
    filtered = filtered.filter((p) =>
      challenge.filterLeagues!.includes(p.league)
    );
  }
  if (challenge.filterClubs && challenge.filterClubs.length > 0) {
    filtered = filtered.filter((p) =>
      challenge.filterClubs!.includes(p.club)
    );
  }
  // Ensure at least 4 candidates per exact role so every slot stays strictly accurate
  const requiredRoles: ExactRole[] = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST'];
  const hasEnough = requiredRoles.every(
    (role) => filtered.filter((p) => p.roleLabel === role).length >= 4
  );
  return hasEnough ? filtered : pool;
}
