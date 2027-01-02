/* ==========================================================================
   Princess & Paladin — One-Shot Studio: the formula
   /dannelore/creation-castle/one-shot-studio/engine.js

   Everything here comes from Danni's "DANNI ONE-SHOT ENGINE v1" document
   (Google Drive, folder "One Shot Gen"). When that document changes, this is
   the file to change; app.js only draws what it finds here.

   Where her seven published one-shots differ from the document, the studio
   follows the one-shots: see HOUSE_RULES.

   Two things are NOT in the document and were kept from the first studio:
   the per-scene minutes (MINUTES) and the 2024 XP budgets (BUDGETS). Both
   are planning aids.
   ========================================================================== */

window.OneShotEngine = (function(){
  "use strict";

  /* Quest types: what the middle of the adventure leans on. */
  var QUESTS = [
    { id:"mystery", name:"Mystery", emphasize:["questioning NPCs","gathering clues","examining locations","conflicting interpretations","uncovering the true cause or culprit"],
      rule:"A meaningful reveal or twist is effectively mandatory." },
    { id:"fetch", name:"Fetch", emphasize:["discovering where the target is","reaching or accessing it","obstacles around possessing it","complications in retrieving or returning it"],
      rule:"The object should turn out more complicated or meaningful than it first seemed." },
    { id:"rescue", name:"Rescue", emphasize:["locating the target","learning what happened","reaching them before conditions worsen","complications in getting them out"],
      rule:"The target’s situation should meaningfully affect the climax." },
    { id:"escort", name:"Escort", emphasize:["protecting or moving an NPC or object","environmental or social complications","threats that evolve during travel","choices about route, speed, secrecy or protection"],
      rule:"Don’t let it become a string of ambushes." },
    { id:"hunt", name:"Hunt", emphasize:["identifying the quarry","tracking signs","learning its behavior","preparing for the confrontation"],
      rule:"The party should discover something unexpected about the quarry or threat." },
    { id:"defense", name:"Defense", emphasize:["identifying the coming threat","preparation","NPC and environmental resources","defensive choices","escalating assaults"],
      rule:"What the players prepare should mechanically matter in the climax." },
    { id:"heist", name:"Heist", emphasize:["gathering intelligence","identifying security and obstacles","planning","infiltration","adapting when something goes wrong"],
      rule:"Allow multiple approaches and reward preparation." }
  ];

  /* The sections, in the order the finished module runs.
       words   target length [low, high]; null = as long as necessary
       scene   numbered with a Roman numeral, and can be given its own name
       needs   what the section has to cover */
  var SECTIONS = [
    { id:"using", name:"Using This Adventure", words:[100,175],
      needs:["Intended level and party size","Approximate runtime","How the module is organized","Where stat blocks and NPC information are"],
      tip:"Brief and practical. Don’t summarize the plot here." },
    { id:"history", name:"History", words:[250,500],
      needs:["What happened before the adventure","Who caused it, and why","Relevant relationships","What is actually causing the problem now"],
      tip:"DM-only information, not prose fiction. A simple premise can run 150–250 words; a mystery up to about 600." },
    { id:"call", name:"Call to Adventure", scene:true, fixed:true, words:[300,600],
      needs:["What the party is asked to do","Why it matters","What is currently known","Initial stakes","Initial reward, if offered"],
      tip:"A playable scene, not a paragraph about how they got the quest." },
    { id:"invest", name:"Investigation", scene:true, words:[400,800],
      needs:["What players can interact with","More than one reasonable approach","Clues, and where they lead","Relevant DCs, with what success and failure do","NPC interactions"],
      tip:"Investigation, exploration, social play, planning or tracking, whichever the quest type calls for. No essential clue hangs on one successful check." },
    { id:"combat1", name:"Combat One", scene:true, combat:true, words:[300,600],
      tip:"Happens for a story reason, is usually moderate, and changes what the party knows or where they stand. Write in full sentences: the answers below become the paragraphs of the fight." },
    { id:"escalation", name:"Escalation", scene:true, words:[300,700],
      needs:["New information or a complication","Things to interact with","Consequences of earlier choices","Chances to prepare, when appropriate","What they need to understand the climax"],
      tip:"Deepen the adventure; don’t repeat the first investigation." },
    { id:"climax", name:"Climax", scene:true, combat:true, words:[500,900],
      tip:"More dangerous than the first fight, with a mechanic of its own. Write in full sentences, keep the rules precise and skip the cinematic prose." },
    { id:"reveal", name:"Reveal", scene:true, optional:true, words:[150,400],
      needs:["What the players learn","How the earlier clues connect to the truth"],
      tip:"Only needed when the reveal doesn’t happen inside the climax." },
    { id:"conclusion", name:"Conclusion", words:[200,400],
      needs:["Immediate aftermath","NPC reactions","Consequences for the place or community","Resolved questions","Any optional lingering sting"],
      tip:"Answer the central question. Skip the epilogue for every NPC." },
    { id:"rewards", name:"Experience & Rewards", words:[100,250],
      tip:"Fit both the story and the party’s level." },
    { id:"quickref", name:"DM Quick Reference", words:[400,800],
      tip:"Scannable at the table. It condenses what is already in the adventure and adds no new lore." },
    { id:"statblocks", name:"Appendix A: Stat Blocks", words:null,
      tip:"Every custom or modified creature needs a complete, usable stat block. So does any NPC who fights or casts spells. Each one is also printed beside the first fight that names it." },
    { id:"npcs", name:"Appendix B: Important NPCs", words:null,
      tip:"One or two major NPCs, 100–250 words each. Keep supporting NPCs short." },
    { id:"scaling", name:"Appendix C: Encounter Scaling", words:null,
      tip:"What changes for a smaller, larger, weaker or stronger party: how many of each enemy, and the boss’s HP. One entry for each thing that changes." },
    { id:"extras", name:"Appendix D: Optional Material", words:null,
      tip:"Only when useful: custom items, puzzles, special mechanics, handouts, maps, spells, tables." }
  ];

  /* Combat scenes: what each one must cover. These are prompts for the
     writer; the finished module prints the answers as paragraphs. */
  var COMBAT_ONE = [
    { k:"objective", label:"Encounter objective", hint:"What matters besides killing enemies" },
    { k:"trigger",   label:"Trigger", hint:"What starts the fight" },
    { k:"monsters",  label:"Enemies", hint:"Count and name of each" },
    { k:"terrain",   label:"Terrain / environment", hint:"Cover, hazards, things to use" },
    { k:"tactics",   label:"Tactics", hint:"Priorities, and when they flee or surrender" },
    { k:"alternates",label:"Alternate approaches, if any", hint:"Talking, sneaking, something clever" },
    { k:"outcome",   label:"Outcome", hint:"Victory, defeat, capture, escape" },
    { k:"forward",   label:"Clue forward / what changes", hint:"What pushes the party deeper in" }
  ];
  var CLIMAX = [
    { k:"objective", label:"Encounter objective", hint:"What matters besides killing enemies" },
    { k:"trigger",   label:"Trigger", hint:"What starts the fight" },
    { k:"monsters",  label:"Enemies", hint:"Count and name of each" },
    { k:"terrain",   label:"Battlefield", hint:"Cover, hazards, things to use" },
    { k:"mechanic",  label:"Boss / special mechanics", hint:"Phases, changing terrain, a ritual to interrupt, reinforcements…" },
    { k:"tactics",   label:"Tactics", hint:"Priorities, and what shifts as it goes" },
    { k:"advantages",label:"Player advantages earned earlier", hint:"What their discoveries or preparation buy them" },
    { k:"alternates",label:"Alternate outcomes", hint:"Surrender, confession, escape, another way to win" },
    { k:"outcome",   label:"What happens when the encounter ends", hint:"What they see, learn or find" }
  ];

  /* Starting minutes per scene. Each can be changed on its scene. */
  var MINUTES = { call:15, invest:30, combat1:40, escalation:30, climax:50, reveal:10, conclusion:25, extra:45 };
  var BUFFER = 20;

  /* 2024 XP budget per character: low, moderate, high. */
  var BUDGETS = {1:[50,75,100],2:[100,150,200],3:[150,225,400],4:[250,375,500],5:[500,750,1100],6:[600,1000,1400],7:[750,1300,1700],8:[1000,1700,2100],9:[1300,2000,2600],10:[1600,2300,3100],11:[1900,2900,4100],12:[2200,3700,4700],13:[2600,4200,5400],14:[2900,4900,6200],15:[3300,5400,7800],16:[3800,6100,9800],17:[4500,7200,11700],18:[5000,8700,14200],19:[5500,10700,17200],20:[6400,13200,22000]};

  var COMBAT_RULES = [
    "At least two actual combats. Two or three is normal; more needs a strong reason and adds runtime.",
    "Combat One comes after the first investigation and moves the adventure on.",
    "An escalation, discovery or preparation beat sits between Combat One and the climax.",
    "The finale is more dangerous and mechanically distinctive.",
    "Scale the encounter for level and party size. Never just inflate HP and damage."
  ];
  var PLAY_RULES = [
    "Investigation, exploration and NPC interaction all get a real opportunity. The quest type decides which leads.",
    "Progress never depends on one successful check. Failure moves things forward with a complication.",
    "Write “If the party instead…” guidance for the obvious detours, without building a huge branching adventure.",
    "3–4 hours is normal. Six hours is the absolute maximum.",
    "NPCs, places, lore and plot are original. Reference modules teach structure only."
  ];

  /* How Danni's published one-shots are laid out. These win over the document. */
  var HOUSE_RULES = [
    "FIGHTS: head each one \"Combat Encounter: [Name]\" and write it as normal paragraphs, with no Objective/Trigger/Tactics labels. Say how the fight starts and what the enemies do, then \"**Roll initiative.** The party faces four Goblins.\", then what develops and what happens afterward. Everything the combat rules ask for still has to be covered.",
    "STAT BLOCKS: print each creature's full stat block beside the first fight it appears in, and again in Appendix A. Later fights point back to it.",
    "ENCOUNTER SCALING: Appendix C is a table with one row per party size (and per average level, if the adventure covers more than one), and a column for each thing that changes, such as the number of each enemy or the boss's HP. Add a DM Note in the fights that points to it."
  ];

  /* The rules that travel with the copied brief, for an assistant that
     doesn't already have the Engine document. */
  var BRIEF_RULES = [
    "Write an original, complete, table-ready D&D one-shot module. Anything left blank is yours to invent; don't ask follow-up questions. Keep everything I supplied. Never reuse names, places, lore, items or plots from reference modules.",
    "ORDER: Title, subtitle, Recommended Party, Quest Type, Estimated Runtime, Tone; Using This Adventure; History; I. Call to Adventure (with read-aloud text and a \"What [Quest Giver] Knows\" block); II. premise-appropriate investigation/exploration/social scene; III. Combat One; IV. Escalation/Discovery/Preparation; V. Climax/Combat Two; a separate Reveal only if it isn't part of the climax; Conclusion; Experience & Rewards; DM Quick Reference (adventure flow, major NPCs, essential clues with an alternate way to find each, combat, important DCs, contingencies); Appendix A: Stat Blocks; Appendix B: Important NPCs; Appendix C: Encounter Scaling; Appendix D+ only if useful.",
    "COMBAT: at least two actual combats, normally two or three. Combat One covers Objective, Trigger, Enemies, Terrain, Tactics, Alternate Approaches, Outcome, Clue Forward. The climax covers Objective, Trigger, Enemies, Battlefield, Boss/Special Mechanics, Tactics, Player Advantages Earned Earlier, Alternate Outcomes, and What Happens When the Encounter Ends. The finale is more dangerous and has a distinctive mechanic.",
    "MONSTERS: official, reskinned, modified or original, whatever fits best. Every custom or modified creature gets a complete stat block in Appendix A. Any creature or NPC that casts spells also gets one, with its spellcasting ability, spell save DC, spell attack bonus, and spells by level with slots; write out custom spells in full in an appendix. Scale composition, DCs, abilities and rewards to level and party size; never just inflate HP and damage.",
    "PLAY: meaningful investigation, exploration and NPC interaction. No essential clue depends on one successful check, and failed checks add a complication instead of stopping play. Include \"If the party instead...\" guidance near the scene it affects.",
    "RUNTIME: normally 3-4 hours, never over 6. Extra scenes add time; over about 4 hours, explain what causes it.",
    "LENGTH (words): Using 100-175; History 250-500; Call 300-600; Investigation 400-800 (mystery 600-1,000); Combat One 300-600; Escalation 300-700; Climax 500-900; Reveal 150-400; Conclusion 200-400; Rewards 100-250; Quick Reference 400-800; major NPCs 100-250 each. Main content about 3,500-6,000 without stat blocks. These are targets, not quotas.",
    "FORMAT: Markdown. Roman numerals on playable scenes only. Read-aloud text in blockquotes, 50-150 words, with no DM-only information. NPC knowledge as a numbered list. Bold whole checks (**DC 13 Wisdom (Insight)**) and say what success and failure do. Bold contingency labels (**If the characters refuse the job:**).",
    "Before you answer, check every rule above and revise anything that fails."
  ];

  return { QUESTS:QUESTS, SECTIONS:SECTIONS, COMBAT_ONE:COMBAT_ONE, CLIMAX:CLIMAX, MINUTES:MINUTES, BUFFER:BUFFER,
           BUDGETS:BUDGETS, COMBAT_RULES:COMBAT_RULES, PLAY_RULES:PLAY_RULES, BRIEF_RULES:BRIEF_RULES, HOUSE_RULES:HOUSE_RULES };
})();
