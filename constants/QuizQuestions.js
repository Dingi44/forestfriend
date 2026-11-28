export const QUESTIONS = [
    // Classics
    { id: '1', question: 'Which tree species absorbs the most CO₂?', options: ['Oak', 'Sequoia', 'Maple', 'Birch'], correctAnswer: 'Sequoia' },
    { id: '2', question: 'What percentage of the Earth’s land is covered by forests?', options: ['10%', '31%', '45%', '60%'], correctAnswer: '31%' },
    { id: '3', question: 'Which gas do trees absorb from the atmosphere?', options: ['Oxygen', 'Nitrogen', 'Carbon Dioxide', 'Helium'], correctAnswer: 'Carbon Dioxide' },
    { id: '4', question: 'Which part of the tree does photosynthesis?', options: ['Roots', 'Leaves', 'Bark', 'Branches'], correctAnswer: 'Leaves' },
    { id: '5', question: 'Which country has the largest forest area?', options: ['Canada', 'Russia', 'Brazil', 'USA'], correctAnswer: 'Russia' },
    { id: '6', question: 'What is the main cause of deforestation globally?', options: ['Urbanization', 'Agriculture', 'Logging', 'Wildfires'], correctAnswer: 'Agriculture' },
    { id: '7', question: 'How long does a plastic bottle take to decompose?', options: ['10 years', '50 years', '450 years', '1000 years'], correctAnswer: '450 years' },
    { id: '9', question: 'Which animal is most affected by deforestation?', options: ['Pandas', 'Tigers', 'Orangutans', 'Polar Bears'], correctAnswer: 'Orangutans' },
    { id: '10', question: 'What is the largest rainforest in the world?', options: ['Amazon', 'Congo', 'Sundarbans', 'Daintree'], correctAnswer: 'Amazon' },
    { id: '11', question: 'Which greenhouse gas is the most abundant?', options: ['Methane', 'Carbon Dioxide', 'Ozone', 'Water Vapor'], correctAnswer: 'Water Vapor' },
    { id: '12', question: 'Which country produces the most renewable energy?', options: ['Germany', 'USA', 'China', 'India'], correctAnswer: 'China' },
    { id: '13', question: 'What is planting trees where a forest was cut down called?', options: ['Deforestation', 'Afforestation', 'Reforestation', 'Desertification'], correctAnswer: 'Reforestation' },
    { id: '15', question: 'Which of these is a renewable resource?', options: ['Coal', 'Wind', 'Oil', 'Natural Gas'], correctAnswer: 'Wind' },

    // Teen life
    { id: 't1', question: 'About how much CO₂ does 1 hour of streaming video produce?', options: ['~36 g', '~3 kg', '~10 kg', '~50 kg'], correctAnswer: '~36 g' },
    { id: 't2', question: 'Roughly how much water goes into making ONE cotton T-shirt?', options: ['27 L', '270 L', '2,700 L', '27,000 L'], correctAnswer: '2,700 L' },
    { id: 't3', question: 'What does "greenwashing" mean?', options: ['Washing clothes on cold', 'Brands faking being eco', 'Painting stuff green', 'Recycling glass'], correctAnswer: 'Brands faking being eco' },
    { id: 't4', question: 'Which food has the biggest carbon footprint per kg?', options: ['Chicken', 'Beef', 'Tofu', 'Rice'], correctAnswer: 'Beef' },
    { id: 't5', question: 'How much of the world’s e-waste gets properly recycled?', options: ['~22%', '~50%', '~75%', '~95%'], correctAnswer: '~22%' },
    { id: 't6', question: 'A charger left plugged in with no phone attached…', options: ['Uses zero energy', 'Still draws a bit of power', 'Charges the air', 'Explodes'], correctAnswer: 'Still draws a bit of power' },
    { id: 't7', question: 'Which trip to school has the lowest emissions?', options: ['Car', 'Bus', 'E-scooter', 'Bike'], correctAnswer: 'Bike' },
    { id: 't8', question: 'Which of these is a natural carbon sink?', options: ['Peat bogs', 'Parking lots', 'Coal plants', 'Airports'], correctAnswer: 'Peat bogs' },
    { id: 't9', question: 'Bees and other pollinators help make about how many bites of our food?', options: ['1 in 100', '1 in 10', '1 in 3', 'All of them'], correctAnswer: '1 in 3' },
    { id: 't10', question: 'Which country gets almost all its electricity from renewables?', options: ['Norway', 'Saudi Arabia', 'Poland', 'Australia'], correctAnswer: 'Norway' },
    { id: 't11', question: 'Fast fashion means…', options: ['Clothes made for running', 'Cheap trendy clothes made fast & tossed fast', 'Clothes delivered same day', 'Vintage clothing'], correctAnswer: 'Cheap trendy clothes made fast & tossed fast' },
    { id: 't12', question: 'What’s the most eco way to get a "new" outfit?', options: ['Buy online', 'Thrift or swap', 'Buy in-store', 'Order 5, return 4'], correctAnswer: 'Thrift or swap' },
];

// Simulated weekly league, using the community members from the feed
export const RIVALS = [
    { name: 'Anais', country: 'RO', score: 12400 },
    { name: 'Jun', country: 'JP', score: 9800 },
    { name: 'Carla', country: 'FR', score: 8650 },
    { name: 'Anika', country: 'ZA', score: 7400 },
    { name: 'Federico', country: 'IT', score: 6300 },
    { name: 'Oliver', country: 'DE', score: 5100 },
    { name: 'Maria', country: 'UK', score: 4200 },
    { name: 'Paul', country: 'ES', score: 3100 },
];

export const TIERS = [
    { min: 0, name: 'Seedling', icon: 'sprout-outline', color: '#8FD694' },
    { min: 3000, name: 'Sapling', icon: 'sprout', color: '#5EDC6A' },
    { min: 5000, name: 'Oak', icon: 'tree', color: '#5CC8FF' },
    { min: 7000, name: 'Redwood', icon: 'pine-tree', color: '#A974FF' },
    { min: 9000, name: 'Ancient', icon: 'crown', color: '#FFD166' },
];

export const tierFor = (score) => TIERS.reduce((acc, t) => (score >= t.min ? t : acc), TIERS[0]);
