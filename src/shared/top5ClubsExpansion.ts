import { ROLE_TO_GROUP, type ExactRole, type FootballPlayer } from './types.ts';

function mk(
  id: string,
  nameAr: string,
  nameEn: string,
  aliases: string[],
  roleLabel: ExactRole,
  ovr: number,
  ratings: [number, number, number, number, number],
  club: string,
  clubEn: string,
  league: string,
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
    club,
    clubEn,
    league,
    nation,
    nationCode,
    era: 'MODERN',
    tags,
    shirtNumber,
  };
}

/**
 * Additional current stars covering:
 * - Premier League Top 10
 * - La Liga Top 10
 * - Serie A Top 10
 * - Bundesliga Top 3 (Bayern Munich, Bayer Leverkusen, Borussia Dortmund)
 * - Ligue 1 Top 3 (PSG, Monaco, Marseille)
 */
export const TOP5_CLUBS_EXPANSION: FootballPlayer[] = [
  // ===================== PREMIER LEAGUE TOP 10 =====================
  // Aston Villa
  mk('cb-konsa', 'إزري كونسا', 'Ezri Konsa', ['كونسا', 'konsa'], 'CB', 83, [81, 44, 71, 84, 80], 'أستون فيلا', 'Aston Villa', 'Premier League', 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 4),
  mk('cb-pautorres', 'باو توريس', 'Pau Torres', ['باو توريس', 'pau torres'], 'CB', 83, [76, 46, 80, 83, 76], 'أستون فيلا', 'Aston Villa', 'Premier League', 'إسبانيا', 'ESP', ['EUROPE', 'PREMIER'], 14),
  mk('rb-cash', 'ماتي كاش', 'Matty Cash', ['ماتي كاش', 'matty cash'], 'RB', 80, [85, 62, 74, 77, 75], 'أستون فيلا', 'Aston Villa', 'Premier League', 'بولندا', 'POL', ['EUROPE', 'PREMIER'], 2),
  mk('cdm-kamara', 'بوبكر كامارا', 'Boubacar Kamara', ['بوبكر كامارا', 'kamara'], 'CDM', 82, [74, 60, 79, 82, 79], 'أستون فيلا', 'Aston Villa', 'Premier League', 'فرنسا', 'FRA', ['EUROPE', 'PREMIER'], 44),
  mk('cm-mcginn', 'جون ماكجين', 'John McGinn', ['ماكجين', 'mcginn'], 'CM', 81, [73, 75, 80, 74, 82], 'أستون فيلا', 'Aston Villa', 'Premier League', 'اسكتلندا', 'SCO', ['EUROPE', 'PREMIER'], 7),
  mk('cam-rogers', 'مورغان روجرز', 'Morgan Rogers', ['مورغان روجرز', 'morgan rogers'], 'CAM', 82, [85, 78, 79, 54, 80], 'أستون فيلا', 'Aston Villa', 'Premier League', 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 27),

  // Newcastle United
  mk('gk-pope', 'نيك بوب', 'Nick Pope', ['نيك بوب', 'nick pope'], 'GK', 83, [82, 78, 72, 84, 82], 'نيوكاسل', 'Newcastle', 'Premier League', 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 22),
  mk('cb-botman', 'سفين بوتمان', 'Sven Botman', ['بوتمان', 'botman'], 'CB', 82, [72, 42, 71, 83, 84], 'نيوكاسل', 'Newcastle', 'Premier League', 'هولندا', 'NED', ['EUROPE', 'PREMIER'], 4),
  mk('cb-burn', 'دان بيرن', 'Dan Burn', ['دان بيرن', 'dan burn'], 'CB', 80, [62, 40, 65, 82, 86], 'نيوكاسل', 'Newcastle', 'Premier League', 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 33),
  mk('rb-trippier', 'كيران تريبيير', 'Kieran Trippier', ['تريبيير', 'trippier'], 'RB', 82, [75, 68, 86, 78, 72], 'نيوكاسل', 'Newcastle', 'Premier League', 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 2),
  mk('cm-joelinton', 'جويلينتون', 'Joelinton', ['جويلينتون', 'joelinton'], 'CM', 82, [78, 73, 76, 79, 88], 'نيوكاسل', 'Newcastle', 'Premier League', 'البرازيل', 'BRA', ['EUROPE', 'PREMIER'], 7),
  mk('lw-barnes', 'هارفي بارنز', 'Harvey Barnes', ['هارفي بارنز', 'harvey barnes'], 'LW', 81, [86, 79, 75, 42, 68], 'نيوكاسل', 'Newcastle', 'Premier League', 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 11),

  // Brighton & Hove Albion
  mk('gk-verbruggen', 'بارت فيربروجن', 'Bart Verbruggen', ['فيربروجن', 'verbruggen'], 'GK', 81, [81, 78, 77, 81, 79], 'برايتون', 'Brighton', 'Premier League', 'هولندا', 'NED', ['EUROPE', 'PREMIER'], 1),
  mk('cb-dunk', 'لويس دانك', 'Lewis Dunk', ['لويس دانك', 'lewis dunk'], 'CB', 81, [66, 48, 74, 82, 83], 'برايتون', 'Brighton', 'Premier League', 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 5),
  mk('cb-vanhecke', 'يان باول فان هيكي', 'Jan Paul van Hecke', ['فان هيكي', 'van hecke'], 'CB', 81, [74, 42, 72, 82, 81], 'برايتون', 'Brighton', 'Premier League', 'هولندا', 'NED', ['EUROPE', 'PREMIER'], 29),
  mk('cdm-baleba', 'كارلوس باليبا', 'Carlos Baleba', ['باليبا', 'baleba'], 'CDM', 81, [80, 68, 76, 79, 84], 'برايتون', 'Brighton', 'Premier League', 'الكاميرون', 'CMR', ['EUROPE', 'PREMIER'], 20),
  mk('lw-mitoma', 'كاورو ميتوما', 'Kaoru Mitoma', ['ميتوما', 'mitoma'], 'LW', 83, [88, 77, 79, 44, 62], 'برايتون', 'Brighton', 'Premier League', 'اليابان', 'JPN', ['EUROPE', 'PREMIER'], 22),
  mk('rw-minteh', 'يانكوبا مينتيه', 'Yankuba Minteh', ['مينتيه', 'minteh'], 'RW', 80, [93, 74, 72, 42, 68], 'برايتون', 'Brighton', 'Premier League', 'غامبيا', 'GAM', ['EUROPE', 'PREMIER'], 17),
  mk('cam-rutter', 'جورجينيو روتر', 'Georginio Rutter', ['روتر', 'rutter'], 'CAM', 80, [83, 75, 78, 42, 74], 'برايتون', 'Brighton', 'Premier League', 'فرنسا', 'FRA', ['EUROPE', 'PREMIER'], 14),

  // Nottingham Forest
  mk('gk-sels', 'ماتز سيلس', 'Matz Sels', ['سيلس', 'matz sels'], 'GK', 81, [80, 78, 72, 82, 79], 'نوتنغهام فورست', 'Nottingham Forest', 'Premier League', 'بلجيكا', 'BEL', ['EUROPE', 'PREMIER'], 26),
  mk('cb-murillo', 'موريلو', 'Murillo', ['موريلو', 'murillo'], 'CB', 82, [80, 50, 73, 83, 84], 'نوتنغهام فورست', 'Nottingham Forest', 'Premier League', 'البرازيل', 'BRA', ['EUROPE', 'PREMIER'], 5),
  mk('cb-milenkovic', 'نيكولا ميلينكوفيتش', 'Nikola Milenkovic', ['ميلينكوفيتش', 'milenkovic'], 'CB', 81, [70, 46, 66, 82, 86], 'نوتنغهام فورست', 'Nottingham Forest', 'Premier League', 'صربيا', 'SRB', ['EUROPE', 'PREMIER'], 31),
  mk('rb-aina', 'أولا أينا', 'Ola Aina', ['اينا', 'ola aina'], 'RB', 80, [88, 60, 73, 77, 75], 'نوتنغهام فورست', 'Nottingham Forest', 'Premier League', 'نيجيريا', 'NGA', ['EUROPE', 'PREMIER'], 34),
  mk('lw-hudsonodoi', 'كالوم هدسون أودوي', 'Callum Hudson-Odoi', ['هدسون اودوي', 'hudson odoi'], 'LW', 80, [87, 76, 76, 40, 64], 'نوتنغهام فورست', 'Nottingham Forest', 'Premier League', 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 14),
  mk('st-wood', 'كريس وود', 'Chris Wood', ['كريس وود', 'chris wood'], 'ST', 81, [66, 83, 66, 44, 86], 'نوتنغهام فورست', 'Nottingham Forest', 'Premier League', 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 11),

  // West Ham & Bournemouth
  mk('gk-areola', 'ألفونس أريولا', 'Alphonse Areola', ['اريولا', 'areola'], 'GK', 81, [81, 78, 71, 82, 80], 'وست هام', 'West Ham', 'Premier League', 'فرنسا', 'FRA', ['EUROPE', 'PREMIER'], 23),
  mk('cb-kilman', 'ماكس كيلمان', 'Max Kilman', ['كيلمان', 'kilman'], 'CB', 80, [74, 44, 72, 81, 82], 'وست هام', 'West Ham', 'Premier League', 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 26),
  mk('rb-wanbissaka', 'آرون وان بيساكا', 'Aaron Wan-Bissaka', ['وان بيساكا', 'wan bissaka'], 'RB', 81, [86, 56, 72, 81, 76], 'وست هام', 'West Ham', 'Premier League', 'إنجلترا', 'ENG', ['EUROPE', 'PREMIER'], 29),
  mk('cam-paqueta', 'لوكاس باكيتا', 'Lucas Paqueta', ['باكيتا', 'paqueta'], 'CAM', 83, [76, 79, 84, 68, 77], 'وست هام', 'West Ham', 'Premier League', 'البرازيل', 'BRA', ['EUROPE', 'PREMIER'], 10),
  mk('cdm-soucek', 'توماس سوتشيك', 'Tomas Soucek', ['سوتشيك', 'soucek'], 'CDM', 80, [68, 73, 73, 80, 86], 'وست هام', 'West Ham', 'Premier League', 'التشيك', 'CZE', ['EUROPE', 'PREMIER'], 28),
  mk('cb-senesi', 'ماركوس سينيسي', 'Marcos Senesi', ['سينيسي', 'senesi'], 'CB', 80, [70, 44, 72, 81, 80], 'بورنموث', 'Bournemouth', 'Premier League', 'الأرجنتين', 'ARG', ['EUROPE', 'PREMIER'], 5),
  mk('cam-kluivert', 'جاستن كلويفرت', 'Justin Kluivert', ['كلويفرت', 'kluivert'], 'CAM', 81, [87, 79, 76, 42, 62], 'بورنموث', 'Bournemouth', 'Premier League', 'هولندا', 'NED', ['EUROPE', 'PREMIER'], 19),
  mk('st-evanilson', 'إيفانيلسون', 'Evanilson', ['ايفانيلسون', 'evanilson'], 'ST', 81, [83, 81, 71, 38, 77], 'بورنموث', 'Bournemouth', 'Premier League', 'البرازيل', 'BRA', ['EUROPE', 'PREMIER'], 9),

  // ===================== LA LIGA TOP 10 =====================
  // Athletic Bilbao
  mk('cb-yeray', 'يراي ألفاريز', 'Yeray Alvarez', ['يراي', 'yeray'], 'CB', 81, [74, 42, 67, 82, 80], 'أتلتيك بيلباو', 'Athletic Club', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 5),
  mk('lb-yuri', 'يوري بيرشيشي', 'Yuri Berchiche', ['يوري', 'yuri berchiche'], 'LB', 80, [80, 62, 75, 78, 80], 'أتلتيك بيلباو', 'Athletic Club', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 17),
  mk('cdm-jauregizar', 'ميكيل خوريغيزار', 'Mikel Jauregizar', ['خوريغيزار', 'jauregizar'], 'CDM', 80, [74, 64, 79, 78, 76], 'أتلتيك بيلباو', 'Athletic Club', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 23),
  mk('rw-inaki', 'إينياكي ويليامز', 'Inaki Williams', ['اينياكي ويليامز', 'inaki williams'], 'RW', 82, [93, 79, 75, 44, 78], 'أتلتيك بيلباو', 'Athletic Club', 'La Liga', 'غانا', 'GHA', ['EUROPE'], 9),
  mk('st-guruzeta', 'غوركا غوروزيتا', 'Gorka Guruzeta', ['غوروزيتا', 'guruzeta'], 'ST', 80, [78, 80, 72, 42, 76], 'أتلتيك بيلباو', 'Athletic Club', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 12),

  // Real Sociedad
  mk('cb-aguerd', 'نايف أكرد', 'Nayef Aguerd', ['نايف اكرد', 'aguerd'], 'CB', 81, [78, 44, 70, 82, 81], 'ريال سوسيداد', 'Real Sociedad', 'La Liga', 'المغرب', 'MAR', ['EUROPE', 'ARAB'], 21),
  mk('rb-aramburu', 'جون أرامبورو', 'Jon Aramburu', ['ارامبورو', 'aramburu'], 'RB', 80, [82, 54, 72, 79, 77], 'ريال سوسيداد', 'Real Sociedad', 'La Liga', 'فنزويلا', 'VEN', ['EUROPE'], 19),
  mk('cm-sucic', 'لوكا سوتشيتش', 'Luka Sucic', ['لوكا سوتشيتش', 'luka sucic'], 'CM', 81, [78, 76, 81, 68, 74], 'ريال سوسيداد', 'Real Sociedad', 'La Liga', 'كرواتيا', 'CRO', ['EUROPE'], 24),
  mk('cam-braismendez', 'برايس مينديز', 'Brais Mendez', ['برايس مينديز', 'brais mendez'], 'CAM', 82, [74, 78, 83, 62, 74], 'ريال سوسيداد', 'Real Sociedad', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 23),

  // Villarreal
  mk('gk-luizjunior', 'لويز جونيور', 'Luiz Junior', ['لويز جونيور', 'luiz junior'], 'GK', 80, [80, 77, 73, 81, 79], 'فياريال', 'Villarreal', 'La Liga', 'البرازيل', 'BRA', ['EUROPE'], 1),
  mk('lb-sergicardona', 'سيرجي كاردونا', 'Sergi Cardona', ['سيرجي كاردونا', 'sergi cardona'], 'LB', 80, [82, 56, 76, 77, 77], 'فياريال', 'Villarreal', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 23),
  mk('cm-parejo', 'داني باريخو', 'Dani Parejo', ['باريخو', 'parejo'], 'CM', 83, [58, 78, 88, 71, 68], 'فياريال', 'Villarreal', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 10),
  mk('rw-yeremypino', 'يريمي بينو', 'Yeremy Pino', ['يريمي بينو', 'yeremy pino'], 'RW', 81, [85, 76, 78, 48, 63], 'فياريال', 'Villarreal', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 21),
  mk('st-gerardmoreno', 'جيرارد مورينو', 'Gerard Moreno', ['جيرارد مورينو', 'gerard moreno'], 'ST', 83, [76, 84, 79, 44, 74], 'فياريال', 'Villarreal', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 7),
  mk('st-ayozeperez', 'أيوزي بيريز', 'Ayoze Perez', ['ايوزي بيريز', 'ayoze perez'], 'ST', 82, [82, 82, 76, 46, 68], 'فياريال', 'Villarreal', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 22),

  // Real Betis
  mk('cb-bartra', 'مارك بارترا', 'Marc Bartra', ['بارترا', 'bartra'], 'CB', 80, [74, 48, 73, 81, 77], 'ريال بيتيس', 'Real Betis', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 5),
  mk('rb-bellerin', 'هيكتور بيليرين', 'Hector Bellerin', ['بيليرين', 'bellerin'], 'RB', 80, [86, 56, 75, 76, 69], 'ريال بيتيس', 'Real Betis', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 2),
  mk('cdm-cardoso', 'جوني كاردوسو', 'Johnny Cardoso', ['كاردوسو', 'johnny cardoso'], 'CDM', 81, [73, 66, 76, 81, 80], 'ريال بيتيس', 'Real Betis', 'La Liga', 'أمريكا', 'USA', ['EUROPE'], 4),
  mk('cm-locelso', 'جيوفاني لو سيلسو', 'Giovani Lo Celso', ['لو سيلسو', 'lo celso'], 'CM', 83, [76, 78, 84, 68, 70], 'ريال بيتيس', 'Real Betis', 'La Liga', 'الأرجنتين', 'ARG', ['EUROPE'], 20),
  mk('lw-abde', 'عبد الصمد الزلزولي', 'Ez Abde', ['الزلزولي', 'abde'], 'LW', 80, [90, 74, 73, 42, 64], 'ريال بيتيس', 'Real Betis', 'La Liga', 'المغرب', 'MAR', ['EUROPE', 'ARAB'], 10),

  // Sevilla
  mk('gk-nyland', 'أورجان نيلاند', 'Orjan Nyland', ['نيلاند', 'nyland'], 'GK', 80, [79, 77, 72, 81, 80], 'إشبيلية', 'Sevilla', 'La Liga', 'النرويج', 'NOR', ['EUROPE'], 13),
  mk('cb-bade', 'لويك بادي', 'Loic Bade', ['بادي', 'loic bade'], 'CB', 81, [78, 42, 67, 82, 83], 'إشبيلية', 'Sevilla', 'La Liga', 'فرنسا', 'FRA', ['EUROPE'], 22),
  mk('cm-saul', 'ساؤول نيغيز', 'Saul Niguez', ['ساؤول', 'saul'], 'CM', 80, [72, 74, 78, 76, 77], 'إشبيلية', 'Sevilla', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 17),
  mk('rw-lukebakio', 'دودي لوكيباكيو', 'Dodi Lukebakio', ['لوكيباكيو', 'lukebakio'], 'RW', 82, [89, 80, 76, 40, 70], 'إشبيلية', 'Sevilla', 'La Liga', 'بلجيكا', 'BEL', ['EUROPE'], 11),
  mk('st-isaacromero', 'إسحاق روميرو', 'Isaac Romero', ['اسحاق روميرو', 'isaac romero'], 'ST', 80, [83, 79, 70, 42, 78], 'إشبيلية', 'Sevilla', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 7),

  // Valencia
  mk('cb-mosquera', 'كريستيان موسكيرا', 'Cristhian Mosquera', ['موسكيرا', 'mosquera'], 'CB', 81, [79, 38, 66, 82, 81], 'فالنسيا', 'Valencia', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 3),
  mk('cdm-pepelu', 'بيبيلو', 'Pepelu', ['بيبيلو', 'pepelu'], 'CDM', 81, [68, 72, 81, 79, 77], 'فالنسيا', 'Valencia', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 18),
  mk('cm-javiguerra', 'خافي غيرا', 'Javi Guerra', ['خافي غيرا', 'javi guerra'], 'CM', 81, [77, 75, 80, 70, 76], 'فالنسيا', 'Valencia', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 8),
  mk('st-hugoduro', 'هوغو دورو', 'Hugo Duro', ['هوغو دورو', 'hugo duro'], 'ST', 80, [79, 80, 68, 46, 78], 'فالنسيا', 'Valencia', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 9),

  // Girona & Celta Vigo
  mk('gk-gazzaniga', 'باولو غازانيغا', 'Paulo Gazzaniga', ['غازانيغا', 'gazzaniga'], 'GK', 81, [80, 77, 74, 81, 80], 'جيرونا', 'Girona', 'La Liga', 'الأرجنتين', 'ARG', ['EUROPE'], 13),
  mk('lb-miguelg', 'ميغيل غوتيريز', 'Miguel Gutierrez', ['ميغيل غوتيريز', 'miguel gutierrez'], 'LB', 82, [84, 66, 80, 76, 70], 'جيرونا', 'Girona', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 3),
  mk('cm-yangel', 'يانخيل هيريرا', 'Yangel Herrera', ['يانخيل هيريرا', 'yangel herrera'], 'CM', 81, [76, 74, 77, 76, 81], 'جيرونا', 'Girona', 'La Liga', 'فنزويلا', 'VEN', ['EUROPE'], 21),
  mk('rw-tsygankov', 'فيكتور تسيغانكوف', 'Viktor Tsygankov', ['تسيغانكوف', 'tsygankov'], 'RW', 82, [85, 79, 80, 44, 66], 'جيرونا', 'Girona', 'La Liga', 'أوكرانيا', 'UKR', ['EUROPE'], 8),
  mk('rb-mingueza', 'أوسكار مينغويزا', 'Oscar Mingueza', ['مينغويزا', 'mingueza'], 'RB', 80, [80, 62, 79, 76, 72], 'سيلتا فيغو', 'Celta Vigo', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 3),
  mk('cdm-beltran', 'فران بيلتران', 'Fran Beltran', ['فران بيلتران', 'beltran'], 'CDM', 80, [74, 66, 79, 77, 72], 'سيلتا فيغو', 'Celta Vigo', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 8),
  mk('st-aspas', 'ياغو أسباس', 'Iago Aspas', ['اسباس', 'iago aspas'], 'ST', 83, [76, 85, 83, 38, 66], 'سيلتا فيغو', 'Celta Vigo', 'La Liga', 'إسبانيا', 'ESP', ['EUROPE'], 10),

  // ===================== SERIE A TOP 10 =====================
  // Atalanta
  mk('cb-scalvini', 'جورجيو سكالفيني', 'Giorgio Scalvini', ['سكالفيني', 'scalvini'], 'CB', 81, [75, 48, 72, 82, 81], 'أتالانتا', 'Atalanta', 'Serie A', 'إيطاليا', 'ITA', ['EUROPE'], 42),
  mk('cb-kolasinac', 'سياد كولاسيناك', 'Sead Kolasinac', ['كولاسيناك', 'kolasinac'], 'CB', 80, [76, 54, 71, 80, 86], 'أتالانتا', 'Atalanta', 'Serie A', 'البوسنة', 'BIH', ['EUROPE'], 23),
  mk('cdm-deroon', 'مارتن دي رون', 'Marten de Roon', ['دي رون', 'de roon'], 'CDM', 82, [68, 66, 78, 82, 82], 'أتالانتا', 'Atalanta', 'Serie A', 'هولندا', 'NED', ['EUROPE'], 15),
  mk('cm-pasalic', 'ماريو باشاليتش', 'Mario Pasalic', ['باشاليتش', 'pasalic'], 'CM', 81, [72, 79, 78, 70, 77], 'أتالانتا', 'Atalanta', 'Serie A', 'كرواتيا', 'CRO', ['EUROPE'], 8),
  mk('cam-deketelaere', 'شارل دي كيتلير', 'Charles De Ketelaere', ['دي كيتلير', 'de ketelaere'], 'CAM', 82, [82, 78, 81, 52, 74], 'أتالانتا', 'Atalanta', 'Serie A', 'بلجيكا', 'BEL', ['EUROPE'], 17),

  // AS Roma
  mk('cb-mancini', 'جيانلوكا مانشيني', 'Gianluca Mancini', ['مانشيني', 'mancini'], 'CB', 82, [70, 50, 68, 83, 84], 'روما', 'AS Roma', 'Serie A', 'إيطاليا', 'ITA', ['EUROPE'], 23),
  mk('cb-ndicka', 'إيفان نديكا', 'Evan Ndicka', ['نديكا', 'ndicka'], 'CB', 82, [79, 40, 70, 82, 83], 'روما', 'AS Roma', 'Serie A', 'كوت ديفوار', 'CIV', ['EUROPE'], 5),
  mk('lb-angelino', 'أنجيلينو', 'Angelino', ['انجيلينو', 'angelino'], 'LB', 81, [81, 66, 82, 75, 68], 'روما', 'AS Roma', 'Serie A', 'إسبانيا', 'ESP', ['EUROPE'], 3),
  mk('cdm-manukone', 'مانو كوني', 'Manu Kone', ['مانو كوني', 'manu kone'], 'CDM', 82, [80, 68, 77, 80, 83], 'روما', 'AS Roma', 'Serie A', 'فرنسا', 'FRA', ['EUROPE'], 17),
  mk('cm-pellegrini', 'لورينزو بيليغريني', 'Lorenzo Pellegrini', ['بيليغريني', 'pellegrini'], 'CM', 82, [74, 78, 83, 66, 72], 'روما', 'AS Roma', 'Serie A', 'إيطاليا', 'ITA', ['EUROPE'], 7),
  mk('rw-soule', 'ماتياس سولي', 'Matias Soule', ['سولي', 'matias soule'], 'RW', 80, [84, 76, 79, 42, 62], 'روما', 'AS Roma', 'Serie A', 'الأرجنتين', 'ARG', ['EUROPE'], 18),

  // Lazio
  mk('gk-provedel', 'إيفان بروفيديل', 'Ivan Provedel', ['بروفيديل', 'provedel'], 'GK', 82, [81, 78, 75, 82, 80], 'لاتسيو', 'Lazio', 'Serie A', 'إيطاليا', 'ITA', ['EUROPE'], 94),
  mk('cb-romagnoli', 'أليسيو رومانيولي', 'Alessio Romagnoli', ['رومانيولي', 'romagnoli'], 'CB', 81, [68, 42, 71, 83, 79], 'لاتسيو', 'Lazio', 'Serie A', 'إيطاليا', 'ITA', ['EUROPE'], 13),
  mk('cb-gila', 'ماريو خيلا', 'Mario Gila', ['خيلا', 'mario gila'], 'CB', 80, [81, 40, 68, 81, 78], 'لاتسيو', 'Lazio', 'Serie A', 'إسبانيا', 'ESP', ['EUROPE'], 34),
  mk('lb-nunotavares', 'نونو تافاريس', 'Nuno Tavares', ['نونو تافاريس', 'nuno tavares'], 'LB', 81, [92, 64, 76, 73, 79], 'لاتسيو', 'Lazio', 'Serie A', 'البرتغال', 'POR', ['EUROPE'], 30),
  mk('cdm-rovella', 'نيكولو روفيلا', 'Nicolo Rovella', ['روفيلا', 'rovella'], 'CDM', 81, [73, 62, 81, 79, 73], 'لاتسيو', 'Lazio', 'Serie A', 'إيطاليا', 'ITA', ['EUROPE'], 6),
  mk('cm-guendouzi', 'ماتيو غيندوزي', 'Matteo Guendouzi', ['غيندوزي', 'guendouzi'], 'CM', 82, [76, 70, 80, 79, 80], 'لاتسيو', 'Lazio', 'Serie A', 'فرنسا', 'FRA', ['EUROPE'], 8),
  mk('lw-zaccagni', 'ماتيا زاكانيي', 'Mattia Zaccagni', ['زاكانيي', 'zaccagni'], 'LW', 83, [85, 79, 80, 48, 66], 'لاتسيو', 'Lazio', 'Serie A', 'إيطاليا', 'ITA', ['EUROPE'], 10),
  mk('st-castellanos', 'فالنتين كاستيانوس', 'Valentin Castellanos', ['كاستيانوس', 'castellanos'], 'ST', 81, [81, 80, 71, 44, 80], 'لاتسيو', 'Lazio', 'Serie A', 'الأرجنتين', 'ARG', ['EUROPE'], 11),

  // Fiorentina, Bologna, Torino
  mk('gk-degea', 'ديفيد دي خيا', 'David de Gea', ['دي خيا', 'de gea'], 'GK', 83, [82, 80, 74, 84, 80], 'فيورنتينا', 'Fiorentina', 'Serie A', 'إسبانيا', 'ESP', ['EUROPE'], 43),
  mk('cb-comuzzo', 'بيترو كوموتسو', 'Pietro Comuzzo', ['كوموتسو', 'comuzzo'], 'CB', 80, [74, 38, 64, 81, 80], 'فيورنتينا', 'Fiorentina', 'Serie A', 'إيطاليا', 'ITA', ['EUROPE'], 15),
  mk('rb-dodo', 'دودو', 'Dodo', ['دودو', 'dodo'], 'RB', 81, [90, 60, 76, 75, 68], 'فيورنتينا', 'Fiorentina', 'Serie A', 'البرازيل', 'BRA', ['EUROPE'], 2),
  mk('lb-gosens', 'روبن جوسينس', 'Robin Gosens', ['جوسينس', 'gosens'], 'LB', 81, [82, 72, 76, 77, 81], 'فيورنتينا', 'Fiorentina', 'Serie A', 'ألمانيا', 'GER', ['EUROPE'], 21),
  mk('cam-gudmundsson', 'ألبرت غودموندسون', 'Albert Gudmundsson', ['غودموندسون', 'gudmundsson'], 'CAM', 82, [82, 81, 81, 44, 65], 'فيورنتينا', 'Fiorentina', 'Serie A', 'الدنمارك', 'DEN', ['EUROPE'], 10),
  mk('gk-skorupski', 'لوكاس سكوروبسكي', 'Lukasz Skorupski', ['سكوروبسكي', 'skorupski'], 'GK', 81, [81, 78, 70, 82, 79], 'بولونيا', 'Bologna', 'Serie A', 'بولندا', 'POL', ['EUROPE'], 1),
  mk('cb-beukema', 'سام بوكيما', 'Sam Beukema', ['بوكيما', 'beukema'], 'CB', 80, [73, 42, 70, 81, 80], 'بولونيا', 'Bologna', 'Serie A', 'هولندا', 'NED', ['EUROPE'], 31),
  mk('cm-ferguson-bol', 'لويس فيرغسون', 'Lewis Ferguson', ['لويس فيرغسون', 'lewis ferguson'], 'CM', 81, [74, 77, 79, 75, 79], 'بولونيا', 'Bologna', 'Serie A', 'اسكتلندا', 'SCO', ['EUROPE'], 19),
  mk('lw-ndoye', 'دان ندوي', 'Dan Ndoye', ['ندوي', 'dan ndoye'], 'LW', 80, [89, 73, 73, 46, 72], 'بولونيا', 'Bologna', 'Serie A', 'سويسرا', 'SUI', ['EUROPE'], 11),
  mk('gk-milinkovic-tor', 'فانيا ميلينكوفيتش سافيتش', 'Vanja Milinkovic-Savic', ['فانيا', 'milinkovic savic'], 'GK', 82, [80, 79, 76, 82, 85], 'تورينو', 'Torino', 'Serie A', 'صربيا', 'SRB', ['EUROPE'], 32),
  mk('cdm-ricci', 'صامويل ريتشي', 'Samuele Ricci', ['ريتشي', 'samuele ricci'], 'CDM', 81, [74, 66, 81, 78, 73], 'تورينو', 'Torino', 'Serie A', 'إيطاليا', 'ITA', ['EUROPE'], 28),
  mk('st-cheadams', 'تشي آدامز', 'Che Adams', ['تشي ادامز', 'che adams'], 'ST', 80, [81, 79, 71, 42, 81], 'تورينو', 'Torino', 'Serie A', 'اسكتلندا', 'SCO', ['EUROPE'], 18),

  // ===================== BUNDESLIGA TOP 3 =====================
  // Bayer Leverkusen
  mk('cb-tapsoba', 'إدموند تابسوبا', 'Edmond Tapsoba', ['تابسوبا', 'tapsoba'], 'CB', 84, [80, 46, 74, 84, 84], 'باير ليفركوزن', 'Leverkusen', 'Bundesliga', 'بوركينا فاسو', 'BFA', ['EUROPE'], 12),
  mk('cb-hincapie', 'بييرو هينكابي', 'Piero Hincapie', ['هينكابي', 'hincapie'], 'CB', 83, [83, 46, 72, 83, 81], 'باير ليفركوزن', 'Leverkusen', 'Bundesliga', 'الإكوادور', 'ECU', ['EUROPE'], 3),
  mk('rb-mukiele', 'نوردي موكيلي', 'Nordi Mukiele', ['موكيلي', 'mukiele'], 'RB', 81, [84, 58, 72, 80, 82], 'باير ليفركوزن', 'Leverkusen', 'Bundesliga', 'فرنسا', 'FRA', ['EUROPE'], 23),
  mk('cdm-andrich', 'روبرت أندريش', 'Robert Andrich', ['اندريش', 'andrich'], 'CDM', 83, [68, 75, 79, 82, 83], 'باير ليفركوزن', 'Leverkusen', 'Bundesliga', 'ألمانيا', 'GER', ['EUROPE'], 8),
  mk('cm-palacios', 'إكسيكويل بالاسيوس', 'Exequiel Palacios', ['بالاسيوس', 'palacios'], 'CM', 84, [78, 73, 83, 80, 76], 'باير ليفركوزن', 'Leverkusen', 'Bundesliga', 'الأرجنتين', 'ARG', ['EUROPE'], 25),
  mk('cm-aleixgarcia', 'أليكس غارسيا', 'Aleix Garcia', ['اليكس غارسيا', 'aleix garcia'], 'CM', 83, [70, 74, 86, 74, 70], 'باير ليفركوزن', 'Leverkusen', 'Bundesliga', 'إسبانيا', 'ESP', ['EUROPE'], 24),
  mk('lw-adli', 'أمين عدلي', 'Amine Adli', ['امين عدلي', 'amine adli'], 'LW', 81, [87, 77, 76, 46, 68], 'باير ليفركوزن', 'Leverkusen', 'Bundesliga', 'المغرب', 'MAR', ['EUROPE', 'ARAB'], 21),
  mk('st-schick', 'باتريك شيك', 'Patrik Schick', ['باتريك شيك', 'patrik schick'], 'ST', 83, [78, 85, 73, 38, 81], 'باير ليفركوزن', 'Leverkusen', 'Bundesliga', 'التشيك', 'CZE', ['EUROPE'], 14),

  // Borussia Dortmund
  mk('cb-anton', 'فالديمار أنتون', 'Waldemar Anton', ['انتون', 'anton'], 'CB', 82, [74, 46, 70, 83, 83], 'بوروسيا دورتموند', 'Dortmund', 'Bundesliga', 'ألمانيا', 'GER', ['EUROPE'], 3),
  mk('lb-bensebaini', 'رامي بن سبعيني', 'Ramy Bensebaini', ['بن سبعيني', 'bensebaini'], 'LB', 81, [78, 66, 75, 80, 82], 'بوروسيا دورتموند', 'Dortmund', 'Bundesliga', 'الجزائر', 'ALG', ['EUROPE', 'ARAB'], 5),
  mk('cdm-emrecan', 'إيمري تشان', 'Emre Can', ['ايمري تشان', 'emre can'], 'CDM', 81, [72, 71, 77, 81, 84], 'بوروسيا دورتموند', 'Dortmund', 'Bundesliga', 'ألمانيا', 'GER', ['EUROPE'], 23),
  mk('cdm-pascalgross', 'باسكال غروس', 'Pascal Gross', ['باسكال غروس', 'pascal gross'], 'CDM', 82, [64, 76, 85, 76, 72], 'بوروسيا دورتموند', 'Dortmund', 'Bundesliga', 'ألمانيا', 'GER', ['EUROPE'], 13),
  mk('cm-nmecha', 'فيليكس نميشا', 'Felix Nmecha', ['نميشا', 'nmecha'], 'CM', 81, [78, 72, 78, 74, 81], 'بوروسيا دورتموند', 'Dortmund', 'Bundesliga', 'ألمانيا', 'GER', ['EUROPE'], 8),
  mk('st-beier', 'ماكسيميليان باير', 'Maximilian Beier', ['باير', 'beier'], 'ST', 80, [88, 79, 70, 38, 72], 'بوروسيا دورتموند', 'Dortmund', 'Bundesliga', 'ألمانيا', 'GER', ['EUROPE'], 14),

  // Bayern Munich
  mk('rb-laimer', 'كونراد لايمر', 'Konrad Laimer', ['لايمر', 'laimer'], 'RB', 83, [83, 68, 78, 80, 82], 'بايرن ميونخ', 'Bayern Munich', 'Bundesliga', 'النمسا', 'AUT', ['EUROPE'], 27),
  mk('lb-guerreiro', 'رافائيل غيريرو', 'Raphael Guerreiro', ['غيريرو', 'guerreiro'], 'LB', 82, [76, 74, 84, 74, 64], 'بايرن ميونخ', 'Bayern Munich', 'Bundesliga', 'البرتغال', 'POR', ['EUROPE'], 22),
  mk('cdm-palhinha', 'جواو بالينيا', 'Joao Palhinha', ['بالينيا', 'palhinha'], 'CDM', 84, [60, 68, 74, 85, 86], 'بايرن ميونخ', 'Bayern Munich', 'Bundesliga', 'البرتغال', 'POR', ['EUROPE'], 16),
  mk('rb-stanisic', 'يوسيب ستانيشيتش', 'Josip Stanisic', ['ستانيشيتش', 'stanisic'], 'RB', 81, [79, 54, 74, 81, 79], 'بايرن ميونخ', 'Bayern Munich', 'Bundesliga', 'كرواتيا', 'CRO', ['EUROPE'], 44),

  // ===================== LIGUE 1 TOP 3 =====================
  // Marseille
  mk('gk-delange', 'جيفري دي لانج', 'Jeffrey de Lange', ['دي لانج', 'de lange'], 'GK', 80, [79, 76, 74, 80, 78], 'مارسيليا', 'Marseille', 'Ligue 1', 'هولندا', 'NED', ['EUROPE'], 12),
  mk('cb-balerdi', 'ليوناردو باليردي', 'Leonardo Balerdi', ['باليردي', 'balerdi'], 'CB', 82, [78, 42, 70, 83, 81], 'مارسيليا', 'Marseille', 'Ligue 1', 'الأرجنتين', 'ARG', ['EUROPE'], 5),
  mk('rb-amurillo', 'أمير موريلو', 'Amir Murillo', ['امير موريلو', 'amir murillo'], 'RB', 80, [84, 58, 72, 78, 79], 'مارسيليا', 'Marseille', 'Ligue 1', 'بنما', 'PAN', ['EUROPE'], 62),
  mk('lb-merlin', 'كوينتين ميرلان', 'Quentin Merlin', ['ميرلان', 'merlin'], 'LB', 80, [82, 60, 78, 75, 72], 'مارسيليا', 'Marseille', 'Ligue 1', 'فرنسا', 'FRA', ['EUROPE'], 3),
  mk('cdm-hojbjerg', 'بيير إيميل هويبرغ', 'Pierre-Emile Hojbjerg', ['هويبرغ', 'hojbjerg'], 'CDM', 83, [68, 72, 81, 82, 84], 'مارسيليا', 'Marseille', 'Ligue 1', 'الدنمارك', 'DEN', ['EUROPE'], 23),
  mk('cdm-kondogbia', 'جيفري كوندوغبيا', 'Geoffrey Kondogbia', ['كوندوغبيا', 'kondogbia'], 'CDM', 80, [68, 66, 74, 80, 85], 'مارسيليا', 'Marseille', 'Ligue 1', 'إفريقيا الوسطى', 'CAF', ['EUROPE'], 19),
  mk('lw-luishenrique', 'لويس هنريكي', 'Luis Henrique', ['لويس هنريكي', 'luis henrique'], 'LW', 81, [88, 76, 76, 48, 70], 'مارسيليا', 'Marseille', 'Ligue 1', 'البرازيل', 'BRA', ['EUROPE'], 44),
  mk('st-gouiri', 'أمين غويري', 'Amine Gouiri', ['غويري', 'gouiri'], 'ST', 82, [84, 81, 78, 38, 70], 'مارسيليا', 'Marseille', 'Ligue 1', 'الجزائر', 'ALG', ['EUROPE', 'ARAB'], 9),

  // Monaco
  mk('cb-kehrer', 'ثيلو كيرر', 'Thilo Kehrer', ['كيرر', 'kehrer'], 'CB', 80, [77, 46, 71, 81, 79], 'موناكو', 'Monaco', 'Ligue 1', 'ألمانيا', 'GER', ['EUROPE'], 5),
  mk('cb-salisu', 'محمد ساليسو', 'Mohammed Salisu', ['ساليسو', 'salisu'], 'CB', 80, [77, 40, 65, 81, 84], 'موناكو', 'Monaco', 'Ligue 1', 'غانا', 'GHA', ['EUROPE'], 22),
  mk('rb-singo', 'ويلفريد سينغو', 'Wilfried Singo', ['سينغو', 'singo'], 'RB', 81, [86, 62, 72, 79, 85], 'موناكو', 'Monaco', 'Ligue 1', 'كوت ديفوار', 'CIV', ['EUROPE'], 17),
  mk('cm-laminecamara', 'لامين كامارا', 'Lamine Camara', ['لامين كامارا', 'lamine camara'], 'CM', 80, [80, 70, 79, 74, 75], 'موناكو', 'Monaco', 'Ligue 1', 'السنغال', 'SEN', ['EUROPE'], 15),
  mk('cam-minamino', 'تاكومي مينامينو', 'Takumi Minamino', ['مينامينو', 'minamino'], 'CAM', 81, [82, 79, 79, 52, 65], 'موناكو', 'Monaco', 'Ligue 1', 'اليابان', 'JPN', ['EUROPE'], 18),
  mk('st-biereth', 'ميكا بيريث', 'Mika Biereth', ['بيريث', 'biereth'], 'ST', 80, [82, 81, 68, 36, 78], 'موناكو', 'Monaco', 'Ligue 1', 'الدنمارك', 'DEN', ['EUROPE'], 14),

  // PSG
  mk('gk-safonov', 'ماتفي سافونوف', 'Matvey Safonov', ['سافونوف', 'safonov'], 'GK', 81, [80, 78, 74, 82, 80], 'باريس سان جيرمان', 'PSG', 'Ligue 1', 'روسيا', 'RUS', ['EUROPE'], 39),
  mk('cb-beraldo', 'لوكاس بيرالدو', 'Lucas Beraldo', ['بيرالدو', 'beraldo'], 'CB', 81, [77, 46, 74, 81, 78], 'باريس سان جيرمان', 'PSG', 'Ligue 1', 'البرازيل', 'BRA', ['EUROPE'], 35),
  mk('cm-mayulu', 'سيني مايولو', 'Senny Mayulu', ['مايولو', 'mayulu'], 'CM', 80, [80, 72, 78, 66, 72], 'باريس سان جيرمان', 'PSG', 'Ligue 1', 'فرنسا', 'FRA', ['EUROPE'], 24),
];
