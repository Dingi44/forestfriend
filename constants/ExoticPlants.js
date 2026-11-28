// Pro-only exotic plants. Bought and watered with leaves earned from verified quests.
export const RARITY = {
  Rare: { color: '#5CC8FF' },
  Epic: { color: '#A974FF' },
  Legendary: { color: '#FFD166' },
};

export const EXOTIC_PLANTS = [
  {
    id: 'cherry-blossom', name: 'Cherry Blossom', origin: 'Japan', rarity: 'Rare', icon: 'flower',
    image: require('../assets/images/cherry-blossom.jpg'), colors: ['#FF9AC1', '#FF6B9A'],
    cost: 40, waterCost: 5, growthPerWater: 20,
    fact: 'Sakura only bloom for about 1–2 weeks a year, which is why people throw whole picnics for them.',
  },
  {
    id: 'bamboo', name: 'Giant Bamboo', origin: 'China', rarity: 'Rare', icon: 'grass',
    image: require('../assets/images/bamboo.jpg'), colors: ['#8EE07A', '#3FAF5A'],
    cost: 30, waterCost: 4, growthPerWater: 25,
    fact: 'Some bamboo grows up to 90 cm in a single day, the fastest-growing plant on Earth.',
  },
  {
    id: 'monkey-puzzle', name: 'Monkey Puzzle Tree', origin: 'Chile', rarity: 'Rare', icon: 'pine-tree',
    colors: ['#6FCF8C', '#2E7D32'],
    cost: 45, waterCost: 5, growthPerWater: 18,
    fact: 'Its spiky branches were said to be so tricky that even a monkey couldn\'t climb it. The species is older than the dinosaurs.',
  },
  {
    id: 'venus-flytrap', name: 'Venus Flytrap', origin: 'North Carolina, USA', rarity: 'Epic', icon: 'leaf',
    colors: ['#B6FF5C', '#E04848'],
    cost: 70, waterCost: 7, growthPerWater: 15,
    fact: 'It counts! The trap only snaps shut if a bug touches its trigger hairs twice within about 20 seconds.',
  },
  {
    id: 'baobab', name: 'Baobab', origin: 'Madagascar', rarity: 'Epic', icon: 'tree',
    image: require('../assets/images/baobab.jpg'), colors: ['#F2B66D', '#B5733A'],
    cost: 80, waterCost: 8, growthPerWater: 12,
    fact: 'A baobab trunk can store over 100,000 litres of water to survive the dry season.',
  },
  {
    id: 'sequoia', name: 'Giant Sequoia', origin: 'California, USA', rarity: 'Epic', icon: 'pine-tree',
    image: require('../assets/images/sequoia.jpg'), colors: ['#D9734E', '#7A3B22'],
    cost: 100, waterCost: 10, growthPerWater: 10,
    fact: 'The biggest one, General Sherman, weighs around 1,900 tonnes, as much as 10 blue whales.',
  },
  {
    id: 'rainbow-eucalyptus', name: 'Rainbow Eucalyptus', origin: 'Philippines', rarity: 'Legendary', icon: 'tree',
    colors: ['#FF6B9A', '#5CC8FF'],
    cost: 150, waterCost: 12, growthPerWater: 8,
    fact: 'Its bark peels in strips, revealing neon green that ages into blue, purple, orange and red. It looks painted, but it isn\'t.',
  },
  {
    id: 'dragons-blood', name: "Dragon's Blood Tree", origin: 'Socotra, Yemen', rarity: 'Legendary', icon: 'tree-outline',
    colors: ['#E04848', '#7A1F1F'],
    cost: 160, waterCost: 12, growthPerWater: 8,
    fact: 'Cut it and it "bleeds" deep red resin, which was used as dye, medicine and even violin varnish.',
  },
  {
    id: 'ghost-orchid', name: 'Ghost Orchid', origin: 'Florida & Cuba', rarity: 'Legendary', icon: 'flower-outline',
    colors: ['#E8F0FF', '#8FA6C9'],
    cost: 180, waterCost: 15, growthPerWater: 7,
    fact: 'It has no leaves and seems to float on tree trunks. It\'s so rare that many botanists never see one bloom.',
  },
];

export const getExotic = (id) => EXOTIC_PLANTS.find((p) => p.id === id);

export const exoticStage = (growth) => {
  if (growth >= 100) return { label: 'Fully grown', icon: null };
  if (growth >= 50) return { label: 'Growing', icon: 'sprout' };
  if (growth >= 20) return { label: 'Sprout', icon: 'sprout-outline' };
  return { label: 'Seed', icon: 'seed-outline' };
};
