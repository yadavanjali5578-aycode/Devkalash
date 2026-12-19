import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const ROOT = path.resolve(__dirname, '..');
const CATALOG_PATH = path.join(ROOT, 'server/src/db/catalog328.ts');
const OUT_DIR = path.join(ROOT, 'server/public/images/products');
const MANIFEST_PATH = path.join(ROOT, 'server/src/db/productImagesManifest.json');
const STUDIO_DIR = path.join(ROOT, 'server/public/images');

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Flagship studio shots matched 1-to-1 to their exact product slug (copied cleanly into products/<slug>.jpg)
const FLAGSHIP_STUDIO_MAP = {
  'bhimseni-kapoor-natural-camphor': 'prod-camphor-ghee.jpg',
  'gangajal-haridwar-gangotri': 'prod-gangajal-attar.jpg',
  'attar-pooja-perfume-chandan-gulab-mogra-kasturi-heena': 'prod-attar-sandalwood.jpg',
  'brass-akhand-jyot-diya-glass-chimney': 'cat-diyas-lamps.jpg',
  'chandan-agarbatti': 'cat-incense-dhoop.jpg',
  'copper-havan-kund': 'cat-havan-yagna.jpg',
  'copper-kalash-lota': 'cat-brass-copper.jpg',
  'brass-urli-bowl': 'prod-brass-urli-panchpatra.jpg',
  'wooden-home-mandir-floor-standing': 'hero-mandir.jpg',
  'marble-home-mandir': 'prod-marble-ram-yantra.jpg',
  '5-mukhi-rudraksha-mala': 'cat-rudraksha.jpg',
  'dry-tulsi-patra': 'cat-tulsi-leaves.jpg',
  'daily-pooja-samagri-kit': 'cat-festival-kits.jpg',
  'diwali-mahalakshmi-pooja-kit': 'hero-diwali-kit.jpg',
  'mahashivratri-rudrabhishek-kit': 'prod-shiva-lingam-gopal.jpg',
};

// OpenLibrary queries for Religious Books (Category 11)
const BOOK_QUERIES = {
  'shrimad-bhagavad-gita': ['Shrimad Bhagavad Gita', 'Bhagavad Gita As It Is'],
  'shri-ramcharitmanas': ['Ramcharitmanas Tulsidas', 'Shri Ramcharitmanas'],
  'sundarkand-book': ['Sundarkand', 'Sundar Kand'],
  'hanuman-chalisa-book': ['Hanuman Chalisa', 'Shri Hanuman Chalisa'],
  'shiv-mahapuran': ['Shiva Purana', 'Shiv Mahapuran'],
  'durga-saptashati': ['Durga Saptashati', 'Devi Mahatmyam'],
  'satyanarayan-vrat-katha-book': ['Satyanarayana Vrata Katha', 'Satyanarayan Katha'],
  'solah-somvar-vrat-katha-book': ['Vrat Katha', 'Shiva Vrat'],
  'santoshi-mata-vrat-katha-book': ['Santoshi Mata', 'Hindu Vrat Katha'],
  'karwa-chauth-vrat-katha-book': ['Karwa Chauth', 'Karva Chauth'],
  'hartalika-teej-vrat-katha-book': ['Teej Katha', 'Parvati Shiva'],
  'ekadashi-vrat-katha-book': ['Ekadashi', 'Ekadashi Mahatmya'],
  'brihaspativar-vrat-katha-book': ['Brihaspati', 'Hindu Puja Vidhi'],
  'shani-mahatmya-book': ['Shani Mahatmya', 'Shani Dev'],
  'sampoorna-aarti-sangrah': ['Aarti Sangrah', 'Hindu Aarti'],
  'chalisa-sangrah': ['Chalisa Sangrah', '40 Chalisa'],
  'pooja-vidhi-mantra-book': ['Puja Vidhi', 'Vedic Mantras'],
  'garuda-purana': ['Garuda Purana'],
  'vishnu-sahasranamam': ['Vishnu Sahasranama', 'Vishnu Sahasranamam'],
  'lalita-sahasranamam': ['Lalita Sahasranama', 'Lalita Sahasranamam'],
  'hindu-panchang-calendar': ['Hindu Calendar Panchang', 'Indian Almanac'],
};

// OpenFoodFacts packshot queries for retail edible/oil/spice/vrat items
const FOOD_PACKSHOT_QUERIES = {
  'haldi-powder-pure-pooja-turmeric': 'turmeric powder haldi',
  'sabut-haldi-ganth-whole-turmeric': 'whole turmeric root',
  'akshat-sabut-pooja-chawal': 'basmati rice india',
  'gulab-jal-rose-water': 'gulab jal rose water',
  'kewra-jal': 'kewra water',
  'pure-cow-ghee-pooja-grade': 'cow ghee',
  'til-ka-tel-sesame-oil': 'sesame oil',
  'sarson-ka-tel-mustard-oil': 'mustard oil',
  'coconut-oil-for-south-indian-pooja': 'coconut oil',
  'kala-til-black-sesame-seeds': 'black sesame seeds',
  'safed-til-white-sesame-seeds': 'white sesame seeds',
  'jau-barley': 'barley grain',
  'peeli-sarson-yellow-mustard': 'yellow mustard seeds',
  'kali-rai-black-mustard': 'black mustard seeds',
  'giloy-guduchi-dried-stems': 'giloy',
  'mulethi-licorice-root': 'mulethi licorice',
  'ashwagandha-root': 'ashwagandha',
  'shatavari-root': 'shatavari',
  'dry-amla': 'amla indian gooseberry',
  'tejpatta-bay-leaves': 'bay leaves tejpatta',
  'dalchini-cinnamon': 'cinnamon sticks dalchini',
  'laung-whole-cloves': 'cloves laung',
  'chhoti-elaichi-green-cardamom': 'green cardamom elaichi',
  'badi-elaichi-black-cardamom': 'black cardamom',
  'jaiphal-nutmeg': 'nutmeg whole',
  'javitri-mace': 'mace spice',
  'kali-mirch-black-pepper': 'black pepper whole',
  'saunf-fennel-seeds': 'fennel seeds saunf',
  'ajwain-carom-seeds': 'ajwain carom',
  'khus-khus-poppy-seeds': 'poppy seeds white',
  'chirongi': 'chironji',
  'makhana': 'makhana fox nuts',
  'kishmish-raisins': 'raisins kishmish',
  'chhuhara-dry-dates': 'dry dates',
  'badam-almonds': 'almonds badam',
  'kaju-cashews': 'cashews kaju',
  'gud-jaggery': 'jaggery gud',
  'shakkar-mishri': 'mishri rock sugar',
  'mishri-khadi-sakhar': 'rock sugar mishri',
  'revdi-tilkut': 'tilkut revdi',
  'panchmeva-prasad-mix': 'dry fruits mix',
  'sabudana': 'sabudana',
  'kuttu-ka-atta': 'kuttu atta buckwheat',
  'singhara-atta': 'singhara atta water chestnut',
  'sama-ke-chawal': 'samak rice millet',
  'rajgira-atta-laddoo': 'rajgira atta',
  'sendha-namak-rock-salt': 'sendha namak rock salt',
  'supari-whole-pooja-betel-nuts': 'betel nut supari',
};

// Clean studio/object Wikimedia queries (explicitly avoiding crowd/festival/painting clutter)
const STUDIO_OBJECT_QUERIES = {
  'kumkum-powder-red': ['Red tikka powder', 'Kumkum bowl'],
  'kumkum-powder-maroon': ['Kumkum vermilion', 'Maroon powder bowl'],
  'roli-powder': ['Sindoor powder', 'Red pigment powder'],
  'sindoor-orange-hanuman-sindoor': ['Orange pigment powder', 'Vermilion powder'],
  'sindoor-red-suhag-sindoor': ['Sindoor box', 'Red sindoor'],
  'ambahaldi-wild-turmeric': ['Curcuma aromatica', 'Turmeric slices'],
  'safed-chandan-powder': ['Sandalwood powder', 'Santalum album'],
  'peela-chandan-powder': ['Sandalwood paste', 'Chandan paste'],
  'lal-chandan-rakta-chandan-powder': ['Red sandalwood powder', 'Pterocarpus santalinus'],
  'safed-chandan-lakdi-sandalwood-stick': ['Sandalwood wood', 'Sandalwood logs'],
  'lal-chandan-lakdi': ['Red sandalwood logs', 'Pterocarpus santalinus wood'],
  'chandan-ghisni-chakla-rubbing-stone': ['Stone mortar', 'Sandstone plate'],
  'gopi-chandan-stick': ['Chandan tilak', 'Yellow clay chalk'],
  'ashtagandha-powder': ['Herbal incense powder', 'Turmeric sandalwood powder'],
  'kesari-tilak-paste': ['Saffron strands bowl', 'Kesar saffron'],
  'lal-akshat-colored-red-rice': ['Red rice grains', 'Red cargo rice'],
  'peela-akshat-colored-yellow-rice': ['Yellow saffron rice', 'Turmeric rice'],
  'abir-bukka-powder': ['Holi color bowls', 'Colored powder india'],
  'gulal-pink-red-yellow-green': ['Gulal powder bowls', 'Holi gulal'],
  'mauli-kalava-roll-cotton': ['Red thread spool', 'Cotton thread red'],
  'resham-kalava-silk-thread': ['Silk thread spool', 'Red silk yarn'],
  'kaccha-soot-unspun-white-yellow-thread': ['White cotton thread spool', 'Cotton yarn'],
  'janeu-yagnopavit-sacred-thread': ['Cotton cord white', 'Sacred cotton thread'],
  'raksha-sutra-wrist-thread': ['Rakhi bracelet', 'Red bracelet thread'],
  'kala-dhaga-black-protection-thread': ['Black thread spool', 'Black cotton cord'],
  'gomutra-purified': ['Glass bottle amber', 'Herbal glass bottle'],
  'tilak-stamp-om-swastik-tripund-urdhva-pundra': ['Brass stamp', 'Metal seal stamp'],

  'chameli-ka-tel-jasmine-oil': ['Jasmine oil bottle', 'Jasminum sambac flower'],
  'panchdeepam-oil-5-oil-blend': ['Golden oil bottle', 'Sesame oil glass'],
  'mahua-oil-for-tribal-regional-pooja': ['Madhuca longifolia', 'Essential oil bottle'],
  'gol-batti-round-cotton-wicks': ['Cotton balls', 'Raw cotton fiber'],
  'lambi-batti-long-cotton-wicks': ['Cotton candle wick', 'Wick roll'],
  'phool-batti-flower-wicks': ['Cotton boll', 'White cotton wicks'],
  'kalava-batti-red-yellow-wicks': ['Lit diya wick', 'Oil lamp wick'],
  'ghee-batti-ready-to-use-ghee-wicks': ['Ghee lamp lit', 'Diya flame'],
  'wax-free-ghee-batti-jar': ['Glass candle jar', 'Tealight jar'],
  'kamal-naal-batti-lotus-stem-wicks': ['Lotus stem', 'Nelumbo nucifera stem'],
  'mitti-ke-sade-diye-plain-terracotta-diyas': ['Clay diya lamp', 'Terracotta diya'],
  'designer-painted-mitti-diyas': ['Painted diwali diya', 'Colorful clay diya'],
  'panchmukhi-mitti-diya': ['Diwali clay lamps', 'Five wick diya'],
  'chaumukhi-mitti-diya-4-wick-diya': ['Terracotta oil lamp', 'DiwaliOilLamp'],
  'brass-kuber-diya': ['Brass diya', 'Indian brass oil lamp'],
  'brass-pancharti-diya-5-wick-aarti': ['Pancharti lamp', 'Brass oil lamp'],
  'brass-ekarti-diya-single-wick-aarti': ['Brass aarti diya', 'Single wick brass lamp'],
  'brass-niranjan-diya': ['Small brass diya', 'Brass deepam'],
  'brass-hanging-diya-with-chain': ['Hanging brass lamp', 'Temple hanging oil lamp'],
  'brass-nilavilakku-standing-lamp': ['Nilavilakku', 'Kerala standing lamp'],
  'brass-kamakshi-deepam': ['Kamakshi lamp', 'Brass oil lamp india'],
  'brass-tortoise-diya': ['Brass tortoise', 'Metal turtle'],
  'brass-lotus-diya': ['Lotus candle holder', 'Brass lotus lamp'],
  'silver-plated-diya': ['Silver oil lamp', 'Silverware lamp'],
  'cotton-wick-making-machine-manual': ['Spinning wheel charkha', 'Cotton spindle'],
  'long-wooden-pooja-matchbox': ['Wooden matchbox', 'Safety matchsticks'],
  'diya-batti-chimti-brass-tweezers': ['Stainless tweezers', 'Metal tweezers'],

  'gulab-agarbatti': ['Rose incense', 'Rose petals dried'],
  'mogra-agarbatti': ['Jasmine blossoms', 'Jasmine incense'],
  'loban-agarbatti': ['Incense stick burning', 'Burning incense smoke'],
  'guggal-agarbatti': ['Agarbatti sticks', 'Incense bundle'],
  'kevda-agarbatti': ['Pandanus flower', 'Incense sticks'],
  'kasturi-agarbatti': ['Musk incense', 'Joss sticks'],
  'lavender-agarbatti': ['Dried lavender', 'Lavender incense'],
  'rajnigandha-agarbatti': ['Polianthes tuberosa', 'Tuberose flower'],
  'parijat-harsingar-agarbatti': ['Nyctanthes arbor-tristis', 'Parijat flower'],
  'kapoor-agarbatti': ['Incense ash', 'Burning incense stick'],
  'bamboo-less-incense-sticks': ['Japanese incense sticks', 'Dhoop sticks'],
  'panchgavya-cow-dung-agarbatti': ['Handmade incense sticks', 'Incense sticks india'],
  'brass-agarbatti-stand': ['Brass incense holder', 'Incense burner brass'],
  'wooden-agarbatti-ash-catcher-box': ['Wooden incense box', 'Incense holder wood'],
  'dhoop-cones-chandan-gulab-loban-guggal': ['Incense cones', 'Cone incense'],
  'backflow-smoke-dhoop-cones': ['Incense cone smoke', 'Backflow incense burner'],
  'geela-dhoop-wet-dhoop-paste': ['Resin incense', 'Dhoop incense'],
  'dry-dhoop-sticks': ['Thick dhoop sticks', 'Incense sticks box'],
  'sambrani-dhoop-cups-loban': ['Sambrani cup', 'Benzoin incense'],
  'sambrani-dhoop-cups-guggal': ['Charcoal incense burner', 'Frankincense burning'],
  'sambrani-dhoop-cups-havan': ['Dhoop cup smoke', 'Incense charcoal'],
  'brass-dhuni-loban-burner-with-handle': ['Brass censer', 'Thurible brass'],
  'mitti-dhuni-burner': ['Dhunachi', 'Terracotta incense burner'],
  'raw-loban-benzoin-resin': ['Benzoin resin', 'Frankincense resin tears'],
  'raw-guggal-resin': ['Myrrh resin', 'Natural plant resin'],
  'camphor-tablets-round-square': ['Camphor crystals', 'White camphor cubes'],
  'electric-kapoor-dani-diffuser': ['Ceramic oil burner', 'Aroma diffuser'],
  'brass-kapoor-aarti-lamp': ['Camphor flame', 'Brass spoon lamp'],

  'iron-havan-kund': ['Metal fire brazier', 'Havan kund'],
  'brass-havan-kund': ['Brass square vessel', 'Havan fire pit'],
  'havan-samagri-mix-herbal': ['Dried ayurvedic herbs', 'Herbal mixture bowl'],
  'navagraha-havan-samagri': ['Spices and herbs bowls', 'Indian herbs'],
  'aam-ki-lakdi-samidha-mango-wood': ['Bundled firewood sticks', 'Dried wood twigs'],
  'peepal-samidha': ['Ficus religiosa', 'Dry tree twigs'],
  'bargad-banyan-samidha': ['Ficus benghalensis', 'Banyan bark twigs'],
  'palash-dhak-samidha': ['Butea monosperma', 'Palash flower'],
  'gular-samidha': ['Ficus racemosa', 'Cluster fig'],
  'khair-samidha': ['Acacia catechu', 'Senegalia catechu'],
  'apamarga-chirchita-samidha': ['Achyranthes aspera', 'Medicinal herb stems'],
  'shami-samidha': ['Prosopis cineraria', 'Khejri twigs'],
  'durva-samidha': ['Cynodon dactylon', 'Bermuda grass'],
  'kusha-grass-samidha': ['Desmostachya bipinnata', 'Dried reed grass'],
  'gobar-ke-uple-kande-cow-dung-cakes': ['Cow dung cakes', 'Dried dung fuel'],
  'sookha-nariyal-gola-whole-dry-coconut': ['Whole brown coconut', 'Dried coconut'],
  'khopra-dry-coconut-halves': ['Copra coconut halves', 'Dried coconut'],
  'kamal-gatta-lotus-seeds': ['Lotus seeds', 'Dried lotus pod'],
  'nagkesar': ['Mesua ferrea', 'Dried spice stamens'],
  'jatamansi': ['Nardostachys', 'Dried herbal roots'],
  'indrajav': ['Holarrhena', 'Medicinal seeds'],
  'sugandh-kokila': ['Dried spice berries', 'Allspice berries'],
  'sugandh-bala': ['Vetiver roots', 'Chrysopogon zizanioides'],
  'tagar': ['Valeriana officinalis', 'Dried valerian root'],
  'kapur-kachri': ['Hedychium spicatum', 'Sliced dried rhizome'],
  'bach-vacha': ['Acorus calamus', 'Calamus root'],
  'bel-giri-dried-bael-pulp': ['Aegle marmelos fruit', 'Bael fruit'],
  'harad-myrobalan': ['Terminalia chebula', 'Haritaki dried'],
  'baheda': ['Terminalia bellirica', 'Bibhitaki nuts'],
  'havan-sruva-sruch-wooden-havan-spoons': ['Carved wooden spoon', 'Wooden ladle'],
  'pranita-patra-wooden-vessel': ['Carved wooden bowl', 'Teakwood dish'],

  'brass-pooja-thali-set': ['Pooja thali', 'Brass thali set'],
  'copper-pooja-thali-set': ['Copper tray', 'Copper plate'],
  'steel-pooja-thali-set': ['Stainless steel thali', 'Steel platter'],
  'brass-kalash-lota-small-medium-large': ['Brass lota', 'Brass kalash'],
  'copper-surya-arghya-lota-long-spout': ['Copper pitcher', 'Copper ewer'],
  'brass-panchamrit-patra-panchpatra': ['Brass cup vessel', 'Small brass cup'],
  'brass-achmani-pooja-spoon': ['Brass spoon', 'Bronze spoon'],
  'copper-panchpatra-achmani': ['Copper cup', 'Hammered copper cup'],
  'brass-pooja-ghanti-bell': ['Brass handbell', 'Hand bell brass'],
  'brass-hanging-temple-bell': ['Hanging temple bell', 'Bronze bell'],
  'brass-nagada-gong': ['Brass gong', 'Metal gong'],
  'dakshinavarti-shankh': ['Conch shell white', 'Turbinella pyrum'],
  'vamavarti-shankh-blowing-conch': ['Conch shell', 'Shankha shell'],
  'ganesh-shankh': ['Sea shell white', 'Conch shell spiral'],
  'brass-shankh-stand': ['Brass stand', 'Brass tripod'],
  'brass-haldi-kumkum-dibbi-single-double-triple': ['Brass pillbox', 'Small brass container'],
  'brass-chandan-katori': ['Hand beaten brass bowl', 'Small brass bowl'],
  'brass-naivedya-bhog-katori-set': ['Brass bowls', 'Katori bowls'],
  'brass-bhog-thali-plate': ['Brass plate', 'Engraved brass tray'],
  'brass-panchamrit-glass-tumbler': ['Brass tumbler', 'Brass glass'],
  'brass-phool-daliya-flower-basket': ['Brass basket', 'Metal wire basket'],
  'bamboo-flower-basket': ['Woven bamboo basket', 'Wicker basket'],
  'brass-kalash-stand': ['Brass pot stand', 'Metal pot ring'],
  'brass-tarpan-patra': ['Wide brass basin', 'Brass platter'],
  'brass-kamandal': ['Kamandalu', 'Brass water pot'],
  'mini-khalbatta-mortar-pestle-for-herbs-chandan': ['Brass mortar pestle', 'Mortar and pestle'],
  'pitambari-shining-powder': ['Polished brassware', 'Brass pots'],
  'liquid-brass-copper-cleaner': ['Copperware polished', 'Copper vessels'],

  'red-chowki-kapda-altar-cloth': ['Red silk fabric', 'Red cotton textile'],
  'yellow-chowki-kapda': ['Yellow silk fabric', 'Yellow textile'],
  'white-chowki-kapda': ['White cotton cloth', 'White linen fabric'],
  'green-chowki-kapda': ['Green silk fabric', 'Emerald cloth'],
  'black-chowki-kapda-for-shani-pooja': ['Black cotton fabric', 'Black textile'],
  'saffron-bhagwa-kapda': ['Orange silk fabric', 'Saffron textile'],
  'zari-border-pooja-cloth': ['Zari embroidery fabric', 'Brocade silk'],
  'mata-rani-chunri-small-medium-large': ['Red gold dupatta', 'Embroidered red cloth'],
  'dhoti-gamcha-set-white-yellow-red-for-pandit-ji': ['White dhoti cotton', 'Indian cotton garment'],
  'blouse-piece-for-devi-pooja-kanya-pujan': ['Banarasi silk brocade', 'Indian silk fabric'],
  'wool-pooja-aasan-mat-red-maroon': ['Red woven rug', 'Wool prayer mat'],
  'kusha-grass-pooja-aasan': ['Woven straw mat', 'Reed mat'],
  'velvet-pooja-aasan': ['Maroon velvet cushion', 'Velvet cloth'],
  'jute-cotton-pooja-aasan': ['Jute rug', 'Cotton dhurrie'],
  'wooden-pooja-chowki-bajot': ['Wooden low stool', 'Carved wooden stool'],
  'brass-cladded-chowki': ['Brass inlaid wood table', 'Carved brass box'],
  'wooden-home-mandir-wall-mounted': ['Wooden home shrine', 'Carved wood cabinet'],
  'wooden-book-stand-rehal-vyas-peeth': ['Rehal book stand', 'Wooden book stand'],
  'door-toran-bandhanwar': ['Indian door toran', 'Beaded toran'],
  'artificial-genda-marigold-garland': ['Marigold garland', 'Orange marigold flowers'],
  'artificial-mogra-rose-garland': ['Jasmine flower garland', 'White flower garland'],
  'banana-leaf-cloth-backdrop': ['Green banana leaf', 'Musa leaf'],
  'pooja-storage-organizer-box': ['Carved wooden box', 'Jewelry box wood'],
  'temple-donation-box-dan-peti': ['Wooden chest brass', 'Locked wooden box'],

  'tulsi-jap-mala-108-1-beads': ['Wooden prayer beads', 'Japa mala'],
  'tulsi-kanthi-mala': ['Bead necklace wood', 'Prayer beads'],
  '1-mukhi-to-14-mukhi-rudraksha-beads': ['Rudraksha bead', 'Elaeocarpus ganitrus'],
  'gauri-shankar-rudraksha': ['Rudraksha seed', 'Rudraksha closeup'],
  'ganesh-rudraksha': ['Rudraksha pendant', 'Rudraksha mala'],
  'rudraksha-bracelet': ['Beaded bracelet wood', 'Rudraksha bracelet'],
  'kamal-gatta-mala': ['Lotus seed beads', 'Brown bead necklace'],
  'safed-chandan-mala': ['Sandalwood beads', 'Beige wooden beads'],
  'lal-chandan-mala': ['Red sandalwood beads', 'Red wooden beads'],
  'sphatik-crystal-mala': ['Quartz crystal beads', 'Clear crystal necklace'],
  'hakik-mala-black-red-green-white': ['Agate stone beads', 'Polished agate necklace'],
  'vaijayanti-mala': ['Coix lacryma-jobi', 'Seed bead necklace'],
  'haldi-mala': ['Amber yellow beads', 'Yellow bead necklace'],
  'digital-finger-tally-counter': ['Tally counter', 'Hand tally counter'],
  'wooden-brass-jap-counter': ['Wooden abacus', 'Abacus counting'],
  'gomukhi-jap-mala-bag-cotton-velvet': ['Drawstring cloth pouch', 'Cotton pouch'],
  'bhojpatra-sheets': ['Birch bark sheet', 'Betula bark'],
  'peeli-kaudi-yellow-cowries': ['Monetaria moneta shell', 'Yellow cowrie shells'],
  'safed-kaudi-white-cowries': ['White cowrie shells', 'Cypraea shell'],
  'gomti-chakra': ['Spiral shell operculum', 'Round sea shell'],
  'chirmi-beads-red-black-white-gunja': ['Abrus precatorius seeds', 'Red black seeds'],
  'kusha-grass-bundle-darbha': ['Dry grass bundle', 'Tall grass bundle'],
  'kusha-ring-pavitri': ['Braided grass', 'Straw ring'],
  'kale-ghode-ki-naal-black-horse-shoe': ['Iron horseshoe', 'Black horseshoe'],
  'iron-ring-for-shani': ['Iron ring', 'Metal band ring'],
  'copper-kada': ['Copper bangle', 'Copper bracelet'],
  'panchdhatu-kada': ['Brass bangle', 'Gold metal bangle'],
  'nazar-battu-nimbu-mirchi-hanging': ['Nimbu mirchi', 'Lemon chili charm'],

  'dry-bel-patra-bilva-leaves': ['Bael leaves', 'Aegle marmelos leaves'],
  'dry-shami-patra': ['Green pinnate leaves', 'Dried herb leaves'],
  'dry-durva-grass': ['Green grass blades', 'Bermuda grass'],
  'dry-kamal-phool-lotus': ['Pink lotus flower', 'Nelumbo nucifera'],
  'dry-gulab-pankhudi-rose-petals': ['Dried rose petals', 'Red rose petals'],
  'dry-mehendi-leaves-powder': ['Henna powder bowl', 'Mehndi leaves'],
  'peepal-banyan-dry-leaves': ['Ficus religiosa leaf', 'Peepal leaf'],
  'batasha': ['Batasha sweet', 'White sugar drops'],
  'elaichi-dana': ['White sugar balls', 'Sugar candy pearls'],
  'modak-mould-brass-plastic': ['Steamed modak', 'Ukadiche modak'],

  'mitti-kalash-ghada-for-ghatasthapana': ['Terracotta clay pot', 'Earthen pot matka'],
  'mitti-kunda-bowl-for-jau-sowing': ['Terracotta bowl', 'Clay bowl'],
  'navratri-jau-seeds-packet': ['Barley sprouts', 'Wheatgrass tray'],
  'bamboo-soop-supda-for-chhath-vivah': ['Woven bamboo tray', 'Winnowing basket'],
  'bamboo-daura-basket-for-chhath-pooja': ['Large bamboo basket', 'Woven basket'],
  'mitti-kosi-bharai-set-chhath': ['Terracotta elephant', 'Clay lamp elephant'],
  'karwa-chauth-mitti-brass-karwa': ['Spouted clay pitcher', 'Terracotta pitcher'],
  'karwa-chauth-chhalni-sieve': ['Round metal sieve', 'Mesh strainer'],
  'suhag-pitari-bindi-choodi-alta-kajal-mehendi-comb-mirror': ['Indian bridal bangles', 'Red gold bangles'],
  'alta-liquid-bottle': ['Red liquid bottle', 'Henna dye'],
  'vat-savitri-pankha-bamboo-hand-fan': ['Woven palm leaf fan', 'Bamboo hand fan'],
  'rakhi-roli-chawal-thali-pack': ['Rakhi thali', 'Raksha bandhan'],
  'nirmalya-compost-bin-for-used-flowers': ['Terracotta urn', 'Clay compost pot'],
  'pooja-flower-cutter-scissors': ['Garden pruning shears', 'Metal scissors'],
  'nariyal-coconut-peeler-opener-tool': ['Stainless kitchen tool', 'Coconut opener'],

  'satyanarayan-katha-complete-kit': ['Puja altar offerings', 'Kalash puja setup'],
  'griha-pravesh-pooja-kit': ['Kalash coconut mango leaves', 'Housewarming puja'],
  'bhoomi-pujan-samagri-kit': ['Hindu puja items', 'Ceremonial offerings'],
  'vivah-marriage-sanskar-pooja-kit': ['Havan sacred fire', 'Wedding ritual'],
  'mundan-sanskar-kit': ['Pooja offerings tray', 'Brass bowl offerings'],
  'upanayan-janeu-sanskar-kit': ['Vedic ritual', 'Sacred thread ceremony'],
  'pitru-paksha-shradh-tarpan-kit': ['Brass water vessel', 'Tarpan offering'],
  'navratri-ghatasthapana-kit': ['Ghatasthapana kalash', 'Navratri altar'],
  'dhanteras-kuber-pooja-kit': ['Gold coins diya', 'Diwali coins'],
  'ganesh-chaturthi-pooja-kit': ['Brass Ganesha idol', 'Ganesha puja'],
  'janmashtami-pooja-kit': ['Krishna brass idol', 'Laddu Gopal'],
  'karwa-chauth-pooja-kit': ['Karwa chauth thali', 'Puja thali'],
  'chhath-pooja-samagri-kit': ['Chhath basket offerings', 'Puja offerings'],
  'teej-pooja-kit': ['Indian bangles mehndi', 'Teej thali'],
  'vat-savitri-pooja-kit': ['Banyan tree worship', 'Pooja tray'],
  'govardhan-pooja-kit': ['Indian sweets thali', 'Annakut bhog'],
  'holi-holika-dahan-pooja-kit': ['Holi color bowls', 'Gulal thali'],
  'makar-sankranti-pooja-kit': ['Tilgul sesame sweets', 'Sesame laddoo'],
  'vahan-pooja-new-vehicle-kit': ['Marigold garland lemon', 'Ayudha puja'],
  'office-shop-opening-pooja-kit': ['Ganesha Lakshmi idol', 'Brass idols'],
  'navagraha-shanti-pooja-kit': ['Nine spices grains', 'Vedic havan'],
  'kaal-sarp-dosh-pooja-kit': ['Copper snake idol', 'Shiva lingam'],
  'rudrabhishek-samagri-kit': ['Shiva lingam bilva', 'Rudrabhishek'],
  'kanya-pujan-gift-samagri-kit': ['Festive thali sweets', 'Halwa chana thali'],

  'mantra-chanting-box-gayatri-om-mahamrityunjaya': ['Portable mini speaker', 'Audio player box'],
  'electric-temple-bell-nagada-machine': ['Brass temple bell', 'Audio speaker box'],
};

const BAD_TITLE_RE =
  /(kohler|köhler|k%c3%b6hler|illustration|drawing|sketch|diagram|chart|map|logo|icon|herbarium|flag|stamp|coin|portrait_of|cartoon|clipart|svg|vector|poster|advertisement|newspaper|coat_of_arms|wellcome|ancient stone implements|silpa sastra|gospel in south|geiger|wacom|waste container|train station|amsterdam|london|buckhorn|spanish explorer|lindau|harar|farleigh|moroccan|chushingura|fernand khnopff|seghers|heinrich uhl|tetranychus|weevil|enema|sexual|trapped underground|soldering|sędziszów|delos|brazil|displacement|rakhi sawant|the yellow book|doudijns|natir puja|sindur daan|PSF|Bra25|1880|1882|1902|1910|1914|van dyck|archil|almond joy|christ child|artisan bread)/i;

function makeSlug(title, used) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
  let s = base;
  let c = 2;
  while (used.has(s)) s = `${base}-${c++}`;
  used.add(s);
  return s;
}

function parseCatalogItems() {
  const src = fs.readFileSync(CATALOG_PATH, 'utf8');
  const matches = [...src.matchAll(/title:\s*'([^']+)',\s*\n\s*categorySlug:\s*'([^']+)'/g)];
  const used = new Set();
  return matches.map((m) => ({
    title: m[1],
    categorySlug: m[2],
    slug: makeSlug(m[1], used),
  }));
}

async function downloadUniqueImage(url, destPath, usedUrls, usedHashes) {
  if (usedUrls.has(url)) return false;
  try {
    const res = await fetch(url, {
      headers: { 'User-Agent': 'DevKalashStore/1.0 (seva@devkalash.in)' },
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) return false;
    const ct = res.headers.get('content-type') || '';
    if (!ct.startsWith('image/')) return false;
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.length < 6000) return false; // skip tiny 1x1 placeholders
    const hash = crypto.createHash('sha256').update(buf).digest('hex');
    if (usedHashes.has(hash) || usedUrls.has(url)) return false;

    usedUrls.add(url);
    usedHashes.add(hash);
    fs.writeFileSync(destPath, buf);
    return true;
  } catch {
    return false;
  }
}

async function searchOpenLibrary(query) {
  try {
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=10`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'DevKalashStore/1.0' },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.docs || [])
      .filter((d) => d.cover_i)
      .map((d) => `https://covers.openlibrary.org/b/id/${d.cover_i}-L.jpg`);
  } catch {
    return [];
  }
}

async function searchOpenFoodFacts(query) {
  try {
    const url = `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(
      query
    )}&search_simple=1&action=process&json=1&fields=image_front_url&page_size=10`;
    const res = await fetch(url, {
      headers: { 'User-Agent': 'DevKalashStore/1.0' },
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.products || [])
      .map((p) => p.image_front_url)
      .filter((u) => typeof u === 'string' && u.startsWith('http'));
  } catch {
    return [];
  }
}

const wmCache = new Map();
async function searchWikimedia(query) {
  if (wmCache.has(query)) return wmCache.get(query);
  try {
    await sleep(320);
    const isCat = query.startsWith('Category:');
    const url = isCat
      ? `https://commons.wikimedia.org/w/api.php?action=query&list=categorymembers&cmtitle=${encodeURIComponent(
          query
        )}&cmtype=file&cmlimit=35&format=json`
      : `https://commons.wikimedia.org/w/api.php?action=query&list=search&srnamespace=6&srlimit=25&srsearch=${encodeURIComponent(
          query
        )}&format=json`;
    let res = await fetch(url, {
      headers: { 'User-Agent': 'DevKalashStore/1.0 (seva@devkalash.in)' },
      signal: AbortSignal.timeout(12000),
    });
    if (res.status === 429) {
      await sleep(4000);
      res = await fetch(url, {
        headers: { 'User-Agent': 'DevKalashStore/1.0 (seva@devkalash.in)' },
        signal: AbortSignal.timeout(12000),
      });
    }
    if (!res.ok) {
      return [];
    }
    const d = await res.json();
    const rawList = isCat ? d?.query?.categorymembers || [] : d?.query?.search || [];
    const titles = rawList
      .map((h) => h.title)
      .filter((t) => /\.(jpg|jpeg)$/i.test(t) && !BAD_TITLE_RE.test(t));

    if (titles.length === 0) {
      wmCache.set(query, []);
      return [];
    }

    await sleep(220);
    const infoUrl = `https://commons.wikimedia.org/w/api.php?action=query&titles=${encodeURIComponent(
      titles.slice(0, 25).join('|')
    )}&prop=imageinfo&iiprop=url|size|mime&iiurlwidth=800&format=json`;
    const infoRes = await fetch(infoUrl, {
      headers: { 'User-Agent': 'DevKalashStore/1.0 (seva@devkalash.in)' },
      signal: AbortSignal.timeout(12000),
    });
    if (!infoRes.ok) {
      return [];
    }
    const infoData = await infoRes.json();
    const urls = Object.values(infoData?.query?.pages || {})
      .filter((p) => {
        const i = p.imageinfo?.[0];
        if (!i) return false;
        const aspect = i.width / Math.max(1, i.height);
        return i.mime === 'image/jpeg' && i.width >= 360 && i.height >= 240 && aspect >= 0.45 && aspect <= 2.4;
      })
      .map((p) => p.imageinfo[0].thumburl || p.imageinfo[0].url);

    wmCache.set(query, urls);
    return urls;
  } catch {
    return [];
  }
}

async function resolveItem(item, usedUrls, usedHashes) {
  const destPath = path.join(OUT_DIR, `${item.slug}.jpg`);

  // 1. Flagship 1-to-1 bespoke studio assets
  if (FLAGSHIP_STUDIO_MAP[item.slug]) {
    const src = path.join(STUDIO_DIR, FLAGSHIP_STUDIO_MAP[item.slug]);
    if (fs.existsSync(src)) {
      const buf = fs.readFileSync(src);
      const hash = crypto.createHash('sha256').update(buf).digest('hex');
      if (!usedHashes.has(hash)) {
        usedHashes.add(hash);
        fs.writeFileSync(destPath, buf);
        return `/images/products/${item.slug}.jpg`;
      }
    }
  }

  // 2. Religious Books via OpenLibrary front covers first
  if (BOOK_QUERIES[item.slug]) {
    for (const bq of BOOK_QUERIES[item.slug]) {
      const covers = await searchOpenLibrary(bq);
      for (const cUrl of covers) {
        if (await downloadUniqueImage(cUrl, destPath, usedUrls, usedHashes)) {
          return `/images/products/${item.slug}.jpg`;
        }
      }
    }
  }

  // 3. Retail Edible/Oil/Spice/Vrat items via OpenFoodFacts packshots first
  if (FOOD_PACKSHOT_QUERIES[item.slug]) {
    const urls = await searchOpenFoodFacts(FOOD_PACKSHOT_QUERIES[item.slug]);
    for (const fUrl of urls) {
      if (await downloadUniqueImage(fUrl, destPath, usedUrls, usedHashes)) {
        return `/images/products/${item.slug}.jpg`;
      }
    }
  }

  // 4. Studio/Object Wikimedia Commons search + Category fallbacks
  const CATEGORY_CATS = {
    'daily-pooja-tilak-samagri': ['Category:Kumkum', 'Category:Spices_of_India', 'Category:Puja'],
    'diya-batti-tel-ghee': ['Category:Oil_lamps_of_India', 'Category:Diwali', 'Category:Puja'],
    'agarbatti-dhoop-kapoor-fragrance': ['Category:Incense', 'Category:Resins'],
    'havan-yagya-samagri': ['Category:Spices_of_India', 'Category:Herbs', 'Category:Yajna'],
    'pooja-bartan-utensils': ['Category:Brassware', 'Category:Copperware', 'Category:Puja'],
    'kapde-vastra-aasan-mandir': ['Category:Indian_textiles', 'Category:Hindu_altars', 'Category:Garlands_of_India'],
    'mala-rudraksha-jap-sacred': ['Category:Prayer_beads', 'Category:Sea_shells', 'Category:Bracelets'],
    'dry-leaves-herbs-prasad-vrat': ['Category:Indian_sweets', 'Category:Dried_fruit', 'Category:Leaves'],
    'festival-vrat-sanskar-items': ['Category:Pottery_in_India', 'Category:Bamboo_baskets', 'Category:Hindu_festivals_in_India'],
    'complete-ready-to-use-pooja-kits': ['Category:Puja', 'Category:Hindu_rituals'],
    'religious-books-chanting-devices': ['Category:Devanagari_manuscripts', 'Category:Hindu_texts', 'Category:Hindu_temples_in_India'],
  };

  const queries = STUDIO_OBJECT_QUERIES[item.slug] || [
    FOOD_PACKSHOT_QUERIES[item.slug],
    item.title.replace(/\([^)]*\)/g, '').replace(/\//g, ' ').trim(),
  ].filter(Boolean);

  for (const q of [
    ...queries,
    `${item.title.split('(')[0].trim()} India`,
    ...(CATEGORY_CATS[item.categorySlug] || []),
    'Category:Hinduism_in_India',
  ]) {
    const urls = await searchWikimedia(q);
    for (const wUrl of urls) {
      if (await downloadUniqueImage(wUrl, destPath, usedUrls, usedHashes)) {
        return `/images/products/${item.slug}.jpg`;
      }
    }
  }

  return null;
}

async function main() {
  const items = parseCatalogItems();
  const forceAll = process.argv.includes('--force');
  const batchSize = 25;

  const manifest = forceAll
    ? {}
    : fs.existsSync(MANIFEST_PATH)
    ? JSON.parse(fs.readFileSync(MANIFEST_PATH, 'utf8'))
    : {};

  const usedUrls = new Set();
  const usedHashes = new Set();

  if (forceAll) {
    for (const f of fs.readdirSync(OUT_DIR)) {
      fs.unlinkSync(path.join(OUT_DIR, f));
    }
  } else {
    for (const [slug, imgPath] of Object.entries(manifest)) {
      const full = path.join(ROOT, 'server/public', imgPath.slice(1));
      if (fs.existsSync(full) && fs.statSync(full).size >= 6000) {
        const h = crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex');
        if (!usedHashes.has(h)) {
          usedHashes.add(h);
          continue;
        }
      }
      delete manifest[slug];
    }
  }

  let processed = 0;
  let missing = 0;

  for (let start = 0; start < items.length; start += batchSize) {
    const batch = items.slice(start, start + batchSize);
    console.log(`\n--- Processing batch ${Math.floor(start / batchSize) + 1} (items ${start + 1}..${start + batch.length}) ---`);

    const pending = [];
    for (const item of batch) {
      if (!forceAll && manifest[item.slug] === `/images/products/${item.slug}.jpg`) {
        processed++;
      } else {
        pending.push(item);
      }
    }

    // Run sequentially per pending item with 250ms spacing to prevent Wikimedia 429
    for (const item of pending) {
      const savedPath = await resolveItem(item, usedUrls, usedHashes);
      if (savedPath) {
        manifest[item.slug] = savedPath;
        processed++;
        console.log(`[OK ${processed}/${items.length}] ${item.slug} -> ${savedPath}`);
      } else {
        missing++;
        console.log(`[MISSING] ${item.slug} (${item.title})`);
      }
      fs.writeFileSync(MANIFEST_PATH, JSON.stringify(manifest, null, 2));
    }

    if (start + batchSize < items.length && pending.length > 0) {
      await sleep(600);
    }
  }

  // Final verification pass
  const uniquePaths = new Set();
  const finalHashes = new Set();
  let brokenCount = 0;
  for (const item of items) {
    const p = manifest[item.slug];
    const full = p ? path.join(ROOT, 'server/public', p.slice(1)) : '';
    if (!p || !fs.existsSync(full) || fs.statSync(full).size < 6000) {
      brokenCount++;
    } else {
      uniquePaths.add(p);
      finalHashes.add(crypto.createHash('sha256').update(fs.readFileSync(full)).digest('hex'));
    }
  }

  console.log('\n================ SUMMARY REPORT ================');
  console.log(`Total products: ${items.length}`);
  console.log(`Unique local images saved: ${finalHashes.size}`);
  console.log(`Missing/broken: ${brokenCount}`);
  console.log('================================================');

  if (brokenCount > 0) {
    process.exitCode = 1;
  }
}

main();
