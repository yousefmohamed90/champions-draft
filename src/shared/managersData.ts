import type { ManagerDef } from './types.ts';

/**
 * Top football managers (FIFA/EA FC style: each manager adds +1 to their nation & +1 to their league
 * for chemistry threshold calculations).
 */
export const BUILT_IN_MANAGERS: ManagerDef[] = [
  { id: 'mgr-guardiola', nameAr: 'بيب غوارديولا', nameEn: 'Pep Guardiola', league: 'Premier League', nation: 'إسبانيا', nationCode: 'ESP', preferredTactic: 'TIKI_TAKA' },
  { id: 'mgr-arteta', nameAr: 'ميكيل أرتيتا', nameEn: 'Mikel Arteta', league: 'Premier League', nation: 'إسبانيا', nationCode: 'ESP', preferredTactic: 'HIGH_PRESS' },
  { id: 'mgr-slot', nameAr: 'آرني سلوت', nameEn: 'Arne Slot', league: 'Premier League', nation: 'هولندا', nationCode: 'NED', preferredTactic: 'HIGH_PRESS' },
  { id: 'mgr-ancelotti', nameAr: 'كارلو أنشيلوتي', nameEn: 'Carlo Ancelotti', league: 'La Liga', nation: 'إيطاليا', nationCode: 'ITA', preferredTactic: 'COUNTER' },
  { id: 'mgr-flick', nameAr: 'هانز فليك', nameEn: 'Hansi Flick', league: 'La Liga', nation: 'ألمانيا', nationCode: 'GER', preferredTactic: 'HIGH_PRESS' },
  { id: 'mgr-simeone', nameAr: 'دييغو سيميوني', nameEn: 'Diego Simeone', league: 'La Liga', nation: 'الأرجنتين', nationCode: 'ARG', preferredTactic: 'LOW_BLOCK' },
  { id: 'mgr-inzaghi', nameAr: 'سيموني إنزاغي', nameEn: 'Simone Inzaghi', league: 'Serie A', nation: 'إيطاليا', nationCode: 'ITA', preferredTactic: 'COUNTER' },
  { id: 'mgr-conte', nameAr: 'أنطونيو كونتي', nameEn: 'Antonio Conte', league: 'Serie A', nation: 'إيطاليا', nationCode: 'ITA', preferredTactic: 'LOW_BLOCK' },
  { id: 'mgr-xabialonso-m', nameAr: 'تشابي ألونسو', nameEn: 'Xabi Alonso', league: 'Bundesliga', nation: 'إسبانيا', nationCode: 'ESP', preferredTactic: 'TIKI_TAKA' },
  { id: 'mgr-kompany', nameAr: 'فينسنت كومباني', nameEn: 'Vincent Kompany', league: 'Bundesliga', nation: 'بلجيكا', nationCode: 'BEL', preferredTactic: 'HIGH_PRESS' },
  { id: 'mgr-enrique', nameAr: 'لويس إنريكي', nameEn: 'Luis Enrique', league: 'Ligue 1', nation: 'إسبانيا', nationCode: 'ESP', preferredTactic: 'TIKI_TAKA' },
  { id: 'mgr-deschamps', nameAr: 'ديدييه ديشان', nameEn: 'Didier Deschamps', league: 'Ligue 1', nation: 'فرنسا', nationCode: 'FRA', preferredTactic: 'COUNTER' },
  { id: 'mgr-mourinho', nameAr: 'جوزيه مورينيو', nameEn: 'Jose Mourinho', league: 'Premier League', nation: 'البرتغال', nationCode: 'POR', preferredTactic: 'LOW_BLOCK' },
  { id: 'mgr-tite', nameAr: 'كارلوس دونغا', nameEn: 'Dunga', league: 'La Liga', nation: 'البرازيل', nationCode: 'BRA', preferredTactic: 'COUNTER' },
  { id: 'mgr-southgate', nameAr: 'توماس توخيل', nameEn: 'Thomas Tuchel', league: 'Premier League', nation: 'ألمانيا', nationCode: 'GER', preferredTactic: 'COUNTER' },
];
