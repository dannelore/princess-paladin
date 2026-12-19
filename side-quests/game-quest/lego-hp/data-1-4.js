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
