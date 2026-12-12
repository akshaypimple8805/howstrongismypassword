(function (root, factory) {
  var api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (typeof window !== "undefined") {
    window.PwdEngine = api;
  }
  if (root && typeof root === "object") {
    root.PwdEngine = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  // Top 550+ leaked weak passwords, common words, months, and first names (ranked 1..N).
  // Deliberately excludes neutral passphrase words like correct, horse, battery, staple.
  var WEAK_WORDS_STR =
    "123456 password 12345678 qwerty 123456789 12345 1234 111111 1234567 dragon " +
    "123123 baseball abc123 football monkey letmein 696969 shadow master 666666 " +
    "qwertyuiop 123321 mustang 1234567890 michael 654321 superman 1qaz2wsx 7777777 fuckyou " +
    "121212 000000 qazwsx 123qwe killer trustno1 jordan jennifer zxcvbnm asdfgh " +
    "hunter buster soccer harley batman andrew tigger sunshine iloveyou 2000 " +
    "charlie robert thomas hockey ranger daniel starwars klaster 112233 george " +
    "computer michelle jessica pepper 1111 zxcvbn 555555 11111111 131313 freedom " +
    "777777 pass passw0rd admin welcome root toor guest user test " +
    "demo default changeme login access secret system server oracle cisco " +
    "hunter2 cookie chocolate butter cheese coffee pizza angel flower lovely " +
    "happy smile forever always friends family love heart baby sweet " +
    "honey sugar diamond silver golden platinum matrix hacker cyber security " +
    "shield vault crypto bitcoin google apple amazon microsoft windows linux " +
    "ubuntu android iphone samsung facebook instagram twitter youtube netflix spotify " +
    "discord roblox minecraft fortnite pokemon naruto spiderman ironman avengers joker " +
    "phoenix thunder storm knight wizard warrior legend ninja samurai viking " +
    "spartan titan alpha omega delta sigma tiger lion eagle falcon " +
    "wolf bear shark cobra viper panther jaguar cheetah camaro ferrari " +
    "porsche corvette yamaha honda toyota nissan subaru ford chevy dodge " +
    "mercedes audi tesla space rocket galaxy planet cosmos apollo saturn " +
    "jupiter mars venus mercury moon star comet aurora ocean river " +
    "mountain forest desert island valley canyon meadow breeze rain snow " +
    "ice fire flame blaze spark ember ash smoke cloud sky " +
    "horizon sunset sunrise dawn dusk midnight night day light dark " +
    "black white red blue green yellow orange purple pink violet " +
    "indigo crimson emerald amber ruby jade pearl opal onyx gold " +
    "bronze steel iron copper chrome cobalt slate stone rock sand " +
    "dust wind earth water air spirit soul mind dream hope " +
    "faith grace peace truth honor glory victory power force energy " +
    "magic wonder miracle destiny fortune lucky luck chance chaos order " +
    "balance harmony zen karma nova zenith apex peak summit crest " +
    "crown king queen prince duke lord lady bishop rook pawn " +
    "ace jack casino poker vegas royal imperial noble chief boss " +
    "captain major general admiral colonel sergeant marshal sheriff scout archer " +
    "sniper pilot driver rider runner player gamer coder maker builder " +
    "creator artist writer singer dancer actor doctor nurse teacher student " +
    "lawyer judge banker trader broker chef baker farmer gardener worker " +
    "helper friend brother sister mother father mom dad son daughter " +
    "uncle aunt cousin grandma grandpa wife husband bride groom devil " +
    "demon ghost zombie vampire witch goblin troll giant elf dwarf " +
    "fairy mermaid unicorn pegasus griffin kraken hydra sphinx summer winter " +
    "spring autumn holiday rainbow special service company network whatever gingerbread " +
    "ginger banana chicken dolphin elephant turtle penguin panda koala bunny " +
    "puppy kitty kitten doggy buttercup blossom daisy rose lily jasmine " +
    "violet iris orchid lotus cherry strawberry blueberry raspberry pineapple mango " +
    "coconut peanut cashew almond walnut muffin cupcake donut brownie pancake " +
    "waffle caramel vanilla cinnamon nutmeg mocha espresso latte cappuccino whisky " +
    "tequila vodka bourbon brandy champagne tequila beer wine cider soda " +
    "january february march april may june july august september october " +
    "november december jan feb mar apr jun jul aug sep sept oct nov dec " +
    "monday tuesday wednesday thursday friday saturday sunday " +
    "james john william richard joseph charles matthew anthony mark steven " +
    "paul joshua kenneth kevin brian edward ronald timothy jason jeffrey " +
    "ryan jacob gary nicholas eric jonathan stephen larry justin scott " +
    "brandon benjamin samuel gregory frank alex patrick dennis jerry tyler " +
    "aaron jose henry adam douglas nathan peter zachary kyle walter " +
    "harold jeremy ethan carl keith roger gerald christian terry sean " +
    "austin arthur lawrence jesse dylan bryan joe billy bruce albert " +
    "willie gabriel logan alan juan wayne roy ralph randy eugene " +
    "vincent russell elijah louis bobby philip johnny mary patricia linda " +
    "elizabeth barbara susan sarah karen lisa nancy betty margaret sandra " +
    "ashley kimberly emily donna carol amanda melissa deborah stephanie rebecca " +
    "sharon laura cynthia kathleen amy angela shirley anna brenda pamela " +
    "emma nicole helen samantha katherine christine debra rachel carolyn janet " +
    "catherine maria heather diane ruth julie olivia joyce virginia victoria " +
    "kelly lauren christina joan evelyn judith megan andrea cheryl hannah " +
    "jacqueline martha gloria teresa ann sara madison frances kathryn janice " +
    "jean abigail alice julia judy sophia denise doris marilyn danielle " +
    "beverly isabella theresa diana natalie brittany charlotte marie kayla alexis " +
    "lori bailey donald qwerty123 abcdef password1 password123 admin123 welcome1 " +
    "letmein1 iloveyou1 sunshine1 princess1qwerty asdfasdf zxcvzxcv qweasd 1q2w3e4r " +
    "1q2w3e4r5t 1qazxsw2 zaq12wsx a1b2c3d4 qwerty123456 Passw0rd P@ssw0rd P@ssword";

  var WEAK_RANK = Object.create(null);
  (function () {
    var list = WEAK_WORDS_STR.split(" ");
    for (var i = 0; i < list.length; i++) {
      var w = list[i].toLowerCase();
      if (w && !WEAK_RANK[w]) {
        WEAK_RANK[w] = i + 1;
      }
    }
  })();

  // Built-in 400+ curated EFF-style Diceware passphrase words (crisp, memorable, 3-8 chars)
  var DICEWARE_WORDS = (
    "acorn actor adobe adult agent alarm album alert algae alias alien alley " +
    "alloy almond alpha amber ample anchor angel ankle anvil aphid apple " +
    "apron aqua arena argon armor aroma arrow arson asset atlas atom " +
    "attic audio audit aura auto avid awake award axial axis bacon " +
    "badge bagel bagpipe baker banjo barge basil basin basket batch baton " +
    "beach beacon beam bean beard beast beech beefy bench berry bevel " +
    "bezel bicep bike birch bird bison blade blame bland blank blast " +
    "blaze bleak blend bless blimp blind blink bliss blitz block blond " +
    "bloom blown bluff blunt blurb blush board boast boat bobcat bodice " +
    "bogey boiler bolt bonus boost booth boot bossy bough bound boxer " +
    "brace braid brain brake brand brass brave bravo bread break breed " +
    "breeze brick bride brief brisk broad broil broke brook broom broth " +
    "brown brush brute buddy budge buggy build bulb bulge bulk bullet " +
    "bumpy bunch bunny buoy cabin cable cache cactus caddy cadet cagey " +
    "cairn cake calm camel cameo canal candy cane canoe canon canyon " +
    "caper carat cargo carol carry carve casey cask caste catch cater " +
    "caulk cause cedar cello chaff chain chair chalk champ chant chaos " +
    "chard charm chart chase chasm cheap cheat check cheek cheer chess " +
    "chest chick chief child chili chill chime chimp chirp chisel choice " +
    "choir choke chord chore chosen chuck chunk churn cider cigar cinch " +
    "circa citrus civic civil claim clamp clang clank clash clasp class " +
    "clean clear cleat cleft clerk click cliff climb cling clink cloak " +
    "clock clone close cloth cloud clove clown club cluck clump clung " +
    "coach coast cobra cocoa coded coil coin colic colon color comet " +
    "comic comma conch condo conic coral cord cork corn couch cough " +
    "could count coupe court cover covet covey cower coyote cozy craft " +
    "cramp crane crank crash crass crate crave crawl craze crazy creak " +
    "cream credo creek creep creme crepe crept cress crest crew crib " +
    "crick cried crime crisp croak crock croft crone crony crook crop " +
    "cross croup crowd crown crude cruel cruet crumb crump crush crust " +
    "crypt cubic cubit cuff cumin cupid curio curly curry curse curve " +
    "curvy cushy cusp cuter cycle cynic daddy daily dairy daisy dance " +
    "dandy dared dark dart dash data date datum daunt daze deal " +
    "dealt dean death debit debut decal decay decor decoy decry defer " +
    "deity delay delta delve demon denim dense depot depth derby desk " +
    "deter detox deuce devil diary dicey digit dimple diner dingy dingo " +
    "diode dirge dirty disco ditch ditto ditty diver dizzy dodge dodgy " +
    "dogma doing dolly donor donut doily doubt dough dowdy dowel down " +
    "dozen draft drain drake drama drank drape drawl drawn dread dream " +
    "dress dried drier drift drill drink drive droit droll drone drool " +
    "droop dross drove drown druid drum dryer dryly ducky dueling duet " +
    "duke dummy dumpy dunce dune dung dunk dusk dusty dutch duvet " +
    "dwarf dwell dwelt dying eager eagle early earth easel eaten eater " +
    "ebony eclat edict edify eerie egret eight eject elate elbow elder " +
    "elect elegy elfin elide elite elope elude email embed ember emcee " +
    "emery empty enact endow enema enemy enjoy ennui ensue enter entry " +
    "envoy epoch epoxy equal equip erase erect erode error erupt essay " +
    "ester ether ethic ethos etude evade event every evict evoke exact " +
    "exalt excel exert exile exist expel extol extra exult eying fable " +
    "facet faint fairy faith false fancy fanny farce fatal fatty fault " +
    "fauna favor feast feat fecal feign fella felon femur fence feral " +
    "ferry fetal fetch fetid fetus fever fewer fiber fibre ficus field " +
    "fiend fiery fifth fifty fight filer filet filly filmy filth final " +
    "finch finer first fishy fixer fizzy fjord flack flail flair flake " +
    "flaky flame flank flare flash flask fleck fleet flesh flick flier " +
    "fling flint flirt float flock flood floor flora floss flour flout " +
    "flown fluff fluid fluke flume flung flunk flush flute flyer foist " +
    "folio folly foray force forge forgo forte forth forty forum found " +
    "foyer frail frame frank fraud freak freed freer fresh friar fried " +
    "frill frisk fritz frock frond front frost froth frown froze fruit " +
    "fudge fugue fully fungi funky funny furor furry fussy fuzzy gaffe " +
    "gaily gamer gamma gamut gassy gaudy gauge gaunt gauze gavel gawky " +
    "gayer gayly gazer gecko geeky geese genie genre ghost ghoul giant " +
    "giddy gipsy girly girth given giver glade gland glare glass glaze " +
    "gleam glean glide glint gloat globe gloom glory gloss glove glow " +
    "glyph gnash gnome godly going golem golly gonad goner goody gooey " +
    "goofy goose gorge gouge gourd grace grade graft grail grain grand " +
    "grant grape graph grasp grass grate grave gravy graze great greed " +
    "green greet grief grill grime grimy grind gripe groan groin groom " +
    "grope gross group grout grove growl grown gruel gruff grunt guard " +
    "guava guess guest guide guild guile guilt guise gulch gully gumbo " +
    "gummy guppy gusto gusty gypsy habit hairy halve handy happy hardy " +
    "harem harpy harry harsh haste hasty hatch hater haunt haute haven " +
    "havoc hazel heady heard heart heath heave heavy hedge hefty heist " +
    "helix hello hence heron hilly hinge hippo hippy hitch hoard hobby " +
    "hoist holly homer honey honor horde horny horse hotel hotly hound " +
    "house hovel hover howdy human humid humor humph humus hunch hunky " +
    "hurry husky hussy hutch hydro hyena hymen hyper icily icing ideal " +
    "idiom idiot idler idyll igloo iliad image imbue impel imply inane " +
    "inbox incur index inept inert infer ingot inlay inlet inner input " +
    "inter intro ionic irate irony islet issue itchy ivory jaunt jazzy " +
    "jelly jerky jetty jewel jiffy joint joist joker jolly joust judge " +
    "juice juicy jumbo jumpy junta junto juror kappa karma kayak kebab " +
    "khaki kinky kiosk kitty knack knave knead kneed kneel knelt knife " +
    "knock knoll known koala krill label labor laden ladle lager lance " +
    "lanky lapel lapse large larva lasso latch later lathe latte laugh " +
    "layer leach leafy leaky leant leapt learn lease leash least leave " +
    "ledge leech leery lefty legal leggy lemon lemur leper level lever " +
    "libel liege light liken lilac limbo limit linen liner lingo lipid " +
    "lithe liver livid llama loamy loath lobby local locus lodge lofty " +
    "logic login loopy loose lorry loser louse lousy lover lower lowly " +
    "loyal lucid lucky lumen lumpy lunar lunch lunge lupus lurch lurid " +
    "lusty lying lymph lynch lyric macaw macho macro madam madly mafia " +
    "magic magma maize major maker mambo mamma mammy manga mange mango " +
    "mangy mania manic manly manor maple march marry marsh mason masse " +
    "match matey mauve maxim maybe mayor mealy meant meaty mecca medal " +
    "media medic melee melon mercy merge merit merry metal meter metro " +
    "micro midge midst might milky mimic mince miner minim minor minty " +
    "minus mirth miser missy mocha modal model modem mogul moist molar " +
    "moldy money month moody moose moral moron morph mossy motel motif " +
    "motor motto moult mound mount mourn mouse mouth mover movie mower " +
    "mucky mucus muddy mulch mummy munch mural murky mushy music musky " +
    "musty myrrh nadir naive nanny nasal nasty natal naval navel needy " +
    "neigh nerdy nerve never newer newly nicer niche niece night ninja " +
    "ninny ninth noble nobly noise noisy nomad noose north nosey notch " +
    "novel nudge nurse nutty nylon nymph oaken obese occur ocean octal " +
    "octet odder oddly offal offer often olden older olive ombre omega " +
    "onion onset opera opine opium optic orbit order organ other otter " +
    "ought ounce outdo outer outgo ovary ovate overt ovine ovoid owing " +
    "owner oxide ozone paddy pagan paint paler palsy panel panic pansy " +
    "papal paper parer parka parry parse party pasta paste pasty patch " +
    "patio patsy patty pause payee payer peace peach pearl pecan pedal " +
    "penal pence penne penny perch peril perky pesky pesto petal petty " +
    "phase phone phony photo piano picky piece piety piggy pilot pinch " +
    "piney pinky pinto piper pique pitch pithy pivot pixel pixie pizza " +
    "place plaid plain plait plane plank plant plate plaza plead pleat " +
    "plied plier pluck plumb plume plump plunk plush poesy point poise " +
    "poker polar polka polyp pooch poppy porch poser posit posse pouch " +
    "pound pouty power prank prawn preen press price prick pride pried " +
    "prime primo print prior prism privy prize probe prone prong proof " +
    "prose proud prove prowl proxy prude prune psalm pubic pudgy puffy " +
    "pulpy pulse punch pupal pupil puppy puree purer purge purse pushy " +
    "putty pygmy quack quail quake qualm quark quart quash quasi queen " +
    "queer quell query quest queue quick quiet quill quilt quirk quite " +
    "quota quote quoth rabbi rabid racer radar radii radio rainy raise " +
    "rajah rally ralph ramen ranch randy range rapid rarer raspy ratio " +
    "ratty raven rayon razor reach react ready realm rearm rebar rebel " +
    "rebus rebut recap recur recut reedy refer refit regal rehab reign " +
    "relax relay relic remit renal renew repay repel reply rerun reset " +
    "resin retch retro retry reuse revel revue rhino rhyme rider ridge " +
    "rifle right rigid rigor rinse ripen riper risen riser risky rival " +
    "river rivet roach roast robin robot rocky rodeo roger rogue roomy " +
    "roost rotor rouge rough round rouse route rover rowdy rower royal " +
    "ruddy ruder rugby ruler rumba rumor rupee rural rusty sadly safer " +
    "saint salad sally salon salsa salty salve salvo sandy saner sappy " +
    "sassy satin satyr sauce saucy sauna saute savor savory savvy scald " +
    "scale scalp scaly scamp scant scare scarf scary scene scent scion " +
    "scoff scold scone scoop scope score scorn scour scout scowl scram " +
    "scrap scree screw scrub scrum scuba sedan seedy segue seize semen " +
    "sense sepia serif serum serve setup seven sever sewer shack shade " +
    "shady shaft shake shaky shale shall shalt shame shank shape shard " +
    "share shark sharp shave shawl shear sheen sheep sheer sheet sheik " +
    "shelf shell shied shift shine shiny shire shirk shirt shoal shock " +
    "shone shook shoot shore shorn short shout shove shown showy shrew " +
    "shrub shrug shuck shunt shush shyly siege sieve sight sigma silky " +
    "silly since sinew singe siren sissy sixth sixty skate skier skiff " +
    "skill skimp skirt skulk skull skunk slack slain slang slant slash " +
    "slate slave sleek sleep sleet slept slice slick slide slime slimy " +
    "sling slink sloop slope slosh sloth slump slung slunk slurp slush " +
    "slyly smack small smart smash smear smell smelt smile smirk smite " +
    "smith smock smoke smoky smote snack snail snake snaky snare snarl " +
    "sneak sneer snide sniff snipe snoop snore snort snout snowy snuck " +
    "snuff soapy sober soggy solar solid solve sonar sonic sooth sooty " +
    "sorry sound south sower space spade spank spare spark spasm spawn " +
    "speak spear speck speed spell spend spent sperm spice spicy spied " +
    "spiel spike spiky spill spilt spine spiny spire spite splat split " +
    "spoil spoke spoof spook spool spoon spore sport spout spray spree " +
    "sprig spunk spurn spurt squad squat squib stack staff stage staid " +
    "stain stair stake stale stalk stall stamp stand stank stare stark " +
    "start stash state stave stead steak steal steam steed steel steep " +
    "steer stein stern stick stiff still stilt sting stink stint stock " +
    "stoic stoke stole stomp stone stony stood stool stoop store stork " +
    "storm story stout stove strap straw stray strip strut stuck study " +
    "stuff stump stung stunk stunt style suave sugar suing suite sulky " +
    "sully sumac sunny super surer surge surly sushi swami swamp swarm " +
    "swash swath swear sweat sweep sweet swell swept swift swill swine " +
    "swing swirl swish swoon swoop sword swore sworn swung synod syrup " +
    "tabby table taboo tacit tacky taffy taint taken taker tally talon " +
    "tamer tango tangy taper tapir tardy tarot taste tasty tatty taunt " +
    "tawny teach teary tease teddy teeth tempo tenet tenor tense tenth " +
    "tepee tepid terra terse testy thank theft their theme there these " +
    "theta thick thief thigh thing think third thong thorn those three " +
    "threw throb throw thrum thumb thump thyme tiara tibia tidal tiger " +
    "tight tilde timer timid tipsy titan tithe title toast today toddy " +
    "token tonal tonga tonic tooth topaz topic torch torso torus total " +
    "totem touch tough towel tower toxic toxin trace track tract trade " +
    "trail train trait tramp trash trawl tread treat trend triad trial " +
    "tribe trice trick tried tripe trite troll troop trope trout trove " +
    "truce truck truer truly trump trunk truss trust truth tryst tubal " +
    "tuber tulip tulle tumor tunic turbo tutor twang tweak tweed tweet " +
    "twice twine twirl twist twixt tying udder ulcer ultra umbra uncle " +
    "uncut under undid undue unfed unfit unify union unite unity unlit " +
    "unmet unset untie until unwed unzip upper upset urban urine usage " +
    "usher using usual usurp utile utter vague valet valid valor value " +
    "valve vapid vapor vault vaunt vegan venom venue verge verse verso " +
    "verve vicar video vigil vigor villa vinyl viola viper viral virus " +
    "visit visor vista vital vivid vixen vocal vodka vogue voice voila " +
    "vomit voter vouch vowel vying wacky wafer wager wagon waist waive " +
    "waltz warty waste watch water waver waxen weary weave wedge weedy " +
    "weigh weird welch welsh wench whack whale wharf wheat wheel whelp " +
    "where which whiff while whine whiny whirl whisk white whole whoop " +
    "whose widen wider widow width wield wight willy wimpy wince winch " +
    "windy wiser wispy witch witty woken woman women woody wooer wooly " +
    "woozy wordy world worry worse worst worth would wound woven wrack " +
    "wrath wreak wreck wrest wring wrist write wrong wrote wrung wryly " +
    "yacht yearn yeast yield young youth zebra zesty zonal"
  ).split(" ");

  var LEET_MAP = {
    "@": ["a"],
    "4": ["a"],
    "8": ["b"],
    "3": ["e"],
    "6": ["g"],
    "1": ["i", "l"],
    "!": ["i"],
    "0": ["o"],
    "5": ["s"],
    "$": ["s"],
    "7": ["t"],
    "2": ["z"]
  };

  // Spatial keyboard adjacency map (QWERTY + shifted + numpad)
  var KEYBOARD_ROWS = [
    ["1!", "2@", "3#", "4$", "5%", "6^", "7&", "8*", "9(", "0)", "-_", "=+"],
    ["qQ", "wW", "eE", "rR", "tT", "yY", "uU", "iI", "oO", "pP", "[{", "]}", "\\|"],
    ["aA", "sS", "dD", "fF", "gG", "hH", "jJ", "kK", "lL", ";:", "'\""],
    ["zZ", "xX", "cC", "vV", "bB", "nN", "mM", ",<", ".>", "/?"]
  ];
  var NUMPAD_ROWS = [
    ["7", "8", "9"],
    ["4", "5", "6"],
    ["1", "2", "3"],
    ["0", "."]
  ];

  var QWERTY_POS = Object.create(null);
  var NUMPAD_POS = Object.create(null);
  (function () {
    var r, c, pair, k;
    for (r = 0; r < KEYBOARD_ROWS.length; r++) {
      for (c = 0; c < KEYBOARD_ROWS[r].length; c++) {
        pair = KEYBOARD_ROWS[r][c];
        for (k = 0; k < pair.length; k++) {
          QWERTY_POS[pair[k]] = { r: r, c: c + r * 0.5, s: k === 1 };
        }
      }
    }
    for (r = 0; r < NUMPAD_ROWS.length; r++) {
      for (c = 0; c < NUMPAD_ROWS[r].length; c++) {
        NUMPAD_POS[NUMPAD_ROWS[r][c]] = { r: r, c: c, s: false };
      }
    }
  })();

  function isAdjacent(posMap, a, b) {
    var pa = posMap[a];
    var pb = posMap[b];
    if (!pa || !pb) return false;
    var dr = Math.abs(pa.r - pb.r);
    var dc = Math.abs(pa.c - pb.c);
    if (dr === 0 && dc === 0) return true;
    return dr <= 1 && dc <= 1.5;
  }

  function unleetCandidates(token) {
    var out = [""];
    var subCount = 0;
    for (var i = 0; i < token.length; i++) {
      var ch = token[i];
      var lower = ch.toLowerCase();
      var mapped = LEET_MAP[ch] || LEET_MAP[lower];
      if (mapped) {
        subCount++;
        var next = [];
        for (var j = 0; j < out.length; j++) {
          for (var m = 0; m < mapped.length; m++) {
            next.push(out[j] + mapped[m]);
          }
          if (out.length * (mapped.length + 1) <= 16) {
            next.push(out[j] + lower);
          }
        }
        out = next.slice(0, 16);
      } else {
        for (var k = 0; k < out.length; k++) {
          out[k] += lower;
        }
      }
    }
    return { candidates: out, subCount: subCount };
  }

  function countUpperVariations(str) {
    var upper = 0;
    var lower = 0;
    for (var i = 0; i < str.length; i++) {
      var c = str[i];
      if (c >= "A" && c <= "Z") upper++;
      else if (c >= "a" && c <= "z") lower++;
    }
    if (upper === 0) return 1;
    if (lower === 0) return 2;
    if (upper === 1 && str[0] >= "A" && str[0] <= "Z") return 2;
    return Math.min(64, Math.pow(2, Math.min(upper, lower)));
  }

  function reverseStr(s) {
    var out = "";
    for (var i = s.length - 1; i >= 0; i--) out += s[i];
    return out;
  }

  function isPronounceableWord(s) {
    if (s.length < 4 || s.length > 14) return false;
    if (!/^[a-z]+$/.test(s)) return false;
    if (!/[aeiouy]/.test(s)) return false;
    if (/[bcdfghjklmnpqrstvwxz]{5,}/.test(s)) return false;
    return true;
  }

  function findDictionaryMatches(pw) {
    var matches = [];
    var n = pw.length;
    var maxLen = Math.min(n, 24);
    for (var i = 0; i < n; i++) {
      for (var len = 3; len <= maxLen && i + len <= n; len++) {
        var sub = pw.slice(i, i + len);
        var lower = sub.toLowerCase();
        var upperVar = countUpperVariations(sub);

        if (WEAK_RANK[lower]) {
          matches.push({
            pattern: "dictionary",
            i: i,
            j: i + len - 1,
            token: sub,
            matchedWord: lower,
            l33t: false,
            reversed: false,
            guesses: Math.max(2, WEAK_RANK[lower] * upperVar)
          });
        }

        var rev = reverseStr(lower);
        if (rev !== lower && WEAK_RANK[rev]) {
          matches.push({
            pattern: "dictionary",
            i: i,
            j: i + len - 1,
            token: sub,
            matchedWord: rev,
            l33t: false,
            reversed: true,
            guesses: Math.max(4, WEAK_RANK[rev] * upperVar * 2)
          });
        }

        var unleet = unleetCandidates(sub);
        if (unleet.subCount > 0) {
          for (var c = 0; c < unleet.candidates.length; c++) {
            var cand = unleet.candidates[c];
            if (cand !== lower && WEAK_RANK[cand]) {
              var leetVar = Math.max(2, Math.pow(2, unleet.subCount));
              matches.push({
                pattern: "dictionary",
                i: i,
                j: i + len - 1,
                token: sub,
                matchedWord: cand,
                l33t: true,
                reversed: false,
                guesses: Math.max(4, WEAK_RANK[cand] * upperVar * leetVar)
              });
              break;
            }
          }
        }

        // General English passphrase word fallback (e.g. correct, horse, battery, staple)
        if (!WEAK_RANK[lower] && isPronounceableWord(lower)) {
          matches.push({
            pattern: "word",
            i: i,
            j: i + len - 1,
            token: sub,
            matchedWord: lower,
            l33t: false,
            reversed: false,
            guesses: 7776 * (upperVar > 1 ? 2 : 1)
          });
        }
      }
    }
    return matches;
  }

  function findSpatialWalksInMap(pw, posMap, name) {
    var matches = [];
    var n = pw.length;
    var i = 0;
    while (i < n - 2) {
      if (!posMap[pw[i]]) {
        i++;
        continue;
      }
      var j = i + 1;
      var turns = 0;
      var shifted = posMap[pw[i]].s ? 1 : 0;
      var prevDir = null;
      var distinct = Object.create(null);
      distinct[pw[i].toLowerCase()] = true;

      while (j < n && posMap[pw[j]] && isAdjacent(posMap, pw[j - 1], pw[j])) {
        var pa = posMap[pw[j - 1]];
        var pb = posMap[pw[j]];
        var dir = (pb.r - pa.r) + "," + (pb.c - pa.c);
        if (dir !== "0,0") {
          if (prevDir !== null && dir !== prevDir) turns++;
          prevDir = dir;
        }
        if (pb.s) shifted++;
        distinct[pw[j].toLowerCase()] = true;
        j++;
      }

      var len = j - i;
      if (len >= 4 && Object.keys(distinct).length >= 3) {
        var base = name === "numpad" ? 12 : 48;
        var guesses = base * Math.pow(2.4, Math.max(0, turns)) * Math.max(1, len - 2) * (shifted > 0 ? 2 : 1);
        matches.push({
          pattern: "keyboard",
          layout: name,
          i: i,
          j: j - 1,
          token: pw.slice(i, j),
          turns: turns,
          shifted: shifted,
          guesses: Math.round(guesses)
        });
        i = j;
      } else {
        i++;
      }
    }
    return matches;
  }

  function findSpatialMatches(pw) {
    return findSpatialWalksInMap(pw, QWERTY_POS, "qwerty").concat(
      findSpatialWalksInMap(pw, NUMPAD_POS, "numpad")
    );
  }

  function findSequenceMatches(pw) {
    var matches = [];
    var n = pw.length;
    var i = 0;
    while (i < n - 2) {
      var delta = pw.charCodeAt(i + 1) - pw.charCodeAt(i);
      if (Math.abs(delta) === 1 && /^[A-Za-z0-9]{2}$/.test(pw.slice(i, i + 2))) {
        var j = i + 2;
        while (
          j < n &&
          pw.charCodeAt(j) - pw.charCodeAt(j - 1) === delta &&
          /[A-Za-z0-9]/.test(pw[j])
        ) {
          j++;
        }
        var len = j - i;
        if (len >= 3) {
          var sub = pw.slice(i, j);
          var isDigit = /^\d+$/.test(sub);
          var base = isDigit ? 20 : 52;
          matches.push({
            pattern: "sequence",
            i: i,
            j: j - 1,
            token: sub,
            ascending: delta > 0,
            guesses: base * len
          });
          i = j;
          continue;
        }
      }
      i++;
    }
    return matches;
  }

  function findRepeatMatches(pw) {
    var matches = [];
    var n = pw.length;
    var i = 0;
    while (i < n) {
      var rest = pw.slice(i);
      var m = /^(.+?)\1+/.exec(rest);
      if (m && m[0].length >= 3) {
        var full = m[0];
        var unit = m[1];
        var repeats = Math.round(full.length / unit.length);
        var unitPool = unit.length === 1 ? (/\d/.test(unit) ? 10 : /[a-z]/i.test(unit) ? 26 : 33) : Math.pow(20, Math.min(unit.length, 4));
        matches.push({
          pattern: "repeat",
          i: i,
          j: i + full.length - 1,
          token: full,
          unit: unit,
          repeats: repeats,
          guesses: Math.max(10, unitPool * repeats)
        });
        i += full.length;
      } else {
        i++;
      }
    }
    return matches;
  }

  function findDateAndYearMatches(pw) {
    var matches = [];
    var reYear = /(?:19[5-9]\d|20[0-3]\d)/g;
    var m;
    while ((m = reYear.exec(pw)) !== null) {
      matches.push({
        pattern: "date",
        subtype: "year",
        i: m.index,
        j: m.index + m[0].length - 1,
        token: m[0],
        guesses: 90
      });
    }

    // MMDDYY / DDMMYY / MM-DD-YYYY / YYYY-MM-DD / MMDDYYYY
    var reDate = /(?:(?:0?[1-9]|1[0-2])[-/.]?(?:0?[1-9]|[12]\d|3[01])[-/.]?(?:19[5-9]\d|20[0-3]\d|\d{2})|(?:19[5-9]\d|20[0-3]\d)[-/.]?(?:0?[1-9]|1[0-2])[-/.]?(?:0?[1-9]|[12]\d|3[01]))/g;
    while ((m = reDate.exec(pw)) !== null) {
      if (m[0].length >= 6) {
        matches.push({
          pattern: "date",
          subtype: "full_date",
          i: m.index,
          j: m.index + m[0].length - 1,
          token: m[0],
          guesses: m[0].length >= 8 ? 31390 : 12775
        });
      }
    }
    return matches;
  }

  function bruteforceGuesses(segment) {
    var hasLower = /[a-z]/.test(segment);
    var hasUpper = /[A-Z]/.test(segment);
    var hasDigit = /\d/.test(segment);
    var hasSymbol = /[^A-Za-z0-9\s]/.test(segment);
    var hasSpace = /\s/.test(segment);
    var hasUnicode = /[^\x00-\x7f]/.test(segment);

    // Common single passphrase separator cost
    if (segment.length === 1 && /[-_. ]/.test(segment)) {
      return 6;
    }

    var card = 0;
    if (hasLower) card += 26;
    if (hasUpper) card += 26;
    if (hasDigit) card += 10;
    if (hasSymbol) card += 33;
    if (hasSpace) card += 1;
    if (hasUnicode) card += 96;
    if (card === 0) card = 26;
    return Math.max(card, Math.pow(card, segment.length));
  }

  function factorialCapped(n) {
    var f = 1;
    var lim = Math.min(n, 5);
    for (var i = 2; i <= lim; i++) f *= i;
    return f;
  }

  function optimizeMatchPath(pw, allMatches) {
    var n = pw.length;
    if (n === 0) return { guesses: 1, sequence: [] };

    var byEnd = new Array(n);
    var i;
    for (i = 0; i < n; i++) byEnd[i] = [];
    for (i = 0; i < allMatches.length; i++) {
      var m = allMatches[i];
      if (m.j >= 0 && m.j < n) byEnd[m.j].push(m);
    }

    var bestGuesses = new Array(n);
    var bestMatch = new Array(n);

    for (i = 0; i < n; i++) {
      bestGuesses[i] = Infinity;
      bestMatch[i] = null;

      // 1) Try ending with any recognized pattern match
      var list = byEnd[i];
      for (var k = 0; k < list.length; k++) {
        var cand = list[k];
        var prev = cand.i > 0 ? bestGuesses[cand.i - 1] : 1;
        var g = prev * Math.max(1, cand.guesses);
        if (g < bestGuesses[i]) {
          bestGuesses[i] = g;
          bestMatch[i] = cand;
        }
      }

      // 2) Try extending or starting a bruteforce slice from s..i
      for (var s = 0; s <= i; s++) {
        var seg = pw.slice(s, i + 1);
        var prevB = s > 0 ? bestGuesses[s - 1] : 1;
        var bg = prevB * bruteforceGuesses(seg);
        if (bg < bestGuesses[i]) {
          bestGuesses[i] = bg;
          bestMatch[i] = {
            pattern: "bruteforce",
            i: s,
            j: i,
            token: seg,
            guesses: bruteforceGuesses(seg)
          };
        }
      }
    }

    var sequence = [];
    var idx = n - 1;
    while (idx >= 0 && bestMatch[idx]) {
      sequence.unshift(bestMatch[idx]);
      idx = bestMatch[idx].i - 1;
    }

    var totalGuesses = bestGuesses[n - 1] * factorialCapped(sequence.length);
    return {
      guesses: Math.max(1, totalGuesses),
      sequence: sequence
    };
  }

  function formatDuration(seconds) {
    if (!isFinite(seconds) || seconds > 3.15576e12) return "Centuries";
    if (seconds < 1) return "< 1s";
    if (seconds < 60) return Math.round(seconds) + "s";
    var mins = seconds / 60;
    if (mins < 60) return Math.round(mins) + (Math.round(mins) === 1 ? " min" : " mins");
    var hrs = mins / 60;
    if (hrs < 24) return Math.round(hrs) + (Math.round(hrs) === 1 ? " hour" : " hours");
    var days = hrs / 24;
    if (days < 30.5) return Math.round(days) + (Math.round(days) === 1 ? " day" : " days");
    var months = days / 30.4375;
    if (months < 12) return Math.round(months) + (Math.round(months) === 1 ? " month" : " months");
    var years = days / 365.25;
    if (years < 100) return Math.round(years) + (Math.round(years) === 1 ? " year" : " years");
    return "Centuries";
  }

  var TIERS = [
    { id: "rtx5090", label: "1 GPU (RTX 5090)", mult: 1 },
    { id: "cluster100", label: "100 GPUs (Cluster)", mult: 100 },
    { id: "botnet10k", label: "10k GPUs (Cloud)", mult: 10000 },
    { id: "nation", label: "Nation-State (100k+)", mult: 100000 }
  ];

  var ALGORITHMS = [
    { id: "md5_sha1", label: "MD5 / SHA-1 (Fast Unsalted)", baseRate: 5e10, scaleWithGpu: true },
    { id: "sha512", label: "SHA-512 (Crypt / Fast)", baseRate: 3e9, scaleWithGpu: true },
    { id: "pbkdf2", label: "PBKDF2-SHA256 (600k)", baseRate: 1.5e6, scaleWithGpu: true },
    { id: "bcrypt", label: "bcrypt (Cost 10)", baseRate: 2.5e5, scaleWithGpu: true },
    { id: "scrypt", label: "scrypt (N=16384)", baseRate: 4e4, scaleWithGpu: true },
    { id: "argon2id", label: "Argon2id (t=3, 64MB)", baseRate: 2e3, scaleWithGpu: true },
    { id: "online", label: "Online (100 req/hr)", baseRate: 100 / 3600, scaleWithGpu: false }
  ];

  function buildCrackMatrix(guesses) {
    var avgGuesses = Math.max(1, guesses * 0.5);
    return ALGORITHMS.map(function (alg) {
      var cells = TIERS.map(function (tier) {
        var rate = alg.scaleWithGpu ? alg.baseRate * tier.mult : alg.baseRate;
        var secs = avgGuesses / rate;
        return {
          tierId: tier.id,
          tierLabel: tier.label,
          ratePerSec: rate,
          seconds: secs,
          display: formatDuration(secs)
        };
      });
      return {
        id: alg.id,
        label: alg.label,
        cells: cells
      };
    });
  }

  function calculateArgon2id(guesses, t, m, p) {
    var iter = Math.max(1, Math.min(20, Number(t) || 3));
    var memMb = Math.max(8, Math.min(4096, Number(m) || 64));
    var lanes = Math.max(1, Math.min(16, Number(p) || 1));
    // RTX 5090 (32 GB VRAM) baseline: ~2000 guesses/sec at t=3, m=64MB, p=1
    var memFactor = 64 / memMb;
    var timeFactor = 3 / iter;
    var laneFactor = 1 / Math.sqrt(lanes);
    var rate1Gpu = Math.max(0.5, 2000 * memFactor * timeFactor * laneFactor);
    var avgGuesses = Math.max(1, guesses * 0.5);
    var tiers = TIERS.map(function (tier) {
      var r = rate1Gpu * tier.mult;
      var secs = avgGuesses / r;
      return {
        tierId: tier.id,
        tierLabel: tier.label,
        ratePerSec: Math.round(r * 100) / 100,
        seconds: secs,
        display: formatDuration(secs)
      };
    });
    return {
      params: { t: iter, m: memMb, p: lanes },
      rate1Gpu: Math.round(rate1Gpu * 100) / 100,
      maxParallelPerGpu: Math.max(1, Math.floor(32768 / memMb)),
      tiers: tiers
    };
  }

  function evaluateNist(pw, sequence, hasWeakPattern) {
    var len = pw.length;
    var hasControl = /[\x00-\x1f\x7f]/.test(pw);
    var hasUnicode = /[^\x00-\x7f]/.test(pw);
    var minLenPass = len >= 8;
    var recLenPass = len >= 15;
    var supportLongUnicode = len > 0 && !hasControl;
    var noWeakPass = len >= 8 && !hasWeakPattern;

    var checks = [
      {
        id: "min_length",
        label: "Minimum 8 characters (NIST 800-63B)",
        pass: minLenPass,
        detail: minLenPass ? len + " characters meets the 8-character floor." : "Too short (" + len + "/8 characters minimum)."
      },
      {
        id: "recommended_length",
        label: "15+ characters recommended for strong memorized secrets",
        pass: recLenPass,
        detail: recLenPass ? "Exceeds the 15-character passphrase target." : "Add " + (15 - len) + " more characters for higher resilience."
      },
      {
        id: "long_unicode",
        label: "Supports 64+ length & full ASCII/Unicode",
        pass: supportLongUnicode,
        detail: hasUnicode ? "Unicode characters detected and scored accurately." : (len >= 64 ? "64+ character length supported without truncation." : "Full ASCII and Unicode character sets supported.")
      },
      {
        id: "no_common_pattern",
        label: "Rejects common, leaked, or predictable patterns",
        pass: noWeakPass,
        detail: noWeakPass ? "No top leaked password or simple keyboard pattern detected." : "Contains a common leaked word, keyboard walk, or predictable pattern."
      }
    ];

    return {
      compliant: minLenPass && supportLongUnicode && noWeakPass,
      recommended: minLenPass && recLenPass && supportLongUnicode && noWeakPass,
      checks: checks
    };
  }

  function analyze(password) {
    var pw = typeof password === "string" ? password : "";
    var len = pw.length;

    var lowerCount = (pw.match(/[a-z]/g) || []).length;
    var upperCount = (pw.match(/[A-Z]/g) || []).length;
    var digitCount = (pw.match(/\d/g) || []).length;
    var symbolCount = (pw.match(/[^A-Za-z0-9\s]/g) || []).length;
    var spaceCount = (pw.match(/\s/g) || []).length;
    var unicodeCount = (pw.match(/[^\x00-\x7f]/g) || []).length;

    var poolSize = 0;
    if (lowerCount) poolSize += 26;
    if (upperCount) poolSize += 26;
    if (digitCount) poolSize += 10;
    if (symbolCount) poolSize += 33;
    if (spaceCount) poolSize += 1;
    if (unicodeCount) poolSize += 96;

    var theoreticalEntropy = len > 0 && poolSize > 0 ? Math.round(len * Math.log2(poolSize) * 10) / 10 : 0;

    if (len === 0) {
      return {
        length: 0,
        score: 0,
        verdict: "Empty",
        guesses: 0,
        poolSize: 0,
        theoreticalEntropy: 0,
        effectiveEntropy: 0,
        charBreakdown: { lower: 0, upper: 0, digits: 0, symbols: 0, spaces: 0, unicode: 0 },
        patterns: [],
        sequence: [],
        warnings: [],
        suggestions: ["Enter a password or passphrase to measure real attack resistance locally."],
        crackTimeDisplay: "< 1s",
        crackTimes: { onlineThrottled: "< 1s", offlineSlow: "< 1s", offlineFast: "< 1s" },
        matrix: buildCrackMatrix(1),
        nist: evaluateNist("", [], true)
      };
    }

    var dictMatches = findDictionaryMatches(pw);
    var spatialMatches = findSpatialMatches(pw);
    var seqMatches = findSequenceMatches(pw);
    var repMatches = findRepeatMatches(pw);
    var dateMatches = findDateAndYearMatches(pw);
    var allMatches = dictMatches.concat(spatialMatches, seqMatches, repMatches, dateMatches);

    var dp = optimizeMatchPath(pw, allMatches);
    var guesses = dp.guesses;
    var effectiveEntropy = Math.round(Math.max(0, Math.log2(Math.max(1, guesses))) * 10) / 10;

    // Score 0..4 calibrated to 2026 GPU attacker scale
    var score = 0;
    if (guesses >= 1e14) score = 4;
    else if (guesses >= 1e10) score = 3;
    else if (guesses >= 1e7) score = 2;
    else if (guesses >= 1e4) score = 1;
    else score = 0;

    var verdicts = ["Very Weak", "Weak", "Fair", "Strong", "Very Strong"];
    var verdict = verdicts[score];

    // Collect detected pattern types (include overlapping keyboard/date recognizers for clear user diagnostics)
    var patternSet = Object.create(null);
    var hasDict = false;
    var hasLeet = false;
    var hasReversed = false;
    var hasKeyboard = false;
    var hasSequence = false;
    var hasRepeat = false;
    var hasDate = false;

    dp.sequence.forEach(function (m) {
      if (m.pattern === "dictionary") {
        hasDict = true;
        patternSet["dictionary"] = true;
        if (m.l33t) { hasLeet = true; patternSet["l33t"] = true; }
        if (m.reversed) { hasReversed = true; patternSet["reversed"] = true; }
      } else if (m.pattern === "word") {
        patternSet["passphrase-word"] = true;
      } else if (m.pattern === "keyboard") {
        hasKeyboard = true;
        patternSet["keyboard"] = true;
      } else if (m.pattern === "sequence") {
        hasSequence = true;
        patternSet["sequence"] = true;
      } else if (m.pattern === "repeat") {
        hasRepeat = true;
        patternSet["repeat"] = true;
      } else if (m.pattern === "date") {
        hasDate = true;
        patternSet["date"] = true;
      }
    });

    // Also surface strong overlapping spatial/date recognizers covering >=4 chars
    spatialMatches.forEach(function (m) {
      if (m.token.length >= 4) {
        hasKeyboard = true;
        patternSet["keyboard"] = true;
      }
    });
    dateMatches.forEach(function (m) {
      hasDate = true;
      patternSet["date"] = true;
    });

    var warnings = [];
    var suggestions = [];
    if (hasDict && hasLeet) {
      warnings.push("Uses a commonly leaked word disguised with predictable l33t substitutions (@ for a, 0 for o, 3 for e, $ for s, 1 for i/l).");
    } else if (hasDict && hasReversed) {
      warnings.push("Contains a reversed common password or dictionary word that automated crackers test automatically.");
    } else if (hasDict) {
      warnings.push("Contains a top leaked password, common name, or predictable dictionary word.");
    }
    if (hasKeyboard) {
      warnings.push("Includes a spatial QWERTY or numpad keyboard walk pattern that cracking tools enumerate early.");
    }
    if (hasDate) {
      warnings.push("Includes a predictable calendar year or date pattern (1950 to 2035), reducing effective search space.");
    }
    if (hasSequence) {
      warnings.push("Contains a sequential character run (such as 1234 or abcd).");
    }
    if (hasRepeat) {
      warnings.push("Contains repeated characters or duplicated segments that add very little real entropy.");
    }

    if (score <= 2) {
      if (len < 12) suggestions.push("Increase length to 15+ characters or 4+ unrelated random words.");
      if (hasDict || hasKeyboard) suggestions.push("Replace predictable words and keyboard rows with randomly generated words or symbols.");
      if (hasDate || hasSequence) suggestions.push("Remove years, dates, and sequential numbers at the end.");
    } else if (score === 3) {
      suggestions.push("Good resistance; adding one extra random word or symbol pushes crack time into centuries across all GPU tiers.");
    }

    var hasWeakPattern = score <= 1 || hasDict || hasKeyboard || hasSequence || hasRepeat;
    var matrix = buildCrackMatrix(guesses);
    var slowRate = 1e4;
    var fastRate = 5e10;
    var onlineRate = 100 / 3600;
    var avgG = Math.max(1, guesses * 0.5);

    var crackTimes = {
      onlineThrottled: formatDuration(avgG / onlineRate),
      offlineSlow: formatDuration(avgG / slowRate),
      offlineFast: formatDuration(avgG / fastRate)
    };

    return {
      length: len,
      score: score,
      verdict: verdict,
      guesses: Math.round(guesses),
      poolSize: poolSize,
      theoreticalEntropy: theoreticalEntropy,
      effectiveEntropy: effectiveEntropy,
      charBreakdown: {
        lower: lowerCount,
        upper: upperCount,
        digits: digitCount,
        symbols: symbolCount,
        spaces: spaceCount,
        unicode: unicodeCount
      },
      patterns: Object.keys(patternSet),
      sequence: dp.sequence,
      warnings: warnings,
      suggestions: suggestions,
      crackTimeDisplay: crackTimes.offlineSlow,
      crackTimes: crackTimes,
      matrix: matrix,
      nist: evaluateNist(pw, dp.sequence, hasWeakPattern)
    };
  }

  // Cryptographic random helpers via crypto.getRandomValues() with rejection sampling
  function getCryptoObj() {
    if (typeof crypto !== "undefined" && crypto.getRandomValues) return crypto;
    if (typeof globalThis !== "undefined" && globalThis.crypto && globalThis.crypto.getRandomValues) return globalThis.crypto;
    if (typeof require === "function") {
      try {
        var nodeCrypto = require("crypto");
        if (nodeCrypto.webcrypto && nodeCrypto.webcrypto.getRandomValues) return nodeCrypto.webcrypto;
      } catch (_) {}
    }
    throw new Error("Secure Web Crypto API (crypto.getRandomValues) is unavailable.");
  }

  function randomInt(maxExclusive) {
    var c = getCryptoObj();
    var buf = new Uint32Array(1);
    var limit = Math.floor(0x100000000 / maxExclusive) * maxExclusive;
    while (true) {
      c.getRandomValues(buf);
      if (buf[0] < limit) return buf[0] % maxExclusive;
    }
  }

  function shuffleArray(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = randomInt(i + 1);
      var tmp = arr[i];
      arr[i] = arr[j];
      arr[j] = tmp;
    }
    return arr;
  }

  function generatePassword(opts) {
    opts = opts || {};
    var length = Math.max(8, Math.min(64, Number(opts.length) || 16));
    var useLower = opts.lower !== false;
    var useUpper = opts.upper !== false;
    var useDigits = opts.digits !== false;
    var useSymbols = opts.symbols !== false;
    var excludeAmbiguous = Boolean(opts.excludeAmbiguous);

    var lower = "abcdefghijklmnopqrstuvwxyz";
    var upper = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    var digits = "0123456789";
    var symbols = "!@#$%^&*()-_=+[]{}:;,.?/";
    if (excludeAmbiguous) {
      lower = lower.replace(/[lo]/g, "");
      upper = upper.replace(/[IO]/g, "");
      digits = digits.replace(/[01]/g, "");
      symbols = symbols.replace(/[|]/g, "");
    }

    var pools = [];
    if (useLower) pools.push(lower);
    if (useUpper) pools.push(upper);
    if (useDigits) pools.push(digits);
    if (useSymbols) pools.push(symbols);
    if (pools.length === 0) pools.push(lower, upper, digits);

    var combined = pools.join("");
    var chars = [];
    for (var i = 0; i < pools.length && chars.length < length; i++) {
      chars.push(pools[i][randomInt(pools[i].length)]);
    }
    while (chars.length < length) {
      chars.push(combined[randomInt(combined.length)]);
    }
    return shuffleArray(chars).join("");
  }

  function generatePassphrase(opts) {
    opts = opts || {};
    var count = Math.max(3, Math.min(10, Number(opts.words) || 4));
    var sep = typeof opts.separator === "string" ? opts.separator : "-";
    var capitalize = opts.capitalize !== false;
    var addNumber = Boolean(opts.addNumber);

    var chosen = [];
    for (var i = 0; i < count; i++) {
      var w = DICEWARE_WORDS[randomInt(DICEWARE_WORDS.length)];
      if (capitalize) w = w.charAt(0).toUpperCase() + w.slice(1);
      chosen.push(w);
    }
    if (addNumber) {
      var idx = randomInt(chosen.length);
      chosen[idx] = chosen[idx] + String(10 + randomInt(90));
    }
    return chosen.join(sep);
  }

  function generatePin(opts) {
    opts = opts || {};
    var length = Math.max(4, Math.min(12, Number(opts.length) || 6));
    var antiSeq = opts.antiSequential !== false;
    for (var attempt = 0; attempt < 25; attempt++) {
      var out = "";
      for (var i = 0; i < length; i++) {
        out += String(randomInt(10));
      }
      if (!antiSeq) return out;
      var hasRun = false;
      for (var j = 0; j < out.length - 2; j++) {
        var a = Number(out[j]);
        var b = Number(out[j + 1]);
        var c = Number(out[j + 2]);
        if ((a === b && b === c) || (b - a === 1 && c - b === 1) || (a - b === 1 && b - c === 1)) {
          hasRun = true;
          break;
        }
      }
      if (!hasRun) return out;
    }
    return out;
  }

  function sha1Hex(text) {
    var input = typeof text === "string" ? text : "";
    if (typeof TextEncoder !== "undefined") {
      var c = getCryptoObj();
      if (c && c.subtle && c.subtle.digest) {
        var bytes = new TextEncoder().encode(input);
        return c.subtle.digest("SHA-1", bytes).then(function (buf) {
          var view = new Uint8Array(buf);
          var hex = "";
          for (var i = 0; i < view.length; i++) {
            hex += ("0" + view[i].toString(16)).slice(-2);
          }
          return hex.toUpperCase();
        });
      }
    }
    if (typeof require === "function") {
      var nodeCrypto = require("crypto");
      return Promise.resolve(nodeCrypto.createHash("sha1").update(input, "utf8").digest("hex").toUpperCase());
    }
    return Promise.reject(new Error("Web Crypto subtle.digest is unavailable."));
  }

  function inspectHibpPrefixLocal(password) {
    return sha1Hex(password).then(function (hash) {
      return {
        prefix: hash.slice(0, 5),
        suffixPreview: hash.slice(5, 9) + "..." + hash.slice(-4),
        hashLength: hash.length
      };
    });
  }

  function checkHibpPwned(password, onNetworkCall) {
    if (!password) {
      return Promise.resolve({ pwned: false, count: 0, prefix: "", hashMasked: "" });
    }
    return sha1Hex(password).then(function (hash) {
      var prefix = hash.slice(0, 5);
      var suffix = hash.slice(5);
      if (typeof onNetworkCall === "function") {
        onNetworkCall(prefix);
      }
      return fetch("https://api.pwnedpasswords.com/range/" + prefix, {
        method: "GET"
      }).then(function (res) {
        if (!res.ok) {
          throw new Error("HIBP API returned HTTP " + res.status);
        }
        return res.text();
      }).then(function (body) {
        var lines = body.split(/\r?\n/);
        var count = 0;
        for (var i = 0; i < lines.length; i++) {
          var parts = lines[i].split(":");
          if (parts[0] && parts[0].trim().toUpperCase() === suffix) {
            count = parseInt(parts[1], 10) || 1;
            break;
          }
        }
        return {
          pwned: count > 0,
          count: count,
          prefix: prefix,
          hashMasked: prefix + "..." + suffix.slice(-4)
        };
      });
    });
  }

  return {
    version: "1.0.0",
    analyze: analyze,
    formatDuration: formatDuration,
    calculateArgon2id: calculateArgon2id,
    generatePassword: generatePassword,
    generatePassphrase: generatePassphrase,
    generatePin: generatePin,
    sha1Hex: sha1Hex,
    inspectHibpPrefixLocal: inspectHibpPrefixLocal,
    checkHibpPwned: checkHibpPwned,
    TIERS: TIERS,
    ALGORITHMS: ALGORITHMS,
    DICEWARE_COUNT: DICEWARE_WORDS.length,
    WEAK_DICT_COUNT: Object.keys(WEAK_RANK).length
  };
});
