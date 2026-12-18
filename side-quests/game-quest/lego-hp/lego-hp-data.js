/* ==========================================================================
   LEGO Harry Potter: Years 1–4 — everything there is to tick off
   /side-quests/game-quest/lego-hp/lego-hp-data.js

   Built from IGN's guide (ign.com/wikis/lego-harry-potter-years-1-4) on
   17 December 2026. The hints are our own short versions; each level links
   back to IGN's full walkthrough for the detail.

   The page (index.html) only draws this and keeps the ticks. Ids are what
   get saved, so don't rename one once it has been ticked.

   How the 200 Gold Bricks add up:
     96  four per story level: finish it, True Wizard, its Student in Peril,
         and all four House Crest pieces
      4  one per Year, built in the Leaky Cauldron's basement once that
         Year's 24 level bricks are in
     26  Students in Peril around the castle (IGN lists 27 spots)
     34  hidden around the castle
     16  from lessons, as the story goes
     12  bought in Wiseacre's shop in Diagon Alley
     10  one per bonus level in Gringotts
      2  hidden in Diagon Alley and Knockturn Alley
   ========================================================================== */

const IGN = "https://www.ign.com/wikis/lego-harry-potter-years-1-4/";

/* ---- the story: four Years, six levels each ----
   `slug` is the level's IGN page; its Part 2 is the collectibles. */
const YEARS = [
  { n:1, title:"Year One", blurb:"Diagon Alley, the troll, Norbert and the Stone.",
    levels:[
      { id:"y1l1", name:"The Magic Begins",       slug:"The_Magic_Begins" },
      { id:"y1l2", name:"Out of the Dungeon",     slug:"Out_of_the_Dungeon" },
      { id:"y1l3", name:"A Jinxed Broom",         slug:"A_Jinxed_Broom" },
      { id:"y1l4", name:"The Restricted Section", slug:"The_Restricted_Section" },
      { id:"y1l5", name:"The Forbidden Forest",   slug:"The_Forbidden_Forest", part2:"A_Forbidden_Forest_-_Part_2" },
      { id:"y1l6", name:"Face of the Enemy",      slug:"Face_of_the_Enemy" }
    ]},
  { n:2, title:"Year Two", blurb:"The flying car, Polyjuice, the spiders and the Chamber.",
    levels:[
      { id:"y2l1", name:"Floo Powder!",        slug:"Floo_Powder!" },
      { id:"y2l2", name:"Dobby's Plan",        slug:"Dobby's_Plan" },
      { id:"y2l3", name:"Crabbe and Goyle",    slug:"Crabbe_and_Goyle" },
      { id:"y2l4", name:"Tom Riddle's Diary",  slug:"Tom_Riddle's_Diary" },
      { id:"y2l5", name:"Follow the Spiders",  slug:"Follow_the_Spiders" },
      { id:"y2l6", name:"The Basilisk",        slug:"The_Basilisk" }
    ]},
  { n:3, title:"Year Three", blurb:"The Knight Bus, the Marauder's Map, Buckbeak and the Time-Turner.",
    levels:[
      { id:"y3l1", name:"News From Azkaban",   slug:"News_From_Azkaban" },
      { id:"y3l2", name:"Hogsmeade",           slug:"Hogsmeade" },
      { id:"y3l3", name:"Mischief Managed",    slug:"Mischief_Managed" },
      { id:"y3l4", name:"The Shrieking Shack", slug:"The_Shrieking_Shack" },
      { id:"y3l5", name:"Dementor's Kiss",     slug:"Dementor's_Kiss" },
      { id:"y3l6", name:"The Dark Tower",      slug:"The_Dark_Tower" }
    ]},
  { n:4, title:"Year Four", blurb:"The World Cup, the three tasks and the graveyard.",
    levels:[
      { id:"y4l1", name:"The Quidditch Cup",     slug:"The_Quidditch_Cup" },
      { id:"y4l2", name:"Dragons",               slug:"Dragons" },
      { id:"y4l3", name:"The First Task",        slug:"The_First_Task" },
      { id:"y4l4", name:"Secret of the Egg",     slug:"Secret_of_the_Egg" },
      { id:"y4l5", name:"The Black Lake",        slug:"The_Black_Lake" },
      { id:"y4l6", name:"The Dark Lord Returns", slug:"The_Dark_Lord_Returns" }
    ]}
];

/* what each level holds, in the order it's shown on a level's row */
const HOUSES = [
  { key:"cg", name:"Gryffindor" },
  { key:"ch", name:"Hufflepuff" },
  { key:"cr", name:"Ravenclaw" },
  { key:"cs", name:"Slytherin" }
];

/* ---- Hogwarts between the levels: every castle collectible, by area ----
   kind: "student" (Student in Peril), "gold" (Gold Brick) or "red" (Red Brick,
   with what it buys and its price in studs). Walk an area, clear it. */
const AREAS = [
  { id:"gry", name:"Gryffindor Tower", items:[
    { id:"s-gry-couch",   kind:"student", text:"Common room: blast the twitching couch left of the fireplace." },
    { id:"g-gry-beds",    kind:"gold",    text:"Dorm: blast all four canopy beds." },
    { id:"g-gry-chest",   kind:"gold",    text:"Dorm: build the clock, use the Time-Turner, jump into the back-left chest." },
    { id:"r-fall-rescue", kind:"red",     name:"Fall Rescue", cost:"125,000", text:"Dorm: lift the big vase off the chest on the left." }
  ]},
  { id:"hall", name:"The house hallway", items:[
    { id:"g-hall-banners", kind:"gold", text:"Blast all five house banners along the hallway." }
  ]},
  { id:"huff", name:"Hufflepuff Common Room & Dorm", note:"Through the door right of the Gryffindor entrance: knock the handle off the gremlin first.", items:[
    { id:"s-huff-mandrake", kind:"student", text:"Entryway: earmuffs from the closet, then plant the mandrake in its pot." },
    { id:"s-huff-plant",    kind:"student", text:"Common room: blast the big plant at the back fireplace." },
    { id:"g-huff-cake",     kind:"gold",    text:"Common room: Reducto the chest by the door, float the cake up to the painting." },
    { id:"r-christmas",     kind:"red",     name:"Christmas", cost:"80,000", text:"Dorm: plant the mandrake by the wardrobe to get in, grow the centre plant, blast every flower." }
  ]},
  { id:"raven", name:"Ravenclaw Common Room & Dorm", note:"Right along the hallway: Reducto the chest, Riddikulus the teacher, build the gate latches, drink the potion to pass as a Ravenclaw.", items:[
    { id:"g-raven-books",  kind:"gold",    text:"Tag all five yellow books: three in the common room, two in the dorm." },
    { id:"s-raven-chain",  kind:"student", text:"Dorm: zap the chain along the lower railing." },
    { id:"r-crest-detect", kind:"red",     name:"Hogwarts Crest Detector", cost:"250,000", text:"Lower level: build the black bird on the floor, then blast it." }
  ]},
  { id:"slyth", name:"Slytherin Dorm", note:"Needs a Slytherin character (or Dumbledore) to get into the common room.", items:[
    { id:"s-slyth-shelf", kind:"student", text:"Tip over the high shelf right of the dorm door." },
    { id:"g-slyth-pool",  kind:"gold",    text:"Blast the chest behind the pool, then dive for the brick." },
    { id:"r-score-x4",    kind:"red",     name:"Score x4", cost:"400,000", text:"Sitting in plain sight on the right." }
  ]},
  { id:"entrance", name:"Entrance Hall", items:[
    { id:"s-entrance-books", kind:"student", text:"Float books into steps on the left bookcase so he can climb down." },
    { id:"g-entrance-torch", kind:"gold",    text:"Light all six floating torches." }
  ]},
  { id:"ghfoyer", name:"Great Hall Foyer", items:[
    { id:"s-ghfoyer-banner", kind:"student", text:"Blast the rolled-up banner left of the Great Hall doors." },
    { id:"g-ghfoyer-banners",kind:"gold",    text:"Unroll all four banners: two on the stair railings, two by the doors." }
  ]},
  { id:"greathall", name:"Great Hall", items:[
    { id:"s-greathall-web",   kind:"student", text:"Blast the cobwebs holding him on the left wall." },
    { id:"g-greathall-cups",  kind:"gold",    text:"Clink all six pairs of goblets, then ride the rising ledge up to the brick." },
    { id:"r-char-studs",      kind:"red",     name:"Character Studs", cost:"75,000", text:"Blast the debris on the back-left table." }
  ]},
  { id:"stairs", name:"Grand Staircase", items:[
    { id:"s-stairs-web",    kind:"student", text:"Top, left of Dumbledore's office: blast the cobwebs in the corner." },
    { id:"g-stairs-rubbish",kind:"gold",    text:"Reducto the rubbish heap at the top." }
  ]},
  { id:"muggle", name:"Muggle Artifacts Room", note:"Blast the blue door partway up the Grand Staircase.", items:[
    { id:"g-muggle-car",  kind:"gold", text:"Get all three rabbits running in their wheels so the car lifts away." },
    { id:"r-score-x6",    kind:"red",  name:"Score x6", cost:"600,000", text:"Hit the typewriter-looking machine past the computer desk." }
  ]},
  { id:"dumbledore", name:"Dumbledore's Office", note:"Opens after the last story level.", items:[
    { id:"g-dumbledore-chest", kind:"gold", text:"Blast the chest on the landing behind him." },
    { id:"r-invincible",       kind:"red",  name:"Invincibility", cost:"500,000", text:"Out in the open, right of the door." }
  ]},
  { id:"restroom", name:"Boys' Restroom & its hallway", note:"Up the spiral stair on the right of the Great Hall Foyer; Reducto the lock.", items:[
    { id:"s-restroom-stall", kind:"student", text:"Blast the left green stall door." },
    { id:"g-restroom-maze",  kind:"gold",    text:"Balcony: guide the ball through the maze mural (one moves the ball, one the red blocks)." },
    { id:"r-score-x8",       kind:"red",     name:"Score x8", cost:"800,000", text:"Fix and blast all four faucets until they run." }
  ]},
  { id:"library", name:"Library", note:"The lower floor (Restricted Section) is quickest as Lucius Malfoy.", items:[
    { id:"s-library-mandrake", kind:"student", text:"Dig up the sprites' ladder on the right, then plant the balcony mandrake." },
    { id:"g-library-hats",     kind:"gold",    text:"Blast all three wizard hats on the lower floor." },
    { id:"r-rb-detect",        kind:"red",     name:"Red Brick Detector", cost:"250,000", text:"Potion and crest upstairs, then put the books back on the shelf downstairs." }
  ]},
  { id:"classfoyer", name:"Classrooms Foyer", items:[
    { id:"g-classfoyer-h", kind:"gold", text:"Upper floor: build the big H, Reducto it, mend the tubes, send a pet up." }
  ]},
  { id:"charms", name:"Charms classrooms", note:"Two doors off the covered walkway: the right one is #1, the left one #2.", items:[
    { id:"s-charms-ball",   kind:"student", text:"Walkway, past both doors: float the red ball down to him." },
    { id:"s-charms1-vines", kind:"student", text:"#1: Griphook opens the floor vault; past the claw grates, Lumos the vines." },
    { id:"g-charms1-claws", kind:"gold",    text:"#1: past the grates and the pushing chests, Lumos the claws on the back wall." },
    { id:"r-token-detect",  kind:"red",     name:"Character Token Detector", cost:"250,000", text:"#1: same route, Harry talks to the snake, Dark Magic on the boulder." },
    { id:"s-charms2-web",   kind:"student", text:"#2: Reducto the hatch, drop down, blast the cobwebs high on the far right." },
    { id:"g-charms2-dragon",kind:"gold",    text:"#2: down the hatch, wake the sleeping dragon with its eggs, bounce off its nose." },
    { id:"r-extra-hearts",  kind:"red",     name:"Extra Hearts", cost:"75,000", text:"#2: down the hatch, Dark Magic on the boulder on the far right." }
  ]},
  { id:"dada", name:"Defence Against the Dark Arts", items:[
    { id:"g-dada-statues",  kind:"gold",    text:"Hit all seven silver statues." },
    { id:"s-dada-secret",   kind:"student", text:"Secret room (Reducto and lift the back chest, build a door): build the gear, ride up, blast the cobwebs." },
    { id:"r-regen-hearts",  kind:"red",     name:"Regenerate Hearts", cost:"50,000", text:"Secret room: break all five chests and beat what jumps out." },
    { id:"g-dada-pendulum", kind:"gold",    text:"Pendulum room, back right: knock out the gremlins holding the columns." },
    { id:"r-fast-magic",    kind:"red",     name:"Fast Magic", cost:"75,000", text:"Classroom #2 (further left): Dark Magic on the boulder, back left." }
  ]},
  { id:"potions", name:"Potions side room", note:"Door on the right of the Potions class. Three keys: wave at the painting as a Hufflepuff, Hermione's light puzzle, Griphook's vault from the gargoyle debris.", items:[
    { id:"r-score-x10",    kind:"red",  name:"Score x10", cost:"1,000,000", text:"Open the gate, stack the blocks, climb to the ledge." },
    { id:"g-potions-light",kind:"gold", text:"Same ledge: an aged character (Dumbledore) walks through the white light." }
  ]},
  { id:"transfig", name:"Transfiguration", items:[
    { id:"g-transfig-planks", kind:"gold", text:"Room #2 (Reducto the gate): blast every machine before it reaches the end." }
  ]},
  { id:"courtyards", name:"Courtyards", items:[
    { id:"s-court-bullies",  kind:"student", text:"Pendulum courtyard: zap the students ganging up on him." },
    { id:"g-court-broom",    kind:"gold",    text:"Dark Magic on the suit of armour, fly the broom through every blue stud." },
    { id:"r-ghost-studs",    kind:"red",     name:"Collect Ghost Studs", cost:"99,000", text:"Clock tower fountain: build the statues into a worker. Buy it early." }
  ]},
  { id:"pendulum", name:"Pendulum Tower", note:"Reducto the courtyard chest for the green key to the stairs.", items:[
    { id:"s-pendulum-web",   kind:"student", text:"Back wall by the entrance: zap away the cobwebs." },
    { id:"s-pendulum-snake", kind:"student", text:"Harry talks to the snake, then Time-Turner: he's where the snake was." },
    { id:"g-pendulum-gear",  kind:"gold",    text:"Knock out the gremlins, blast the painting, lift its gear onto the big gears." },
    { id:"g-pendulum-clock", kind:"gold",    text:"Time-Turner side: two clock hands, then spin the clock (Madam Rosmerta's token too)." },
    { id:"r-score-x2",       kind:"red",     name:"Score x2", cost:"200,000", text:"Dancing clocks onto pedestals: green, red, blue, yellow." }
  ]},
  { id:"owlery", name:"Owlery", note:"Through the grassy courtyard: roll the cart away and add the skeleton's handle to the gate.", items:[
    { id:"s-owlery-scroll",  kind:"student", text:"Brush the scroll under the two hovering owls." },
    { id:"s-owlery-feeder",  kind:"student", text:"Time-Turner, then blast the student stuck in the bird feeder." },
    { id:"g-owlery-sneeze",  kind:"gold",    text:"Feed the owls, ride up, tickle the painting with the feather." },
    { id:"g-owlery-boxes",   kind:"gold",    text:"Time-Turner, then slot the coloured boxes into matching holes." },
    { id:"r-gb-detect",      kind:"red",     name:"Gold Brick Detector", cost:"250,000", text:"Time-Turner, owls lift you up, magic the projector, pull the brick out." }
  ]},
  { id:"flying", name:"Flying lesson grounds", items:[
    { id:"g-flying-rings", kind:"gold", text:"Reducto the chest, fly Harry through all six rings." }
  ]},
  { id:"greenhouse", name:"Greenhouse", items:[
    { id:"g-green-rafters",  kind:"gold",    text:"Blast the crest, climb the plant and wardrobe to the rafters." },
    { id:"s-green-potion",   kind:"student", text:"Back rooms: brew the strength potion, then pull the lever." },
    { id:"r-mandrake",       kind:"red",     name:"Singing Mandrake", cost:"75,000", text:"Back rooms: earmuffs on, plant all three mandrakes." }
  ]},
  { id:"forest", name:"Forest path (by Hagrid's hut)", items:[
    { id:"s-forest-vines",  kind:"student", text:"Lumos the vines holding him." },
    { id:"g-forest-heads",  kind:"gold",    text:"Build the three stone heads and sweep them clean." },
    { id:"r-fast-dig",      kind:"red",     name:"Fast Dig", cost:"60,000", text:"Build the raincloud, sway it over the grass, pick the flowers." }
  ]},
  { id:"pumpkin", name:"Hagrid's pumpkin patch", items:[
    { id:"s-pumpkin-balloon", kind:"student", text:"Flip the basket, inflate the ball: hot-air balloon." },
    { id:"s-pumpkin-past",    kind:"student", text:"Time-Turner, then clear the plants and pumpkins bottom right." },
    { id:"g-pumpkin-kettle",  kind:"gold",    text:"Water and vegetables into the kettle, ride the steam." },
    { id:"g-pumpkin-egg",     kind:"gold",    text:"Time-Turner: scarecrow, Fang digs, Hagrid's lever, egg on the barbecue." }
  ]},
  { id:"quidditch", name:"Quidditch tent", note:"Hermione's cat digs up the clock pieces left of the tent for the Time-Turner.", items:[
    { id:"s-quid-scaffold", kind:"student", text:"Float the boards under the scaffolding into a trampoline." },
    { id:"s-quid-chest",    kind:"student", text:"Time-Turner (snowy): lift the chest in front of the tent." },
    { id:"g-quid-chute",    kind:"gold",    text:"Raise the bench, jump onto the tent, roll the ball down the chute." },
    { id:"g-quid-conduct",  kind:"gold",    text:"Time-Turner: cat digs a pedestal, put the gazebo book on it, conduct." },
    { id:"r-stud-magnet",   kind:"red",     name:"Stud Magnet", cost:"250,000", text:"Time-Turner: break the ice block right of the tent with the pick." }
  ]},
  { id:"lake", name:"The lake", items:[
    { id:"s-lake-bridge", kind:"student", text:"Down the long stairs, smash crates, build the bridge to the right." },
    { id:"g-lake-toads",  kind:"gold",    text:"Fishing pole, then ride a toad through each pair of lanterns in time." }
  ]}
];

/* ---- outside the castle ---- */

/* the four Red Bricks the shop has from the start: buy-only */
const SHOP_REDS = [
  { id:"r-silhouettes", name:"Silhouettes",  cost:"1,250" },
  { id:"r-ice-rink",    name:"Ice Rink",     cost:"2,500" },
  { id:"r-disguise",    name:"Disguise",     cost:"5,000" },
  { id:"r-carrot",      name:"Carrot Wands", cost:"10,000" }
];

const DIAGON = [
  { id:"d-emporium", text:"Wiseacre's Emporium: lift it down with Wingardium Leviosa." },
  { id:"d-borgin",   text:"Borgin and Burkes (Knockturn Alley): Reducto the chest outside, then look behind the desk." }
];

/* Gringotts: 5 Gold Bricks to open each one, 1 back for finishing it */
const BONUS = [
  { id:"b1",  text:"Collect 100,000 studs. A vehicle gets you to the purple studs up high." },
  { id:"b2",  text:"Get Ron across the arena to Harry with the orange switches." },
  { id:"b3",  text:"Brew a potion to open the gate." },
  { id:"b4",  text:"Scabbers' pipes and a lowered ledge." },
  { id:"b5",  text:"Bring a Ravenclaw character." },
  { id:"b6",  text:"Warps and wooden planks." },
  { id:"b7",  text:"A lava lake and Dementors: have Patronus." },
  { id:"b8",  text:"Quicksand, Dementors and a potion." },
  { id:"b9",  text:"Twin switches and gates." },
  { id:"b10", text:"Moving platforms and a potion." }
];

/* counted rather than listed */
const COUNTERS = [
  { id:"lessons",    label:"Gold Bricks from lessons", max:16,  note:"They come on their own as the story goes" },
  { id:"shopGold",   label:"Gold Bricks bought",       max:12,  note:"In the shop in Diagon Alley" },
  { id:"characters", label:"Characters bought",        max:167, note:"72 tokens are in the story levels, the rest around the castle" }
];

/* ---- trophies (IGN's list, from the PS3 / Xbox 360 game) ----
   `track` names a count the page works out from the ticks above, so a
   trophy shows how close it is. Tick the trophy itself when it pops. */
const TROPHY_GROUPS = [
  { id:"story", title:"Story", note:"These come just from playing through.", trophies:[
    { id:"junior",       name:"Junior",        text:"Finish the Year One story levels.",   track:"story1" },
    { id:"senior",       name:"Senior",        text:"Finish the Year Two story levels.",   track:"story2" },
    { id:"prefect",      name:"Prefect",       text:"Finish the Year Three story levels.", track:"story3" },
    { id:"head-boy",     name:"Head Boy",      text:"Finish the Year Four story levels.",  track:"story4" },
    { id:"teachers-pet", name:"Teacher's Pet", text:"Finish the story levels in all four Years.", track:"story" }
  ]},
  { id:"collect", title:"Collecting", note:"The long haul: Free Play, the castle and the shop.", trophies:[
    { id:"crest-collector",    name:"Crest Collector",        text:"Every House Crest piece in Year One.",   track:"crest1" },
    { id:"crest-fanatic",      name:"Crest Fanatic",          text:"Every House Crest piece in Year Two.",   track:"crest2" },
    { id:"ultra-collector",    name:"Ultra Collector",        text:"Every House Crest piece in Year Three.", track:"crest3" },
    { id:"ultimate-collector", name:"The Ultimate Collector", text:"Every House Crest piece in Year Four.",  track:"crest4" },
    { id:"student-rescue",     name:"Student Rescue",         text:"Rescue every Student in Peril.",        track:"students" },
    { id:"stud-magnet",        name:"Stud Magnet",            text:"True Wizard on every story level.",     track:"wizard" },
    { id:"power-up",           name:"Power Up!",              text:"Find every Red Brick.",                 track:"reds" },
    { id:"bonus-level",        name:"The Bonus Level is Yours", text:"Collect all 200 Gold Bricks.",        track:"gold" },
    { id:"ghostly-treasure",   name:"Ghostly Treasure",       text:"Collect 500 ghost studs. Buy the Collect Ghost Studs extra first." },
    { id:"multiplier",         name:"Multiplier",             text:"10 million studs in one level. Easy with the score multipliers on." },
    { id:"dark-wizard",        name:"Dark Wizard",            text:"Buy every Voldemort: Quirrell, Tom Riddle and Voldemort." },
    { id:"quidditch-team",     name:"Quidditch Team",         text:"Buy the whole Year One Gryffindor Quidditch team." },
    { id:"wonderful-weasleys", name:"Wonderful Weasleys",     text:"Buy the whole Weasley family." },
    { id:"animagus",           name:"Animagus",               text:"Unlock every Animagus." },
    { id:"building-blocks",    name:"Building Blocks",        text:"Finish all the LEGO Builder tutorial levels." },
    { id:"youre-the-best",     name:"You're the Best",        text:"Reach 100% completion.",                track:"overall" },
    { id:"true-wizard",        name:"True Wizard",            text:"Every other trophy. The platinum.",     track:"trophies", plat:true }
  ]},
  { id:"odd", title:"Odd jobs", note:"Quick ones to knock out whenever the right character is handy.", trophies:[
    { id:"back-in-time",     name:"Back in Time",          text:"Use the Time-Turner." },
    { id:"quiet-please",     name:"Quiet Please!",         text:"In the library, turn sound and music to 0 in Options." },
    { id:"solid-snape",      name:"Solid Snape",           text:"Hide in a barrel as Snape." },
    { id:"defeating-object", name:"Defeating the Object",  text:"Beat the mountain troll playing as Quirrell." },
    { id:"quirrell",         name:"Quirrell Quandary",     text:"Beat the Quirrell boss fight playing as Voldemort." },
    { id:"role-reversal",    name:"Role Reversal",         text:"As Voldemort, beat Harry in the graveyard." },
    { id:"quick-quidditch",  name:"Quick Quidditch",       text:"Finish the Quidditch level in under five minutes." },
    { id:"arachnophobic",    name:"Arachnophobic",         text:"Defeat 20 spiders as Ron." },
    { id:"good-dog",         name:"Good Dog",              text:"Defeat 20 enemies as Fang." },
    { id:"muggle-trouble",   name:"Muggle Trouble",        text:"Defeat 10 enemies as a Muggle." },
    { id:"boo",              name:"Boo!",                  text:"Scare 20 students as a ghost." },
    { id:"chilled-out",      name:"Chilled Out",           text:"Freeze 20 characters with Glacius." },
    { id:"lumos-solem",      name:"Lumos Solem",           text:"Destroy 50 Devil's Snare plants." },
    { id:"watch-out",        name:"Watch Out!",            text:"Knock over 10 characters with something you ride." }
  ]}
];
