export interface PlaylogMoment {
  id: string;
  screenshotUrl: string;
  date: string;
  caption: string;
  playerTag?: 'SUJIN' | 'SISTER' | 'BOTH';
}

export interface SisterReview {
  rating: number;
  review: string;
  quote?: string;
}

export interface PlayTogetherInfo {
  startDate: string;
  endDate: string;
  playtime: string;
  platform: string;
  players: string;
  status: 'CLEARED' | 'IN PROGRESS' | 'DROPPED' | 'CURRENTLY PLAYING';
}

export interface Game {
  id: string;
  title: string;
  subtitle: string;
  genre: string;
  coverImage: string;
  vibe: string;
  isFavorite: boolean;
  status: 'CLEARED' | 'IN PROGRESS' | 'DROPPED' | 'CURRENTLY PLAYING';
  lastPlayed: string;
  playTogether: PlayTogetherInfo;
  sujinReview: SisterReview;
  sisterReview: SisterReview;
  moments: PlaylogMoment[];
}

export const gamesData: Game[] = [
  {
    id: 'little-nightmares-2',
    title: 'LITTLE NIGHTMARES II',
    subtitle: 'DISTORTED REALITY',
    genre: 'PUZZLE-ADVENTURE',
    coverImage: 'https://i.namu.wiki/i/HxYdzwU5pBrP8elm3ImMC8nv4Qxv4iZwG-1jy4PgSkNr9NDS7cnNeJ1kB_noPncpPTAVgoJatLIvjsALIGmZqV4nw1y2jE-KbJ5xoLTbUMHaeQjlzZ6yJXBtKxvvbTd_BEe_TXMXK1AQ04KDA3XgRQ.webp',
    vibe: 'A terrifying, beautiful journey of two children through a distorted world.',
    isFavorite: true,
    status: 'CLEARED',
    lastPlayed: '2026.08.15',
    playTogether: {
      startDate: '2026.08.10',
      endDate: '2026.08.15',
      playtime: '8h 15m',
      platform: 'SWITCH',
      players: '2 PLAYERS',
      status: 'CLEARED'
    },
    sujinReview: {
      rating: 4.8,
      review: '갑자기 줌아웃하면서 어선 보여주는 장면 소름',
      quote: 'Dark, depressing, and completely unforgettable.'
    },
    sisterReview: {
      rating: 4.5,
      review: '이 게임은 공포물인데, 우리 둘이 있으면 너무 웃겨서 무섭지 않았어.',
      quote: 'It\'s horror, but it was so funny with us that it wasn\'t scary.'
    },
    moments: [
      {
        id: 'ln2-m1',
        screenshotUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop',
        date: '2026.08.12',
        caption: 'Tv맨 피해 좁은 환풍구로 들어갔는데, 언니가 날 밀어버림.',
        playerTag: 'SISTER'
      },
      {
        id: 'ln2-m2',
        screenshotUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=800&auto=format&fit=crop',
        date: '2026.08.15',
        caption: '드디어 탈출 성공! 엔딩 크레딧 올라갈 때 둘 다 말문 막힘.',
        playerTag: 'BOTH'
      }
    ]
  },
  {
    id: 'little-nightmares-1',
    title: 'LITTLE NIGHTMARES I',
    subtitle: 'THE MAW',
    genre: 'PUZZLE-ADVENTURE',
    coverImage: 'https://i.namu.wiki/i/DwC_UL6En7cNK0DfNTf63aU0HB7i-8Wkf81MgfnKiKdbGaupIA9497qE5W8iZjxVVcrlRqKmBwZtuuhO8mjsMeRVjwMQYFudQtrszKfmU0mthgvgSJTW9SC1gqy1FaenAA-4j1_ljFpFYfP0nsQvig.webp',
    vibe: 'A terrifying, beautiful journey of two children through a distorted world.',
    isFavorite: true,
    status: 'CLEARED',
    lastPlayed: '2026.08.15',
    playTogether: {
      startDate: '2026.08.10',
      endDate: '2026.08.15',
      playtime: '8h 15m',
      platform: 'SWITCH',
      players: '2 PLAYERS',
      status: 'CLEARED'
    },
    sujinReview: {
      rating: 4.8,
      review: '갑자기 줌아웃하면서 어선 보여주는 장면 소름',
      quote: 'Dark, depressing, and completely unforgettable.'
    },
    sisterReview: {
      rating: 4.5,
      review: '또 집에 오고 싶다...',
      quote: '레전드 네버 다이'
    },
    moments: [
      {
        id: 'ln2-m1',
        screenshotUrl: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?q=80&w=800&auto=format&fit=crop',
        date: '2026.08.12',
        caption: '숨바꼭질 하다가 진짜 심장 멈추는 줄 알았음.',
        playerTag: 'SISTER'
      },
      {
        id: 'ln2-m2',
        screenshotUrl: 'https://images.unsplash.com/photo-1534447677768-be436bb09401?q=80&w=800&auto=format&fit=crop',
        date: '2026.08.15',
        caption: '드디어 탈출 성공! 엔딩 크레딧 올라갈 때 둘 다 말문 막힘.',
        playerTag: 'BOTH'
      }
    ]
  },
  {
    id: 'reanimal',
    title: 'REANIMAL',
    subtitle: 'DISTORTED ECHOES OF BEASTS',
    genre: 'DARK CO-OP ADVENTURE',
    coverImage: 'https://i.namu.wiki/i/8Z4CI1gCgDXvjOvLZmptBMl25pRhWjkTHd-0WW23xwkZmt5iwp_r8qeTjDA30i2gVbxMID8tp01f2hehJ2vKtmalzjYYgo00FotNHFm1b6nbBcYTV8Ej1QETaMa946f8JHOy1euUsDuNaZHJeiEPXQ.webp',
    vibe: 'A terrifying, beautiful journey of two children through a twisted zoo of grotesque creatures.',
    isFavorite: true,
    status: 'CLEARED',
    lastPlayed: '2026.08.18',
    playTogether: {
      startDate: '2026.08.15',
      endDate: '2026.08.18',
      playtime: '6h 40m',
      platform: 'SWITCH',
      players: '2 PLAYERS',
      status: 'CLEARED'
    },
    sujinReview: {
      rating: 4.5,
      review: '섬 꾸미느라 내 현실 방은 엉망진창임. 무주식 대박 났을 때의 짜릿함은 잊을 수 없다.',
      quote: 'My island is my true home.'
    },
    sisterReview: {
      rating: 4.0,
      review: '언니는 노가다 뛰고 나는 낚시만 함. 가끔 언니가 꾸며놓은 꽃밭 밟아서 난리 나는 게 하루 일과.',
      quote: 'Fishing is the only peace here.'
    },
    moments: [
      {
        id: 'ac-m1',
        screenshotUrl: 'https://images.unsplash.com/photo-1490730141103-6cac27aaab94?q=80&w=800&auto=format&fit=crop',
        date: '2026.04.15',
        caption: '별똥별 떨어질 때 소원 빌기! 둘 다 같은 포즈로 서 있음.',
        playerTag: 'BOTH'
      }
    ]
  },

  {
    id: 'limbo',
    title: 'LIMBO',
    subtitle: 'TWISTED REALITY',
    genre: 'PUZZLE-PLATFORMER ',
    coverImage: 'https://upload.wikimedia.org/wikipedia/ko/c/cc/Limbo_Box_Art.jpg?utm_source=ko.wikipedia.org&utm_campaign=index&utm_content=original',
    vibe: 'A monochromatic, minimalist world filled with danger.',
    isFavorite: false,
    status: 'CURRENTLY PLAYING',
    lastPlayed: '2026.06.30',
    playTogether: {
      startDate: '2026.06.20',
      endDate: '2026.06.30',
      playtime: '18h 10m',
      platform: 'PC',
      players: '2 PLAYERS',
      status: 'CLEARED'
    },
    sujinReview: {
      rating: 4.2,
      review: '어두운 맵때문에 자매 구분이 안감.',
      quote: 'Where is my sister????'
    },
    sisterReview: {
      rating: 4.5,
      review: '죽는건 너무 익숙한데 언니가 20분 동안 날 살리러 안 왔을 때 배신감은 최고조.',
      quote: 'I never felt so alone. LOL'
    },
    moments: [
      {
        id: 'oc2-m1',
        screenshotUrl: 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?q=80&w=800&auto=format&fit=crop',
        date: '2026.06.25',
        caption: '불난 주방에서 끝까지 썰기만 하던 내 모습.',
        playerTag: 'SISTER'
      }
    ]
  },
  {
    id: 'inside',
    title: 'INSIDE',
    subtitle: 'TWISTED REALITY',
    genre: 'PUZZLE-PLATFORMER ',
    coverImage: 'https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcTko8SY_6YbxZ4jBdcLGGKt1zQ8K6AmE-__BnQT-Lt3lUMNQo4fqhJo6Oo&s=10',
    vibe: 'A monochromatic, minimalist world filled with danger.',
    isFavorite: true,
    status: 'CLEARED',
    lastPlayed: '2026.07.30',
    playTogether: {
      startDate: '2026.07.25',
      endDate: '2026.07.30',
      playtime: '6h 10m',
      platform: 'PC',
      players: '2 PLAYERS',
      status: 'CLEARED'
    },
    sujinReview: {
      rating: 4.9,
      review: '엔딩을 이해하는 데만 3일 걸림. 근데 그 여운이 1년은 간다.',
      quote: 'What did we just witness????'
    },
    sisterReview: {
      rating: 5.0,
      review: '그냥 계속 따라다님. 멍하니 있다가 툭 치면 움직임. 제일 비극적인 건 나였다.',
      quote: 'I never felt so alone. LOL'
    },
    moments: [
      {
        id: 'oc2-m1',
        screenshotUrl: 'https://images.unsplash.com/photo-1495521821757-a1efb6729352?q=80&w=800&auto=format&fit=crop',
        date: '2026.07.28',
        caption: '둘이서 6시간 동안 멍 때리다가 간신히 한 구간 클리어함.',
        playerTag: 'SISTER'
      }
    ]
  }
];
