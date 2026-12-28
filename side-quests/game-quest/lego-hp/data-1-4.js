/* ==========================================================================
   LEGO Harry Potter: Years 1–4 — everything there is to tick off
   /side-quests/game-quest/lego-hp/data-1-4.js

   Built from IGN's guide (ign.com/wikis/lego-harry-potter-years-1-4) on
   17 December 2026. The hints are our own short versions; each level links
   back to IGN's full walkthrough for the detail.

   The page (index.html) draws whichever game is picked; see the shape notes
   there. Ids are what get saved, so don't rename one once it has been
   ticked. (These are the ids from before Years 5–7 joined the page.)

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

window.LEGO_GAMES = window.LEGO_GAMES || [];
window.LEGO_GAMES.push((() => {

const IGN = "https://www.ign.com/wikis/lego-harry-potter-years-1-4/";

return {
  id: "1-4",
  title: "Years 1–4",
  doc: "sidequest/lego-hp",
  cache: "pp_lego_hp",
  ign: IGN,
  guide: IGN + "Walkthrough",
  checked: "17 December 2026",
  tabs: { hogwarts: "Hogwarts", extras: "Diagon Alley & extras" },
  yearBricks: true,          // the Leaky Cauldron basement brick per Year
  castleStudents: 26,        // what the game counts; IGN lists 27 spots
  freePlay: "Play each level once for the story, then again in Free Play with other characters for the crest pieces, the student and the tokens. Four Gold Bricks a level: the story, True Wizard, the student and the full crest.",
  castleIntro: "Everything hidden around the castle, area by area. Red Bricks go to the nearest owl, then get bought in Diagon Alley. IGN lists 27 spots for the 26 castle students, so one is probably a repeat.",

  /* each level links to its IGN page; Part 2 is the collectibles */
  levelLinks: l => [["Walkthrough", IGN + l.slug], ["Collectibles", IGN + (l.part2 || l.slug + "_-_Part_2")]],
  /* IGN splits the characters over 15 pages, in shop order */
  charLink: c => IGN + "Characters_" + c.page,
  charIntro: "All 167, in the order the shop lists them. Find the token (72 are in the story levels, the rest around Hogwarts and Diagon Alley), then buy the character at Madam Malkin's.",

  years: [
    { key:"1", title:"Year One", blurb:"Diagon Alley, the troll, Norbert and the Stone.",
      levels:[
        { id:"y1l1", name:"The Magic Begins",       slug:"The_Magic_Begins" },
        { id:"y1l2", name:"Out of the Dungeon",     slug:"Out_of_the_Dungeon" },
        { id:"y1l3", name:"A Jinxed Broom",         slug:"A_Jinxed_Broom" },
        { id:"y1l4", name:"The Restricted Section", slug:"The_Restricted_Section" },
        { id:"y1l5", name:"The Forbidden Forest",   slug:"The_Forbidden_Forest", part2:"A_Forbidden_Forest_-_Part_2" },
        { id:"y1l6", name:"Face of the Enemy",      slug:"Face_of_the_Enemy" }
      ]},
    { key:"2", title:"Year Two", blurb:"The flying car, Polyjuice, the spiders and the Chamber.",
      levels:[
        { id:"y2l1", name:"Floo Powder!",        slug:"Floo_Powder!" },
        { id:"y2l2", name:"Dobby's Plan",        slug:"Dobby's_Plan" },
        { id:"y2l3", name:"Crabbe and Goyle",    slug:"Crabbe_and_Goyle" },
        { id:"y2l4", name:"Tom Riddle's Diary",  slug:"Tom_Riddle's_Diary" },
        { id:"y2l5", name:"Follow the Spiders",  slug:"Follow_the_Spiders" },
        { id:"y2l6", name:"The Basilisk",        slug:"The_Basilisk" }
      ]},
    { key:"3", title:"Year Three", blurb:"The Knight Bus, the Marauder's Map, Buckbeak and the Time-Turner.",
      levels:[
        { id:"y3l1", name:"News From Azkaban",   slug:"News_From_Azkaban" },
        { id:"y3l2", name:"Hogsmeade",           slug:"Hogsmeade" },
        { id:"y3l3", name:"Mischief Managed",    slug:"Mischief_Managed" },
        { id:"y3l4", name:"The Shrieking Shack", slug:"The_Shrieking_Shack" },
        { id:"y3l5", name:"Dementor's Kiss",     slug:"Dementor's_Kiss" },
        { id:"y3l6", name:"The Dark Tower",      slug:"The_Dark_Tower" }
      ]},
    { key:"4", title:"Year Four", blurb:"The World Cup, the three tasks and the graveyard.",
      levels:[
        { id:"y4l1", name:"The Quidditch Cup",     slug:"The_Quidditch_Cup" },
        { id:"y4l2", name:"Dragons",               slug:"Dragons" },
        { id:"y4l3", name:"The First Task",        slug:"The_First_Task" },
        { id:"y4l4", name:"Secret of the Egg",     slug:"Secret_of_the_Egg" },
        { id:"y4l5", name:"The Black Lake",        slug:"The_Black_Lake" },
        { id:"y4l6", name:"The Dark Lord Returns", slug:"The_Dark_Lord_Returns" }
      ]}
  ],

  /* Hogwarts between the levels: every castle collectible, by area.
     kind: "student", "gold" or "red" (with what it buys and its price). */
  areas: [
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
  ],

  /* counted rather than listed; `gold` ones add to the Gold Brick total */
  counters: [
    { id:"lessons",    label:"Gold Bricks from lessons", max:16,  gold:true, note:"They come on their own as the story goes" },
    { id:"shopGold",   label:"Gold Bricks bought",       max:12,  gold:true, note:"In the shop in Diagon Alley" }
  ],

  /* every character, in shop order: [name, cost in studs, where, IGN page].
     `where` is a level id when the token is in a story level, otherwise the
     place IGN gives. Saved as found:<slug> and got:<slug>. */
  chars: [
    ["Harry (Blue Shirt)",30000,"Great Hall Foyer",1],
    ["Harry (Sweater)",32500,"y2l1",1],
    ["Harry (Hogwarts)",25000,"y1l2",1],
    ["Harry (Dragon Task)",105000,"y4l3",1],
    ["Harry (Lake Task)",135000,"y4l5",1],
    ["Harry (Maze Task)",110000,"Gear Room",1],
    ["Harry (Quidditch)",85000,"Flying Lesson Area",1],
    ["Harry (Girl Disguise)",52500,"y1l3",1],
    ["Harry (Slytherin Disguise)",65000,"y1l6",1],
    ["Harry (Pyjamas)",80000,"y1l4",1],
    ["Harry (Tuxedo)",80000,"Diagon Alley: Madam Malkin's",1],
    ["Hermione (Hogwarts)",25000,"Owlery Tower",2],
    ["Hermione (Red Hooded Top)",85000,"y3l4",2],
    ["Hermione (Blue Top)",62500,"Divination Lesson Area",2],
    ["Hermione (Grey Hooded Top)",57500,"Owlery Tower",2],
    ["Hermione (Cat)",125000,"Restroom Hallway",2],
    ["Hermione (Ballgown)",125000,"Diagon Alley",2],
    ["Ron (Hogwarts)",25000,"Gryffindor Dorm Room",2],
    ["Ron (Pyjamas)",82500,"DADA Lesson Area",2],
    ["Ron (Sweater)",60000,"y2l5",2],
    ["Ron (Brown Jacket)",62500,"Hagrid's Pumpkin Patch",2],
    ["Ron (Slytherin Disguise)",75000,"y2l3",2],
    ["Ron (Girl Disguise)",60000,"y1l2",2],
    ["Ron (Tuxedo)",95000,"The Lake",3],
    ["Ron (Cardigan)",45000,"y1l6",3],
    ["Professor Dumbledore",1000000,"Dumbledore's Office",3],
    ["Professor Dumbledore (Grey)",1000000,"Dumbledore's Office",3],
    ["Professor McGonagall",200000,"Transfiguration Lesson Area",3],
    ["Hagrid",50000,"y1l5",3],
    ["Professor Flitwick",70000,"Charms Lesson Area",3],
    ["Professor Snape",250000,"Potions Lesson Area",3],
    ["Mad-Eye Moody",225000,"Charms Lesson Area (the second one)",3],
    ["Professor Quirrell",150000,"DADA Lesson Area",3],
    ["Professor Lupin",185000,"y3l5",3],
    ["Madam Hooch",50000,"Boys' Restroom",4],
    ["Gilderoy Lockhart (Green Jacket)",75000,"Hagrid's Pumpkin Patch",4],
    ["Gilderoy Lockhart",75000,"y2l6",4],
    ["Madam Pomfrey",45000,"y2l2",4],
    ["Madam Pince",40000,"Courtyard",4],
    ["Professor Sprout",65000,"Greenhouse",4],
    ["Professor Trelawney",100000,"Divination Lesson Area",4],
    ["Professor Binns",27500,"Grand Staircase",4],
    ["Professor Sinistra",30000,"y2l5",4],
    ["Professor Vector",25000,"y2l4",4],
    ["Katie Bell",25000,"Quidditch Tent Area",4],
    ["Seamus Finnegan",35000,"Dorm Room",5],
    ["Percy Weasley",27500,"Forest Pathway",5],
    ["Percy (Sweater)",27500,"Grand Staircase",5],
    ["Fred Weasley",55000,"Transfiguration Lesson Area",5],
    ["Fred (Quidditch)",60000,"y1l3",5],
    ["Fred (Sweater)",52500,"y3l3",5],
    ["Neville Longbottom",55000,"Hufflepuff Entryway",5],
    ["Neville (Pyjamas)",60000,"y1l4",5],
    ["George Weasley",55000,"y2l1",5],
    ["George (Quidditch)",60000,"Quidditch Area",5],
    ["George (Sweater)",52500,"y3l3",5],
    ["Oliver Wood",27500,"Grassy Courtyard",6],
    ["Ginny Weasley",75000,"DADA Lesson Area",6],
    ["Ginny (Hooded Top)",65000,"y4l1",6],
    ["Ginny (Cardigan)",52500,"Forest Pathway",6],
    ["Colin Creevey",45000,"Great Hall",6],
    ["Parvati Patil",35000,"DADA Lesson Area",6],
    ["Parvati (Ballgown)",30000,"DADA Lesson Area",6],
    ["Dean Thomas",50000,"Dorm Room",6],
    ["Angelina Johnson",17500,"Grassy Courtyard",6],
    ["Lee Jordan",30000,"Classrooms Foyer",6],
    ["Alicia Spinnet",17500,"Restricted Section",6],
    ["Gryffindor Boy",12500,"Gryffindor Common Room",7],
    ["Gryffindor Girl",12500,"Classrooms Foyer",7],
    ["Draco Malfoy",125000,"DADA Lesson Area",7],
    ["Draco (Quidditch)",120000,"y2l2",7],
    ["Draco (Sweater)",85000,"y3l2",7],
    ["Draco (Hogwarts)",75000,"y1l5",7],
    ["Vincent Crabbe",75000,"y2l3",7],
    ["Crabbe (Sweater)",60000,"y3l2",7],
    ["Gregory Goyle",75000,"y2l3",7],
    ["Goyle (Sweater)",60000,"y3l2",7],
    ["Marcus Flint",35000,"y1l3",7],
    ["Millicent Bulstrode",25000,"Classrooms Foyer",8],
    ["Slytherin Prefect",40000,"Grassy Courtyard",8],
    ["Slytherin Boy",25000,"Slytherin Common Room",8],
    ["Slytherin Girl",25000,"Slytherin Common Room",8],
    ["Padma Patil",35000,"Quidditch Tent Area",8],
    ["Padma (Ballgown)",30000,"Ravenclaw Dorm Room",8],
    ["Cho Chang",65000,"Owlery Tower",8],
    ["Penelope Clearwater",35000,"Ravenclaw Tower",8],
    ["Ravenclaw Prefect",25000,"Pendulum Tower Courtyard",8],
    ["Ravenclaw Boy",25000,"Quidditch Area",8],
    ["Ravenclaw Girl",25000,"Library",8],
    ["Justin Finch-Fletchley",0,"Potions Lesson Area",9],
    ["Cedric Diggory",95000,"y4l4",9],
    ["Cedric (Dragon Task)",87500,"y4l3",9],
    ["Cedric (Lake Task)",90000,"Forest Pathway",9],
    ["Cedric (Maze Task)",92500,"y4l6",9],
    ["Cedric (Sweater)",72500,"y4l2",9],
    ["Susan Bones",35000,"Library",9],
    ["Ernie Macmillan",40000,"Classrooms Foyer",9],
    ["Hannah Abbott",37500,"Classrooms Foyer",9],
    ["Hufflepuff Prefect",27500,"Grassy Courtyard",9],
    ["Hufflepuff Boy",22500,"Pendulum Tower Courtyard",9],
    ["Hufflepuff Girl",22500,"Hufflepuff Dorm Room",10],
    ["Arthur Weasley",75000,"y2l1",10],
    ["Molly Weasley",72500,"Great Hall",10],
    ["Witch (Grey)",25000,"y3l4",10],
    ["Sirius Black",85000,"y3l6",10],
    ["Lily Potter (Ghost)",65000,"y3l6",10],
    ["James Potter (Ghost)",65000,"y3l6",10],
    ["Lord Voldemort",1000000,"Bonus level 11",10],
    ["Professor Quirrell (Voldemort)",155000,"y1l6",10],
    ["Lucius Malfoy",135000,"y2l5",10],
    ["Tom Riddle",85500,"y2l6",10],
    ["Peter Pettigrew",115000,"y3l4",11],
    ["Igor Karkaroff",65000,"Diagon Alley: Knockturn Alley",11],
    ["Barty Crouch Junior",75000,"y4l1",11],
    ["Death Eater",115000,"y4l1",11],
    ["The Bloody Baron",57500,"Diagon Alley: Knockturn Alley",11],
    ["The Fat Friar",55000,"Hufflepuff Common Room",11],
    ["The Grey Lady",52500,"y3l3",11],
    ["Nearly Headless Nick",60000,"Dumbledore's Office",11],
    ["Moaning Myrtle",62500,"y2l4",11],
    ["Moaning Myrtle (Swimsuit)",62500,"y4l4",11],
    ["Fang",50000,"y1l5",12],
    ["Dobby",47500,"y2l2",12],
    ["Griphook",55000,"y1l1",12],
    ["Amos Diggory",45000,"Hagrid's Pumpkin Patch",12],
    ["Barty Crouch Senior",35000,"Owlery",12],
    ["Doris Crockford",12500,"Courtyard",12],
    ["Wizard (Red)",5000,"Library",12],
    ["Witch (White)",5000,"Great Hall Foyer",12],
    ["Mr. Ollivander",27500,"y1l1",12],
    ["Tom the Innkeeper",20000,"y1l1",12],
    ["Filch",45000,"y1l4",13],
    ["Madam Malkin",10000,"y1l2",13],
    ["Madam Rosmerta",15000,"Pendulum Tower",13],
    ["Stan Shunpike",20000,"y3l1",13],
    ["Rita Skeeter",40000,"Slytherin Entryway",13],
    ["Cornelius Fudge",35000,"y3l5",13],
    ["Ernie Prang",45000,"y3l1",13],
    ["Macnair",37500,"y3l5",13],
    ["Boy",7500,"Charms Lesson Area",13],
    ["Girl",7500,"Charms Lesson Area",13],
    ["Vocalist",15000,"y2l4",14],
    ["Guitarist",15000,"y4l5",14],
    ["Bassist",15000,"The Lake",14],
    ["Drummer",15000,"Greenhouse",14],
    ["Wizard (Green)",25000,"y2l6",14],
    ["Dragon Handler",17500,"y4l2",14],
    ["Shifty Wizard",7500,"Diagon Alley: Knockturn Alley",14],
    ["Trolley Witch",15000,"y3l1",14],
    ["Station Guard",17500,"DADA Lesson Area",14],
    ["Fleur Delacour",95000,"Greenhouse",14],
    ["Fleur (Dragon Task)",97500,"y4l3",14],
    ["Fleur (Lake Task)",92500,"y4l4",14],
    ["Fleur (Maze Task)",90000,"y4l6",14],
    ["Krum Shark",155000,"y4l5",14],
    ["Viktor Krum",105000,"Forest Pathway",14],
    ["Viktor (Dragon Task)",95000,"Flying Lesson Area",15],
    ["Viktor (Lake Task)",95000,"y4l6",15],
    ["Viktor (Tuxedo)",87500,"DADA Lesson Area",15],
    ["Gabrielle Delacour",65000,"Ravenclaw Common Room",15],
    ["Durmstrang Student",55000,"y4l2",15],
    ["Vernon Dursley",12500,"Pendulum Tower",15],
    ["Petunia Dursley",12500,"IGN doesn't say",15],
    ["Dudley Dursley",17500,"Muggle Artifacts Area",15],
    ["Milkman",15000,"Pendulum Tower",15],
    ["Mrs. Mason",5000,"Muggle Artifacts Area",15],
    ["Mr. Mason",5000,"Muggle Artifacts Area",15]
  ],

  /* the Diagon Alley & extras tab: one panel each. A tick of kind "gold"
     adds a Gold Brick; kind "red" is a shop-only Red Brick (bought). */
  extras: [
    { title:"The shop", text:"Wiseacre's in Diagon Alley: where found Red Bricks become extras. Characters have their own tab.",
      counters:["shopGold"],
      ticksIntro:"Red Bricks on sale from the start:",
      ticks:[
        { id:"buy:r-silhouettes", kind:"red", name:"Silhouettes",  cost:"1,250" },
        { id:"buy:r-ice-rink",    kind:"red", name:"Ice Rink",     cost:"2,500" },
        { id:"buy:r-disguise",    kind:"red", name:"Disguise",     cost:"5,000" },
        { id:"buy:r-carrot",      kind:"red", name:"Carrot Wands", cost:"10,000" }
      ], done:"All four bought." },
    { title:"Hidden in the alleys", counters:["lessons"], countersLast:true,
      ticks:[
        { id:"d-emporium", kind:"gold", text:"Wiseacre's Emporium: lift it down with Wingardium Leviosa." },
        { id:"d-borgin",   kind:"gold", text:"Borgin and Burkes (Knockturn Alley): Reducto the chest outside, then look behind the desk." }
      ], done:"Both found." },
    { title:"Gringotts bonus levels", wide:true, count:true,
      text:"In the Gringotts vault. Each costs 5 Gold Bricks to open and gives one back when it's done.",
      ticks:[
        { id:"b1",  kind:"gold", name:"Bonus level 1.",  text:"Collect 100,000 studs. A vehicle gets you to the purple studs up high." },
        { id:"b2",  kind:"gold", name:"Bonus level 2.",  text:"Get Ron across the arena to Harry with the orange switches." },
        { id:"b3",  kind:"gold", name:"Bonus level 3.",  text:"Brew a potion to open the gate." },
        { id:"b4",  kind:"gold", name:"Bonus level 4.",  text:"Scabbers' pipes and a lowered ledge." },
        { id:"b5",  kind:"gold", name:"Bonus level 5.",  text:"Bring a Ravenclaw character." },
        { id:"b6",  kind:"gold", name:"Bonus level 6.",  text:"Warps and wooden planks." },
        { id:"b7",  kind:"gold", name:"Bonus level 7.",  text:"A lava lake and Dementors: have Patronus." },
        { id:"b8",  kind:"gold", name:"Bonus level 8.",  text:"Quicksand, Dementors and a potion." },
        { id:"b9",  kind:"gold", name:"Bonus level 9.",  text:"Twin switches and gates." },
        { id:"b10", kind:"gold", name:"Bonus level 10.", text:"Moving platforms and a potion." }
      ], done:"All ten done." }
  ],

  /* ---- "Where are you?" ----
     The picker lists every level, then every area above, then the rest.
     places{} says which spot a token's place (or an extras panel) belongs
     to: an area's id, or a spot's name. A place that isn't listed and isn't
     an area gets a spot of its own. The row still shows the place IGN gives.
     The others say which spot sells what: reds (Red Bricks), chars
     (characters), years (the yearly basement brick), counters by id. */
  spots: {
    places: {
      "Hidden in the alleys": "Diagon & Knockturn Alley", "Diagon Alley": "Diagon & Knockturn Alley",
      "Bonus level 11": "Gringotts bonus levels",
      "Gryffindor Common Room": "gry", "Gryffindor Dorm Room": "gry",
      "Hufflepuff Common Room": "huff", "Hufflepuff Dorm Room": "huff", "Hufflepuff Entryway": "huff",
      "Ravenclaw Common Room": "raven", "Ravenclaw Dorm Room": "raven", "Ravenclaw Tower": "raven",
      "Slytherin Common Room": "slyth", "Slytherin Entryway": "slyth",
      "Muggle Artifacts Area": "muggle", "Boys' Restroom": "restroom", "Restroom Hallway": "restroom",
      "Restricted Section": "library", "Charms Lesson Area": "charms", "Charms Lesson Area (the second one)": "charms",
      "DADA Lesson Area": "dada", "Potions Lesson Area": "potions", "Transfiguration Lesson Area": "transfig",
      "Courtyard": "courtyards", "Grassy Courtyard": "courtyards", "Pendulum Tower Courtyard": "pendulum",
      "Owlery Tower": "owlery", "Flying Lesson Area": "flying", "Forest Pathway": "forest",
      "Hagrid's Pumpkin Patch": "pumpkin", "Quidditch Area": "quidditch", "Quidditch Tent Area": "quidditch", "The Lake": "lake",
      "Dorm Room": "Not sure where", "Gear Room": "Not sure where", "IGN doesn't say": "Not sure where"
    },
    reds: "Diagon & Knockturn Alley", chars: "Diagon & Knockturn Alley", years: "Diagon & Knockturn Alley",
    counters: { shopGold: "Diagon & Knockturn Alley" }
  },

  /* ---- the Collectibles list ----
     When each find can be had and what it takes, worked out from IGN's
     level pages (Part 2 of each) and its character pages.
     finds[level id] rows: [what, hint, needs, when]
       what   cg / ch / cr / cs (a crest piece), stu (the student) or a token's slug
       needs  tags joined with "+"; "" means nothing but your wand
       when   s = on the story run, f = Free Play, h = between levels
     The story run has whoever the film puts there and only the spells learnt
     so far: Reducto comes after Dragons, the Time-Turner after Dementor's
     Kiss, and Dark Magic, Griphook and the house disguises are Free Play.
     IGN names the house of a crest piece in only two levels, so elsewhere
     the pieces tick the house boxes in order. Two levels are set from our own
     game, where Ravenclaw came on the story run and Hufflepuff is the Reducto
     piece: Out of the Dungeon (Ravenclaw the lanterns, Hufflepuff the
     fountain) and A Jinxed Broom (Ravenclaw the fallen blocks, Hufflepuff
     the back gate).
     needs{} covers Hogwarts and the extras by tick id, tokNeeds{} the tokens
     outside the levels by slug. */
  crestHouses: false,
  tagNotes: {
    "Hermione": "she does the light puzzles",
    "Griphook": "he or another goblin opens the safes",
    "Strength": "Hagrid, Fang, Krum or a Strength Potion",
    "Dig": "Fang or Hermione's cat",
    "Pet": "Scabbers or the cat, through the pipes",
    "Aged": "Dumbledore or an Ageing Potion",
    "Mandrake": "earmuffs on, carry the mandrake",
    "Slytherin": "a Slytherin, or Polyjuice into one",
    "Ravenclaw": "a Ravenclaw, or Polyjuice into one",
    "Hufflepuff": "a Hufflepuff, or Polyjuice into one",
    "Story finished": "after the last story level"
  },
  finds: {
    y1l1: [
      ["cg", "Inn: blast the tables and candles on the left, build the portraits, stack the benches to reach it.", "", "s"],
      ["cs", "Diagon Alley: stand on the patch of light by a shop on the left and talk to the shopkeeper.", "", "s"],
      ["ch", "Build the street sweeper from the cleaning barrel, then clean up the green muck where the cauldron blew.", "", "s"],
      ["cr", "Gringotts: Reducto the lock on the back gate, then Hagrid pulls the handle on the left.", "Reducto+Strength", "f"],
      ["stu", "Diagon Alley: one of you on a wooden table, the other lifts it; hop to the awning.", "", "s"],
      ["mr-ollivander", "Gringotts, through the first door: Reducto the chest on the left.", "Reducto", "f"],
      ["tom-the-innkeeper", "Gringotts, through the first door: Reducto the chest on the right.", "Reducto", "f"],
      ["griphook", "Gringotts vaults: Reducto the chest just to the right.", "Reducto", "f"]
    ],
    y1l2: [
      ["cg", "Hit all nine flower vases in the first corridor.", "", "s"],
      ["cr", "Tug every lantern high on the hallway and bathroom walls.", "", "s"],
      ["ch", "Reducto the valve of the fountain the troll smashes, ride the geyser up.", "Reducto", "f"],
      ["cs", "Lift all three flopping fish back into the fountain.", "", "s"],
      ["stu", "Last room: search the stalls the troll knocks open.", "", "s"],
      ["ron-girl-disguise", "Light puzzle just right of the start.", "Hermione", "f"],
      ["harry-hogwarts", "Right of the girls' bathroom door: Reducto the desk's lock, then hit the desk.", "Reducto", "f"],
      ["madam-malkin", "Troll fight: Reducto the green bin lower left, hit it again, bounce up.", "Reducto", "f"]
    ],
    y1l3: [
      ["cg", "Raise all the red-and-beige flags: two on the starting platform, three just right.", "", "s"],
      ["cr", "Once the pet climbs the tubing, stack the fallen blocks and jump for the dangling piece.", "", "s"],
      ["ch", "Up the block stairs: Reducto the back gate, knock out the pixies holding the chest.", "Reducto", "f"],
      ["cs", "Past the barrier left of the ladder: Dark Magic the container.", "Dark Magic", "f"],
      ["stu", "Up the block stairs: Reducto the iron bars left of the light puzzle.", "Reducto", "f"],
      ["fred-quidditch", "Reducto the chest left of Scabbers' tubing.", "Reducto", "f"],
      ["harry-girl-disguise", "By the second block staircase: send Scabbers under the platform.", "Pet", "s"],
      ["marcus-flint", "Last part, before the planks: Dark Magic the crate on the left.", "Dark Magic", "f"]
    ],
    y1l4: [
      ["cg", "First room: the light puzzle on the right.", "Hermione", "f"],
      ["ch", "First room: lifted on the witch's book to the balcony, blast the bookshelf, Dark Magic the web.", "Dark Magic", "f"],
      ["cr", "Hit all six silver vases: first room, its door, and the stairs to Dumbledore's door.", "", "s"],
      ["cs", "Third area: hit the three spiderwebs on the wall.", "", "s"],
      ["stu", "Second area: lift the face-down book by the window, build the clock on the wall, hit it.", "", "s"],
      ["harry-pyjamas", "Where you start, on the right: blast the tube on its stand.", "", "s"],
      ["filch", "Second area, past Filch: Griphook's safe on the back wall.", "Griphook", "f"],
      ["neville-pyjamas", "Third area, before the mirror: Dark Magic the black box on the right.", "Dark Magic", "f"]
    ],
    y1l5: [
      ["ch", "Hit the three yellow flowers.", "", "s"],
      ["cs", "Dark Magic all ten black stones through the level.", "Dark Magic", "f"],
      ["cg", "Once the lake drains, throw all six fish back in.", "", "s"],
      ["cr", "Once the lake drains, Reducto the chest.", "Reducto", "f"],
      ["stu", "Right at the start: blast the Devil's Snare.", "", "s"],
      ["fang", "Fang digs up the patch of soil.", "Dig", "s"],
      ["hagrid", "Second section: Reducto the chest.", "Reducto", "f"],
      ["draco-hogwarts", "After the lake drains: Dark Magic the black ball.", "Dark Magic", "f"]
    ],
    y1l6: [
      ["cg", "Second chamber: Lumos the vines off the chest, then Reducto it.", "Lumos+Reducto", "f"],
      ["ch", "Flying keys: hit all ten blue keys (the knight's broom reaches the high ones).", "", "s"],
      ["cr", "Chessboard: Reducto the chest in the back-left corner, ride the horse.", "Reducto", "f"],
      ["cs", "Chessboard, lower right: Dark Magic the black blocks.", "Dark Magic", "f"],
      ["stu", "Keys room: broom up to the upper-right ledge, Lumos the plants.", "Lumos", "s"],
      ["harry-slytherin-disguise", "Below the keys room, on the right: Reducto the chest.", "Reducto", "f"],
      ["professor-quirrell-voldemort", "Dark Magic the chess piece lying before the board.", "Dark Magic", "f"],
      ["ron-cardigan", "Far right of the chessboard: Dark Magic the black piece.", "Dark Magic", "f"]
    ],
    y2l1: [
      ["cg", "Front yard: lift and spin every gnome, then fling it.", "", "s"],
      ["ch", "Build the pumpkin car, pull up the seven giant carrots, launch them.", "", "s"],
      ["cr", "Borgin's: blast the fangs off the big chest on the left, jump in, Dark Magic the boulder.", "Dark Magic", "f"],
      ["cs", "Knockturn Alley: stairs from the cart's boards, Dark Magic the door.", "Dark Magic", "f"],
      ["stu", "Magic shop, straight to the left: Reducto the locked chest.", "Reducto", "f"],
      ["george-weasley", "Yard, behind the basketball hoop: dig.", "Dig", "f"],
      ["arthur-weasley", "Magic shop, right side: Dark Magic the cabinet.", "Dark Magic", "f"],
      ["harry-sweater", "Alley near the end, past the archway: open the chest.", "", "s"]
    ],
    y2l2: [
      ["cg", "Raise all four flags: two by the start, two along the stands.", "", "s"],
      ["ch", "Hit every brown barrel with flags along the stands.", "", "s"],
      ["cr", "Far end: hang the scroll mural and wave as a Slytherin, then wave at the mural by Dobby's barrel.", "Slytherin", "f"],
      ["cs", "Infirmary's back room: Griphook's safe on the right.", "Griphook", "f"],
      ["stu", "Locker ledge: drop to the front, Lumos the vines, Reducto the chest.", "Lumos+Reducto", "f"],
      ["draco-quidditch", "Along the stands past the Lumos snitch: Dark Magic the black crate.", "Dark Magic", "f"],
      ["dobby", "Infirmary: bounce off the bed left of Harry's.", "", "s"],
      ["madam-pomfrey", "Infirmary's back room: Dark Magic the box right of the light puzzle, then hit it.", "Dark Magic", "f"]
    ],
    y2l3: [
      ["cg", "First room: pull the lever, ride the plunger over all six green puddles.", "", "s"],
      ["ch", "Outside the common room: lift the three fish back into the water.", "", "s"],
      ["cr", "Just below the common room entrance: Dark Magic the boulder.", "Dark Magic", "f"],
      ["cs", "Common room: tug all six lamps on the walls.", "", "s"],
      ["stu", "Common room: send the broom up the chimney, build the painting, wave at it.", "", "s"],
      ["vincent-crabbe", "First room, right: Reducto the metal signs.", "Reducto", "f"],
      ["gregory-goyle", "Common room, right of the left fireplace: Dark Magic the chest.", "Dark Magic", "f"],
      ["ron-slytherin-disguise", "Common room, the right-hand room: Reducto the chest in the back corner.", "Reducto", "f"]
    ],
    y2l4: [
      ["cg", "Start room: Reducto the chest back left, ride the plunger over six puddles.", "Reducto", "f"],
      ["ch", "Long hallway: hit all six suits of armour, upper and lower paths.", "", "s"],
      ["cr", "Third part, bottom left: Reducto the chest.", "Reducto", "f"],
      ["cs", "Third part, the moving-stairs hallway: hit all three music boxes.", "", "s"],
      ["stu", "Second part: the light puzzle far right gives a key for the white-tiled cabinet far left.", "Hermione", "f"],
      ["moaning-myrtle", "Start room, right: Dark Magic the black locker.", "Dark Magic", "f"],
      ["vocalist", "Third part, by where you arrive: Griphook's safe.", "Griphook", "f"],
      ["professor-vector", "Third part: Lumos the pieces off the ledge, springboard up to Griphook's safe.", "Lumos+Griphook", "f"]
    ],
    y2l5: [
      ["cg", "Tug ten groups of mushrooms.", "", "s"],
      ["ch", "Over the lake: build the ramp, Reducto the grating, ride a toad through every vine gate.", "Reducto", "f"],
      ["cr", "Spider fight, lower left: Dark Magic the black boulder.", "Dark Magic", "f"],
      ["cs", "Fleeing the spider: run over all five beehives (one is behind you after the cliff).", "", "s"],
      ["stu", "Spider fight, right side: blast them free.", "", "s"],
      ["professor-sinistra", "Past the pond you fly over, on the right: Dark Magic the black chest.", "Dark Magic", "f"],
      ["ron-sweater", "Across the lake: shoot down the gremlins, climb the ladder to the ledge.", "", "s"],
      ["lucius-malfoy", "Spider fight, by the student: Reducto the chest. Lucius brings Dark Magic.", "Reducto", "f"]
    ],
    y2l6: [
      ["cg", "Tunnel after the bathroom: build all four skeletons.", "", "s"],
      ["ch", "Second part: dig every soft patch.", "Dig", "f"],
      ["cr", "Basilisk fight, lower left: Reducto the lock on the wall.", "Reducto", "f"],
      ["cs", "Basilisk fight: build and play all three instruments.", "", "s"],
      ["stu", "Bathroom: Lumos the vines on a stall door.", "Lumos", "s"],
      ["gilderoy-lockhart", "Tunnel, left: Lumos the vines, Dark Magic the left chest.", "Lumos+Dark Magic", "f"],
      ["wizard-green", "Tunnel, left: Lumos the vines, Dark Magic the right chest.", "Lumos+Dark Magic", "f"],
      ["tom-riddle", "Basilisk down to one heart: Griphook's safe, back right.", "Griphook", "f"]
    ],
    y3l1: [
      ["cg", "Platform: break all five beige boxes with red lids.", "", "s"],
      ["ch", "Train roof by the coal tender: the cat digs up a box.", "Dig", "s"],
      ["cr", "Dark train car: blast all five Slytherin chests.", "", "s"],
      ["cs", "Dark train car: magic the rubble into steps, jump for the piece up left.", "", "s"],
      ["stu", "Train car by the treat trolley: Dark Magic the lock.", "Dark Magic", "f"],
      ["stan-shunpike", "Platform, by a bench: Dark Magic the cargo chest.", "Dark Magic", "f"],
      ["ernie-prang", "Far right of the platform: Dark Magic the black chest.", "Dark Magic", "f"],
      ["trolley-witch", "On the train by the food trolley: Dark Magic the black device.", "Dark Magic", "f"]
    ],
    y3l2: [
      ["cg", "Cave at the start: blast all ten spiderwebs.", "", "s"],
      ["ch", "Street: hit the three owls, build the snowman, blast it.", "", "s"],
      ["cr", "Behind the melted snowman: the cat digs a snowball; bowl the pins.", "Dig", "s"],
      ["cs", "After the giant snowball rolls: pull the lever at the bottom of the hill.", "Strength", "f"],
      ["stu", "After the snowball fight, far left: blast the snowman.", "", "s"],
      ["crabbe-sweater", "Cave, past the torches: Dark Magic the black boulder.", "Dark Magic", "f"],
      ["goyle-sweater", "In the shop: Reducto the cabinet, then shake it.", "Reducto", "f"],
      ["draco-sweater", "By the giant snowball: chase the man in red to the snake basket, then hit it.", "", "s"]
    ],
    y3l3: [
      ["cg", "Hit all five gold suits of armour.", "", "s"],
      ["ch", "Big room: Strength Potion, lever, boulders on the columns; Dark Magic the black one.", "Dark Magic", "f"],
      ["cr", "On the wall where Filch walks: Dark Magic the black boards on a gate.", "Dark Magic", "f"],
      ["cs", "Past Filch's hallway: stand before the portrait as a Slytherin.", "Slytherin", "f"],
      ["stu", "Up the plant ledges by Filch's wall: blast the wooden shutters.", "", "s"],
      ["george-sweater", "Room of double doors: the light puzzle, then ride the bench up.", "Hermione", "s"],
      ["the-grey-lady", "Through the shutters by Filch's wall, head left.", "", "s"],
      ["fred-sweater", "Room off Filch's wall, hidden behind the table with the ingredient.", "", "s"]
    ],
    y3l4: [
      ["cg", "Start: dig the soft spot on the left, Dark Magic the chest.", "Dig+Dark Magic", "f"],
      ["ch", "Cave after the willow: hit all five yellow flowers.", "", "s"],
      ["cr", "Forest ledge: Dark Magic all five black rocks.", "Dark Magic", "f"],
      ["cs", "Forest: Reducto the cabinet for earmuffs, carry the mandrake to the dug-up glass jar.", "Reducto+Dig", "f"],
      ["stu", "High ledge near the end: blast the web.", "", "s"],
      ["witch-grey", "Start: dig the soft spot on the right, Dark Magic the chest.", "Dig+Dark Magic", "f"],
      ["peter-pettigrew", "Dusty room, left recess: Dark Magic the safe.", "Dark Magic", "f"],
      ["hermione-red-hooded-top", "Forest, by the vines on the right: Reducto the chest.", "Reducto", "f"]
    ],
    y3l5: [
      ["cg", "Pumpkin patch, left: Reducto the silver birdcage.", "Reducto", "f"],
      ["ch", "Fill the pond with the raincloud, then ride the toad through every vine gate in time.", "", "s"],
      ["cr", "Above the pond: Lumos the phonograph down, rebuild it, play both records (one is dug up).", "Lumos+Dig", "s"],
      ["cs", "Frozen lake, top-right ledge: Dark Magic the middle boulder.", "Dark Magic", "f"],
      ["stu", "Second area, left bank: clear the hornets, blast the student.", "", "s"],
      ["professor-lupin", "Up past the pond by a red toadstool: Reducto the chest.", "Reducto", "f"],
      ["cornelius-fudge", "Frozen lake, far right: Reducto the ice, Harry talks to the snake.", "Reducto+Parseltongue", "f"],
      ["macnair", "Frozen lake, top-right ledge: Dark Magic the right-hand boulder.", "Dark Magic", "f"]
    ],
    y3l6: [
      ["cg", "Castle ledge: hit all five lanterns (lift the frozen ones free first).", "", "s"],
      ["ch", "Second part, far side of the pit: Griphook's safe.", "Griphook", "f"],
      ["cr", "Tower: hit all six silver gargoyles.", "", "s"],
      ["cs", "Down the ladder: lift the bird statue to the bar, hop in the broken window.", "", "s"],
      ["stu", "After the ice pick: Reducto the door's lock, blast the Dementor.", "Reducto", "f"],
      ["james-potter-ghost", "Through the same Reducto door as the student.", "Reducto", "f"],
      ["lily-potter-ghost", "Start of the second part: Reducto the chest.", "Reducto", "f"],
      ["sirius-black", "Through the broken window, left: Dark Magic the safe.", "Dark Magic", "f"]
    ],
    y4l1: [
      ["cg", "Douse every bonfire with water from the buckets.", "", "s"],
      ["ch", "First area, upper right: Dark Magic the black wall of a tent.", "Dark Magic", "f"],
      ["cr", "Second area: free all five trapped wizards.", "", "s"],
      ["cs", "Second area: Reducto the sparkling rubble, dig, talk to the painting as a Ravenclaw.", "Reducto+Dig+Ravenclaw", "f"],
      ["stu", "Once Arthur is free, lower left: blast the barred cart.", "", "s"],
      ["death-eater", "First area, near the cauldron: Dark Magic the black boulder.", "Dark Magic", "f"],
      ["ginny-hooded-top", "Second area, past the fire springboard: break up the crates and rubble.", "", "s"],
      ["barty-crouch-junior", "Far right: douse the coals with the barrel, then Reducto the chest.", "Reducto", "f"]
    ],
    y4l2: [
      ["cg", "Hit all nine lanterns through the first part.", "", "s"],
      ["ch", "Once a dragon is asleep, hit the yellow xylophone bar five times.", "", "s"],
      ["cr", "Third dragon: Dark Magic the hanging skeleton, fish from its plank.", "Dark Magic", "f"],
      ["cs", "End of the first part: Reducto both locks on the beige crate, build it.", "Reducto", "f"],
      ["stu", "Second part, right of the walkway: Griphook's safe.", "Griphook", "f"],
      ["durmstrang-student", "After the second dragon, lower right: Dark Magic the black cabinet.", "Dark Magic", "f"],
      ["cedric-sweater", "Past the third dragon, at the foot of the steps: Griphook's chest.", "Griphook", "f"],
      ["dragon-handler", "Second part, on the left: Reducto the chest.", "Reducto", "f"]
    ],
    y4l3: [
      ["cg", "First area: Dark Magic three black rock formations.", "Dark Magic", "f"],
      ["ch", "Dark Magic all three golden rocks.", "Dark Magic", "f"],
      ["cr", "High ledge: make three blocks (one dug up) and set them red, blue, green.", "Dig", "f"],
      ["cs", "Running from the dragon at the end: keep left along the tower.", "", "s"],
      ["stu", "Rampart chase: Reducto the cupboard lock on the right.", "Reducto", "s"],
      ["cedric-dragon-task", "Start, to the right: pour the barrel on the fire.", "", "s"],
      ["harry-dragon-task", "Past the wall the dragon breaks: Dark Magic the black rock.", "Dark Magic", "f"],
      ["fleur-dragon-task", "Rampart chase: duck right inside the building.", "", "s"]
    ],
    y4l4: [
      ["cg", "Hit the box by the start and the three along the lower left wall.", "", "s"],
      ["ch", "Tug all three torches in the first room.", "", "s"],
      ["cr", "Blast the sinks by the tank, then pull the handle that falls.", "Strength", "f"],
      ["cs", "Second part, upper right: the light puzzle.", "Hermione", "f"],
      ["stu", "Start room, lower right: Dark Magic the black cabinet.", "Dark Magic", "f"],
      ["moaning-myrtle-swimsuit", "Right of the start: Dark Magic the black cabinet.", "Dark Magic", "f"],
      ["cedric-diggory", "Start room: blast the spook out of the brown chest.", "", "s"],
      ["fleur-lake-task", "Second part, at the bottom: Reducto the chest.", "Reducto", "s"]
    ],
    y4l5: [
      ["cg", "Blast all six bubble-headed fish (the last two lift the boulder).", "", "s"],
      ["ch", "Blast all nine little clams hidden in the weed.", "", "s"],
      ["cr", "Second part, on the sea floor: Dark Magic the black chest.", "Dark Magic", "f"],
      ["cs", "Second part: blast the squid's eye, Lumos through its ink.", "Lumos", "s"],
      ["stu", "Past the second warp: lift both oars, then the sunken rowboat.", "", "s"],
      ["harry-lake-task", "First tunnel to the front, then left: blast the chest under the rocks.", "", "s"],
      ["guitarist", "Second part: down at the seaweed, left against the bank.", "", "s"],
      ["krum-shark", "Third part: blast the back shelf before you take the teleport.", "", "s"]
    ],
    y4l6: [
      ["cg", "Sliding gates: Dark Magic the black wall, dig at the end of the path.", "Dark Magic+Dig", "f"],
      ["ch", "Lumos all five attacking vines in the maze.", "Lumos", "s"],
      ["cr", "Before the last crank gate: Dark Magic the black wall, take the warp.", "Dark Magic", "f"],
      ["cs", "Voldemort fight: lift all three skeletons off the beds.", "", "s"],
      ["stu", "Second maze, lower right dead end: Lumos the vines.", "Lumos", "s"],
      ["cedric-maze-task", "Blast all eight drooping yellow flowers in the maze.", "", "s"],
      ["fleur-maze-task", "Past the first four gates, the opening on the left: blast the spook.", "", "s"],
      ["viktor-lake-task", "Black patch before the last gate: Dark Magic it, follow the path, dig.", "Dark Magic+Dig", "f"]
    ]
  },
  needs: {
    "g-gry-chest": "Time-Turner",
    "s-huff-mandrake": "Mandrake", "s-huff-plant": "Hufflepuff", "g-huff-cake": "Hufflepuff+Reducto", "r-christmas": "Hufflepuff+Mandrake",
    "g-raven-books": "Reducto+Riddikulus+Ravenclaw", "s-raven-chain": "Reducto+Riddikulus+Ravenclaw", "r-crest-detect": "Reducto+Riddikulus+Ravenclaw",
    "s-slyth-shelf": "Slytherin", "g-slyth-pool": "Slytherin", "r-score-x4": "Slytherin",
    "g-stairs-rubbish": "Reducto",
    "g-dumbledore-chest": "Story finished", "r-invincible": "Story finished",
    "s-restroom-stall": "Reducto", "g-restroom-maze": "Reducto", "r-score-x8": "Reducto",
    "s-library-mandrake": "Dig+Mandrake",
    "g-classfoyer-h": "Reducto+Pet",
    "s-charms1-vines": "Griphook+Lumos", "g-charms1-claws": "Griphook+Lumos", "r-token-detect": "Griphook+Parseltongue+Dark Magic",
    "s-charms2-web": "Reducto", "g-charms2-dragon": "Reducto", "r-extra-hearts": "Reducto+Dark Magic",
    "s-dada-secret": "Reducto", "r-regen-hearts": "Reducto", "r-fast-magic": "Dark Magic",
    "r-score-x10": "Hufflepuff+Hermione+Griphook", "g-potions-light": "Hufflepuff+Hermione+Griphook+Aged",
    "g-transfig-planks": "Reducto",
    "g-court-broom": "Dark Magic",
    "s-pendulum-web": "Reducto", "s-pendulum-snake": "Reducto+Parseltongue+Time-Turner", "g-pendulum-gear": "Reducto",
    "g-pendulum-clock": "Reducto+Time-Turner", "r-score-x2": "Reducto",
    "s-owlery-feeder": "Time-Turner", "g-owlery-boxes": "Time-Turner", "r-gb-detect": "Time-Turner",
    "g-flying-rings": "Reducto",
    "r-mandrake": "Mandrake",
    "s-forest-vines": "Lumos",
    "s-pumpkin-past": "Time-Turner", "g-pumpkin-egg": "Time-Turner+Dig+Strength",
    "s-quid-chest": "Dig+Time-Turner", "g-quid-conduct": "Dig+Time-Turner", "r-stud-magnet": "Dig+Time-Turner",
    "d-borgin": "Reducto",
    "b4": "Pet", "b5": "Ravenclaw", "b7": "Patronus"
  },
  tokNeeds: {
    "harry-blue-shirt": "Hufflepuff", "harry-quidditch": "Dig",
    "hermione-hogwarts": "Time-Turner", "hermione-blue-top": "Dark Magic", "hermione-cat": "Hermione",
    "professor-dumbledore": "Dark Magic+Story finished", "professor-dumbledore-grey": "Story finished",
    "professor-mcgonagall": "Reducto", "professor-flitwick": "Griphook", "mad-eye-moody": "Reducto",
    "madam-hooch": "Reducto", "gilderoy-lockhart-green-jacket": "Time-Turner+Reducto", "madam-pince": "Reducto",
    "professor-sprout": "Mandrake", "professor-trelawney": "Griphook", "professor-binns": "Story finished",
    "seamus-finnegan": "Time-Turner", "fred-weasley": "Reducto", "neville-longbottom": "Mandrake",
    "george-quidditch": "Dig+Time-Turner", "ginny-weasley": "Dark Magic", "parvati-patil": "Hermione",
    "dean-thomas": "Time-Turner", "lee-jordan": "Mandrake", "alicia-spinnet": "Hermione",
    "millicent-bulstrode": "Dark Magic", "slytherin-prefect": "Dark Magic", "slytherin-boy": "Slytherin+Reducto",
    "slytherin-girl": "Slytherin", "padma-ballgown": "Reducto+Riddikulus+Ravenclaw", "penelope-clearwater": "Reducto+Riddikulus",
    "ernie-macmillan": "Mandrake", "hufflepuff-prefect": "Reducto", "hufflepuff-boy": "Mandrake",
    "hufflepuff-girl": "Hufflepuff+Mandrake", "lord-voldemort": "All 200 Gold Bricks", "the-fat-friar": "Hufflepuff",
    "nearly-headless-nick": "Story finished", "amos-diggory": "Reducto", "barty-crouch-senior": "Time-Turner",
    "doris-crockford": "Reducto", "wizard-red": "Dark Magic", "witch-white": "Dark Magic",
    "madam-rosmerta": "Time-Turner", "rita-skeeter": "Reducto+Strength", "shifty-wizard": "Reducto",
    "fleur-delacour": "Reducto", "viktor-krum": "Dark Magic", "viktor-dragon-task": "Reducto",
    "gabrielle-delacour": "Reducto+Riddikulus+Ravenclaw", "vernon-dursley": "Parseltongue",
    "petunia-dursley": "Time-Turner+Dig", "milkman": "Time-Turner"
  },

  /* trophies (IGN's list, from the PS3 / Xbox 360 game). `track` names a
     count the page works out from the other ticks, so a trophy shows how
     close it is. Tick the trophy itself when it pops. */
  trophyNote: "IGN's list is the PS3 / Xbox 360 one.",
  trophyGroups: [
    { id:"story", title:"Story", note:"These come just from playing through.", trophies:[
      { id:"junior",       name:"Junior",        text:"Finish the Year One story levels.",   track:"story:1" },
      { id:"senior",       name:"Senior",        text:"Finish the Year Two story levels.",   track:"story:2" },
      { id:"prefect",      name:"Prefect",       text:"Finish the Year Three story levels.", track:"story:3" },
      { id:"head-boy",     name:"Head Boy",      text:"Finish the Year Four story levels.",  track:"story:4" },
      { id:"teachers-pet", name:"Teacher's Pet", text:"Finish the story levels in all four Years.", track:"story" }
    ]},
    { id:"collect", title:"Collecting", note:"The long haul: Free Play, the castle and the shop.", trophies:[
      { id:"crest-collector",    name:"Crest Collector",        text:"Every House Crest piece in Year One.",   track:"crest:1" },
      { id:"crest-fanatic",      name:"Crest Fanatic",          text:"Every House Crest piece in Year Two.",   track:"crest:2" },
      { id:"ultra-collector",    name:"Ultra Collector",        text:"Every House Crest piece in Year Three.", track:"crest:3" },
      { id:"ultimate-collector", name:"The Ultimate Collector", text:"Every House Crest piece in Year Four.",  track:"crest:4" },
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
  ]
};
})());
