export type Direction = 'down' | 'up' | 'left' | 'right';
export type CharacterPose = 'stand' | 'sit' | 'work' | 'sleep';
export type Gender = 'pria' | 'wanita';
export type OutfitId =
  | 'casual_blue'
  | 'casual_sage'
  | 'formal_charcoal'
  | 'jaket_kulit'
  | 'batik_modern'
  | 'kemeja_linen';
export type WeatherType = 'Cerah' | 'Berawan' | 'Hujan';

export interface PortraitTraits {
  hairStyle?: 'short' | 'side' | 'bob' | 'ponytail' | 'wavy' | 'spiky' | 'bun' | 'hijab';
  eyeColor?: string;
  outfitStyle?: 'casual' | 'blazer' | 'hoodie' | 'apron' | 'doctor' | 'batik' | 'sport' | 'beach';
  bgTint?: string;
}

export interface CharacterSpec {
  skin: string;
  hair: string;
  shirt: string;
  pants: string;
  tie?: string | null;
  apron?: boolean;
  longHair?: boolean;
  glasses?: boolean;
  cap?: string;
  portrait?: PortraitTraits;
}

export interface NeedsState {
  hunger: number;
  thirst: number;
  energy: number;
  hygiene: number;
  mood: number;
  health: number;
}

export interface TransactionEntry {
  date: string;
  desc: string;
  amount: number;
}

export interface JobApplication {
  jobId: string;
  status: 'pending' | 'interview' | 'offered' | 'rejected';
  appliedDay: number;
  appliedMin: number;
}

export interface RelationEntry {
  pts: number;
  talkedToday: boolean;
  giftedToday: boolean;
  dateDone?: boolean;
  isPartner?: boolean;
}

export interface ChatMessage {
  from: string;
  text: string;
  isPlayer?: boolean;
  time?: string;
}

export interface SocialPost {
  id: number;
  author: string;
  handle: string;
  time: string;
  text: string;
  likes: number;
  liked: boolean;
}

export interface GameState {
  player: {
    name: string;
    gender: Gender;
    outfit: OutfitId;
    spec: CharacterSpec;
    x: number;
    y: number;
    dir: Direction;
    animFrame: number;
    animTimer: number;
    pose: CharacterPose;
    needs: NeedsState;
    expWork: number;
    level: number;
    xp: number;
    xpNext: number;
  };
  story: {
    chapter: number;
    completed: string[];
  };
  mapId: string;
  timeMin: number;
  day: number;
  month: number;
  year: number;
  weekday: number;
  weather: WeatherType;
  finances: {
    cash: number;
    bank: number;
    emoney: number;
    txLog: TransactionEntry[];
  };
  inventory: Record<string, number>;
  ownedAssets: string[];
  career: {
    jobId: string | null;
    level: number;
    kpi: number;
    daysWorkedThisMonth: number;
    workedToday: boolean;
    freelanceToday: boolean;
    applications: JobApplication[];
  };
  relations: Record<string, RelationEntry>;
  phone: {
    unread: number;
    chats: Record<string, ChatMessage[]>;
    socialPosts: SocialPost[];
    postedToday: boolean;
  };
  flags: {
    tutorialStep: number;
    lastRentPaidDay: number;
    lastPaydayMonth: number;
    metCitizens?: string[];
    visitedGunung?: boolean;
    visitedPantai?: boolean;
    visitedKampung?: boolean;
    fishCaught?: number;
    followingPartnerId?: string | null;
    homeMapId?: 'kamar_kos' | 'rumah_pribadi';
    phoneTier?: 'retak' | 'standar' | 'flagship';
  };
}

export interface ItemDef {
  name: string;
  price: number;
  type: 'food' | 'drink' | 'gift';
  hunger?: number;
  thirst?: number;
  mood?: number;
  energy?: number;
  desc: string;
}

export interface MallAssetDef {
  id: string;
  name: string;
  price: number;
  type: 'outfit' | 'asset' | 'phone';
  category?: 'hp' | 'outfit' | 'furniture' | 'tech' | 'vehicle' | 'property';
  outfitVal?: OutfitId;
  phoneTierVal?: 'standar' | 'flagship';
  desc: string;
}

export interface JobDef {
  id: string;
  title: string;
  company: string;
  officeMapId: string;
  officeName: string;
  salary: number;
  dailyAllowance: number;
  reqExp: number;
  reqLaptop: boolean;
  minigame: 'data' | 'email' | 'pattern';
  desc: string;
}

export interface NpcDef {
  id: string;
  name: string;
  age: number;
  role: string;
  romanceable: boolean;
  portraitUrl?: string;
  accentColor?: string;
  likes: string[];
  dislikes?: string[];
  birthday?: { day: number; month: number };
  spec: CharacterSpec;
  bio: string;
  schedule: (min: number, wknd: boolean) => { map: string; x: number; y: number };
}

export interface AmbientActor {
  id?: string;
  name: string;
  age?: number;
  role?: string;
  x: number;
  y: number;
  dir: Direction;
  pose: CharacterPose;
  spec: CharacterSpec;
  portraitUrl?: string;
  patrolAxis?: 'x' | 'y';
  patrolRange?: number;
  bubbleText?: string;
  dialogLines?: string[];
  tipLine?: string;
  accentColor?: string;
}

export interface BuildingDef {
  id: string;
  x: number;
  y: number;
  w: number;
  h: number;
  roof: string;
  wall: string;
  name: string;
  style: string;
  door?: { x: number; y: number };
}

export interface PropDef {
  type: string;
  x: number;
  y: number;
  w?: number;
  h?: number;
  solid?: boolean;
  label?: string;
}

export interface InteractableDef {
  x: number;
  y: number;
  label: string;
  actionId: string;
  actionArg?: string;
}

export interface TrafficVehicle {
  laneY: number;
  dir: 1 | -1;
  type: string;
  x: number;
  speed: number;
}

export interface GameMap {
  id: string;
  name: string;
  outdoor: boolean;
  w: number;
  h: number;
  ground: string[][];
  col: number[][];
  buildings: BuildingDef[];
  trees: [number, number][];
  props: PropDef[];
  interactables: InteractableDef[];
  traffic: TrafficVehicle[];
  ambientActors: AmbientActor[];
  exitPos?: { x: number; y: number };
}

export interface TransitScene {
  dest: string;
  destName: string;
  spawnX: number;
  spawnY: number;
  modeLabel: string;
  spriteKey: string;
  timer: number;
  duration: number;
}

export interface DialogChoice {
  text: string;
  onSelect: () => void;
}

export interface DialogState {
  npcId?: string;
  name: string;
  meta: string;
  spec: CharacterSpec;
  portraitUrl?: string;
  accentColor?: string;
  text: string;
  choices: DialogChoice[];
}

export type PhoneAppId = 'home' | 'social' | 'jobs' | 'chat' | 'relations' | 'bank' | 'ojol' | 'calendar';
