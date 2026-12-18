/* ==========================================================================
   LEGO Harry Potter: Years 5–7 — everything there is to tick off
   /side-quests/game-quest/lego-hp/data-5-7.js

   Built from IGN's guide (ign.com/wikis/lego-harry-potter-years-5-7) on
   17 December 2026. The hints are our own short versions; each level links
   back to IGN's walkthrough, and the House Crests (four a level, with too
   many steps to sum up) link to IGN's crest page.

   Same shape as data-1-4.js; the page draws whichever game is picked. Ids
   are what get saved, so don't rename one once it has been ticked.

   How the 200 Gold Bricks add up:
     96  four per story level: finish it, True Wizard, its Student in Peril,
         and all four House Crests
     14  one per lesson
      1  the bonus level (open once every level has True Wizard)
     36  Students in Peril in Free Roam (IGN lists 37 spots)
     37  hidden in Free Roam
     16  bought at Borgin & Burkes in Knockturn Alley
   ========================================================================== */

window.LEGO_GAMES = window.LEGO_GAMES || [];
window.LEGO_GAMES.push((() => {

const IGN = "https://www.ign.com/wikis/lego-harry-potter-years-5-7/";

return {
  id: "5-7",
  title: "Years 5–7",
  doc: "sidequest/lego-hp-5-7",
  cache: "pp_lego_hp_57",
  ign: IGN,
  guide: IGN + "Walkthrough",
  checked: "17 December 2026",
  tabs: { hogwarts: "Free Roam", extras: "Shop & lessons" },
  yearBricks: false,
  castleStudents: 36,        // what the Gold Brick count uses; IGN lists 37 spots
  freePlay: "Play each level once for the story, then again in Free Play with the right characters for the four House Crests, the student and the tokens. Four Gold Bricks a level: the story, True Wizard, the student and all four crests.",
  castleIntro: "Everything outside the story levels, place by place. Found Red Bricks still have to be bought. IGN lists 37 Free Roam students but counts 36 Gold Bricks for them, so one is probably a repeat.",

  levelLinks: l => [["Walkthrough", IGN + l.slug], ["Crests", IGN + "All_House_Crest_Locations"]],
  charLink: () => IGN + "How_To_Unlock_All_Characters",
  charIntro: "Everyone IGN lists, in shop order, leaving out the downloadable packs. That's 202 against the game's 200, so a couple are probably counted differently. Find the token, then buy the character at Madam Malkin's.",

  /* `stu` is where that level's Student in Peril is */
  years: [
    { key:"5", title:"Year Five", blurb:"Grimmauld Place, Dumbledore's Army, Umbridge and the Ministry.",
      levels:[
        { id:"y5l1", name:"Dark Times",          slug:"Dark_Times",          stu:"Drain pipe just past the playground: Dark Magic on the bars." },
        { id:"y5l2", name:"Dumbledore's Army",   slug:"Dumbledore%27s_Army", stu:"In a keg in the Hog's Head basement: Reducto the door, Dark Magic the lid." },
        { id:"y5l3", name:"Focus!",              slug:"Focus!",              stu:"In the fireplace near the end: Aguamenti the flames." },
        { id:"y5l4", name:"Kreacher Discomforts",slug:"Kreacher_Discomforts",stu:"Give the carpet to the painting, Reducto the silver thing, drop down, beat the spider." },
        { id:"y5l5", name:"A Giant Virtuoso",    slug:"A_Giant_Virtuoso",    stu:"Stuck in a log: fireworks from the Weasley Box off to the right." },
        { id:"y5l6", name:"A Veiled Threat",     slug:"A_Veiled_Threat",     stu:"Round Death Eater room: a pet digs them out of the dirt on the right." }
      ]},
    { key:"6", title:"Year Six", blurb:"Slughorn, the Burrow at Christmas, Sectumsempra and the cave.",
      levels:[
        { id:"y6l1", name:"Out of Retirement",        slug:"Out_of_Retirement",        stu:"Top of Weasleys' Wizard Wheezes: Sticky Trainers, climb, teleport, Diffindo the red box." },
        { id:"y6l2", name:"Just Desserts",            slug:"Just_Desserts",            stu:"Dark Magic the balcony door, then Hermione's puzzle on the right." },
        { id:"y6l3", name:"A Not So Merry Christmas", slug:"A_Not_So_Merry_Christmas", stu:"Far left after the attack: fix the water vehicle, then the blue carrot machine." },
        { id:"y6l4", name:"Love Hurts",               slug:"Love_Hurts",               stu:"In the bathroom: Dark Magic the thing trapping them." },
        { id:"y6l5", name:"Felix Felicis",            slug:"Felix_Felicis",            stu:"Forest: the Weasley Box up top buries a barrel; lift it out." },
        { id:"y6l6", name:"The Horcrux and the Hand", slug:"The_Horcrux_and_the_Hand", stu:"By Hagrid's hut: blast the Death Eater bothering them." }
      ]},
    { key:"7a", title:"Year Seven, Part 1", blurb:"The seven Harrys, the Ministry, Godric's Hollow, the tent and Malfoy Manor.",
      levels:[
        { id:"y7al1", name:"The Seven Harrys",  slug:"The_Seven_Harrys",          stu:"Backyard shed at the start: Lumos the vines." },
        { id:"y7al2", name:"Magic is Might",    slug:"Magic_is_Might",            stu:"A lift with a red-and-black lock: Dark Magic." },
        { id:"y7al3", name:"In Grave Danger",   slug:"In_Grave_Danger",           stu:"Dark Magic the mausoleum in the graveyard corner." },
        { id:"y7al4", name:"Sword and Locket",  slug:"Sword_and_Locket",          stu:"Frozen pond: Hermione Pad mushroom into the tree, Dark Magic the vines." },
        { id:"y7al5", name:"Lovegood's Lunacy", slug:"Lovegood%E2%80%99s_Lunacy", stu:"End of the path away from the house: Lumos the vines." },
        { id:"y7al6", name:"DOBBY!",            slug:"DOBBY!",                    stu:"Malfoy Manor: Reducto the silver lock on the chair." }
      ]},
    { key:"7b", title:"Year Seven, Part 2", blurb:"Gringotts, back to Hogwarts and the battle.",
      levels:[
        { id:"y7bl1", name:"The Thief's Downfall", slug:"The_Thief%E2%80%99s_Downfall", stu:"Inside the vault: Dark Magic the red-and-black cage." },
        { id:"y7bl2", name:"Back to School",       slug:"Back_to_School",              stu:"Room of Requirement hammock: hit them with a spell." },
        { id:"y7bl3", name:"Burning Bridges",      slug:"Burning_Bridges",             stu:"Plant on the right of the bridge: Dark Magic the bricks, then water it." },
        { id:"y7bl4", name:"Fiendfyre Frenzy",     slug:"Fiendfyre_Frenzy",            stu:"After the second barricade: knock them out of the hammock." },
        { id:"y7bl5", name:"Snape's Tears",        slug:"Snape%E2%80%99s_Tears",       stu:"Just before the troll: blast the Death Eater attacking them." },
        { id:"y7bl6", name:"The Flaw in the Plan", slug:"The_Flaw_in_the_Plan",        stu:"Safe in the rubble at the start: key character, then beat the Dementor." }
      ]}
  ],

  /* Free Roam, place by place. `region` starts a new heading. */
  areas: [
    { id:"gry", region:"Hogwarts", name:"Gryffindor Tower", items:[
      { id:"s-gry-fire",  kind:"student", text:"Common room: Aguamenti the fireplace." },
      { id:"g-boys-dorm", kind:"gold",    text:"Boys' dormitory: jump on the beds, build wings for the heater, Reducto its top." }
    ]},
    { id:"crc", name:"Common Room Corridor", items:[
      { id:"s-crc-snake",   kind:"student", text:"Harry opens the snake cabinet by the Slytherin entrance (Parseltongue)." },
      { id:"g-crc-banners", kind:"gold",    text:"Unroll all eight house banners high on the walls." }
    ]},
    { id:"raven", name:"Ravenclaw Corridor", items:[
      { id:"s-raven-wall", kind:"student", text:"Dark Magic on the red-and-black wall just inside." }
    ]},
    { id:"seventh", name:"7th Floor Corridor", items:[
      { id:"g-seventh-chest", kind:"gold",    text:"Dark Magic the black chest outside Slughorn's office." },
      { id:"s-seventh-web",   kind:"student", text:"Spider web left of the Room of Requirement." },
      { id:"r-stud-magnet",   kind:"red",     name:"Stud Magnet", text:"Break the silver statue left of the Room of Requirement door." }
    ]},
    { id:"stairs", name:"Grand Staircase", items:[
      { id:"g-stairs-wall",  kind:"gold",    text:"Diffindo the red wall above the exit." },
      { id:"s-stairs-chest", kind:"student", text:"Diffindo the red lock on the chest." }
    ]},
    { id:"entrance", name:"Entrance Hall", items:[
      { id:"g-entrance-torches", kind:"gold",    text:"Light all six torches." },
      { id:"s-entrance-knight",  kind:"student", text:"Inside a knight statue." }
    ]},
    { id:"ghe", name:"Great Hall Entrance", items:[
      { id:"g-ghe-filch",     kind:"gold",    text:"Focus on Filch, then bring him the broom from the trolley left of the stairs." },
      { id:"s-ghe-lamp",      kind:"student", text:"Up the right wall in vines: Deluminator light to the lamp beside them." },
      { id:"r-crest-detect",  kind:"red",     name:"Hogwarts Crest Detector", text:"Dark Magic the cabinet, build the car, it drives off and leaves the brick." }
    ]},
    { id:"greathall", name:"Great Hall", items:[
      { id:"g-gh-platters", kind:"gold",    text:"Magic the lids off all three gold platters." },
      { id:"s-gh-plate",    kind:"student", text:"Left corner, under the silver dish cover." },
      { id:"r-char-studs",  kind:"red",     name:"Character Studs", text:"Dark Magic the cabinet on the back wall as you come in." }
    ]},
    { id:"library", name:"Library", items:[
      { id:"g-library-books", kind:"gold",    text:"Return all five yellow books: by the owl, through the pet tube, the rune cabinet jar on the gramophone, the book trolley, and swept out of the web." },
      { id:"s-library-pool",  kind:"student", text:"Dangling from the ceiling: Hermione Pad pool, fill it with Aguamenti." },
      { id:"r-fall-rescue",   kind:"red",     name:"Fall Rescue", text:"A Ravenclaw at the big portrait, Diffindo the key, open the door beside it." }
    ]},
    { id:"corridor", name:"Classroom Corridor", items:[
      { id:"g-corridor-statues", kind:"gold",    text:"Spectrespecs, build two statues by the gate, put them on their pedestals." },
      { id:"s-corridor-cabinet", kind:"student", text:"Reducto the lock on the cabinet right of the Potions classroom." }
    ]},
    { id:"potions", name:"Potions Classroom", items:[
      { id:"g-potions-window", kind:"gold",    text:"In a window alcove on the left." },
      { id:"s-potions-web",    kind:"student", text:"Stuck in a spider web." }
    ]},
    { id:"dada", name:"Defence Against the Dark Arts", items:[
      { id:"g-dada-stairs",   kind:"gold",    text:"Under the stairs up to the office." },
      { id:"s-dada-hanging",  kind:"student", text:"Hanging from the staircase in the corner." },
      { id:"r-extra-hearts",  kind:"red",     name:"Extra Hearts", text:"Dark Magic the horse skeleton left of the door, then hit it twice." }
    ]},
    { id:"charms", name:"Aguamenti (Charms) Classroom", items:[
      { id:"g-charms-seats", kind:"gold",    text:"In the little nook on the right of the seats." },
      { id:"s-charms-fire",  kind:"student", text:"Ringed by fire: Aguamenti." }
    ]},
    { id:"diffindo", name:"Diffindo Classroom", items:[
      { id:"g-diffindo-wall",   kind:"gold",    text:"Diffindo the red wall." },
      { id:"s-diffindo-banner", kind:"student", text:"Hit the Hogwarts banners into platforms, then unfold the Slytherin one." }
    ]},
    { id:"divclass", name:"Divination Classroom", items:[
      { id:"g-div-cups",     kind:"gold",    text:"Behind a stack of cups in the corner by the screen." },
      { id:"s-div-teacups",  kind:"student", text:"Behind the teacups on the left: hit the cups." },
      { id:"r-token-detect", kind:"red",     name:"Character Token Detector", text:"Lid on the box, bounce to the stairs, Spectrespecs, build the crystal-ball table, hit the ball." }
    ]},
    { id:"divcourt", name:"Divination Courtyard", items:[
      { id:"g-divcourt-plant", kind:"gold",    text:"Spectrespecs, build onto the big plant, ride its air stream." },
      { id:"s-divcourt-wall",  kind:"student", text:"Stuck to the wall: Aguamenti the things holding them." },
      { id:"r-invincible",     kind:"red",     name:"Invincibility", text:"Aguamenti the dry plant, then smash the plants that grow by the entrance." }
    ]},
    { id:"astronomy", name:"Astronomy Tower", items:[
      { id:"s-astro-snake", kind:"student", text:"Solve the snake puzzle to open the trap door." },
      { id:"r-fast-magic",  kind:"red",     name:"Fast Magic", text:"Dark Magic every red candle round the edge." }
    ]},
    { id:"courtyards", name:"Small & Clocktower Courtyards", items:[
      { id:"s-small-lamp",    kind:"student", text:"Small Courtyard: Deluminator light to the lamp by the student." },
      { id:"r-ghost-studs",   kind:"red",     name:"Collect Ghost Studs", text:"Small Courtyard: Diffindo the red patch on the tree at the back. Buy it early." },
      { id:"g-clock-weasley", kind:"gold",    text:"Clocktower Courtyard: open the Weasley Box in the corner, climb the vines." }
    ]},
    { id:"herbology", name:"Herbology", items:[
      { id:"g-herb-black",   kind:"gold",    text:"Courtyard: Dark Magic the black plant." },
      { id:"s-herb-bully",   kind:"student", text:"Courtyard, far left: blast the bully spraying them." },
      { id:"g-herb-mower",   kind:"gold",    text:"Greenhouse: Diffindo the back wall, build the mower, hoover up five carrots." },
      { id:"s-herb-bucket",  kind:"student", text:"Classroom: fill the bucket with Aguamenti and water the plant." }
    ]},
    { id:"storage", name:"Hogwarts Storage Room", items:[
      { id:"s-storage-cabinet", kind:"student", text:"Dark Magic the red-and-black cabinet." }
    ]},
    { id:"weasley", name:"Weasley Courtyard", items:[
      { id:"g-weasley-wall",     kind:"gold",    text:"Your partner raises the buried Weasley Wall on the right; climb it." },
      { id:"s-weasley-banner",   kind:"student", text:"Reducto the silver panel under the arch, Sticky Trainers up the wall, unroll the Hufflepuff banner." },
      { id:"r-super-strength",   kind:"red",     name:"Super Strength", text:"Dark Magic under the walkway by the design room door." }
    ]},
    { id:"grounds", name:"The grounds & Hagrid's", items:[
      { id:"g-hagrid-handle", kind:"gold",    text:"Pull the strong handle by the door of the hut." },
      { id:"s-hagrid-vines",  kind:"student", text:"Left side of the hut: Lumos the vines." },
      { id:"r-fast-dig",      kind:"red",     name:"Fast Dig", text:"Spectrespecs, then put the invisible bricks into the owl stand." }
    ]},
    { id:"thestral", name:"Thestral Enclosure", items:[
      { id:"g-thestral-fly",  kind:"gold", text:"Fly a Thestral up to it." },
      { id:"r-regen-hearts",  kind:"red",  name:"Regenerate Hearts", text:"Dark Magic the red-and-black rock near the front." }
    ]},
    { id:"quidditch", name:"Quidditch Pitch", items:[
      { id:"g-quidditch-trench", kind:"gold", text:"Fly down into the trench round the pitch." }
    ]},
    { id:"lake", name:"The lake", items:[
      { id:"g-lake-mushroom", kind:"gold",    text:"Hermione Pad mushroom, then jump up to it." },
      { id:"s-lake-docks",    kind:"student", text:"Docks: Dark Magic the barrier on the right." },
      { id:"r-score-x10",     kind:"red",     name:"Score x10", text:"Reducto the statue by the way in." }
    ]},

    { id:"station", region:"Hogsmeade", name:"Hogsmeade Station", items:[
      { id:"g-station-clock",  kind:"gold",    text:"Magic the big clock until it falls." },
      { id:"s-station-machine",kind:"student", text:"Red machine on the right: Hermione Pad, Reducto the silver piece, fit it back, pull the lever." },
      { id:"r-rb-detect",      kind:"red",     name:"Red Brick Detector", text:"Dark Magic the lock on the station sign, then hit its middle." }
    ]},
    { id:"village", name:"Hogsmeade Village & paths", items:[
      { id:"g-village-vault",  kind:"gold",    text:"Village: a key character opens the vault." },
      { id:"s-village-frozen", kind:"student", text:"Top of the hill, frozen: Deluminator light from the bottom lamp to the one above them." },
      { id:"r-score-x6",       kind:"red",     name:"Score x6", text:"Deluminator light from the lamp by the entrance to the one by the ice block; open the post box." },
      { id:"r-score-x2",       kind:"red",     name:"Score x2", text:"Spectrespecs, then build the snowman on the path back to Hogwarts." },
      { id:"g-path-toys",      kind:"gold",    text:"Hogsmeade path: Reducto the padlock by the school gate, ride a pool toy, collect the studs." },
      { id:"g-winter-handle",  kind:"gold",    text:"Path (winter): pull the strong handle at the far end." },
      { id:"s-winter-bin",     kind:"student", text:"Path (winter): Reducto the locked bin." },
      { id:"s-school-chest",   kind:"student", text:"School path: Lumos the vines off the chest, open it." },
      { id:"r-score-x8",       kind:"red",     name:"Score x8", text:"School path: Hermione's pink pad by the owl stand makes a scarecrow; magic it." }
    ]},

    { id:"london", region:"London & Diagon Alley", name:"London & King's Cross", items:[
      { id:"g-london-guitar",  kind:"gold",    text:"Magic the guitar in the shop window and let them dance." },
      { id:"s-london-mailbox", kind:"student", text:"Hit the red post box outside the Leaky Cauldron." },
      { id:"r-gb-detect",      kind:"red",     name:"Gold Brick Detector", text:"Put the rubbish into the two black bins by the yellow skip, then empty them." },
      { id:"g-kings-tube",     kind:"gold",    text:"King's Cross: send a pet through the tube near the bottom." },
      { id:"s-kings-clock",    kind:"student", text:"King's Cross: hit the clock over the platform." },
      { id:"r-score-x4",       kind:"red",     name:"Score x4", text:"King's Cross: Diffindo the red pillar by the owl." },
      { id:"g-cafe-oven",      kind:"gold",    text:"Café: pull the strong handle on the oven." },
      { id:"s-cafe-sink",      kind:"student", text:"Café, at the back: Dark Magic the sink." }
    ]},
    { id:"leaky", name:"The Leaky Cauldron", items:[
      { id:"g-leaky-glasses", kind:"gold",    text:"Put the three green glasses back on the bar." },
      { id:"s-leaky-web",     kind:"student", text:"In a spider web on the wall." }
    ]},
    { id:"diagon", name:"Diagon Alley", items:[
      { id:"g-diagon-gap",     kind:"gold",    text:"In the gap between Weasleys' Wizard Wheezes and the shop to its left." },
      { id:"g-wheezes-block",  kind:"gold",    text:"Wheezes, first floor: Dark Magic the black block." },
      { id:"s-wheezes-web",    kind:"student", text:"Wheezes, second floor: in a spider web." },
      { id:"g-malkin-room",    kind:"gold",    text:"Madam Malkin's: hit the left changing room at the top of the little stairs." },
      { id:"s-malkin-curtain", kind:"student", text:"Madam Malkin's: open the curtains on the right." }
    ]},
    { id:"knockturn", name:"Knockturn Alley", items:[
      { id:"g-borgin-mirror", kind:"gold",    text:"Borgin & Burkes: in front of the mirror in the middle of the shop." },
      { id:"s-knockturn-rock",kind:"student", text:"End of the alley: Dark Magic the big rock." }
    ]},

    { id:"campsite", region:"The campsite", name:"The campsite", items:[
      { id:"g-camp-chest",     kind:"gold",    text:"Tent: Dark Magic the black chest behind the bunks on the right." },
      { id:"g-camp-balloons",  kind:"gold",    text:"Cliff: Dark Magic the black rock, then pop all three balloons with the cannon." },
      { id:"s-camp-tent",      kind:"student", text:"Back of the tent, in vines: Deluminator light from the front lamp." },
      { id:"s-camp-forest",    kind:"student", text:"Forest, left of the owl: Aguamenti the plant." },
      { id:"r-christmas",      kind:"red",     name:"Christmas", text:"Pull up the big red toadstool, ride it, squash the five that pop up." }
    ]}
  ],

  counters: [
    { id:"bbGold",     label:"Gold Bricks bought",  max:16,  gold:true, note:"At Borgin & Burkes in Knockturn Alley" }
  ],

  /* every character, in shop order: [name, cost in studs, where]. `where` is
     a level id when the token is in a story level, "start" for the three you
     begin with, otherwise the place and a short clue. Saved as found:<slug>
     and got:<slug>. A cost of 0 means IGN doesn't give one. */
  chars: [
    ["Harry Potter",0,"start"],
    ["Hermione Granger",0,"start"],
    ["Ron Weasley",0,"start"],
    ["Harry (Brown Jacket)",32500,"y7bl4"],
    ["Harry (Godric's Hollow)",25000,"y7al3"],
    ["Harry (Locket)",105000,"y7al4"],
    ["Harry (Pyjamas)",135000,"Gryffindor Common Room: dart at Malfoy's picture"],
    ["Harry (Christmas)",110000,"y6l2"],
    ["Harry (Winter)",85000,"Hogsmeade Village: the 7 icicles outside the Three Broomsticks"],
    ["Harry (Albert Runcorn)",30000,"y7al2"],
    ["Hermione (Grey Coat)",62500,"y7al4"],
    ["Hermione (Ministry)",57500,"Campsite (Cliff): rock by the Stag Patronus"],
    ["Hermione (Mafalda)",125000,"y7al2"],
    ["Hermione (Gringotts)",85000,"y7bl1"],
    ["Hermione (Cardigan)",125000,"Classroom Corridor: the chess game"],
    ["Hermione (Red Dress)",57500,"y7al1"],
    ["Hermione (Jumper)",125000,"y5l6"],
    ["Hermione (Scarf)",125000,"y5l2"],
    ["Hermione (Ball Gown)",25000,"Gryffindor Common Room: stack the books into stairs"],
    ["Ron (Blue Pyjamas)",25000,"Common Room Corridor: rune cabinet by Hufflepuff's"],
    ["Ron (Quidditch)",82500,"Quidditch Pitch: fly through it"],
    ["Ron (Green Shirt)",60000,"Great Hall Entrance: Sticky Trainers, then Reducto the chest"],
    ["Ron (Red Sweater)",62500,"Charms Corridor: give the sword to the armour"],
    ["Ron (Reg Cattermole)",75000,"y7al2"],
    ["Ron (Underwear)",60000,"y7al4"],
    ["Ron (Wedding)",95000,"y7al1"],
    ["Ron (Winter Clothes)",45000,"Campsite (Snow): the three frozen trees"],
    ["Dragomir Despard",40000,"Campsite (River): Diffindo the red wall"],
    ["Professor Dumbledore",1000000,"y6l6"],
    ["Dumbledore (Cursed)",1000000,"y6l1"],
    ["Dumbledore (Young)",1000000,"Grand Staircase: by Dumbledore's office"],
    ["Professor McGonagall",80000,"Astronomy Tower: the vault"],
    ["McGonagall (Black)",80000,"y7bl3"],
    ["McGonagall (Pyjamas)",80000,"Gryffindor Common Room: carry the lamp light"],
    ["Professor Flitwick",200000,"Diffindo Classroom: Aguamenti the tank"],
    ["Professor Snape",250000,"y7bl5"],
    ["Snape (Underwear)",250000,"y5l3"],
    ["Mad-Eye Moody",10000,"y7al1"],
    ["Professor Slughorn",10000,"y6l4"],
    ["Slughorn (Pyjamas)",10000,"y6l1"],
    ["Slughorn (Young)",10000,"Herbology Greenhouse: Dark Magic behind the Diffindo wall"],
    ["Remus Lupin",10000,"Campsite: the three cow skeletons"],
    ["Madam Hooch",30000,"Quidditch Pitch: fly through it"],
    ["Madam Pomfrey",10000,"Hufflepuff Corridor: plant under a portrait"],
    ["Madam Irma Pince",20000,"Library: Dark Magic the chest"],
    ["Professor Sprout",250000,"y6l5"],
    ["Professor Trelawney",250000,"Divination Classroom: Aguamenti the water cooler"],
    ["Charity Burbage",20000,"Potions Classroom: free the four frogs"],
    ["Professor Grubbly-Plank",20000,"The grounds: water the plants by the stone circle"],
    ["Hagrid",500000,"y6l5"],
    ["Hagrid (Wedding)",500000,"y6l6"],
    ["Argus Filch",20000,"Weasley Storage: rune cabinet"],
    ["Ginny Weasley",100000,"y6l4"],
    ["Ginny (Dress)",100000,"Divination Courtyard: the three baskets"],
    ["Ginny (Pyjamas)",100000,"Gryffindor Common Room: portrait by the entrance"],
    ["Fred Weasley",60000,"Weasleys' Wizard Wheezes: box by the code board"],
    ["Fred (Winter)",60000,"Hogsmeade Path (Winter): cart by the owl stand"],
    ["Fred (Pyjamas)",60000,"Weasleys' Wizard Wheezes: purple box by the code board"],
    ["Fred (OWLs)",60000,"Weasley Courtyard: Aguamenti the small tank"],
    ["George Weasley",60000,"Weasleys' Wizard Wheezes: box left of the code board"],
    ["George (Winter)",60000,"Hogsmeade Path (Winter): shake the frozen tree"],
    ["George (Pyjamas)",60000,"Weasleys' Wizard Wheezes: the three Pygmy Puff cages"],
    ["George (OWLs)",60000,"Weasley Courtyard: the three house banners"],
    ["Neville Longbottom",50000,"y5l5"],
    ["Neville (Tank Top)",50000,"Hufflepuff Corridor: Reducto the chest"],
    ["Neville (Cardigan)",50000,"y7bl3"],
    ["Neville (Pyjamas)",50000,"Divination Classroom: the three cups by the door"],
    ["Neville (Winter)",50000,"y5l2"],
    ["Neville (Waiter)",250000,"Divination Courtyard: Spectrespecs bricks"],
    ["Seamus Finnegan",10000,"y7bl3"],
    ["Seamus (Winter)",10000,"Hogsmeade Village: dig in the snow piles"],
    ["Parvati Patil",10000,"Hogsmeade Village: cart at the end of the path"],
    ["Dean Thomas",50000,"Great Hall Entrance: behind the sculpture, back right"],
    ["Dean (Winter)",50000,"Hogsmeade Village: dig in the snow piles"],
    ["Cormac McLaggen",55000,"7th Floor Corridor: swing the four chandeliers"],
    ["Cormac (Suit)",55000,"y6l2"],
    ["Katie Bell",70000,"Thestral Enclosure: Dark Magic the rock below"],
    ["Lavender Brown",10000,"Aguamenti Classroom: hit the corner statue three times"],
    ["Draco Malfoy",1000000,"DADA Classroom: Dark Magic the chest"],
    ["Draco (Suit)",1000000,"y6l4"],
    ["Draco (Sweater)",1000000,"Slytherin Corridor: Parseltongue gate"],
    ["Vincent Crabbe",60000,"7th Floor Corridor: suit of armour on the right"],
    ["Crabbe (Jumper)",60000,"The lake: strong handle by the stairs"],
    ["Gregory Goyle",60000,"y7bl4"],
    ["Goyle (Jumper)",60000,"Slytherin Corridor: Aguamenti the snake's tank"],
    ["Blaise Zabini",80000,"Common Room Corridor: Dark Magic above the common room"],
    ["Blaise (Black Shirt)",80000,"7th Floor Corridor: light the four pillars"],
    ["Slytherin Twin #1",30000,"Knockturn Alley: the lobster cages"],
    ["Slytherin Twin #2",20000,"Knockturn Alley: the spider cage"],
    ["Luna Lovegood",50000,"School Path: dig up the bricks"],
    ["Luna (Blue Jumper)",50000,"Thestral Enclosure: the tree on the right"],
    ["Luna (Overalls)",50000,"Hogsmeade Station: Reducto the silver box"],
    ["Luna (Pink Dress)",150000,"Ravenclaw Corridor: Spectrespecs knocker"],
    ["Luna (Purple Coat)",50000,"y7al5"],
    ["Luna (Yellow Dress)",150000,"7th Floor Corridor: armour by the entrance"],
    ["Anthony Goldstein",20000,"Library: a Ravenclaw at the portrait"],
    ["Padma Patil",10000,"Thestral Enclosure: dig with a pet"],
    ["Cho Chang",75000,"Aguamenti Classroom: lamp light, upper level"],
    ["Cho (Winter)",75000,"y5l2"],
    ["Penelope Clearwater",60000,"Great Hall: rune cabinet, then the three candles"],
    ["Marcus Belby",90000,"Ravenclaw Corridor: Dark Magic the barrier"],
    ["Marietta Edgecombe",10000,"Hogsmeade Village: jump on the vault"],
    ["Michael Corner",50000,"Hogsmeade Path (Winter): Reducto the barrel"],
    ["Justin Finch-Fletchley",20000,"Diffindo Classroom: hit the vacuum cleaner"],
    ["Susan Bones",50000,"Entrance Hall: give the sword to the armour"],
    ["Hannah Abbott",10000,"Diffindo Classroom: Spectrespecs bricks"],
    ["Zacharias Smith",20000,"Grand Staircase: Diffindo the red wall"],
    ["Fang",10000,"y6l5"],
    ["Dobby",750000,"y7al6"],
    ["Kreacher",100000,"y5l4"],
    ["Bogrod",100000,"y7bl1"],
    ["Griphook",150000,"y7bl1"],
    ["Lord Voldemort",25000000,"y7bl6"],
    ["Tom Riddle",2000000,"y7bl4"],
    ["Tom Riddle (Orphanage)",2000000,"y6l6"],
    ["Bellatrix Lestrange",3750000,"y7bl6"],
    ["Bellatrix (Azkaban)",3750000,"The grounds: Hermione Pad by Hagrid's hut"],
    ["Lucius Malfoy",250000,"Campsite (Gate): Dark Magic the plant on the left"],
    ["Lucius (Death Eater)",0,"y5l6"],
    ["Narcissa Malfoy",70000,"Borgin & Burkes: Aguamenti the tank"],
    ["Wormtail",1000000,"y7al6"],
    ["Fenrir Greyback",1000000,"y7bl5"],
    ["Death Eater",250000,"y7bl5"],
    ["Alecto Carrow",20000,"y7bl2"],
    ["Amycus Carrow",20000,"y7bl2"],
    ["Albert Runcorn",20000,"Campsite (Tent): the fishing rod"],
    ["Bathilda (Snake)",200000,"y7al3"],
    ["Antonin Dolohov",200000,"Astronomy Tower: the yellow telescope"],
    ["Dolohov (Workman)",200000,"Café: Dark Magic the cabinet"],
    ["Professor Umbridge",125000,"y5l5"],
    ["Umbridge (Wizengamot)",125000,"DADA Classroom: Dark Magic the chest"],
    ["Grindelwald (Old)",200000,"Astronomy Tower: Diffindo the red globe"],
    ["Grindelwald (Young)",200000,"Astronomy Tower: rune cabinet"],
    ["Scabior",650000,"Campsite (Gate): Dark Magic the plant on the right"],
    ["Snatcher",30000,"Campsite: Dark Magic the black plant at the back"],
    ["Thorfinn Rowle",60000,"Café: Dark Magic the teapot"],
    ["Yaxley",260000,"Campsite: Dark Magic the black plant on the left"],
    ["Aberforth Dumbledore",20000,"y7bl2"],
    ["Arthur Weasley",20000,"y5l4"],
    ["Arthur (Cardigan)",20000,"Herbology Greenhouse: Hermione Pad cactus"],
    ["Arthur (Suit)",20000,"y5l1"],
    ["Arthur (Torn Suit)",20000,"Weasley Storage: the white cabinet"],
    ["Molly Weasley",750000,"y6l3"],
    ["Molly (Apron)",750000,"y5l3"],
    ["Bill Weasley (Wedding)",10000,"y6l3"],
    ["Fleur Delacour",10000,"Campsite: Aguamenti the dry plant"],
    ["Charlie Weasley",30000,"Weasley Courtyard: Sticky Trainers up the wall"],
    ["Percy Weasley",30000,"Campsite: the three frogs by the pond"],
    ["Sirius Black",10000,"y5l4"],
    ["Sirius (Azkaban)",250000,"Knockturn Alley: behind the lobster cages"],
    ["Nymphadora Tonks",1250000,"Quidditch Pitch: fly through it"],
    ["Tonks (Pink Coat)",125000,"y6l3"],
    ["Dedalus Diggle",20000,"Grand Staircase: the spider webs at the top"],
    ["Hestia Jones",20000,"Leaky Cauldron: launch off the stools"],
    ["Kingsley Shacklebolt",20000,"y7bl6"],
    ["Mundungus Fletcher",80000,"Diagon Alley: table by the ice cream shop"],
    ["Ollivander",60000,"y7al6"],
    ["Emmeline Vance",30000,"y5l5"],
    ["Cornelius Fudge",200000,"Herbology Courtyard: Aguamenti the flowers"],
    ["Fudge (Wizengamot)",200000,"y5l6"],
    ["Dirk Cresswell",10000,"7th Floor Corridor: rune cabinet"],
    ["Gregorovitch",750000,"Diagon Alley: Lumos the grate by Ollivanders"],
    ["Mafalda Hopkirk",60000,"London: wash away the LEGO head"],
    ["Reg Cattermole",60000,"Campsite: grow the flowers, then smash them"],
    ["Mary Cattermole",10000,"London: wash away the LEGO brick"],
    ["Ministry Guard",10000,"London: key character opens the safe"],
    ["Madam Malkin",30000,"Madam Malkin's: the rack of robes"],
    ["Madam Rosmerta",50000,"y6l2"],
    ["Ernie Prang",100000,"Grand Staircase: rune cabinet"],
    ["Regulus Black",1000000,"Grand Staircase: pillar left of Dumbledore's office"],
    ["Rita Skeeter",30000,"Bridge Courtyard: the four flowers"],
    ["Rufus Scrimgeour",900000,"London: lamp light by the safe"],
    ["Mrs. Black",250000,"Borgin & Burkes: Dark Magic the chest on the left"],
    ["Xenophilius Lovegood",30000,"y7al4"],
    ["Xenophilius Lovegood (Luna)",30000,"y7al5"],
    ["Xenophilius (Wedding)",30000,"Campsite: rune cabinet in the tent"],
    ["Elphias Doge",10000,"y5l1"],
    ["James Potter (Ghost)",200000,"Campsite (Cliff): the Stag Patronus"],
    ["James Potter (Young)",200000,"School Path: strong handle by the gate"],
    ["Lily Potter",200000,"y7al3"],
    ["Lily (Young Casual)",200000,"Hogsmeade Path: Reducto the padlock by the exit"],
    ["Vernon Dursley",50000,"Café kitchen: wash up the dishes"],
    ["Petunia Dursley",60000,"Café: the chalkboard"],
    ["Petunia (Green Coat)",60000,"Café: the four clocks"],
    ["Dudley Dursley",80000,"Café: green mug at the coffee machine"],
    ["Dudley (Grey Top)",120000,"y5l1"],
    ["Dudley (Shirt)",120000,"King's Cross: the pet tube"],
    ["Dudley's Gang Member",10000,"y5l3"],
    ["Mrs. Cole",40000,"Café kitchen: by the sink"],
    ["Milkman",80000,"y6l1"],
    ["Mrs. Figg",60000,"Leaky Cauldron: an upstairs room"],
    ["Muggle Orphan",250000,"King's Cross: yellow ring by the news stand"],
    ["Station Guard",10000,"Hogsmeade Station: relight the lamp posts"],
    ["Waitress (Treats)",10000,"King's Cross: the newspaper stand"],
    ["Waitress (Luchino)",30000,"Weasley Storage: the radio"],
    ["Skeleton",5000000,"y7al5"],
    ["The Bloody Baron",50000,"Great Hall: Slytherin banner behind the staff table"],
    ["Fat Friar",50000,"Great Hall: the fruit bowl by the fireplace"],
    ["Fat Lady",30000,"Common Room Corridor: banners by the Fat Lady"],
    ["The Grey Lady",50000,"y7bl3"],
    ["Moaning Myrtle",200000,"Ravenclaw Corridor: Reducto the three silver things"],
    ["Professor Binns",50000,"The lake: key character opens the vault"]
  ],

  extras: [
    { title:"The shops", text:"Gold Bricks at Borgin & Burkes, Red Brick extras once found. Characters have their own tab.",
      counters:["bbGold"],
      ticksIntro:"Red Bricks on sale from the start:",
      ticks:[
        { id:"buy:r-comedy-specs",   kind:"red", name:"Comedy Specs" },
        { id:"buy:r-advanced-guide", kind:"red", name:"Advanced Guide" },
        { id:"buy:r-disguise",       kind:"red", name:"Disguise" },
        { id:"buy:r-carrot",         kind:"red", name:"Carrot Wands" }
      ], done:"All four bought." },
    { title:"The bonus level",
      text:"Opens once every story level has True Wizard. Collect 1,000,000 studs without the Red Brick multipliers.",
      ticks:[ { id:"bonus", kind:"gold", text:"Bonus level done." } ], done:"Done." },
    { title:"Lessons", wide:true, count:true, plain:true,
      text:"Fourteen, one Gold Brick each, as the story goes. The Lessons Learned trophy needs them done in single player.",
      ticks:[
        { id:"lesson:dada",       kind:"gold", text:"Defence Against the Dark Arts banned" },
        { id:"lesson:thestrals",  kind:"gold", text:"Thestrals" },
        { id:"lesson:duelling",   kind:"gold", text:"Duelling" },
        { id:"lesson:diffindo",   kind:"gold", text:"Diffindo" },
        { id:"lesson:patronus",   kind:"gold", text:"Patronus Charm" },
        { id:"lesson:grawp",      kind:"gold", text:"Grawp befriended" },
        { id:"lesson:focus",      kind:"gold", text:"Focus" },
        { id:"lesson:weasley",    kind:"gold", text:"Weasley Boxes" },
        { id:"lesson:specs",      kind:"gold", text:"Spectrespecs" },
        { id:"lesson:draught",    kind:"gold", text:"Draught of Living Death" },
        { id:"lesson:vial",       kind:"gold", text:"Slughorn's vial" },
        { id:"lesson:aguamenti",  kind:"gold", text:"Aguamenti" },
        { id:"lesson:reducto",    kind:"gold", text:"Reducto" },
        { id:"lesson:apparition", kind:"gold", text:"Apparition" }
      ], done:"All fourteen done." }
  ],

  trophyNote: "IGN's list has 49 achievements; PlayStation adds the platinum.",
  trophyGroups: [
    { id:"story", title:"Story", note:"One for every level and every Year: these pop as you play.", trophies:[
      { id:"dark-times",       name:"Albus Percival Wulfric Brian", text:"Finish Dark Times.",           track:"level:y5l1" },
      { id:"dumbledores-army", name:"Off the Beaten Track",         text:"Finish Dumbledore's Army.",    track:"level:y5l2" },
      { id:"focus",            name:"Attempt to Resist",            text:"Finish Focus!",                track:"level:y5l3" },
      { id:"kreacher",         name:"Did Santa Eat That Cake?",     text:"Finish Kreacher Discomforts.", track:"level:y5l4" },
      { id:"giant",            name:"Accordion to Grawp",           text:"Finish A Giant Virtuoso.",     track:"level:y5l5" },
      { id:"veiled",           name:"He's Back!",                   text:"Finish A Veiled Threat.",      track:"level:y5l6" },
      { id:"year5",            name:"Phoenix Rising",               text:"Finish Year Five.",            track:"story:5" },
      { id:"retirement",       name:"Chair-ismatic",                text:"Finish Out of Retirement.",    track:"level:y6l1" },
      { id:"desserts",         name:"The Slug Club",                text:"Finish Just Desserts.",        track:"level:y6l2" },
      { id:"christmas",        name:"Weasleys' Wizard Woes",        text:"Finish A Not So Merry Christmas.", track:"level:y6l3" },
      { id:"love-hurts",       name:"Sectumsempra",                 text:"Finish Love Hurts.",           track:"level:y6l4" },
      { id:"felix",            name:"A Riddle Revealed",            text:"Finish Felix Felicis.",        track:"level:y6l5" },
      { id:"horcrux-hand",     name:"Dumbledore's Demise",          text:"Finish The Horcrux and the Hand.", track:"level:y6l6" },
      { id:"year6",            name:"I am the Half-Blood Prince",   text:"Finish Year Six.",             track:"story:6" },
      { id:"seven-harrys",     name:"Cake or Death Eater?",         text:"Finish The Seven Harrys.",     track:"level:y7al1" },
      { id:"magic-might",      name:"A Wise Disguise",              text:"Finish Magic is Might.",       track:"level:y7al2" },
      { id:"grave-danger",     name:"Shedding Skin",                text:"Finish In Grave Danger.",      track:"level:y7al3" },
      { id:"sword-locket",     name:"Soul Searching",               text:"Finish Sword and Locket.",     track:"level:y7al4" },
      { id:"lovegood",         name:"The Tale of the Three Brothers", text:"Finish Lovegood's Lunacy.",  track:"level:y7al5" },
      { id:"dobby",            name:"Here Lies a Free Elf",         text:"Finish DOBBY!",                track:"level:y7al6" },
      { id:"year7a",           name:"To Be Continued",              text:"Finish Year Seven, Part 1.",   track:"story:7a" },
      { id:"thief",            name:"That's Unfortunate",           text:"Finish The Thief's Downfall.", track:"level:y7bl1" },
      { id:"back-to-school",   name:"Undesirable No. 1",            text:"Finish Back to School.",       track:"level:y7bl2" },
      { id:"bridges",          name:"You and Whose Army?",          text:"Finish Burning Bridges.",      track:"level:y7bl3" },
      { id:"fiendfyre",        name:"Wit Beyond Measure...",        text:"Finish Fiendfyre Frenzy.",     track:"level:y7bl4" },
      { id:"snapes-tears",     name:"Kick the Bucket",              text:"Finish Snape's Tears.",        track:"level:y7bl5" },
      { id:"flaw",             name:"Voldemort's Demise",           text:"Finish The Flaw in the Plan.", track:"level:y7bl6" },
      { id:"year7b",           name:"All Was Well",                 text:"Finish Year Seven, Part 2.",   track:"story:7b" }
    ]},
    { id:"collect", title:"Collecting", note:"The long haul: Free Play, Free Roam and the shops. Several need single player.", trophies:[
      { id:"halfway",       name:"Halfway There",              text:"Reach 50% completion.",                     track:"half" },
      { id:"lessons",       name:"Lessons Learned",            text:"Finish every lesson (single player).",      track:"lessons" },
      { id:"bonus",         name:"Collector's Dream",          text:"Finish the bonus level.",                   track:"bonus" },
      { id:"da",            name:"We are the D.A.",            text:"Unlock every member of Dumbledore's Army." },
      { id:"tall-order",    name:"Tall Order",                 text:"Unlock every Order of the Phoenix variant (single player)." },
      { id:"pets",          name:"A Minifig's Best Friend",    text:"Unlock every character with a pet." },
      { id:"witch",         name:"Witch!",                     text:"Unlock every witch." },
      { id:"pyjamas",       name:"Pyjama Drama",               text:"Unlock every pyjama variant (single player)." },
      { id:"bad-wizards",   name:"Dark Times Ahead",           text:"Unlock every bad wizard (single player)." },
      { id:"billion",       name:"Knuts and Vaults",           text:"Collect a billion studs (single player). Score multipliers help." },
      { id:"chosen-one",    name:"But... I Am The Chosen One", text:"Reach 100% completion (single player).",    track:"overall" },
      { id:"platinum",      name:"10 Points to Gryffindor",    text:"Every other trophy. The platinum.",         track:"trophies", plat:true }
    ]},
    { id:"odd", title:"Odd jobs", note:"Quick ones to knock out whenever the right character is handy.", trophies:[
      { id:"lighten-up",    name:"Lighten Up",              text:"Use the Deluminator." },
      { id:"avid-reader",   name:"Avid Reader",             text:"Use a Quibbler dispenser 25 times." },
      { id:"idling",        name:"Idling",                  text:"Put the controller down for five minutes." },
      { id:"hogwarts-changed", name:"Hogwarts Has Changed", text:"Visit the Hogwarts foyer in Year Seven." },
      { id:"o-children",    name:"O Children",              text:"Play the scene where Harry and Hermione dance in the tent." },
      { id:"weasley-does-it", name:"Weasley Does It",       text:"Use a Weasley Box with every Weasley." },
      { id:"fun-guys",      name:"Not \"Fun Guys\"",        text:"Defeat 30 Red Caps." },
      { id:"what-if",       name:"What If?",                text:"As Voldemort, beat every Free Play Harry." },
      { id:"dish-cold",     name:"A Dish Best Served Cold", text:"Beat Bellatrix in a duel as Neville (Waiter)." },
      { id:"sirius",        name:"A Sirius Family Issue",   text:"Beat Bellatrix in a duel as a Sirius Black." }
    ]}
  ]
};
})());
