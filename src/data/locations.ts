/** Locally maintained Kenya location data — no external API required. */

export const KENYA_COUNTIES = [
  'Baringo', 'Bomet', 'Bungoma', 'Busia', 'Elgeyo-Marakwet', 'Embu', 'Garissa',
  'Homa Bay', 'Isiolo', 'Kajiado', 'Kakamega', 'Kericho', 'Kiambu', 'Kilifi',
  'Kirinyaga', 'Kisii', 'Kisumu', 'Kitui', 'Kwale', 'Laikipia', 'Lamu',
  'Machakos', 'Makueni', 'Mandera', 'Marsabit', 'Meru', 'Migori', 'Mombasa',
  'Murang\'a', 'Nairobi', 'Nakuru', 'Nandi', 'Narok', 'Nyandarua', 'Nyamira',
  'Nyeri', 'Samburu', 'Siaya', 'Taita-Taveta', 'Tana River', 'Tharaka-Nithi',
  'Trans Nzoia', 'Turkana', 'Uasin Gishu', 'Vihiga', 'Wajir', 'West Pokot',
] as const

export const COUNTY_TOWNS: Record<string, string[]> = {
  'Baringo': ['Kabarnet', 'Eldama Ravine', 'Marigat', 'Mogotio', 'Koibatek'],
  'Bomet': ['Bomet', 'Sotik', 'Mulot', 'Longisa', 'Silibwet'],
  'Bungoma': ['Bungoma', 'Webuye', 'Kimilili', 'Malaba', 'Tongaren', 'Kanduyi'],
  'Busia': ['Busia', 'Malaba', 'Nambale', 'Matayos', 'Teso South'],
  'Elgeyo-Marakwet': ['Iten', 'Kaptagat', 'Kerio Valley', 'Tamboo', 'Cheptonge'],
  'Embu': ['Embu', 'Runyenjes', 'Manyatta', 'Kiritiri', 'Mwea'],
  'Garissa': ['Garissa', 'Dujis', 'Balambala', 'Lagdera', 'Fafi'],
  'Homa Bay': ['Homa Bay', 'Ndhiwa', 'Rangwe', 'Suba', 'Rachuonyo'],
  'Isiolo': ['Isiolo', 'Garbatulla', 'Merti', 'Sericho', 'Lesuuda'],
  'Kajiado': ['Kajiado', 'Ngong', 'Kitengela', 'Ongata Rongai', 'Loitokitok', 'Isinya'],
  'Kakamega': ['Kakamega', 'Mumias', 'Malava', 'Khwisero', 'Lurambi', 'Shinyalu'],
  'Kericho': ['Kericho', 'Litein', 'Londiani', 'Kipkelion', 'Sigowet'],
  'Kiambu': ['Kiambu', 'Thika', 'Limuru', 'Kikuyu', 'Ruiru', 'Juja', 'Ruai', 'Wangige'],
  'Kilifi': ['Kilifi', 'Malindi', 'Watamu', 'Mariakani', 'Mtwapa', 'Magarini'],
  'Kirinyaga': ['Kerugoya', 'Kutus', 'Wanguru', 'Mwea', 'Ndia', 'Gichugu'],
  'Kisii': ['Kisii', 'Suneka', 'Ogembo', 'Nyamache', 'Marani'],
  'Kisumu': ['Kisumu', 'Kondele', 'Kajulu', 'Maseno', 'Ahero', 'Miwani'],
  'Kitui': ['Kitui', 'Mwingi', 'Migwani', 'Mutomo', 'Ukasi'],
  'Kwale': ['Kwale', 'Ukunda', 'Diani', 'Msambweni', 'Lunga Lunga', 'Matuga'],
  'Laikipia': ['Nanyuki', 'Rumuruti', 'Doldol', 'Sossa', 'Jogo'],
  'Lamu': ['Lamu', 'Mokowe', 'Shela', 'Hindi', 'Witu', 'Kizingitini'],
  'Machakos': ['Machakos', 'Athi River', 'Mavoko', 'Kangundo', 'Tala', 'Matuu'],
  'Makueni': ['Wote', 'Kibwezi', 'Mtito Andei', 'Makindu', 'Nunguni'],
  'Mandera': ['Mandera', 'Rafki', 'Banisa', 'Takaba', 'El Wak'],
  'Marsabit': ['Marsabit', 'Moyale', 'Laisamis', 'North Horr', 'Sololo'],
  'Meru': ['Meru', 'Maua', 'Nkubu', 'Tigania', 'Igembe', 'Mikumbune'],
  'Migori': ['Migori', 'Awendo', 'Rongo', 'Suna', 'Uriri', 'Kihancha'],
  'Mombasa': ['Mombasa', 'Nyali', 'Kisauni', 'Likoni', 'Changamwe', 'Bamburi', 'Kilindini'],
  'Murang\'a': ['Murang\'a', 'Kenol', 'Kigumo', 'Kangema', 'Mathioya'],
  'Nairobi': ['Nairobi', 'CBD', 'Industrial Area', 'Westlands', 'Kilimani', 'Karen', 'Kasarani', 'Langata', 'Eastleigh', 'Parklands', 'Syokimau', 'Ruaraka'],
  'Nakuru': ['Nakuru', 'Naivasha', 'Gilgil', 'Njoro', 'Molo', 'Rongai', 'Lanet'],
  'Nandi': ['Kapsabet', 'Nandi Hills', 'Mosoriot', 'Chepterwai', 'Emgwen'],
  'Narok': ['Narok', 'Kilgoris', 'Suswa', 'Lolgorien', 'Masai Mara'],
  'Nyandarua': ['Ol Kalou', 'Nyabururu', 'Kipipiri', 'Wanjohi', 'Miharati', 'Gathanji'],
  'Nyamira': ['Nyamira', 'Keroka', 'Nyansiongo', 'Kemera', 'Bokeira'],
  'Nyeri': ['Nyeri', 'Othaya', 'Karatina', 'Mweiga', 'Tetu', 'Mukurweini'],
  'Samburu': ['Maralal', 'Baragoi', 'Wamba', 'Archers Post', 'Kisima'],
  'Siaya': ['Siaya', 'Bondo', 'Ugunja', 'Ukwala', 'Alego', 'Rarieda'],
  'Taita-Taveta': ['Voi', 'Wundanyi', 'Mwatate', 'Taveta', 'Bura'],
  'Tana River': ['Hola', 'Garsen', 'Kipini', 'Madogo', 'Wenje'],
  'Tharaka-Nithi': ['Chuka', 'Kathwana', 'Tharaka', 'Tunyai', 'Gatunga'],
  'Trans Nzoia': ['Kitale', 'Kiminini', 'Endebess', 'Saboti', 'Cherangany'],
  'Turkana': ['Lodwar', 'Kakuma', 'Lokichoggio', 'Katilu', 'Kalokol'],
  'Uasin Gishu': ['Eldoret', 'Langas', 'Kesses', 'Soy', 'Ainabkoi', 'Moiben'],
  'Vihiga': ['Vihiga', 'Mbale', 'Luanda', 'Hamisi', 'Emuhaya', 'Sabatia'],
  'Wajir': ['Wajir', 'Buna', 'Habaswein', 'Tarbaj', 'Eldas'],
  'West Pokot': ['Kapenguria', 'Makutano', 'Chepoket', 'Kacheliba', 'Sigor'],
}

/** Known areas/estates for a few common towns; customers may always type a custom one. */
export const INSTALLATION_AREAS: Record<string, string[]> = {
  'Nairobi': ['Industrial Area', 'CBD', 'Westlands', 'Kilimani', 'Karen', 'Eastleigh', 'Kasarani', 'Langata', 'Parklands', 'Syokimau', 'Ruaraka', 'Ruai'],
  'Mombasa': ['Industrial Area', 'Nyali', 'Kisauni', 'Likoni', 'Changamwe', 'Bamburi', 'Port Reitz'],
  'Kisumu': ['CBD', 'Kondele', 'Industrial Area', 'Maseno', 'Ahero', 'Miwani'],
  'Nakuru': ['CBD', 'Industrial Area', 'Lanet', 'Naivasha', 'Njoro', 'Molo'],
  'Eldoret': ['CBD', 'Industrial Area', 'Langas', 'Kesses', 'Soy'],
  'Thika': ['CBD', 'Industrial Area', 'Bolo', 'Makongeni', 'Chania'],
  'Ath River': ['CBD', 'Industrial Area', 'Mavoko', 'Syokimau'],
  'Athi River': ['CBD', 'Industrial Area', 'Mavoko', 'Syokimau'],
}

export function townsForCounty(county: string) {
  return COUNTY_TOWNS[county] ?? []
}

export function areasForLocation(county: string, town: string) {
  const direct = INSTALLATION_AREAS[town] ?? []
  const countyAreas = county === 'Nairobi'
    ? INSTALLATION_AREAS['Nairobi']
    : ['Industrial Area', 'Town Centre', 'Main Street', 'Near a known landmark']
  return Array.from(new Set([...direct, ...countyAreas]))
}
