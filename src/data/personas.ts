export interface BroadcastPersona {
  id: 'radio' | 'news' | 'podcast' | 'gaul';
  name: string;
  tagline: string;
  description: string;
  promptStyle: string;
  defaultVoice: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  gender: 'Pria' | 'Wanita' | 'Keduanya';
  accentColor: string;
  badgeLabel: string;
  sampleScript: string;
  sampleAudioPitch: number;
  sampleAudioSpeed: number;
}

export interface VoiceOption {
  id: 'Puck' | 'Charon' | 'Kore' | 'Fenrir' | 'Zephyr';
  name: string;
  gender: 'Pria' | 'Wanita';
  timbre: string;
  bestFor: string;
}

export const VOICES: VoiceOption[] = [
  { id: 'Puck', name: 'Puck (Pria Enerjik)', gender: 'Pria', timbre: 'Cerah, artikulatif, ekspresif', bestFor: 'Penyiar Radio & Jakarta Gaul' },
  { id: 'Charon', name: 'Charon (Pria Bariton)', gender: 'Pria', timbre: 'Dalam, berat, sangat berwibawa', bestFor: 'Presenter Berita TV & Dokumenter' },
  { id: 'Kore', name: 'Kore (Wanita Hangat)', gender: 'Wanita', timbre: 'Lembut, jernih, penuh empati', bestFor: 'Host Podcast & Narasi Audio' },
  { id: 'Zephyr', name: 'Zephyr (Wanita Dinamis)', gender: 'Wanita', timbre: 'Segar, tegas, modern', bestFor: 'Berita Kilat & Iklan Komersial' },
  { id: 'Fenrir', name: 'Fenrir (Pria Resonan)', gender: 'Pria', timbre: 'Tegas, maskulin, naratif', bestFor: 'Podcast Investigasi & Feature' },
];

export const PERSONAS: BroadcastPersona[] = [
  {
    id: 'news',
    name: 'Presenter Berita TV',
    tagline: 'Warta Resmi & Berita Televisi',
    description: 'Artikulasi tegas, wibawa, Bahasa Indonesia Baku formal dengan tempo stabil dan jeda tanda baca yang presisi.',
    promptStyle: 'Authoritative, dignified, crisp television news anchor speaking in formal standard Indonesian (Bahasa Baku), measured cadence, articulate vowels and consonants, professional news broadcast style.',
    defaultVoice: 'Charon',
    gender: 'Pria',
    accentColor: '#38BDF8', // Cyan/Sky
    badgeLabel: 'TV NEWS',
    sampleScript: 'Selamat malam pemirsa, kembali bersama saya di Warta Utama. Hari ini pemerintah resmi merilis program percepatan ekonomi digital terpadu untuk memberdayakan jutaan pelaku usaha di seluruh penjuru Indonesia.',
    sampleAudioPitch: 0,
    sampleAudioSpeed: 1.0,
  },
  {
    id: 'radio',
    name: 'Penyiar Radio FM',
    tagline: 'Siaran Radio & Top 40 Hit',
    description: 'Enerjik, ritme mengayun cepat, modulasi nada ceria, dan intonasi khas pembawa acara radio masa kini.',
    promptStyle: 'High-energy, dynamic, upbeat Indonesian FM radio broadcaster, charismatic cadence, lively inflections, catchy broadcast rhythm, bright acoustic delivery.',
    defaultVoice: 'Puck',
    gender: 'Pria',
    accentColor: '#F59E0B', // Amber
    badgeLabel: 'ON-AIR RADIO',
    sampleScript: 'Halo Sobat Muda Jakarta! 98.5 FM kembali nemenin sore kamu di Hit Terkini. Lagu berikutnya dari musisi favorit kita dijamin bakal bikin energi kamu langsung on lagi! Tetap dengerin terus ya!',
    sampleAudioPitch: 2,
    sampleAudioSpeed: 1.15,
  },
  {
    id: 'podcast',
    name: 'Host Podcast',
    tagline: 'Dialog Intim & Storytelling',
    description: 'Hangat, artikulatif, tempo relaks dengan jeda napas natural seakan berbisik akrab di telinga pendengar.',
    promptStyle: 'Intimate, warm, reflective podcast host speaking conversational Indonesian, natural breathing pauses, engaging storytelling tone, nuanced emotional delivery.',
    defaultVoice: 'Kore',
    gender: 'Wanita',
    accentColor: '#10B981', // Emerald
    badgeLabel: 'PODCAST',
    sampleScript: 'Halo semuanya, selamat datang kembali di Obrolan Santai. Pernah nggak sih kamu merasa kalau rencana hidup yang paling matang kadang bisa berubah jadi petualangan yang tak terduga? Mari kita kupas tuntas hari ini.',
    sampleAudioPitch: -1,
    sampleAudioSpeed: 0.95,
  },
  {
    id: 'gaul',
    name: 'Jakarta Santai (Gaul)',
    tagline: 'Gaya Konten Kreator & Vlog',
    description: 'Bahasa Indonesia santai metropolitan dengan partikel gaul khas (dong, sih, kan, nih, lho, banget) untuk medsos.',
    promptStyle: 'Casual, friendly metropolitan Jakarta youth colloquial Indonesian style (Bahasa Gaul), natural speech particles like dong, sih, kan, nih, relaxed rhythm, energetic and relatable.',
    defaultVoice: 'Zephyr',
    gender: 'Wanita',
    accentColor: '#A855F7', // Purple
    badgeLabel: 'JAKARTA GAUL',
    sampleScript: 'Gimana nih weekend kalian kemarin? Seru banget kan pastinya! Nah, hari ini gue pengen share pengalaman seru pas nyoba alat studio baru ini. Praktis banget dan hasilnya tuh bener-bener keren abis lho!',
    sampleAudioPitch: 1,
    sampleAudioSpeed: 1.05,
  },
];

export interface ScriptPreset {
  title: string;
  personaId: 'radio' | 'news' | 'podcast' | 'gaul';
  text: string;
  category: string;
}

export const SCRIPT_PRESETS: ScriptPreset[] = [
  {
    title: 'Warta Kilat Breaking News',
    personaId: 'news',
    category: 'Berita TV',
    text: 'Selamat malam pemirsa, Breaking News edisi khusus hadir menyapa Anda. Pertumbuhan sektor industri kreatif nasional mencatatkan rekor tertinggi pada kuartal ini, didorong oleh akselerasi adopsi teknologi kecerdasan buatan dan inovasi anak bangsa.',
  },
  {
    title: 'Top 40 Morning Rush Intro',
    personaId: 'radio',
    category: 'Radio FM',
    text: 'Selamat pagi kawan setia! Semangat baru di hari Selasa bareng gue di Morning Rush 101.3 FM. Siapin kopi kalian, karena sepanjang dua jam ke depan kita bakal putar deretan lagu terbaik buat nemenin perjalanan ke kantor!',
  },
  {
    title: 'Podcast Narasi: Menemukan Arah',
    personaId: 'podcast',
    category: 'Podcast',
    text: 'Ketika dunia bergerak terlalu cepat, kadang yang paling kita butuhkan hanyalah waktu sejenak untuk berhenti. Selamat datang di Ruang Refleksi. Hari ini kita membicarakan seni berdamai dengan ketidakpastian.',
  },
  {
    title: 'Review Gadget Santai Jakarta',
    personaId: 'gaul',
    category: 'Vlog & Medsos',
    text: 'Halo guys, balik lagi sama gue! Jadi kemarin tuh gue sempat nyobain mikrofon studio terbaru ini, dan sumpah ya, suaranya beneran jernih banget dong! Buat kalian yang pengen bikin konten podcast di kamar, ini wajib masuk wishlist sih!',
  },
  {
    title: 'Iklan Promosi Produk Kreatif',
    personaId: 'radio',
    category: 'Komersial',
    text: 'Lelah dengan proses produksi voiceover yang memakan waktu dan biaya mahal? Saatnya beralih ke SuaraStudio ID! Ciptakan suara narasi profesional sekelas penyiar radio hanya dalam hitungan detik. Coba sekarang juga!',
  },
];
