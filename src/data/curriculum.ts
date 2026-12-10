import { StickerItem, WorldMeta } from '../types';

export const WORLDS: WorldMeta[] = [
  {
    id: 'counting',
    title: 'Counting Meadow',
    shortTitle: 'Count',
    skillLabel: 'Numbers 1–10',
    emoji: '🍎',
    gradient: 'from-[#FF8A5B] to-[#FF5E5B]',
    borderColor: '#D93B38',
    accentBg: '#FFF0EC',
    voiceIntro: "Let's count together in Counting Meadow!",
  },
  {
    id: 'colors',
    title: 'Rainbow Paintbox',
    shortTitle: 'Colors',
    skillLabel: 'Colors & Sorting',
    emoji: '🌈',
    gradient: 'from-[#FFCA3A] to-[#FF924C]',
    borderColor: '#D9721F',
    accentBg: '#FFF7E0',
    voiceIntro: "Let's play with bright colors in Rainbow Paintbox!",
  },
  {
    id: 'shapes',
    title: 'Shape Builders',
    shortTitle: 'Shapes',
    skillLabel: 'Shapes & Drag',
    emoji: '⭐',
    gradient: 'from-[#38BDF8] to-[#3B82F6]',
    borderColor: '#1D5FD1',
    accentBg: '#EAF6FF',
    voiceIntro: "Let's match shapes in Shape Builders!",
  },
  {
    id: 'letters',
    title: 'Letter Safari',
    shortTitle: 'ABCs',
    skillLabel: 'Phonics & Letters',
    emoji: '🦁',
    gradient: 'from-[#4ADE80] to-[#10B981]',
    borderColor: '#0A8A5F',
    accentBg: '#EAFFF3',
    voiceIntro: "Let's hear letter sounds on Letter Safari!",
  },
  {
    id: 'tracing',
    title: 'Finger Trace Studio',
    shortTitle: 'Trace',
    skillLabel: 'Pre-Writing & Motor',
    emoji: '✨',
    gradient: 'from-[#C084FC] to-[#8B5CF6]',
    borderColor: '#6B38D6',
    accentBg: '#F4EDFF',
    voiceIntro: "Use your finger to trace the glowing sparkles!",
  },
  {
    id: 'patterns',
    title: 'Pattern Train',
    shortTitle: 'Patterns',
    skillLabel: 'Early Logic',
    emoji: '🚂',
    gradient: 'from-[#2DD4BF] to-[#0D9488]',
    borderColor: '#0A6E65',
    accentBg: '#E6FFFB',
    voiceIntro: "Choo choo! What comes next on the Pattern Train?",
  },
  {
    id: 'feelings',
    title: 'Kindness & Feelings',
    shortTitle: 'Kindness',
    skillLabel: 'Social & Emotions',
    emoji: '💛',
    gradient: 'from-[#FB7185] to-[#EC4899]',
    borderColor: '#C42373',
    accentBg: '#FFF0F6',
    voiceIntro: "Let's learn about feelings and being a kind friend!",
  },
  {
    id: 'memory',
    title: 'Memory Garden',
    shortTitle: 'Memory',
    skillLabel: 'Focus & Matching',
    emoji: '🦋',
    gradient: 'from-[#818CF8] to-[#6366F1]',
    borderColor: '#4345C7',
    accentBg: '#EEF0FF',
    voiceIntro: "Let's find the matching animal friends!",
  },
];

export const STICKERS: StickerItem[] = [
  // Animals
  { id: 'bear', name: 'Honey Bear', emoji: '🐻', category: 'Animals', soundPhrase: 'Grrr! Honey Bear loves hugs!' },
  { id: 'puppy', name: 'Happy Puppy', emoji: '🐶', category: 'Animals', soundPhrase: 'Woof woof! Happy Puppy!' },
  { id: 'kitty', name: 'Sweet Kitty', emoji: '🐱', category: 'Animals', soundPhrase: 'Meow! Purr purr!' },
  { id: 'lion', name: 'Brave Lion', emoji: '🦁', category: 'Animals', soundPhrase: 'Roar! Brave Lion!' },
  { id: 'elephant', name: 'Baby Elephant', emoji: '🐘', category: 'Animals', soundPhrase: 'Toot toot! Baby Elephant!' },
  { id: 'bunny', name: 'Bouncy Bunny', emoji: '🐰', category: 'Animals', soundPhrase: 'Hop hop! Bouncy Bunny!' },
  { id: 'panda', name: 'Cuddly Panda', emoji: '🐼', category: 'Animals', soundPhrase: 'Munch munch! Cuddly Panda!' },
  { id: 'frog', name: 'Green Frog', emoji: '🐸', category: 'Animals', soundPhrase: 'Ribbit ribbit! Jump!' },
  { id: 'duck', name: 'Yellow Duck', emoji: '🦆', category: 'Animals', soundPhrase: 'Quack quack! Little Duck!' },
  { id: 'whale', name: 'Blue Whale', emoji: '🐳', category: 'Animals', soundPhrase: 'Splash! Big Blue Whale!' },
  { id: 'butterfly', name: 'Flutter Butterfly', emoji: '🦋', category: 'Animals', soundPhrase: 'Flutter flutter! Pretty Butterfly!' },
  { id: 'bee', name: 'Buzzy Bee', emoji: '🐝', category: 'Animals', soundPhrase: 'Bzzzz! Busy Buzzy Bee!' },
  // Dinos
  { id: 'trex', name: 'Friendly T-Rex', emoji: '🦖', category: 'Dinos', soundPhrase: 'Stomp stomp! Friendly T-Rex!' },
  { id: 'sauropod', name: 'Tall Dino', emoji: '🦕', category: 'Dinos', soundPhrase: 'Long neck Tall Dino!' },
  { id: 'egg', name: 'Baby Dino Egg', emoji: '🥚', category: 'Dinos', soundPhrase: 'Crack! Peek-a-boo Dino!' },
  { id: 'dragon', name: 'Kind Dragon', emoji: '🐲', category: 'Dinos', soundPhrase: 'Whoosh! Kind Dragon!' },
  // Space
  { id: 'rocket', name: 'Zoom Rocket', emoji: '🚀', category: 'Space', soundPhrase: 'Three, two, one, blast off!' },
  { id: 'sun', name: 'Sunny Sun', emoji: '☀️', category: 'Space', soundPhrase: 'Good morning Sunny Sun!' },
  { id: 'moon', name: 'Sleepy Moon', emoji: '🌙', category: 'Space', soundPhrase: 'Twinkle twinkle Sleepy Moon!' },
  { id: 'star', name: 'Golden Star', emoji: '⭐', category: 'Space', soundPhrase: 'Shine bright Golden Star!' },
  { id: 'planet', name: 'Ringed Planet', emoji: '🪐', category: 'Space', soundPhrase: 'Spinning Ringed Planet!' },
  { id: 'ufo', name: 'Silly Spaceship', emoji: '🛸', category: 'Space', soundPhrase: 'Beep boop! Silly Spaceship!' },
  // Vehicles
  { id: 'train', name: 'Choo Choo Train', emoji: '🚂', category: 'Vehicles', soundPhrase: 'Choo choo! All aboard!' },
  { id: 'firetruck', name: 'Fire Truck', emoji: '🚒', category: 'Vehicles', soundPhrase: 'Wee-oo wee-oo! Fire Truck!' },
  { id: 'tractor', name: 'Farm Tractor', emoji: '🚜', category: 'Vehicles', soundPhrase: 'Chugga chugga! Farm Tractor!' },
  { id: 'airplane', name: 'Sky Airplane', emoji: '✈️', category: 'Vehicles', soundPhrase: 'Zoom through the clouds!' },
  { id: 'boat', name: 'Sailboat', emoji: '⛵', category: 'Vehicles', soundPhrase: 'Sailing on the waves!' },
  { id: 'bus', name: 'Yellow Bus', emoji: '🚌', category: 'Vehicles', soundPhrase: 'Beep beep! Wheels on the bus!' },
  // Nature
  { id: 'rainbow', name: 'Magic Rainbow', emoji: '🌈', category: 'Nature', soundPhrase: 'So many pretty colors!' },
  { id: 'flower', name: 'Sunflower', emoji: '🌻', category: 'Nature', soundPhrase: 'Blooming bright Sunflower!' },
  { id: 'tree', name: 'Big Tree', emoji: '🌳', category: 'Nature', soundPhrase: 'Rustle rustle! Big green Tree!' },
  { id: 'strawberry', name: 'Yummy Berry', emoji: '🍓', category: 'Nature', soundPhrase: 'Sweet red Strawberry!' },
  // Magic
  { id: 'unicorn', name: 'Sparkle Unicorn', emoji: '🦄', category: 'Magic', soundPhrase: 'Sparkle magic Unicorn!' },
  { id: 'crown', name: 'Royal Crown', emoji: '👑', category: 'Magic', soundPhrase: 'Hooray! Royal Crown!' },
  { id: 'balloon', name: 'Party Balloon', emoji: '🎈', category: 'Magic', soundPhrase: 'Float up high! Balloon!' },
  { id: 'trophy', name: 'Super Cup', emoji: '🏆', category: 'Magic', soundPhrase: 'You are a Super Star!' },
];

export interface ColorDef {
  id: string;
  name: string;
  hex: string;
  border: string;
  lightBg: string;
  items: { emoji: string; label: string }[];
}

export const COLORS_DATA: ColorDef[] = [
  {
    id: 'red',
    name: 'Red',
    hex: '#EF4444',
    border: '#B91C1C',
    lightBg: '#FEF2F2',
    items: [
      { emoji: '🍎', label: 'Apple' },
      { emoji: '🍓', label: 'Strawberry' },
      { emoji: '🐞', label: 'Ladybug' },
      { emoji: '🚒', label: 'Fire Truck' },
    ],
  },
  {
    id: 'blue',
    name: 'Blue',
    hex: '#3B82F6',
    border: '#1D4ED8',
    lightBg: '#EFF6FF',
    items: [
      { emoji: '🐳', label: 'Whale' },
      { emoji: '🫐', label: 'Blueberry' },
      { emoji: '🦋', label: 'Butterfly' },
      { emoji: '🚙', label: 'Blue Car' },
    ],
  },
  {
    id: 'yellow',
    name: 'Yellow',
    hex: '#FACC15',
    border: '#CA8A04',
    lightBg: '#FEFCE8',
    items: [
      { emoji: '🍌', label: 'Banana' },
      { emoji: '☀️', label: 'Sun' },
      { emoji: '🐥', label: 'Baby Chick' },
      { emoji: '⭐', label: 'Star' },
    ],
  },
  {
    id: 'green',
    name: 'Green',
    hex: '#22C55E',
    border: '#15803D',
    lightBg: '#F0FDF4',
    items: [
      { emoji: '🐸', label: 'Frog' },
      { emoji: '🐢', label: 'Turtle' },
      { emoji: '🥦', label: 'Broccoli' },
      { emoji: '🦖', label: 'Dinosaur' },
    ],
  },
  {
    id: 'orange',
    name: 'Orange',
    hex: '#F97316',
    border: '#C2410C',
    lightBg: '#FFF7ED',
    items: [
      { emoji: '🍊', label: 'Orange' },
      { emoji: '🥕', label: 'Carrot' },
      { emoji: '🦊', label: 'Fox' },
      { emoji: '🎃', label: 'Pumpkin' },
    ],
  },
  {
    id: 'purple',
    name: 'Purple',
    hex: '#A855F7',
    border: '#7E22CE',
    lightBg: '#FAF5FF',
    items: [
      { emoji: '🍇', label: 'Grapes' },
      { emoji: '🐙', label: 'Octopus' },
      { emoji: '🍆', label: 'Eggplant' },
      { emoji: '☂️', label: 'Umbrella' },
    ],
  },
  {
    id: 'pink',
    name: 'Pink',
    hex: '#EC4899',
    border: '#BE185D',
    lightBg: '#FDF2F8',
    items: [
      { emoji: '🦩', label: 'Flamingo' },
      { emoji: '🐷', label: 'Piggy' },
      { emoji: '🌸', label: 'Blossom' },
      { emoji: '🧁', label: 'Cupcake' },
    ],
  },
];

export interface LetterDef {
  letter: string;
  phonics: string;
  word: string;
  emoji: string;
  color: string;
}

export const LETTERS_DATA: LetterDef[] = [
  { letter: 'A', phonics: 'ah, ah', word: 'Apple', emoji: '🍎', color: '#EF4444' },
  { letter: 'B', phonics: 'buh, buh', word: 'Bear', emoji: '🐻', color: '#F59E0B' },
  { letter: 'C', phonics: 'kuh, kuh', word: 'Cat', emoji: '🐱', color: '#F97316' },
  { letter: 'D', phonics: 'duh, duh', word: 'Dog', emoji: '🐶', color: '#8B5CF6' },
  { letter: 'E', phonics: 'eh, eh', word: 'Elephant', emoji: '🐘', color: '#3B82F6' },
  { letter: 'F', phonics: 'fff, fff', word: 'Frog', emoji: '🐸', color: '#22C55E' },
  { letter: 'G', phonics: 'guh, guh', word: 'Grapes', emoji: '🍇', color: '#A855F7' },
  { letter: 'H', phonics: 'huh, huh', word: 'Hat', emoji: '🎩', color: '#EC4899' },
  { letter: 'I', phonics: 'ih, ih', word: 'Ice Cream', emoji: '🍦', color: '#06B6D4' },
  { letter: 'J', phonics: 'juh, juh', word: 'Jellyfish', emoji: '🪼', color: '#6366F1' },
  { letter: 'K', phonics: 'kuh, kuh', word: 'Kite', emoji: '🪁', color: '#14B8A6' },
  { letter: 'L', phonics: 'lll, lll', word: 'Lion', emoji: '🦁', color: '#EAB308' },
  { letter: 'M', phonics: 'mmm, mmm', word: 'Monkey', emoji: '🐵', color: '#D97706' },
  { letter: 'N', phonics: 'nnn, nnn', word: 'Nest', emoji: '🪺', color: '#84CC16' },
  { letter: 'O', phonics: 'aw, aw', word: 'Octopus', emoji: '🐙', color: '#9333EA' },
  { letter: 'P', phonics: 'puh, puh', word: 'Panda', emoji: '🐼', color: '#10B981' },
  { letter: 'R', phonics: 'rrr, rrr', word: 'Rocket', emoji: '🚀', color: '#EF4444' },
  { letter: 'S', phonics: 'sss, sss', word: 'Sun', emoji: '☀️', color: '#F59E0B' },
  { letter: 'T', phonics: 'tuh, tuh', word: 'Turtle', emoji: '🐢', color: '#16A34A' },
  { letter: 'U', phonics: 'uh, uh', word: 'Umbrella', emoji: '☂️', color: '#8B5CF6' },
  { letter: 'W', phonics: 'wuh, wuh', word: 'Whale', emoji: '🐳', color: '#2563EB' },
  { letter: 'Z', phonics: 'zzz, zzz', word: 'Zebra', emoji: '🦓', color: '#475569' },
];

export interface FeelingScenario {
  id: string;
  kind: 'emotion' | 'kindness';
  prompt: string;
  storyEmoji: string;
  options: {
    id: string;
    emoji: string;
    label: string;
    bg: string;
    isCorrect: boolean;
    praise?: string;
    gentleHint?: string;
  }[];
}

export const FEELING_SCENARIOS: FeelingScenario[] = [
  {
    id: 'happy-face',
    kind: 'emotion',
    prompt: 'Tap the HAPPY smiling friend!',
    storyEmoji: '🌞',
    options: [
      { id: 'happy', emoji: '😊', label: 'Happy', bg: '#FEF3C7', isCorrect: true, praise: 'Yes! That friend is smiling and happy!' },
      { id: 'sad', emoji: '😢', label: 'Sad', bg: '#E0F2FE', isCorrect: false, gentleHint: 'That friend has a tear. Look for the big smile!' },
      { id: 'sleepy', emoji: '😴', label: 'Sleepy', bg: '#EDE9FE', isCorrect: false, gentleHint: 'Shhh, that friend is sleeping! Find the smiling face!' },
    ],
  },
  {
    id: 'sad-friend',
    kind: 'kindness',
    prompt: 'Little Bunny dropped their ice cream and feels sad! How can we be kind?',
    storyEmoji: '🐰😢🍦',
    options: [
      { id: 'hug', emoji: '🤗', label: 'Give a Hug & Share', bg: '#FCE7F3', isCorrect: true, praise: 'So sweet! Giving a hug and sharing makes Bunny feel loved!' },
      { id: 'laugh', emoji: '😝', label: 'Laugh at Bunny', bg: '#F3F4F6', isCorrect: false, gentleHint: 'Oh no, laughing might hurt Bunny. How can we help?' },
    ],
  },
  {
    id: 'share-blocks',
    kind: 'kindness',
    prompt: 'Puppy wants to build a tower with you! What is the kind choice?',
    storyEmoji: '🐶🧱',
    options: [
      { id: 'share', emoji: '🤝', label: 'Build Together', bg: '#DCFCE7', isCorrect: true, praise: 'Yay! Building together is so much more fun!' },
      { id: 'hide', emoji: '🙅', label: 'Keep All Blocks', bg: '#FEE2E2', isCorrect: false, gentleHint: 'Puppy wants to play too! Can we share?' },
    ],
  },
  {
    id: 'surprised-face',
    kind: 'emotion',
    prompt: 'Peek-a-boo! Tap the SURPRISED friend!',
    storyEmoji: '🎁',
    options: [
      { id: 'surprised', emoji: '😮', label: 'Surprised', bg: '#FEF9C3', isCorrect: true, praise: 'Whoa! Yes, that friend is surprised!' },
      { id: 'angry', emoji: '😠', label: 'Grumpy', bg: '#FEE2E2', isCorrect: false, gentleHint: 'That friend looks grumpy. Look for the wide open mouth!' },
      { id: 'sleepy', emoji: '😴', label: 'Sleepy', bg: '#E0E7FF', isCorrect: false, gentleHint: 'That friend is taking a nap! Find the surprised face!' },
    ],
  },
  {
    id: 'sleepy-bear',
    kind: 'emotion',
    prompt: 'Night-night time! Tap the SLEEPY friend!',
    storyEmoji: '🌙',
    options: [
      { id: 'sleepy', emoji: '😴', label: 'Sleepy', bg: '#EDE9FE', isCorrect: true, praise: 'Yes! Sweet dreams, sleepy friend!' },
      { id: 'silly', emoji: '🤪', label: 'Silly', bg: '#FFEDD5', isCorrect: false, gentleHint: 'That friend is being silly! Find the one with closed eyes!' },
      { id: 'happy', emoji: '😄', label: 'Excited', bg: '#FEF3C7', isCorrect: false, gentleHint: 'That friend is wide awake! Who is sleeping?' },
    ],
  },
  {
    id: 'clean-up',
    kind: 'kindness',
    prompt: 'Playtime is over and toys are on the floor! What helps everyone?',
    storyEmoji: '🧸🚗',
    options: [
      { id: 'tidy', emoji: '🧺', label: 'Put Toys in Basket', bg: '#CCFBF1', isCorrect: true, praise: 'Super helper! Putting toys away keeps everyone safe!' },
      { id: 'leave', emoji: '🏃', label: 'Run Away', bg: '#F3F4F6', isCorrect: false, gentleHint: 'Uh oh, someone could trip! Let us put the toys in the basket!' },
    ],
  },
  {
    id: 'angry-calm',
    kind: 'kindness',
    prompt: 'Kitty feels grumpy! What helps Kitty feel calm again?',
    storyEmoji: '🐱😠',
    options: [
      { id: 'breathe', emoji: '🌬️💛', label: 'Take a Deep Breath', bg: '#E0F2FE', isCorrect: true, praise: 'Wonderful! Smell the flower, blow out the candle. So calm!' },
      { id: 'shout', emoji: '📢', label: 'Yell Loudly', bg: '#FEE2E2', isCorrect: false, gentleHint: 'Yelling is too loud! Taking a slow deep breath helps us feel better.' },
    ],
  },
  {
    id: 'take-turns',
    kind: 'kindness',
    prompt: 'Two friends want to go down the slide! What should they do?',
    storyEmoji: '🛝🐼🦊',
    options: [
      { id: 'turns', emoji: '1️⃣2️⃣', label: 'Take Turns', bg: '#DCFCE7', isCorrect: true, praise: 'Awesome! Taking turns keeps playtime safe and happy!' },
      { id: 'push', emoji: '💥', label: 'Push to the Front', bg: '#FEE2E2', isCorrect: false, gentleHint: 'Pushing can hurt! Waiting and taking turns is kind.' },
    ],
  },
];

export const PRAISE_PHRASES = [
  'Yay! You did it!',
  'Awesome job, superstar!',
  'Woohoo! High five!',
  'Amazing! Mr. B is so proud of you!',
  'Brilliant! You got it!',
];

export function randomPraise(): string {
  return PRAISE_PHRASES[Math.floor(Math.random() * PRAISE_PHRASES.length)];
}

export function shuffle<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}
