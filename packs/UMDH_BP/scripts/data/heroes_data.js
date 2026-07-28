// GENERATED FILE - edit data/heroes.py and re-run build.py instead.

export const HEROES = {
 "iron_man": {
  "id": "iron_man",
  "name": "Iron Man",
  "nameColored": "\u00a7bIron Man",
  "universe": "marvel",
  "role": "hero",
  "tier": 3,
  "lore": "Genius. Billionaire. Powered by an arc reactor.",
  "energy": 220,
  "regen": 6.0,
  "melee": 4.0,
  "passives": [
   "fall_immune",
   "kb_resist",
   "tech_hud",
   "resistance:1",
   "fire_resist"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "repulsor",
    "name": "Repulsor Blast",
    "kind": "beam",
    "cost": 14,
    "cd": 30,
    "desc": "Fires a focused repulsor beam from the palm.",
    "sfx": "umdh.repulsor",
    "p": {
     "range": 26,
     "dmg": 8.5,
     "width": 0.7,
     "knock": 0.6,
     "particle": "umdh:repulsor_beam"
    }
   },
   {
    "slot": 2,
    "id": "micro_missiles",
    "name": "Micro Missiles",
    "kind": "projectile",
    "cost": 26,
    "cd": 90,
    "desc": "Salvo of shoulder-mounted micro missiles.",
    "sfx": "umdh.missile",
    "p": {
     "entity": "umdh:micro_missile",
     "count": 4,
     "spread": 0.16,
     "speed": 2.1,
     "dmg": 7
    }
   },
   {
    "slot": 3,
    "id": "unibeam",
    "name": "Unibeam",
    "kind": "beam",
    "cost": 40,
    "cd": 160,
    "desc": "Chest reactor discharge that pierces everything in front of you.",
    "sfx": "umdh.unibeam",
    "p": {
     "range": 32,
     "dmg": 16,
     "width": 1.8,
     "knock": 1.6,
     "pierce": true,
     "particle": "umdh:unibeam"
    }
   },
   {
    "slot": 4,
    "id": "nano_shield",
    "name": "Nano Shield",
    "kind": "shield",
    "cost": 30,
    "cd": 240,
    "desc": "Nanotech plating absorbs incoming damage.",
    "sfx": "umdh.shield_up",
    "p": {
     "absorption": 10,
     "dur": 200,
     "resist": 2,
     "radius": 0
    }
   },
   {
    "slot": 5,
    "id": "house_party",
    "name": "House Party Protocol",
    "kind": "composite",
    "cost": 120,
    "cd": 900,
    "desc": "Summons the armour legion and saturates the area with ordnance.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "summon",
       "p": {
        "entity": "umdh:stark_security_drone",
        "count": 4,
        "dur": 600,
        "radius": 4
       }
      },
      {
       "delay": 10,
       "kind": "projectile",
       "p": {
        "entity": "umdh:micro_missile",
        "count": 10,
        "spread": 0.55,
        "speed": 1.9,
        "dmg": 9
       }
      },
      {
       "delay": 40,
       "kind": "shock",
       "p": {
        "radius": 9,
        "dmg": 18,
        "kb": 1.6,
        "up": 0.7,
        "particle": "umdh:explosion_ring"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "iron_flight",
    "name": "Repulsor Flight",
    "kind": "flight",
    "cost": 0,
    "cd": 20,
    "desc": "Toggle powered flight. Drains energy while airborne.",
    "sfx": "umdh.thrusters",
    "p": {
     "speed": 1.05,
     "drain": 1.2,
     "hover": true
    }
   }
  ]
 },
 "spider_man": {
  "id": "spider_man",
  "name": "Spider-Man",
  "nameColored": "\u00a7aSpider-Man",
  "universe": "marvel",
  "role": "hero",
  "tier": 2,
  "lore": "Your friendly neighbourhood wall-crawler.",
  "energy": 150,
  "regen": 6.5,
  "melee": 3.0,
  "passives": [
   "spider_sense",
   "wall_climb",
   "jump:1",
   "speed:1",
   "fall_reduce",
   "dodge"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "web_shot",
    "name": "Web Shot",
    "kind": "projectile",
    "cost": 8,
    "cd": 20,
    "desc": "A single web bolt that sticks and slows.",
    "sfx": "umdh.web",
    "p": {
     "entity": "umdh:web_bolt",
     "count": 1,
     "spread": 0.0,
     "speed": 2.4,
     "dmg": 4,
     "effects": [
      [
       "slowness",
       100,
       2
      ]
     ]
    }
   },
   {
    "slot": 2,
    "id": "web_barrage",
    "name": "Web Barrage",
    "kind": "projectile",
    "cost": 22,
    "cd": 80,
    "desc": "Sprays five web bolts in a wide arc.",
    "sfx": "umdh.web",
    "p": {
     "entity": "umdh:web_bolt",
     "count": 5,
     "spread": 0.28,
     "speed": 2.2,
     "dmg": 3,
     "effects": [
      [
       "slowness",
       80,
       1
      ]
     ]
    }
   },
   {
    "slot": 3,
    "id": "web_trap",
    "name": "Web Trap",
    "kind": "trap",
    "cost": 20,
    "cd": 140,
    "desc": "Encases the target area in webbing.",
    "sfx": "umdh.web_trap",
    "p": {
     "range": 18,
     "radius": 2,
     "block": "minecraft:web",
     "dur": 200,
     "effects": [
      [
       "slowness",
       160,
       3
      ],
      [
       "weakness",
       120,
       1
      ]
     ]
    }
   },
   {
    "slot": 4,
    "id": "spider_kick",
    "name": "Spider Kick",
    "kind": "dash",
    "cost": 18,
    "cd": 70,
    "desc": "Launches into a diving kick that flattens whoever it lands on.",
    "sfx": "umdh.impact",
    "p": {
     "power": 1.5,
     "up": 0.45,
     "dmg": 9,
     "radius": 2.6,
     "particle": "umdh:impact_burst"
    }
   },
   {
    "slot": 5,
    "id": "spider_fury",
    "name": "Spider Fury",
    "kind": "aura",
    "cost": 80,
    "cd": 800,
    "desc": "Enters a flurry of strikes, webbing and shredding everything nearby.",
    "sfx": "umdh.ultimate",
    "p": {
     "dur": 200,
     "radius": 5.5,
     "dps": 6,
     "tick": 10,
     "effects": [
      [
       "strength",
       200,
       2
      ],
      [
       "haste",
       200,
       2
      ],
      [
       "speed",
       200,
       2
      ]
     ],
     "enemy_effects": [
      [
       "slowness",
       60,
       2
      ]
     ],
     "particle": "umdh:web_burst"
    }
   },
   {
    "slot": 6,
    "id": "web_swing",
    "name": "Web Swing",
    "kind": "swing",
    "cost": 4,
    "cd": 12,
    "desc": "Fire a web line at what you are looking at and swing to it.",
    "sfx": "umdh.web_swing",
    "p": {
     "range": 42,
     "power": 1.9,
     "up": 0.55
    }
   }
  ]
 },
 "miles_morales": {
  "id": "miles_morales",
  "name": "Miles Morales",
  "nameColored": "\u00a7aMiles Morales",
  "universe": "marvel",
  "role": "hero",
  "tier": 2,
  "lore": "The other Spider-Man - bio-electric and invisible.",
  "energy": 165,
  "regen": 6.5,
  "melee": 3.2,
  "passives": [
   "spider_sense",
   "wall_climb",
   "jump:1",
   "speed:1",
   "fall_reduce",
   "dodge"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "venom_blast",
    "name": "Venom Blast",
    "kind": "shock",
    "cost": 18,
    "cd": 60,
    "desc": "Discharges bio-electric energy in a ring.",
    "sfx": "umdh.venom_blast",
    "p": {
     "radius": 5,
     "dmg": 9,
     "kb": 0.9,
     "up": 0.35,
     "particle": "umdh:venom_arc",
     "effects": [
      [
       "slowness",
       60,
       2
      ]
     ]
    }
   },
   {
    "slot": 2,
    "id": "venom_punch",
    "name": "Venom Punch",
    "kind": "dash",
    "cost": 22,
    "cd": 90,
    "desc": "Charges forward and detonates on impact.",
    "sfx": "umdh.impact",
    "p": {
     "power": 1.6,
     "up": 0.3,
     "dmg": 12,
     "radius": 2.4,
     "particle": "umdh:venom_arc",
     "effects": [
      [
       "weakness",
       100,
       1
      ]
     ]
    }
   },
   {
    "slot": 3,
    "id": "camouflage",
    "name": "Camouflage",
    "kind": "stealth",
    "cost": 24,
    "cd": 260,
    "desc": "Bends light around you. Attacking ends it early.",
    "sfx": "umdh.stealth",
    "p": {
     "dur": 200,
     "speed": 1
    }
   },
   {
    "slot": 4,
    "id": "web_shot",
    "name": "Web Shot",
    "kind": "projectile",
    "cost": 8,
    "cd": 20,
    "desc": "A single web bolt that sticks and slows.",
    "sfx": "umdh.web",
    "p": {
     "entity": "umdh:web_bolt",
     "count": 1,
     "spread": 0.0,
     "speed": 2.4,
     "dmg": 4,
     "effects": [
      [
       "slowness",
       100,
       2
      ]
     ]
    }
   },
   {
    "slot": 5,
    "id": "venom_overload",
    "name": "Venom Overload",
    "kind": "composite",
    "cost": 90,
    "cd": 820,
    "desc": "Dumps every volt you have into a cascading chain of bio-electricity.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "shock",
       "p": {
        "radius": 7,
        "dmg": 14,
        "kb": 1.2,
        "up": 0.6,
        "particle": "umdh:venom_arc"
       }
      },
      {
       "delay": 15,
       "kind": "chain",
       "p": {
        "targets": 8,
        "dmg": 11,
        "range": 12,
        "particle": "umdh:venom_arc"
       }
      },
      {
       "delay": 35,
       "kind": "aura",
       "p": {
        "dur": 160,
        "radius": 5,
        "dps": 5,
        "tick": 10,
        "effects": [
         [
          "speed",
          160,
          2
         ],
         [
          "strength",
          160,
          1
         ]
        ],
        "particle": "umdh:venom_arc"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "web_swing",
    "name": "Web Swing",
    "kind": "swing",
    "cost": 4,
    "cd": 12,
    "desc": "Fire a web line at what you are looking at and swing to it.",
    "sfx": "umdh.web_swing",
    "p": {
     "range": 42,
     "power": 1.9,
     "up": 0.55
    }
   }
  ]
 },
 "captain_america": {
  "id": "captain_america",
  "name": "Captain America",
  "nameColored": "\u00a7aCaptain America",
  "universe": "marvel",
  "role": "hero",
  "tier": 2,
  "lore": "The first Avenger. He can do this all day.",
  "energy": 150,
  "regen": 5.5,
  "melee": 4.0,
  "passives": [
   "kb_resist",
   "bullet_deflect",
   "strength:1",
   "martial_master",
   "leader"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "shield_throw",
    "name": "Shield Throw",
    "kind": "projectile",
    "cost": 12,
    "cd": 40,
    "desc": "Hurls the vibranium shield; it ricochets between targets.",
    "sfx": "umdh.shield_throw",
    "p": {
     "entity": "umdh:shield_disc",
     "count": 1,
     "spread": 0.0,
     "speed": 2.6,
     "dmg": 10
    }
   },
   {
    "slot": 2,
    "id": "shield_bash",
    "name": "Shield Bash",
    "kind": "cone",
    "cost": 16,
    "cd": 60,
    "desc": "A shield-first charge that staggers everything in front of you.",
    "sfx": "umdh.impact",
    "p": {
     "range": 5,
     "angle": 70,
     "dmg": 9,
     "kb": 1.4,
     "particle": "umdh:impact_burst"
    }
   },
   {
    "slot": 3,
    "id": "rally",
    "name": "Rally Cry",
    "kind": "buff",
    "cost": 26,
    "cd": 400,
    "desc": "Steels you and every nearby ally.",
    "sfx": "umdh.rally",
    "p": {
     "dur": 400,
     "radius": 12,
     "share": true,
     "effects": [
      [
       "strength",
       400,
       1
      ],
      [
       "resistance",
       400,
       1
      ],
      [
       "regeneration",
       200,
       1
      ]
     ]
    }
   },
   {
    "slot": 4,
    "id": "vibranium_guard",
    "name": "Vibranium Guard",
    "kind": "shield",
    "cost": 24,
    "cd": 220,
    "desc": "Braces behind the shield, absorbing and reflecting damage.",
    "sfx": "umdh.shield_up",
    "p": {
     "absorption": 8,
     "dur": 200,
     "resist": 2,
     "reflect": 0.4,
     "radius": 0
    }
   },
   {
    "slot": 5,
    "id": "assemble",
    "name": "Avengers Assemble",
    "kind": "composite",
    "cost": 100,
    "cd": 900,
    "desc": "Calls in the reserves and leads the charge.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "summon",
       "p": {
        "entity": "umdh:avengers_recruit",
        "count": 4,
        "dur": 900,
        "radius": 4
       }
      },
      {
       "delay": 5,
       "kind": "buff",
       "p": {
        "dur": 600,
        "radius": 16,
        "share": true,
        "effects": [
         [
          "strength",
          600,
          2
         ],
         [
          "resistance",
          600,
          1
         ],
         [
          "speed",
          600,
          1
         ]
        ]
       }
      },
      {
       "delay": 20,
       "kind": "shock",
       "p": {
        "radius": 8,
        "dmg": 12,
        "kb": 1.5,
        "up": 0.5,
        "particle": "umdh:impact_burst"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "tactical_leap",
    "name": "Tactical Leap",
    "kind": "leap",
    "cost": 8,
    "cd": 45,
    "desc": "A trained combat vault with a hard landing.",
    "sfx": "umdh.leap",
    "p": {
     "power": 1.15,
     "up": 0.95,
     "slam": true,
     "dmg": 6,
     "radius": 3
    }
   }
  ]
 },
 "thor": {
  "id": "thor",
  "name": "Thor",
  "nameColored": "\u00a7dThor",
  "universe": "marvel",
  "role": "hero",
  "tier": 4,
  "lore": "God of Thunder, son of Odin, wielder of the storm.",
  "energy": 280,
  "regen": 6.5,
  "melee": 6.5,
  "passives": [
   "god_of_thunder",
   "kb_resist",
   "strength:2",
   "fall_immune",
   "resistance:1",
   "storm_sight"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "mjolnir_throw",
    "name": "Mjolnir Throw",
    "kind": "projectile",
    "cost": 18,
    "cd": 60,
    "desc": "Throws the hammer; it returns to your hand.",
    "sfx": "umdh.hammer_throw",
    "p": {
     "entity": "umdh:mjolnir_thrown",
     "count": 1,
     "spread": 0.0,
     "speed": 2.8,
     "dmg": 14
    }
   },
   {
    "slot": 2,
    "id": "god_blast",
    "name": "God Blast",
    "kind": "strike",
    "cost": 30,
    "cd": 110,
    "desc": "Calls a lightning bolt down on whatever you are looking at.",
    "sfx": "umdh.thunder",
    "p": {
     "range": 34,
     "dmg": 16,
     "radius": 3.2,
     "lightning": true
    }
   },
   {
    "slot": 3,
    "id": "thunder_clap",
    "name": "Thunder Clap",
    "kind": "shock",
    "cost": 26,
    "cd": 100,
    "desc": "Slams the storm outward in a deafening ring.",
    "sfx": "umdh.thunder_clap",
    "p": {
     "radius": 7.5,
     "dmg": 13,
     "kb": 2.0,
     "up": 0.8,
     "particle": "umdh:shockwave"
    }
   },
   {
    "slot": 4,
    "id": "storm_ward",
    "name": "Storm Ward",
    "kind": "buff",
    "cost": 34,
    "cd": 320,
    "desc": "Wraps you in a crackling storm that shocks attackers.",
    "sfx": "umdh.storm",
    "p": {
     "dur": 300,
     "radius": 0,
     "retaliate": 7,
     "effects": [
      [
       "resistance",
       300,
       2
      ],
      [
       "strength",
       300,
       1
      ]
     ],
     "particle": "umdh:lightning_aura"
    }
   },
   {
    "slot": 5,
    "id": "god_of_thunder",
    "name": "God of Thunder",
    "kind": "composite",
    "cost": 150,
    "cd": 1100,
    "desc": "Bifrost-grade lightning storm centred on you.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "shock",
       "p": {
        "radius": 10,
        "dmg": 16,
        "kb": 2.0,
        "up": 1.0,
        "particle": "umdh:shockwave"
       }
      },
      {
       "delay": 10,
       "kind": "storm",
       "p": {
        "radius": 14,
        "bolts": 10,
        "interval": 8,
        "dmg": 15
       }
      },
      {
       "delay": 20,
       "kind": "aura",
       "p": {
        "dur": 200,
        "radius": 6,
        "dps": 6,
        "tick": 10,
        "effects": [
         [
          "strength",
          200,
          2
         ],
         [
          "resistance",
          200,
          2
         ]
        ],
        "particle": "umdh:lightning_aura"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "bifrost_flight",
    "name": "Storm Flight",
    "kind": "flight",
    "cost": 0,
    "cd": 20,
    "desc": "Spin the hammer and ride the storm.",
    "sfx": "umdh.thrusters",
    "p": {
     "speed": 1.15,
     "drain": 1.0,
     "hover": true
    }
   }
  ]
 },
 "hulk": {
  "id": "hulk",
  "name": "Hulk",
  "nameColored": "\u00a7bHulk",
  "universe": "marvel",
  "role": "hero",
  "tier": 3,
  "lore": "The angrier he gets, the stronger he gets.",
  "energy": 180,
  "regen": 5.0,
  "melee": 9.0,
  "passives": [
   "berserk",
   "kb_resist",
   "strength:2",
   "resistance:2",
   "fall_immune",
   "regen:1",
   "no_armor_slow"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "thunder_clap",
    "name": "Thunder Clap",
    "kind": "cone",
    "cost": 20,
    "cd": 80,
    "desc": "Claps both hands; the pressure wave does the rest.",
    "sfx": "umdh.thunder_clap",
    "p": {
     "range": 8,
     "angle": 80,
     "dmg": 14,
     "kb": 2.4,
     "particle": "umdh:shockwave"
    }
   },
   {
    "slot": 2,
    "id": "ground_slam",
    "name": "Ground Slam",
    "kind": "shock",
    "cost": 24,
    "cd": 100,
    "desc": "Both fists into the dirt. Everything nearby goes up.",
    "sfx": "umdh.impact",
    "p": {
     "radius": 8,
     "dmg": 16,
     "kb": 1.8,
     "up": 1.1,
     "particle": "umdh:impact_burst"
    }
   },
   {
    "slot": 3,
    "id": "boulder_throw",
    "name": "Boulder Throw",
    "kind": "projectile",
    "cost": 22,
    "cd": 90,
    "desc": "Rips up a chunk of the world and throws it.",
    "sfx": "umdh.throw",
    "p": {
     "entity": "umdh:boulder",
     "count": 1,
     "spread": 0.0,
     "speed": 1.9,
     "dmg": 17
    }
   },
   {
    "slot": 4,
    "id": "rage_roar",
    "name": "Rage Roar",
    "kind": "curse",
    "cost": 26,
    "cd": 260,
    "desc": "A roar that makes lesser things reconsider.",
    "sfx": "umdh.roar",
    "p": {
     "radius": 12,
     "self_effects": [
      [
       "strength",
       300,
       2
      ],
      [
       "resistance",
       300,
       1
      ]
     ],
     "effects": [
      [
       "weakness",
       200,
       2
      ],
      [
       "slowness",
       200,
       1
      ]
     ],
     "fear": true,
     "particle": "umdh:roar_ring"
    }
   },
   {
    "slot": 5,
    "id": "worldbreaker",
    "name": "Worldbreaker",
    "kind": "composite",
    "cost": 130,
    "cd": 1000,
    "desc": "Hulk smash. Everything.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "leap",
       "p": {
        "power": 0.2,
        "up": 1.5
       }
      },
      {
       "delay": 22,
       "kind": "shock",
       "p": {
        "radius": 13,
        "dmg": 30,
        "kb": 3.0,
        "up": 1.4,
        "particle": "umdh:impact_burst"
       }
      },
      {
       "delay": 24,
       "kind": "aura",
       "p": {
        "dur": 240,
        "radius": 6,
        "dps": 4,
        "tick": 10,
        "effects": [
         [
          "strength",
          240,
          3
         ],
         [
          "resistance",
          240,
          2
         ],
         [
          "absorption",
          240,
          3
         ]
        ],
        "particle": "umdh:rage_aura"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "hulk_leap",
    "name": "Hulk Leap",
    "kind": "leap",
    "cost": 10,
    "cd": 40,
    "desc": "Clears a city block, lands like a meteor.",
    "sfx": "umdh.leap",
    "p": {
     "power": 2.3,
     "up": 1.5,
     "slam": true,
     "dmg": 12,
     "radius": 5
    }
   }
  ]
 },
 "doctor_strange": {
  "id": "doctor_strange",
  "name": "Doctor Strange",
  "nameColored": "\u00a7dDoctor Strange",
  "universe": "marvel",
  "role": "hero",
  "tier": 4,
  "lore": "Master of the Mystic Arts, keeper of the Time Stone.",
  "energy": 280,
  "regen": 7.5,
  "melee": 2.5,
  "passives": [
   "magic_ward",
   "fall_immune",
   "night_vision",
   "mystic_sight",
   "regen:1"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "eldritch_bolt",
    "name": "Eldritch Bolt",
    "kind": "projectile",
    "cost": 12,
    "cd": 25,
    "desc": "A bolt of raw mandala energy.",
    "sfx": "umdh.magic_cast",
    "p": {
     "entity": "umdh:magic_bolt",
     "count": 1,
     "spread": 0.0,
     "speed": 2.5,
     "dmg": 9
    }
   },
   {
    "slot": 2,
    "id": "seraphim",
    "name": "Shield of the Seraphim",
    "kind": "shield",
    "cost": 30,
    "cd": 240,
    "desc": "A mandala shield that turns damage back on its source.",
    "sfx": "umdh.shield_up",
    "p": {
     "absorption": 12,
     "dur": 240,
     "resist": 2,
     "reflect": 0.55,
     "radius": 0
    }
   },
   {
    "slot": 3,
    "id": "mirror_dimension",
    "name": "Mirror Dimension",
    "kind": "trap",
    "cost": 40,
    "cd": 300,
    "desc": "Folds a slice of reality around your enemies.",
    "sfx": "umdh.portal",
    "p": {
     "range": 20,
     "radius": 4,
     "block": "minecraft:web",
     "dur": 240,
     "effects": [
      [
       "blindness",
       200,
       1
      ],
      [
       "slowness",
       200,
       3
      ],
      [
       "weakness",
       200,
       2
      ]
     ]
    }
   },
   {
    "slot": 4,
    "id": "crimson_bands",
    "name": "Crimson Bands of Cyttorak",
    "kind": "pull",
    "cost": 26,
    "cd": 160,
    "desc": "Binding bands drag your enemies to you.",
    "sfx": "umdh.magic_cast",
    "p": {
     "radius": 14,
     "power": 1.4,
     "dmg": 6,
     "effects": [
      [
       "slowness",
       140,
       3
      ]
     ]
    }
   },
   {
    "slot": 5,
    "id": "time_loop",
    "name": "Time Loop",
    "kind": "composite",
    "cost": 140,
    "cd": 1100,
    "desc": "Dormammu, I've come to bargain.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "heal",
       "p": {
        "hp": 12,
        "absorption": 8
       }
      },
      {
       "delay": 4,
       "kind": "curse",
       "p": {
        "radius": 12,
        "effects": [
         [
          "slowness",
          300,
          4
         ],
         [
          "weakness",
          300,
          2
         ],
         [
          "mining_fatigue",
          300,
          2
         ]
        ],
        "particle": "umdh:time_ring"
       }
      },
      {
       "delay": 20,
       "kind": "clone",
       "p": {
        "count": 3,
        "dur": 400,
        "entity": "umdh:mystic_duplicate"
       }
      },
      {
       "delay": 30,
       "kind": "aura",
       "p": {
        "dur": 300,
        "radius": 7,
        "dps": 5,
        "tick": 10,
        "effects": [
         [
          "resistance",
          300,
          2
         ]
        ],
        "particle": "umdh:mandala"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "sling_ring",
    "name": "Sling Ring",
    "kind": "blink",
    "cost": 12,
    "cd": 60,
    "desc": "Opens a gateway to wherever you are looking.",
    "sfx": "umdh.portal",
    "p": {
     "range": 48
    }
   }
  ]
 },
 "scarlet_witch": {
  "id": "scarlet_witch",
  "name": "Scarlet Witch",
  "nameColored": "\u00a7dScarlet Witch",
  "universe": "marvel",
  "role": "hero",
  "tier": 4,
  "lore": "Chaos magic given a name.",
  "energy": 290,
  "regen": 7.5,
  "melee": 2.5,
  "passives": [
   "chaos",
   "magic_ward",
   "fall_immune",
   "mystic_sight"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "chaos_bolt",
    "name": "Chaos Bolt",
    "kind": "beam",
    "cost": 16,
    "cd": 40,
    "desc": "A lance of chaos magic.",
    "sfx": "umdh.hex",
    "p": {
     "range": 26,
     "dmg": 10,
     "width": 0.8,
     "knock": 0.8,
     "particle": "umdh:chaos_beam"
    }
   },
   {
    "slot": 2,
    "id": "hex_field",
    "name": "Hex Field",
    "kind": "curse",
    "cost": 30,
    "cd": 200,
    "desc": "Warps probability itself against everything nearby.",
    "sfx": "umdh.hex",
    "p": {
     "radius": 11,
     "effects": [
      [
       "wither",
       120,
       1
      ],
      [
       "weakness",
       200,
       2
      ],
      [
       "nausea",
       200,
       1
      ]
     ],
     "particle": "umdh:hex_ring"
    }
   },
   {
    "slot": 3,
    "id": "reality_warp",
    "name": "Reality Warp",
    "kind": "mind",
    "cost": 45,
    "cd": 500,
    "desc": "Rewrites whose side they are on.",
    "sfx": "umdh.hex",
    "p": {
     "radius": 12,
     "dur": 600
    }
   },
   {
    "slot": 4,
    "id": "chaos_ward",
    "name": "Chaos Ward",
    "kind": "shield",
    "cost": 28,
    "cd": 220,
    "desc": "Scarlet energy hardens around you.",
    "sfx": "umdh.shield_up",
    "p": {
     "absorption": 14,
     "dur": 220,
     "resist": 2,
     "reflect": 0.3,
     "radius": 0
    }
   },
   {
    "slot": 5,
    "id": "house_of_m",
    "name": "House of M",
    "kind": "composite",
    "cost": 150,
    "cd": 1200,
    "desc": "No more mutants. No more anything, really.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "curse",
       "p": {
        "radius": 16,
        "effects": [
         [
          "wither",
          300,
          2
         ],
         [
          "weakness",
          300,
          3
         ],
         [
          "slowness",
          300,
          2
         ],
         [
          "blindness",
          160,
          1
         ]
        ],
        "particle": "umdh:hex_ring"
       }
      },
      {
       "delay": 15,
       "kind": "aura",
       "p": {
        "dur": 300,
        "radius": 9,
        "dps": 8,
        "tick": 10,
        "effects": [
         [
          "absorption",
          300,
          4
         ],
         [
          "regeneration",
          300,
          2
         ]
        ],
        "particle": "umdh:chaos_aura",
        "heal_self": 1
       }
      },
      {
       "delay": 60,
       "kind": "shock",
       "p": {
        "radius": 12,
        "dmg": 22,
        "kb": 1.8,
        "up": 0.9,
        "particle": "umdh:hex_ring"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "levitation",
    "name": "Levitation",
    "kind": "flight",
    "cost": 0,
    "cd": 20,
    "desc": "Rise on scarlet energy.",
    "sfx": "umdh.thrusters",
    "p": {
     "speed": 0.95,
     "drain": 1.1,
     "hover": true
    }
   }
  ]
 },
 "black_panther": {
  "id": "black_panther",
  "name": "Black Panther",
  "nameColored": "\u00a7bBlack Panther",
  "universe": "marvel",
  "role": "hero",
  "tier": 3,
  "lore": "King of Wakanda. The suit remembers every hit you take.",
  "energy": 190,
  "regen": 6.5,
  "melee": 5.0,
  "passives": [
   "kinetic_absorb",
   "fall_reduce",
   "speed:1",
   "martial_master",
   "night_vision",
   "kb_resist"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "kinetic_release",
    "name": "Kinetic Release",
    "kind": "shock",
    "cost": 20,
    "cd": 90,
    "desc": "Dumps every joule the suit has stored into the ground.",
    "sfx": "umdh.kinetic",
    "p": {
     "radius": 7,
     "dmg": 12,
     "kb": 1.8,
     "up": 0.6,
     "kinetic": true,
     "particle": "umdh:kinetic_ring"
    }
   },
   {
    "slot": 2,
    "id": "vibranium_claws",
    "name": "Vibranium Claws",
    "kind": "mark",
    "cost": 16,
    "cd": 60,
    "desc": "A claw strike that ignores armour.",
    "sfx": "umdh.claw",
    "p": {
     "range": 4.5,
     "dmg": 13,
     "armor_pierce": true,
     "bleed": 100
    }
   },
   {
    "slot": 3,
    "id": "panther_pounce",
    "name": "Panther Pounce",
    "kind": "dash",
    "cost": 16,
    "cd": 70,
    "desc": "Closes distance in a single silent bound.",
    "sfx": "umdh.pounce",
    "p": {
     "power": 1.7,
     "up": 0.5,
     "dmg": 8,
     "radius": 2.2,
     "particle": "umdh:kinetic_ring"
    }
   },
   {
    "slot": 4,
    "id": "kimoyo_beads",
    "name": "Kimoyo Beads",
    "kind": "trap",
    "cost": 22,
    "cd": 180,
    "desc": "Beads scatter and lock the area down.",
    "sfx": "umdh.tech",
    "p": {
     "range": 16,
     "radius": 3,
     "block": "minecraft:web",
     "dur": 160,
     "effects": [
      [
       "slowness",
       200,
       3
      ],
      [
       "mining_fatigue",
       200,
       2
      ]
     ]
    }
   },
   {
    "slot": 5,
    "id": "wakanda_forever",
    "name": "Wakanda Forever",
    "kind": "composite",
    "cost": 110,
    "cd": 950,
    "desc": "The Dora Milaje answer the call.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "summon",
       "p": {
        "entity": "umdh:dora_milaje",
        "count": 4,
        "dur": 900,
        "radius": 4
       }
      },
      {
       "delay": 10,
       "kind": "shock",
       "p": {
        "radius": 10,
        "dmg": 20,
        "kb": 2.0,
        "up": 0.8,
        "particle": "umdh:kinetic_ring"
       }
      },
      {
       "delay": 20,
       "kind": "buff",
       "p": {
        "dur": 400,
        "radius": 14,
        "share": true,
        "effects": [
         [
          "strength",
          400,
          2
         ],
         [
          "speed",
          400,
          2
         ],
         [
          "resistance",
          400,
          1
         ]
        ]
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "silent_stalk",
    "name": "Silent Stalk",
    "kind": "sprint",
    "cost": 0,
    "cd": 20,
    "desc": "Panther speed, panther silence.",
    "sfx": "umdh.pounce",
    "p": {
     "speed": 2,
     "drain": 0.9,
     "trail": "umdh:kinetic_trail",
     "no_fall": true
    }
   }
  ]
 },
 "wolverine": {
  "id": "wolverine",
  "name": "Wolverine",
  "nameColored": "\u00a7bWolverine",
  "universe": "marvel",
  "role": "hero",
  "tier": 3,
  "lore": "He's the best there is at what he does.",
  "energy": 140,
  "regen": 5.0,
  "melee": 7.0,
  "passives": [
   "healing_factor",
   "berserk",
   "kb_resist",
   "strength:1",
   "beast_sense"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "claw_slash",
    "name": "Claw Slash",
    "kind": "cone",
    "cost": 12,
    "cd": 40,
    "desc": "Three adamantium claws, one motion.",
    "sfx": "umdh.claw",
    "p": {
     "range": 4.5,
     "angle": 90,
     "dmg": 13,
     "kb": 0.6,
     "bleed": 120,
     "particle": "umdh:slash"
    }
   },
   {
    "slot": 2,
    "id": "berserker_barrage",
    "name": "Berserker Barrage",
    "kind": "aura",
    "cost": 30,
    "cd": 260,
    "desc": "A whirlwind of claws.",
    "sfx": "umdh.berserk",
    "p": {
     "dur": 120,
     "radius": 4,
     "dps": 7,
     "tick": 10,
     "effects": [
      [
       "speed",
       120,
       2
      ],
      [
       "strength",
       120,
       1
      ]
     ],
     "particle": "umdh:slash"
    }
   },
   {
    "slot": 3,
    "id": "lunge",
    "name": "Feral Lunge",
    "kind": "dash",
    "cost": 14,
    "cd": 60,
    "desc": "Leaps at the throat.",
    "sfx": "umdh.pounce",
    "p": {
     "power": 1.6,
     "up": 0.4,
     "dmg": 10,
     "radius": 2.2,
     "bleed": 80
    }
   },
   {
    "slot": 4,
    "id": "feral_roar",
    "name": "Feral Roar",
    "kind": "curse",
    "cost": 20,
    "cd": 220,
    "desc": "Snikt.",
    "sfx": "umdh.roar",
    "p": {
     "radius": 9,
     "effects": [
      [
       "weakness",
       200,
       2
      ],
      [
       "slowness",
       160,
       1
      ]
     ],
     "fear": true,
     "self_effects": [
      [
       "strength",
       200,
       1
      ]
     ],
     "particle": "umdh:roar_ring"
    }
   },
   {
    "slot": 5,
    "id": "berserker_rage",
    "name": "Berserker Rage",
    "kind": "composite",
    "cost": 90,
    "cd": 900,
    "desc": "Lets the animal out entirely.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "buff",
       "p": {
        "dur": 400,
        "effects": [
         [
          "strength",
          400,
          3
         ],
         [
          "speed",
          400,
          2
         ],
         [
          "resistance",
          400,
          2
         ],
         [
          "regeneration",
          400,
          3
         ],
         [
          "fire_resistance",
          400,
          0
         ]
        ],
        "particle": "umdh:rage_aura"
       }
      },
      {
       "delay": 5,
       "kind": "aura",
       "p": {
        "dur": 400,
        "radius": 4.5,
        "dps": 6,
        "tick": 10,
        "particle": "umdh:slash",
        "lifesteal": 0.4
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "feral_sprint",
    "name": "Feral Sprint",
    "kind": "sprint",
    "cost": 0,
    "cd": 20,
    "desc": "Runs anything down.",
    "sfx": "umdh.pounce",
    "p": {
     "speed": 2,
     "drain": 0.7,
     "trail": "umdh:slash",
     "no_fall": true
    }
   }
  ]
 },
 "deadpool": {
  "id": "deadpool",
  "name": "Deadpool",
  "nameColored": "\u00a7aDeadpool",
  "universe": "marvel",
  "role": "antihero",
  "tier": 2,
  "lore": "Maximum effort. Minimum dignity.",
  "energy": 160,
  "regen": 6.0,
  "melee": 5.5,
  "passives": [
   "healing_factor",
   "undying",
   "chaos",
   "martial_master"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "katana_flurry",
    "name": "Katana Flurry",
    "kind": "cone",
    "cost": 14,
    "cd": 45,
    "desc": "Bea and Arthur, working overtime.",
    "sfx": "umdh.slash",
    "p": {
     "range": 4.5,
     "angle": 100,
     "dmg": 11,
     "kb": 0.5,
     "bleed": 100,
     "particle": "umdh:slash"
    }
   },
   {
    "slot": 2,
    "id": "grenade",
    "name": "Frag Grenade",
    "kind": "projectile",
    "cost": 22,
    "cd": 110,
    "desc": "Pull pin. Regret nothing.",
    "sfx": "umdh.throw",
    "p": {
     "entity": "umdh:frag_grenade",
     "count": 1,
     "spread": 0.0,
     "speed": 1.7,
     "dmg": 6
    }
   },
   {
    "slot": 3,
    "id": "pistols",
    "name": "Dual Pistols",
    "kind": "projectile",
    "cost": 12,
    "cd": 35,
    "desc": "Twelve bullets, four bad guys, math is hard.",
    "sfx": "umdh.gunshot",
    "p": {
     "entity": "umdh:bullet",
     "count": 2,
     "spread": 0.07,
     "speed": 3.4,
     "dmg": 7
    }
   },
   {
    "slot": 4,
    "id": "chimichanga",
    "name": "Chimichanga",
    "kind": "heal",
    "cost": 20,
    "cd": 300,
    "desc": "Best healing item in any universe.",
    "sfx": "umdh.eat",
    "p": {
     "hp": 10,
     "absorption": 6,
     "effects": [
      [
       "regeneration",
       200,
       1
      ],
      [
       "saturation",
       20,
       2
      ]
     ]
    }
   },
   {
    "slot": 5,
    "id": "maximum_effort",
    "name": "Maximum Effort",
    "kind": "composite",
    "cost": 100,
    "cd": 950,
    "desc": "Roll credits.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "buff",
       "p": {
        "dur": 400,
        "effects": [
         [
          "strength",
          400,
          2
         ],
         [
          "speed",
          400,
          2
         ],
         [
          "regeneration",
          400,
          2
         ],
         [
          "absorption",
          400,
          4
         ]
        ]
       }
      },
      {
       "delay": 6,
       "kind": "projectile",
       "p": {
        "entity": "umdh:bullet",
        "count": 12,
        "spread": 0.5,
        "speed": 3.2,
        "dmg": 6
       }
      },
      {
       "delay": 30,
       "kind": "aura",
       "p": {
        "dur": 300,
        "radius": 4.5,
        "dps": 7,
        "tick": 10,
        "particle": "umdh:slash",
        "lifesteal": 0.5
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "merc_roll",
    "name": "Merc Roll",
    "kind": "dash",
    "cost": 6,
    "cd": 40,
    "desc": "Style points included.",
    "sfx": "umdh.leap",
    "p": {
     "power": 1.6,
     "up": 0.35,
     "dmg": 0,
     "radius": 0,
     "invuln": 10
    }
   }
  ]
 },
 "ant_man": {
  "id": "ant_man",
  "name": "Ant-Man",
  "nameColored": "\u00a7aAnt-Man",
  "universe": "marvel",
  "role": "hero",
  "tier": 2,
  "lore": "A guy who can shrink to the size of an ant, and hit like a truck.",
  "energy": 170,
  "regen": 6.0,
  "melee": 3.0,
  "passives": [
   "fall_immune",
   "quantum",
   "jump:1",
   "dodge"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "shrink",
    "name": "Shrink",
    "kind": "stealth",
    "cost": 18,
    "cd": 200,
    "desc": "Sub-atomic. Hard to hit, hard to see.",
    "sfx": "umdh.pym",
    "p": {
     "dur": 200,
     "speed": 2,
     "jump": 2
    }
   },
   {
    "slot": 2,
    "id": "giant_punch",
    "name": "Giant Punch",
    "kind": "shock",
    "cost": 30,
    "cd": 140,
    "desc": "Grows a fist to the size of a bus.",
    "sfx": "umdh.impact",
    "p": {
     "radius": 6,
     "dmg": 18,
     "kb": 2.2,
     "up": 0.9,
     "particle": "umdh:impact_burst"
    }
   },
   {
    "slot": 3,
    "id": "ant_swarm",
    "name": "Ant Swarm",
    "kind": "summon",
    "cost": 26,
    "cd": 300,
    "desc": "Calls the colony.",
    "sfx": "umdh.swarm",
    "p": {
     "entity": "umdh:giant_ant",
     "count": 5,
     "dur": 600,
     "radius": 3
    }
   },
   {
    "slot": 4,
    "id": "pym_disc",
    "name": "Pym Disc",
    "kind": "projectile",
    "cost": 20,
    "cd": 120,
    "desc": "Throws a disc that violently rewrites an object's size.",
    "sfx": "umdh.pym",
    "p": {
     "entity": "umdh:pym_disc",
     "count": 1,
     "spread": 0.0,
     "speed": 2.2,
     "dmg": 12
    }
   },
   {
    "slot": 5,
    "id": "giant_man",
    "name": "Giant-Man",
    "kind": "composite",
    "cost": 110,
    "cd": 1000,
    "desc": "Sixty feet of very annoyed scientist.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "buff",
       "p": {
        "dur": 400,
        "effects": [
         [
          "strength",
          400,
          3
         ],
         [
          "resistance",
          400,
          2
         ],
         [
          "absorption",
          400,
          6
         ],
         [
          "health_boost",
          400,
          4
         ]
        ],
        "particle": "umdh:pym_burst"
       }
      },
      {
       "delay": 10,
       "kind": "shock",
       "p": {
        "radius": 10,
        "dmg": 20,
        "kb": 2.6,
        "up": 1.0,
        "particle": "umdh:impact_burst"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "ant_flight",
    "name": "Ant Flight",
    "kind": "flight",
    "cost": 0,
    "cd": 20,
    "desc": "Riding a flying ant counts as flight.",
    "sfx": "umdh.thrusters",
    "p": {
     "speed": 0.85,
     "drain": 0.8,
     "hover": true
    }
   }
  ]
 },
 "wasp": {
  "id": "wasp",
  "name": "Wasp",
  "nameColored": "\u00a7aWasp",
  "universe": "marvel",
  "role": "hero",
  "tier": 2,
  "lore": "Small, fast, and considerably meaner than she looks.",
  "energy": 175,
  "regen": 7.0,
  "melee": 3.0,
  "passives": [
   "fall_immune",
   "quantum",
   "speed:1",
   "dodge"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "sting_blast",
    "name": "Sting Blast",
    "kind": "beam",
    "cost": 12,
    "cd": 25,
    "desc": "A concentrated bio-sting.",
    "sfx": "umdh.sting",
    "p": {
     "range": 20,
     "dmg": 7.5,
     "width": 0.6,
     "knock": 0.4,
     "particle": "umdh:sting_beam"
    }
   },
   {
    "slot": 2,
    "id": "sting_volley",
    "name": "Bio-Sting Volley",
    "kind": "projectile",
    "cost": 20,
    "cd": 70,
    "desc": "Three stings, three directions.",
    "sfx": "umdh.sting",
    "p": {
     "entity": "umdh:sting_bolt",
     "count": 3,
     "spread": 0.18,
     "speed": 2.6,
     "dmg": 6
    }
   },
   {
    "slot": 3,
    "id": "shrink_evade",
    "name": "Shrink Evade",
    "kind": "stealth",
    "cost": 16,
    "cd": 180,
    "desc": "Too small to hit.",
    "sfx": "umdh.pym",
    "p": {
     "dur": 140,
     "speed": 2,
     "jump": 1
    }
   },
   {
    "slot": 4,
    "id": "stun_shot",
    "name": "Stunning Shot",
    "kind": "mark",
    "cost": 20,
    "cd": 130,
    "desc": "A precision sting to the nervous system.",
    "sfx": "umdh.sting",
    "p": {
     "range": 18,
     "dmg": 11,
     "stun": 60,
     "ranged": true
    }
   },
   {
    "slot": 5,
    "id": "swarm_assault",
    "name": "Swarm Assault",
    "kind": "composite",
    "cost": 95,
    "cd": 900,
    "desc": "The whole hive shows up.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "summon",
       "p": {
        "entity": "umdh:giant_wasp",
        "count": 5,
        "dur": 600,
        "radius": 4
       }
      },
      {
       "delay": 8,
       "kind": "projectile",
       "p": {
        "entity": "umdh:sting_bolt",
        "count": 10,
        "spread": 0.45,
        "speed": 2.5,
        "dmg": 6
       }
      },
      {
       "delay": 25,
       "kind": "aura",
       "p": {
        "dur": 240,
        "radius": 5,
        "dps": 5,
        "tick": 10,
        "effects": [
         [
          "speed",
          240,
          2
         ],
         [
          "strength",
          240,
          1
         ]
        ],
        "particle": "umdh:sting_beam"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "wasp_wings",
    "name": "Wasp Wings",
    "kind": "flight",
    "cost": 0,
    "cd": 20,
    "desc": "Fast, agile, tiny.",
    "sfx": "umdh.thrusters",
    "p": {
     "speed": 1.25,
     "drain": 0.9,
     "hover": true
    }
   }
  ]
 },
 "venom": {
  "id": "venom",
  "name": "Venom",
  "nameColored": "\u00a7bVenom",
  "universe": "marvel",
  "role": "antihero",
  "tier": 3,
  "lore": "We are Venom.",
  "energy": 200,
  "regen": 6.0,
  "melee": 6.5,
  "passives": [
   "symbiote",
   "kb_resist",
   "strength:1",
   "wall_climb",
   "weak_fire",
   "night_vision"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "tendril_lash",
    "name": "Tendril Lash",
    "kind": "cone",
    "cost": 14,
    "cd": 45,
    "desc": "Symbiote tendrils in a wide sweep.",
    "sfx": "umdh.symbiote",
    "p": {
     "range": 6,
     "angle": 90,
     "dmg": 12,
     "kb": 1.0,
     "particle": "umdh:tendril"
    }
   },
   {
    "slot": 2,
    "id": "symbiote_bite",
    "name": "Symbiote Bite",
    "kind": "drain",
    "cost": 20,
    "cd": 110,
    "desc": "Bites down and takes what it needs.",
    "sfx": "umdh.bite",
    "p": {
     "range": 4,
     "dmg": 13,
     "heal_ratio": 0.6
    }
   },
   {
    "slot": 3,
    "id": "goo_trap",
    "name": "Symbiote Snare",
    "kind": "trap",
    "cost": 22,
    "cd": 160,
    "desc": "Living webbing pins them in place.",
    "sfx": "umdh.symbiote",
    "p": {
     "range": 16,
     "radius": 3,
     "block": "minecraft:web",
     "dur": 200,
     "effects": [
      [
       "slowness",
       200,
       3
      ],
      [
       "weakness",
       200,
       1
      ]
     ]
    }
   },
   {
    "slot": 4,
    "id": "tendril_pull",
    "name": "Tendril Pull",
    "kind": "pull",
    "cost": 18,
    "cd": 100,
    "desc": "Reels them in for a closer conversation.",
    "sfx": "umdh.symbiote",
    "p": {
     "radius": 12,
     "power": 1.5,
     "dmg": 5
    }
   },
   {
    "slot": 5,
    "id": "symbiote_frenzy",
    "name": "Symbiote Frenzy",
    "kind": "composite",
    "cost": 110,
    "cd": 950,
    "desc": "Full symbiote release.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "buff",
       "p": {
        "dur": 320,
        "effects": [
         [
          "strength",
          320,
          3
         ],
         [
          "resistance",
          320,
          2
         ],
         [
          "speed",
          320,
          1
         ],
         [
          "absorption",
          320,
          5
         ]
        ],
        "particle": "umdh:tendril"
       }
      },
      {
       "delay": 5,
       "kind": "aura",
       "p": {
        "dur": 320,
        "radius": 5.5,
        "dps": 7,
        "tick": 10,
        "particle": "umdh:tendril",
        "lifesteal": 0.6
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "tendril_swing",
    "name": "Tendril Swing",
    "kind": "swing",
    "cost": 4,
    "cd": 12,
    "desc": "Swings on living webbing.",
    "sfx": "umdh.symbiote",
    "p": {
     "range": 40,
     "power": 1.9,
     "up": 0.55
    }
   }
  ]
 },
 "carnage": {
  "id": "carnage",
  "name": "Carnage",
  "nameColored": "\u00a7dCarnage",
  "universe": "marvel",
  "role": "villain",
  "tier": 4,
  "lore": "Cletus Kasady with an audience.",
  "energy": 210,
  "regen": 6.5,
  "melee": 7.5,
  "passives": [
   "symbiote",
   "berserk",
   "wall_climb",
   "weak_fire",
   "healing_factor"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "blade_arms",
    "name": "Blade Arms",
    "kind": "cone",
    "cost": 16,
    "cd": 45,
    "desc": "Reshapes both arms into blades.",
    "sfx": "umdh.symbiote",
    "p": {
     "range": 5.5,
     "angle": 95,
     "dmg": 15,
     "kb": 0.8,
     "bleed": 140,
     "particle": "umdh:carnage_slash"
    }
   },
   {
    "slot": 2,
    "id": "chaos_spikes",
    "name": "Chaos Spikes",
    "kind": "projectile",
    "cost": 24,
    "cd": 90,
    "desc": "Fires hardened symbiote spikes.",
    "sfx": "umdh.symbiote",
    "p": {
     "entity": "umdh:carnage_spike",
     "count": 4,
     "spread": 0.22,
     "speed": 2.6,
     "dmg": 8
    }
   },
   {
    "slot": 3,
    "id": "frenzy_leap",
    "name": "Frenzy Leap",
    "kind": "leap",
    "cost": 16,
    "cd": 70,
    "desc": "Lands in the middle of everything.",
    "sfx": "umdh.leap",
    "p": {
     "power": 1.9,
     "up": 1.1,
     "slam": true,
     "dmg": 11,
     "radius": 4
    }
   },
   {
    "slot": 4,
    "id": "blood_drain",
    "name": "Blood Frenzy",
    "kind": "drain",
    "cost": 24,
    "cd": 130,
    "desc": "Feeds on everything close enough.",
    "sfx": "umdh.bite",
    "p": {
     "range": 6,
     "dmg": 12,
     "heal_ratio": 0.8,
     "aoe": true
    }
   },
   {
    "slot": 5,
    "id": "carnage_unleashed",
    "name": "Carnage Unleashed",
    "kind": "composite",
    "cost": 125,
    "cd": 1000,
    "desc": "Nothing left standing.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "buff",
       "p": {
        "dur": 340,
        "effects": [
         [
          "strength",
          340,
          3
         ],
         [
          "speed",
          340,
          2
         ],
         [
          "regeneration",
          340,
          2
         ]
        ],
        "particle": "umdh:carnage_slash"
       }
      },
      {
       "delay": 6,
       "kind": "aura",
       "p": {
        "dur": 340,
        "radius": 6,
        "dps": 9,
        "tick": 10,
        "particle": "umdh:carnage_slash",
        "lifesteal": 0.7
       }
      },
      {
       "delay": 40,
       "kind": "projectile",
       "p": {
        "entity": "umdh:carnage_spike",
        "count": 10,
        "spread": 0.6,
        "speed": 2.4,
        "dmg": 8
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "carnage_swing",
    "name": "Carnage Swing",
    "kind": "swing",
    "cost": 4,
    "cd": 12,
    "desc": "Swings on hardened tendrils.",
    "sfx": "umdh.symbiote",
    "p": {
     "range": 40,
     "power": 2.0,
     "up": 0.6
    }
   }
  ]
 },
 "loki": {
  "id": "loki",
  "name": "Loki",
  "nameColored": "\u00a7bLoki",
  "universe": "marvel",
  "role": "villain",
  "tier": 3,
  "lore": "Burdened with glorious purpose.",
  "energy": 230,
  "regen": 7.0,
  "melee": 3.5,
  "passives": [
   "stealth_master",
   "magic_ward",
   "trickster",
   "fall_reduce"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "illusions",
    "name": "Illusion Copies",
    "kind": "clone",
    "cost": 26,
    "cd": 240,
    "desc": "Three convincing lies.",
    "sfx": "umdh.magic_cast",
    "p": {
     "count": 3,
     "dur": 400,
     "entity": "umdh:loki_illusion"
    }
   },
   {
    "slot": 2,
    "id": "daggers",
    "name": "Asgardian Daggers",
    "kind": "projectile",
    "cost": 14,
    "cd": 40,
    "desc": "Thrown with unfair accuracy.",
    "sfx": "umdh.throw",
    "p": {
     "entity": "umdh:asgard_dagger",
     "count": 2,
     "spread": 0.1,
     "speed": 2.8,
     "dmg": 8
    }
   },
   {
    "slot": 3,
    "id": "mischief",
    "name": "Mischief",
    "kind": "curse",
    "cost": 24,
    "cd": 180,
    "desc": "Nothing works properly for a while.",
    "sfx": "umdh.magic_cast",
    "p": {
     "radius": 10,
     "effects": [
      [
       "nausea",
       200,
       1
      ],
      [
       "blindness",
       100,
       1
      ],
      [
       "mining_fatigue",
       200,
       2
      ]
     ],
     "particle": "umdh:hex_ring"
    }
   },
   {
    "slot": 4,
    "id": "trickster_swap",
    "name": "Trickster Swap",
    "kind": "swap",
    "cost": 22,
    "cd": 200,
    "desc": "Trades places with your target. Rude.",
    "sfx": "umdh.portal",
    "p": {
     "range": 24,
     "dmg": 6
    }
   },
   {
    "slot": 5,
    "id": "god_of_mischief",
    "name": "God of Mischief",
    "kind": "composite",
    "cost": 115,
    "cd": 1000,
    "desc": "You were made to be ruled.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "clone",
       "p": {
        "count": 5,
        "dur": 500,
        "entity": "umdh:loki_illusion"
       }
      },
      {
       "delay": 5,
       "kind": "stealth",
       "p": {
        "dur": 200,
        "speed": 2
       }
      },
      {
       "delay": 10,
       "kind": "curse",
       "p": {
        "radius": 14,
        "effects": [
         [
          "blindness",
          200,
          1
         ],
         [
          "nausea",
          300,
          1
         ],
         [
          "weakness",
          300,
          2
         ],
         [
          "slowness",
          300,
          2
         ]
        ],
        "particle": "umdh:hex_ring"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "shadow_step",
    "name": "Shadow Step",
    "kind": "blink",
    "cost": 10,
    "cd": 45,
    "desc": "Steps through the space between.",
    "sfx": "umdh.portal",
    "p": {
     "range": 36
    }
   }
  ]
 },
 "moon_knight": {
  "id": "moon_knight",
  "name": "Moon Knight",
  "nameColored": "\u00a7aMoon Knight",
  "universe": "marvel",
  "role": "antihero",
  "tier": 2,
  "lore": "The fist of Khonshu.",
  "energy": 165,
  "regen": 6.0,
  "melee": 5.0,
  "passives": [
   "undying",
   "night_vision",
   "moon_power",
   "martial_master",
   "dodge"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "crescent_darts",
    "name": "Crescent Darts",
    "kind": "projectile",
    "cost": 12,
    "cd": 35,
    "desc": "Three moon-edged darts.",
    "sfx": "umdh.throw",
    "p": {
     "entity": "umdh:crescent_dart",
     "count": 3,
     "spread": 0.13,
     "speed": 2.9,
     "dmg": 7
    }
   },
   {
    "slot": 2,
    "id": "moonlight_strike",
    "name": "Moonlight Strike",
    "kind": "mark",
    "cost": 18,
    "cd": 80,
    "desc": "A judgement strike. Hits far harder at night.",
    "sfx": "umdh.impact",
    "p": {
     "range": 5,
     "dmg": 14,
     "moon_bonus": 8,
     "bleed": 80
    }
   },
   {
    "slot": 3,
    "id": "khonshu_grasp",
    "name": "Khonshu's Grasp",
    "kind": "trap",
    "cost": 22,
    "cd": 170,
    "desc": "Bandages erupt from the ground.",
    "sfx": "umdh.wrap",
    "p": {
     "range": 16,
     "radius": 3,
     "block": "minecraft:web",
     "dur": 180,
     "effects": [
      [
       "slowness",
       200,
       3
      ],
      [
       "weakness",
       160,
       2
      ]
     ]
    }
   },
   {
    "slot": 4,
    "id": "night_cloak",
    "name": "Night Cloak",
    "kind": "stealth",
    "cost": 20,
    "cd": 220,
    "desc": "Disappears into the dark.",
    "sfx": "umdh.stealth",
    "p": {
     "dur": 180,
     "speed": 1
    }
   },
   {
    "slot": 5,
    "id": "khonshu_vengeance",
    "name": "Vengeance of Khonshu",
    "kind": "composite",
    "cost": 105,
    "cd": 950,
    "desc": "The god of the moon collects.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "summon",
       "p": {
        "entity": "umdh:khonshu_avatar",
        "count": 2,
        "dur": 600,
        "radius": 3
       }
      },
      {
       "delay": 10,
       "kind": "curse",
       "p": {
        "radius": 12,
        "effects": [
         [
          "blindness",
          160,
          1
         ],
         [
          "weakness",
          300,
          2
         ]
        ],
        "particle": "umdh:moon_ring"
       }
      },
      {
       "delay": 20,
       "kind": "aura",
       "p": {
        "dur": 300,
        "radius": 5,
        "dps": 6,
        "tick": 10,
        "effects": [
         [
          "strength",
          300,
          2
         ],
         [
          "speed",
          300,
          1
         ],
         [
          "resistance",
          300,
          1
         ]
        ],
        "particle": "umdh:moon_ring"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "moon_grapple",
    "name": "Moon Grapple",
    "kind": "swing",
    "cost": 5,
    "cd": 15,
    "desc": "Cape-assisted grapple line.",
    "sfx": "umdh.grapple",
    "p": {
     "range": 38,
     "power": 1.8,
     "up": 0.6
    }
   }
  ]
 },
 "ghost_rider": {
  "id": "ghost_rider",
  "name": "Ghost Rider",
  "nameColored": "\u00a7dGhost Rider",
  "universe": "marvel",
  "role": "antihero",
  "tier": 4,
  "lore": "The Spirit of Vengeance rides tonight.",
  "energy": 240,
  "regen": 6.5,
  "melee": 7.0,
  "passives": [
   "fire_immune",
   "undying",
   "night_vision",
   "hellfire",
   "kb_resist"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "hellfire_chain",
    "name": "Hellfire Chain",
    "kind": "beam",
    "cost": 18,
    "cd": 55,
    "desc": "A burning chain lashes out in a line.",
    "sfx": "umdh.hellfire",
    "p": {
     "range": 22,
     "dmg": 11,
     "width": 0.9,
     "knock": 0.8,
     "ignite": 100,
     "particle": "umdh:hellfire"
    }
   },
   {
    "slot": 2,
    "id": "penance_stare",
    "name": "Penance Stare",
    "kind": "mark",
    "cost": 32,
    "cd": 240,
    "desc": "Shows them every wrong they have done. Devastating to the undead.",
    "sfx": "umdh.penance",
    "p": {
     "range": 16,
     "dmg": 18,
     "ranged": true,
     "undead_bonus": 22,
     "effects": [
      [
       "wither",
       140,
       2
      ],
      [
       "blindness",
       120,
       1
      ]
     ]
    }
   },
   {
    "slot": 3,
    "id": "hellfire_blast",
    "name": "Hellfire Blast",
    "kind": "explode",
    "cost": 30,
    "cd": 150,
    "desc": "Detonates a column of hellfire.",
    "sfx": "umdh.hellfire",
    "p": {
     "range": 20,
     "dmg": 16,
     "radius": 4.5,
     "fire": true,
     "particle": "umdh:hellfire"
    }
   },
   {
    "slot": 4,
    "id": "chain_whip",
    "name": "Chain Whip",
    "kind": "pull",
    "cost": 20,
    "cd": 110,
    "desc": "Hooks them and drags them in, burning.",
    "sfx": "umdh.hellfire",
    "p": {
     "radius": 13,
     "power": 1.6,
     "dmg": 7,
     "ignite": 60
    }
   },
   {
    "slot": 5,
    "id": "riders_judgement",
    "name": "Rider's Judgement",
    "kind": "composite",
    "cost": 135,
    "cd": 1050,
    "desc": "Guilty.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "shock",
       "p": {
        "radius": 11,
        "dmg": 18,
        "kb": 1.4,
        "up": 0.7,
        "ignite": 140,
        "particle": "umdh:hellfire"
       }
      },
      {
       "delay": 10,
       "kind": "aura",
       "p": {
        "dur": 320,
        "radius": 6.5,
        "dps": 8,
        "tick": 10,
        "ignite": 60,
        "effects": [
         [
          "fire_resistance",
          320,
          0
         ],
         [
          "strength",
          320,
          2
         ]
        ],
        "particle": "umdh:hellfire",
        "lifesteal": 0.35
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "hell_cycle",
    "name": "Hell Cycle",
    "kind": "sprint",
    "cost": 0,
    "cd": 20,
    "desc": "The bike does not need to exist to be ridden.",
    "sfx": "umdh.engine",
    "p": {
     "speed": 3,
     "drain": 1.0,
     "trail": "umdh:hellfire_trail",
     "no_fall": true,
     "ignite_path": true
    }
   }
  ]
 },
 "daredevil": {
  "id": "daredevil",
  "name": "Daredevil",
  "nameColored": "\u00a77Daredevil",
  "universe": "marvel",
  "role": "hero",
  "tier": 1,
  "lore": "The Man Without Fear. Hell's Kitchen is his.",
  "energy": 130,
  "regen": 6.0,
  "melee": 4.5,
  "passives": [
   "sixth_sense",
   "martial_master",
   "night_vision",
   "dodge",
   "fall_reduce"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "billy_club",
    "name": "Billy Club",
    "kind": "projectile",
    "cost": 10,
    "cd": 30,
    "desc": "Thrown club on a wire.",
    "sfx": "umdh.throw",
    "p": {
     "entity": "umdh:billy_club",
     "count": 1,
     "spread": 0.0,
     "speed": 2.7,
     "dmg": 8
    }
   },
   {
    "slot": 2,
    "id": "radar_sense",
    "name": "Radar Sense",
    "kind": "buff",
    "cost": 16,
    "cd": 200,
    "desc": "The world in sound. Nothing hides.",
    "sfx": "umdh.radar",
    "p": {
     "dur": 400,
     "reveal": 24,
     "effects": [
      [
       "night_vision",
       400,
       0
      ],
      [
       "speed",
       400,
       1
      ]
     ]
    }
   },
   {
    "slot": 3,
    "id": "precision_strike",
    "name": "Precision Strike",
    "kind": "mark",
    "cost": 16,
    "cd": 70,
    "desc": "Finds the exact spot that ends a fight.",
    "sfx": "umdh.impact",
    "p": {
     "range": 4.5,
     "dmg": 14,
     "armor_pierce": true,
     "stun": 40
    }
   },
   {
    "slot": 4,
    "id": "sweep_kick",
    "name": "Sweep Kick",
    "kind": "shock",
    "cost": 14,
    "cd": 60,
    "desc": "Takes every leg in reach out from under them.",
    "sfx": "umdh.impact",
    "p": {
     "radius": 4.5,
     "dmg": 8,
     "kb": 0.8,
     "up": 0.55,
     "particle": "umdh:impact_burst"
    }
   },
   {
    "slot": 5,
    "id": "without_fear",
    "name": "Man Without Fear",
    "kind": "composite",
    "cost": 85,
    "cd": 850,
    "desc": "One corridor. One take.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "buff",
       "p": {
        "dur": 360,
        "effects": [
         [
          "speed",
          360,
          3
         ],
         [
          "strength",
          360,
          2
         ],
         [
          "resistance",
          360,
          2
         ],
         [
          "night_vision",
          360,
          0
         ]
        ]
       }
      },
      {
       "delay": 4,
       "kind": "aura",
       "p": {
        "dur": 360,
        "radius": 4.5,
        "dps": 6,
        "tick": 10,
        "particle": "umdh:impact_burst"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "billy_grapple",
    "name": "Club Line",
    "kind": "swing",
    "cost": 5,
    "cd": 15,
    "desc": "The club's cable does the rest.",
    "sfx": "umdh.grapple",
    "p": {
     "range": 36,
     "power": 1.8,
     "up": 0.55
    }
   }
  ]
 },
 "magneto": {
  "id": "magneto",
  "name": "Magneto",
  "nameColored": "\u00a7dMagneto",
  "universe": "marvel",
  "role": "villain",
  "tier": 4,
  "lore": "Master of Magnetism. You are made of iron; that is his problem with you.",
  "energy": 270,
  "regen": 7.0,
  "melee": 3.0,
  "passives": [
   "magnetic",
   "kb_resist",
   "fall_immune",
   "resistance:2"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "magnetic_pull",
    "name": "Magnetic Pull",
    "kind": "pull",
    "cost": 20,
    "cd": 90,
    "desc": "Everything ferrous comes to him.",
    "sfx": "umdh.magnet",
    "p": {
     "radius": 16,
     "power": 1.7,
     "dmg": 5
    }
   },
   {
    "slot": 2,
    "id": "metal_storm",
    "name": "Metal Storm",
    "kind": "projectile",
    "cost": 30,
    "cd": 110,
    "desc": "A cloud of shrapnel at lethal velocity.",
    "sfx": "umdh.magnet",
    "p": {
     "entity": "umdh:metal_shard",
     "count": 6,
     "spread": 0.3,
     "speed": 3.0,
     "dmg": 7
    }
   },
   {
    "slot": 3,
    "id": "repulse_field",
    "name": "Repulse Field",
    "kind": "push",
    "cost": 24,
    "cd": 120,
    "desc": "Reverses polarity. Everything leaves.",
    "sfx": "umdh.magnet",
    "p": {
     "radius": 10,
     "power": 2.2,
     "dmg": 8,
     "up": 0.6
    }
   },
   {
    "slot": 4,
    "id": "mag_shield",
    "name": "Magnetic Barrier",
    "kind": "shield",
    "cost": 30,
    "cd": 240,
    "desc": "A field that arrows and bullets simply cannot cross.",
    "sfx": "umdh.shield_up",
    "p": {
     "absorption": 14,
     "dur": 240,
     "resist": 2,
     "reflect": 0.6,
     "projectile_immune": true,
     "radius": 0
    }
   },
   {
    "slot": 5,
    "id": "polarity_storm",
    "name": "Polarity Storm",
    "kind": "composite",
    "cost": 145,
    "cd": 1100,
    "desc": "The planet has a magnetic field. He is holding it.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "pull",
       "p": {
        "radius": 18,
        "power": 2.0,
        "dmg": 6
       }
      },
      {
       "delay": 25,
       "kind": "shock",
       "p": {
        "radius": 12,
        "dmg": 24,
        "kb": 3.0,
        "up": 1.2,
        "particle": "umdh:magnetic_ring"
       }
      },
      {
       "delay": 30,
       "kind": "projectile",
       "p": {
        "entity": "umdh:metal_shard",
        "count": 14,
        "spread": 0.7,
        "speed": 2.8,
        "dmg": 8
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "magnetic_flight",
    "name": "Magnetic Flight",
    "kind": "flight",
    "cost": 0,
    "cd": 20,
    "desc": "Rides the planet's own field.",
    "sfx": "umdh.thrusters",
    "p": {
     "speed": 1.05,
     "drain": 1.0,
     "hover": true
    }
   }
  ]
 },
 "superman": {
  "id": "superman",
  "name": "Superman",
  "nameColored": "\u00a76Superman",
  "universe": "dc",
  "role": "hero",
  "tier": 5,
  "lore": "Kansas raised. Krypton born. Faster than a speeding bullet.",
  "energy": 320,
  "regen": 8.0,
  "melee": 8.0,
  "passives": [
   "fall_immune",
   "kb_resist",
   "strength:2",
   "resistance:2",
   "solar_charge",
   "water_breath",
   "fire_immune",
   "night_vision",
   "weak_kryptonite"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "heat_vision",
    "name": "Heat Vision",
    "kind": "beam",
    "cost": 18,
    "cd": 45,
    "desc": "Solar heat, focused through the eyes.",
    "sfx": "umdh.heat_vision",
    "p": {
     "range": 34,
     "dmg": 13,
     "width": 0.8,
     "knock": 0.5,
     "ignite": 120,
     "particle": "umdh:heat_beam"
    }
   },
   {
    "slot": 2,
    "id": "freeze_breath",
    "name": "Freeze Breath",
    "kind": "cone",
    "cost": 20,
    "cd": 90,
    "desc": "Arctic exhalation that locks enemies in place.",
    "sfx": "umdh.freeze_breath",
    "p": {
     "range": 12,
     "angle": 45,
     "dmg": 8,
     "freeze": true,
     "kb": 0.3,
     "effects": [
      [
       "slowness",
       200,
       4
      ],
      [
       "weakness",
       160,
       1
      ]
     ],
     "particle": "umdh:frost_cone"
    }
   },
   {
    "slot": 3,
    "id": "sonic_clap",
    "name": "Sonic Clap",
    "kind": "shock",
    "cost": 26,
    "cd": 110,
    "desc": "Hands meet faster than sound.",
    "sfx": "umdh.sonic_clap",
    "p": {
     "radius": 9,
     "dmg": 15,
     "kb": 2.6,
     "up": 0.9,
     "particle": "umdh:shockwave"
    }
   },
   {
    "slot": 4,
    "id": "super_punch",
    "name": "Super Punch",
    "kind": "dash",
    "cost": 24,
    "cd": 100,
    "desc": "Crosses the gap and hits like a falling satellite.",
    "sfx": "umdh.impact",
    "p": {
     "power": 2.0,
     "up": 0.35,
     "dmg": 20,
     "radius": 3.0,
     "particle": "umdh:impact_burst"
    }
   },
   {
    "slot": 5,
    "id": "solar_nova",
    "name": "Solar Nova",
    "kind": "composite",
    "cost": 170,
    "cd": 1200,
    "desc": "Vents a lifetime of stored sunlight at once.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "buff",
       "p": {
        "dur": 200,
        "effects": [
         [
          "resistance",
          200,
          3
         ]
        ],
        "particle": "umdh:solar_aura"
       }
      },
      {
       "delay": 20,
       "kind": "shock",
       "p": {
        "radius": 16,
        "dmg": 34,
        "kb": 3.2,
        "up": 1.4,
        "ignite": 120,
        "particle": "umdh:solar_burst"
       }
      },
      {
       "delay": 30,
       "kind": "aura",
       "p": {
        "dur": 240,
        "radius": 8,
        "dps": 9,
        "tick": 10,
        "ignite": 40,
        "effects": [
         [
          "strength",
          240,
          3
         ],
         [
          "regeneration",
          240,
          2
         ]
        ],
        "particle": "umdh:solar_aura"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "kryptonian_flight",
    "name": "Kryptonian Flight",
    "kind": "flight",
    "cost": 0,
    "cd": 20,
    "desc": "Up, up and away.",
    "sfx": "umdh.whoosh",
    "p": {
     "speed": 1.35,
     "drain": 0.8,
     "hover": true
    }
   }
  ]
 },
 "batman": {
  "id": "batman",
  "name": "Batman",
  "nameColored": "\u00a77Batman",
  "universe": "dc",
  "role": "hero",
  "tier": 1,
  "lore": "He is vengeance. He is the night. He is also extremely well funded.",
  "energy": 140,
  "regen": 6.0,
  "melee": 4.0,
  "passives": [
   "stealth_master",
   "night_vision",
   "martial_master",
   "fall_reduce",
   "detective",
   "kb_resist"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "batarang",
    "name": "Batarang",
    "kind": "projectile",
    "cost": 8,
    "cd": 25,
    "desc": "Returns whether you want it to or not.",
    "sfx": "umdh.batarang",
    "p": {
     "entity": "umdh:batarang",
     "count": 1,
     "spread": 0.0,
     "speed": 2.8,
     "dmg": 8
    }
   },
   {
    "slot": 2,
    "id": "smoke_pellet",
    "name": "Smoke Pellet",
    "kind": "stealth",
    "cost": 16,
    "cd": 200,
    "desc": "Gone before the smoke clears. Blinds anyone nearby.",
    "sfx": "umdh.smoke",
    "p": {
     "dur": 160,
     "speed": 1,
     "blind_radius": 8
    }
   },
   {
    "slot": 3,
    "id": "explosive_gel",
    "name": "Explosive Gel",
    "kind": "explode",
    "cost": 24,
    "cd": 140,
    "desc": "Sprayed, then detonated.",
    "sfx": "umdh.explosion",
    "p": {
     "range": 18,
     "dmg": 15,
     "radius": 4,
     "fire": false,
     "particle": "umdh:explosion_ring"
    }
   },
   {
    "slot": 4,
    "id": "detective_mode",
    "name": "Detective Mode",
    "kind": "buff",
    "cost": 12,
    "cd": 260,
    "desc": "Cowl overlay: everything living lights up.",
    "sfx": "umdh.tech",
    "p": {
     "dur": 600,
     "reveal": 32,
     "effects": [
      [
       "night_vision",
       600,
       0
      ]
     ]
    }
   },
   {
    "slot": 5,
    "id": "bat_swarm",
    "name": "Bat Swarm",
    "kind": "composite",
    "cost": 90,
    "cd": 900,
    "desc": "The whole cave empties out on your signal.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "summon",
       "p": {
        "entity": "umdh:bat_swarm_unit",
        "count": 8,
        "dur": 400,
        "radius": 4
       }
      },
      {
       "delay": 5,
       "kind": "curse",
       "p": {
        "radius": 12,
        "effects": [
         [
          "blindness",
          200,
          1
         ],
         [
          "slowness",
          260,
          2
         ],
         [
          "weakness",
          260,
          2
         ]
        ],
        "particle": "umdh:bat_ring"
       }
      },
      {
       "delay": 15,
       "kind": "buff",
       "p": {
        "dur": 300,
        "effects": [
         [
          "strength",
          300,
          2
         ],
         [
          "speed",
          300,
          2
         ],
         [
          "resistance",
          300,
          1
         ]
        ]
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "grapple_gun",
    "name": "Grapple Gun",
    "kind": "swing",
    "cost": 5,
    "cd": 15,
    "desc": "Line fires, winch pulls, cape does the rest.",
    "sfx": "umdh.grapple",
    "p": {
     "range": 44,
     "power": 1.9,
     "up": 0.7
    }
   }
  ]
 },
 "flash": {
  "id": "flash",
  "name": "Flash",
  "nameColored": "\u00a7dFlash",
  "universe": "dc",
  "role": "hero",
  "tier": 4,
  "lore": "The fastest man alive.",
  "energy": 260,
  "regen": 9.0,
  "melee": 4.5,
  "passives": [
   "speed_force",
   "regen:1",
   "fall_immune",
   "dodge",
   "speed:2",
   "water_walk",
   "quick_hands"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "lightning_dash",
    "name": "Lightning Dash",
    "kind": "dash",
    "cost": 14,
    "cd": 40,
    "desc": "Crosses the gap and everything in it.",
    "sfx": "umdh.speed_dash",
    "p": {
     "power": 2.6,
     "up": 0.15,
     "dmg": 10,
     "radius": 2.2,
     "particle": "umdh:speed_trail",
     "invuln": 8,
     "pierce": true
    }
   },
   {
    "slot": 2,
    "id": "speed_punch",
    "name": "Speed Punch",
    "kind": "mark",
    "cost": 16,
    "cd": 55,
    "desc": "Several hundred punches, delivered as one.",
    "sfx": "umdh.speed_punch",
    "p": {
     "range": 4.5,
     "dmg": 16,
     "hits": 6,
     "armor_pierce": true
    }
   },
   {
    "slot": 3,
    "id": "time_burst",
    "name": "Time Burst",
    "kind": "curse",
    "cost": 28,
    "cd": 200,
    "desc": "Slows local time to a crawl for everyone else.",
    "sfx": "umdh.time",
    "p": {
     "radius": 12,
     "effects": [
      [
       "slowness",
       260,
       5
      ],
      [
       "mining_fatigue",
       260,
       3
      ],
      [
       "weakness",
       260,
       1
      ]
     ],
     "particle": "umdh:time_ring"
    }
   },
   {
    "slot": 4,
    "id": "tornado_spin",
    "name": "Tornado Spin",
    "kind": "shock",
    "cost": 26,
    "cd": 130,
    "desc": "Runs in a circle fast enough to make weather.",
    "sfx": "umdh.tornado",
    "p": {
     "radius": 8,
     "dmg": 12,
     "kb": 1.2,
     "up": 1.4,
     "vortex": true,
     "particle": "umdh:tornado"
    }
   },
   {
    "slot": 5,
    "id": "speed_force_overload",
    "name": "Speed Force Overload",
    "kind": "composite",
    "cost": 150,
    "cd": 1100,
    "desc": "Opens the Speed Force and lets it out.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "buff",
       "p": {
        "dur": 400,
        "effects": [
         [
          "speed",
          400,
          4
         ],
         [
          "haste",
          400,
          3
         ],
         [
          "strength",
          400,
          2
         ],
         [
          "resistance",
          400,
          2
         ],
         [
          "regeneration",
          400,
          2
         ]
        ],
        "particle": "umdh:speed_aura"
       }
      },
      {
       "delay": 5,
       "kind": "blitz",
       "p": {
        "dur": 200,
        "radius": 10,
        "hits": 14,
        "dmg": 12,
        "particle": "umdh:speed_trail"
       }
      },
      {
       "delay": 60,
       "kind": "shock",
       "p": {
        "radius": 11,
        "dmg": 20,
        "kb": 2.4,
        "up": 1.0,
        "particle": "umdh:speed_burst"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "super_speed",
    "name": "Super Speed",
    "kind": "sprint",
    "cost": 0,
    "cd": 20,
    "desc": "Run. Keep running.",
    "sfx": "umdh.speed_run",
    "p": {
     "speed": 4,
     "drain": 1.1,
     "trail": "umdh:speed_trail",
     "no_fall": true,
     "water_walk": true
    }
   }
  ]
 },
 "wonder_woman": {
  "id": "wonder_woman",
  "name": "Wonder Woman",
  "nameColored": "\u00a7dWonder Woman",
  "universe": "dc",
  "role": "hero",
  "tier": 4,
  "lore": "Princess of Themyscira, champion of the Amazons.",
  "energy": 270,
  "regen": 7.0,
  "melee": 7.0,
  "passives": [
   "bullet_deflect",
   "strength:2",
   "kb_resist",
   "fall_immune",
   "resistance:1",
   "warrior_born"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "lasso",
    "name": "Lasso of Truth",
    "kind": "pull",
    "cost": 18,
    "cd": 80,
    "desc": "Golden rope. Nothing escapes it.",
    "sfx": "umdh.lasso",
    "p": {
     "radius": 16,
     "power": 1.8,
     "dmg": 8,
     "effects": [
      [
       "slowness",
       160,
       3
      ],
      [
       "glowing",
       300,
       0
      ]
     ]
    }
   },
   {
    "slot": 2,
    "id": "bracers",
    "name": "Bracers of Submission",
    "kind": "shield",
    "cost": 26,
    "cd": 200,
    "desc": "Crossed bracers throw everything straight back.",
    "sfx": "umdh.shield_up",
    "p": {
     "absorption": 12,
     "dur": 200,
     "resist": 2,
     "reflect": 0.7,
     "projectile_immune": true,
     "radius": 0
    }
   },
   {
    "slot": 3,
    "id": "sword_arc",
    "name": "God Killer Arc",
    "kind": "cone",
    "cost": 20,
    "cd": 70,
    "desc": "One sweep of a sword forged to kill gods.",
    "sfx": "umdh.slash",
    "p": {
     "range": 6,
     "angle": 110,
     "dmg": 16,
     "kb": 1.2,
     "armor_pierce": true,
     "particle": "umdh:slash"
    }
   },
   {
    "slot": 4,
    "id": "shield_bash",
    "name": "Amazon Shield Bash",
    "kind": "shock",
    "cost": 22,
    "cd": 110,
    "desc": "Shield first, always.",
    "sfx": "umdh.impact",
    "p": {
     "radius": 7,
     "dmg": 14,
     "kb": 2.4,
     "up": 0.8,
     "particle": "umdh:shockwave"
    }
   },
   {
    "slot": 5,
    "id": "god_killer",
    "name": "God Killer",
    "kind": "composite",
    "cost": 145,
    "cd": 1100,
    "desc": "Whatever it is, she can kill it.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "buff",
       "p": {
        "dur": 360,
        "effects": [
         [
          "strength",
          360,
          3
         ],
         [
          "resistance",
          360,
          2
         ],
         [
          "speed",
          360,
          2
         ]
        ],
        "particle": "umdh:divine_aura"
       }
      },
      {
       "delay": 10,
       "kind": "strike",
       "p": {
        "range": 26,
        "dmg": 22,
        "radius": 5,
        "lightning": true
       }
      },
      {
       "delay": 25,
       "kind": "shock",
       "p": {
        "radius": 13,
        "dmg": 26,
        "kb": 3.0,
        "up": 1.2,
        "particle": "umdh:divine_burst"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "divine_flight",
    "name": "Divine Flight",
    "kind": "flight",
    "cost": 0,
    "cd": 20,
    "desc": "Granted by the gods, used constantly.",
    "sfx": "umdh.whoosh",
    "p": {
     "speed": 1.2,
     "drain": 0.9,
     "hover": true
    }
   }
  ]
 },
 "green_lantern": {
  "id": "green_lantern",
  "name": "Green Lantern",
  "nameColored": "\u00a7dGreen Lantern",
  "universe": "dc",
  "role": "hero",
  "tier": 4,
  "lore": "In brightest day, in blackest night.",
  "energy": 300,
  "regen": 7.5,
  "melee": 3.5,
  "passives": [
   "lantern_will",
   "fall_immune",
   "magic_ward",
   "night_vision",
   "resistance:1"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "construct_fist",
    "name": "Construct Fist",
    "kind": "projectile",
    "cost": 18,
    "cd": 55,
    "desc": "A giant green fist, because it works.",
    "sfx": "umdh.construct",
    "p": {
     "entity": "umdh:construct_fist",
     "count": 1,
     "spread": 0.0,
     "speed": 2.3,
     "dmg": 14
    }
   },
   {
    "slot": 2,
    "id": "energy_cage",
    "name": "Energy Cage",
    "kind": "trap",
    "cost": 26,
    "cd": 180,
    "desc": "Boxes the target in solid willpower.",
    "sfx": "umdh.construct",
    "p": {
     "range": 20,
     "radius": 2,
     "block": "minecraft:web",
     "dur": 220,
     "effects": [
      [
       "slowness",
       240,
       4
      ],
      [
       "weakness",
       240,
       2
      ],
      [
       "glowing",
       240,
       0
      ]
     ]
    }
   },
   {
    "slot": 3,
    "id": "construct_wall",
    "name": "Construct Barrier",
    "kind": "wall",
    "cost": 24,
    "cd": 200,
    "desc": "A wall of light between you and the problem.",
    "sfx": "umdh.construct",
    "p": {
     "range": 8,
     "length": 7,
     "height": 4,
     "dur": 300,
     "block": "minecraft:green_stained_glass"
    }
   },
   {
    "slot": 4,
    "id": "lantern_beam",
    "name": "Lantern Beam",
    "kind": "beam",
    "cost": 20,
    "cd": 60,
    "desc": "Raw ring energy in a straight line.",
    "sfx": "umdh.construct",
    "p": {
     "range": 30,
     "dmg": 12,
     "width": 1.0,
     "knock": 1.0,
     "pierce": true,
     "particle": "umdh:lantern_beam"
    }
   },
   {
    "slot": 5,
    "id": "willpower_overload",
    "name": "Willpower Overload",
    "kind": "composite",
    "cost": 150,
    "cd": 1100,
    "desc": "The ring stops limiting output.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "summon",
       "p": {
        "entity": "umdh:lantern_construct",
        "count": 4,
        "dur": 600,
        "radius": 4
       }
      },
      {
       "delay": 10,
       "kind": "shock",
       "p": {
        "radius": 12,
        "dmg": 22,
        "kb": 2.4,
        "up": 1.0,
        "particle": "umdh:lantern_burst"
       }
      },
      {
       "delay": 20,
       "kind": "aura",
       "p": {
        "dur": 320,
        "radius": 7,
        "dps": 7,
        "tick": 10,
        "effects": [
         [
          "absorption",
          320,
          5
         ],
         [
          "resistance",
          320,
          2
         ],
         [
          "strength",
          320,
          2
         ]
        ],
        "particle": "umdh:lantern_aura"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "ring_flight",
    "name": "Ring Flight",
    "kind": "flight",
    "cost": 0,
    "cd": 20,
    "desc": "The ring does the flying.",
    "sfx": "umdh.whoosh",
    "p": {
     "speed": 1.25,
     "drain": 0.85,
     "hover": true
    }
   }
  ]
 },
 "aquaman": {
  "id": "aquaman",
  "name": "Aquaman",
  "nameColored": "\u00a7bAquaman",
  "universe": "dc",
  "role": "hero",
  "tier": 3,
  "lore": "King of Atlantis. Talks to sharks; also punches them.",
  "energy": 210,
  "regen": 6.5,
  "melee": 6.0,
  "passives": [
   "aquatic",
   "strength:1",
   "kb_resist",
   "water_breath",
   "tide_born",
   "resistance:1"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "trident_throw",
    "name": "Trident Throw",
    "kind": "projectile",
    "cost": 16,
    "cd": 60,
    "desc": "The Trident of Atlan, thrown and returned.",
    "sfx": "umdh.trident",
    "p": {
     "entity": "umdh:atlan_trident",
     "count": 1,
     "spread": 0.0,
     "speed": 2.7,
     "dmg": 15
    }
   },
   {
    "slot": 2,
    "id": "tidal_wave",
    "name": "Tidal Wave",
    "kind": "cone",
    "cost": 24,
    "cd": 110,
    "desc": "A wall of water at speed.",
    "sfx": "umdh.wave",
    "p": {
     "range": 11,
     "angle": 70,
     "dmg": 11,
     "kb": 2.6,
     "wet": true,
     "particle": "umdh:water_cone"
    }
   },
   {
    "slot": 3,
    "id": "call_of_deep",
    "name": "Call of the Deep",
    "kind": "summon",
    "cost": 30,
    "cd": 400,
    "desc": "Something large in the water hears you.",
    "sfx": "umdh.call_deep",
    "p": {
     "entity": "umdh:atlantean_guard",
     "count": 3,
     "dur": 700,
     "radius": 4
    }
   },
   {
    "slot": 4,
    "id": "whirlpool",
    "name": "Whirlpool",
    "kind": "trap",
    "cost": 26,
    "cd": 160,
    "desc": "Drags everything into a spinning column.",
    "sfx": "umdh.wave",
    "p": {
     "range": 16,
     "radius": 4,
     "vortex": true,
     "dur": 140,
     "effects": [
      [
       "slowness",
       180,
       3
      ],
      [
       "mining_fatigue",
       180,
       2
      ]
     ]
    }
   },
   {
    "slot": 5,
    "id": "king_of_atlantis",
    "name": "King of Atlantis",
    "kind": "composite",
    "cost": 125,
    "cd": 1000,
    "desc": "The seas answer.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "summon",
       "p": {
        "entity": "umdh:atlantean_trident_guard",
        "count": 4,
        "dur": 900,
        "radius": 4
       }
      },
      {
       "delay": 12,
       "kind": "shock",
       "p": {
        "radius": 12,
        "dmg": 22,
        "kb": 3.0,
        "up": 1.1,
        "particle": "umdh:water_burst"
       }
      },
      {
       "delay": 24,
       "kind": "aura",
       "p": {
        "dur": 320,
        "radius": 8,
        "dps": 6,
        "tick": 10,
        "effects": [
         [
          "strength",
          320,
          2
         ],
         [
          "resistance",
          320,
          2
         ],
         [
          "water_breathing",
          320,
          0
         ]
        ],
        "particle": "umdh:tide_aura",
        "heal_self": 1
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "tide_surge",
    "name": "Tide Surge",
    "kind": "sprint",
    "cost": 0,
    "cd": 20,
    "desc": "Unstoppable on land, terrifying in water.",
    "sfx": "umdh.wave",
    "p": {
     "speed": 2,
     "drain": 0.8,
     "trail": "umdh:water_trail",
     "no_fall": true,
     "aquatic": true
    }
   }
  ]
 },
 "cyborg": {
  "id": "cyborg",
  "name": "Cyborg",
  "nameColored": "\u00a7bCyborg",
  "universe": "dc",
  "role": "hero",
  "tier": 3,
  "lore": "Booyah.",
  "energy": 230,
  "regen": 7.0,
  "melee": 5.0,
  "passives": [
   "tech_hud",
   "resistance:2",
   "kb_resist",
   "night_vision",
   "self_repair"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "sonic_cannon",
    "name": "Sonic Cannon",
    "kind": "beam",
    "cost": 20,
    "cd": 55,
    "desc": "White-noise cannon mounted in the forearm.",
    "sfx": "umdh.sonic_cannon",
    "p": {
     "range": 28,
     "dmg": 13,
     "width": 1.0,
     "knock": 1.4,
     "particle": "umdh:sonic_beam"
    }
   },
   {
    "slot": 2,
    "id": "missile_salvo",
    "name": "Missile Salvo",
    "kind": "projectile",
    "cost": 26,
    "cd": 100,
    "desc": "Shoulder ports open.",
    "sfx": "umdh.missile",
    "p": {
     "entity": "umdh:micro_missile",
     "count": 3,
     "spread": 0.15,
     "speed": 2.0,
     "dmg": 8
    }
   },
   {
    "slot": 3,
    "id": "tech_hack",
    "name": "Tech Hack",
    "kind": "mind",
    "cost": 34,
    "cd": 400,
    "desc": "Takes remote control of nearby machines.",
    "sfx": "umdh.tech",
    "p": {
     "radius": 14,
     "dur": 600,
     "mechanical_only": true
    }
   },
   {
    "slot": 4,
    "id": "boom_mine",
    "name": "Boom Tube Mine",
    "kind": "explode",
    "cost": 28,
    "cd": 150,
    "desc": "A pocket of unstable boom tube energy.",
    "sfx": "umdh.explosion",
    "p": {
     "range": 18,
     "dmg": 17,
     "radius": 4.5,
     "particle": "umdh:boom_ring"
    }
   },
   {
    "slot": 5,
    "id": "booyah_blast",
    "name": "Booyah Blast",
    "kind": "composite",
    "cost": 130,
    "cd": 1000,
    "desc": "Everything the suit has, at once.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "beam",
       "p": {
        "range": 34,
        "dmg": 26,
        "width": 2.2,
        "knock": 2.0,
        "pierce": true,
        "particle": "umdh:sonic_beam"
       }
      },
      {
       "delay": 15,
       "kind": "projectile",
       "p": {
        "entity": "umdh:micro_missile",
        "count": 8,
        "spread": 0.4,
        "speed": 2.0,
        "dmg": 9
       }
      },
      {
       "delay": 35,
       "kind": "shock",
       "p": {
        "radius": 10,
        "dmg": 20,
        "kb": 2.0,
        "up": 0.8,
        "particle": "umdh:boom_ring"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "boom_tube",
    "name": "Boom Tube",
    "kind": "blink",
    "cost": 14,
    "cd": 70,
    "desc": "Short-range teleport through a folded tube.",
    "sfx": "umdh.boom_tube",
    "p": {
     "range": 44
    }
   }
  ]
 },
 "martian_manhunter": {
  "id": "martian_manhunter",
  "name": "Martian Manhunter",
  "nameColored": "\u00a76Martian Manhunter",
  "universe": "dc",
  "role": "hero",
  "tier": 5,
  "lore": "The last son of Mars.",
  "energy": 310,
  "regen": 8.0,
  "melee": 7.5,
  "passives": [
   "fall_immune",
   "strength:2",
   "regen:1",
   "phase_master",
   "night_vision",
   "telepath",
   "weak_fire",
   "resistance:2"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "martian_vision",
    "name": "Martian Vision",
    "kind": "beam",
    "cost": 20,
    "cd": 50,
    "desc": "Concentrated Martian heat.",
    "sfx": "umdh.martian_vision",
    "p": {
     "range": 32,
     "dmg": 14,
     "width": 0.9,
     "knock": 0.6,
     "ignite": 80,
     "particle": "umdh:martian_beam"
    }
   },
   {
    "slot": 2,
    "id": "telepathic_crush",
    "name": "Telepathic Crush",
    "kind": "mark",
    "cost": 26,
    "cd": 120,
    "desc": "Applies pressure directly to the mind.",
    "sfx": "umdh.psychic",
    "p": {
     "range": 20,
     "dmg": 18,
     "ranged": true,
     "armor_pierce": true,
     "effects": [
      [
       "nausea",
       140,
       1
      ],
      [
       "slowness",
       160,
       2
      ]
     ]
    }
   },
   {
    "slot": 3,
    "id": "mind_blast",
    "name": "Mind Blast",
    "kind": "curse",
    "cost": 30,
    "cd": 200,
    "desc": "Scrambles everything with a nervous system.",
    "sfx": "umdh.psychic",
    "p": {
     "radius": 13,
     "effects": [
      [
       "nausea",
       260,
       1
      ],
      [
       "blindness",
       140,
       1
      ],
      [
       "weakness",
       300,
       2
      ]
     ],
     "particle": "umdh:psychic_ring"
    }
   },
   {
    "slot": 4,
    "id": "shapeshift",
    "name": "Shapeshift Ambush",
    "kind": "stealth",
    "cost": 24,
    "cd": 240,
    "desc": "Becomes something that was already there.",
    "sfx": "umdh.shift",
    "p": {
     "dur": 220,
     "speed": 1,
     "next_hit_bonus": 14
    }
   },
   {
    "slot": 5,
    "id": "martian_ascension",
    "name": "Martian Ascension",
    "kind": "composite",
    "cost": 160,
    "cd": 1150,
    "desc": "Drops every restraint he keeps on himself.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "phase",
       "p": {
        "dur": 200
       }
      },
      {
       "delay": 5,
       "kind": "aura",
       "p": {
        "dur": 300,
        "radius": 8,
        "dps": 8,
        "tick": 10,
        "effects": [
         [
          "strength",
          300,
          3
         ],
         [
          "resistance",
          300,
          3
         ],
         [
          "regeneration",
          300,
          2
         ]
        ],
        "particle": "umdh:martian_aura"
       }
      },
      {
       "delay": 30,
       "kind": "beam",
       "p": {
        "range": 36,
        "dmg": 28,
        "width": 2.0,
        "knock": 1.6,
        "pierce": true,
        "particle": "umdh:martian_beam"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "phase_flight",
    "name": "Phase Flight",
    "kind": "flight",
    "cost": 0,
    "cd": 20,
    "desc": "Flies, and stops being solid on the way.",
    "sfx": "umdh.whoosh",
    "p": {
     "speed": 1.2,
     "drain": 0.9,
     "hover": true,
     "phase": true
    }
   }
  ]
 },
 "shazam": {
  "id": "shazam",
  "name": "Shazam",
  "nameColored": "\u00a7dShazam",
  "universe": "dc",
  "role": "hero",
  "tier": 4,
  "lore": "Say the word.",
  "energy": 280,
  "regen": 7.0,
  "melee": 7.0,
  "passives": [
   "fall_immune",
   "strength:2",
   "kb_resist",
   "god_of_thunder",
   "resistance:1",
   "wisdom"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "lightning_bolt",
    "name": "Lightning Bolt",
    "kind": "strike",
    "cost": 24,
    "cd": 90,
    "desc": "Calls the bolt that made him.",
    "sfx": "umdh.thunder",
    "p": {
     "range": 32,
     "dmg": 17,
     "radius": 3,
     "lightning": true
    }
   },
   {
    "slot": 2,
    "id": "thunder_fist",
    "name": "Thunder Fist",
    "kind": "dash",
    "cost": 22,
    "cd": 100,
    "desc": "Closes with a thunderclap.",
    "sfx": "umdh.thunder_clap",
    "p": {
     "power": 2.0,
     "up": 0.4,
     "dmg": 17,
     "radius": 2.8,
     "particle": "umdh:lightning_aura"
    }
   },
   {
    "slot": 3,
    "id": "storm_shield",
    "name": "Storm Shield",
    "kind": "shield",
    "cost": 28,
    "cd": 220,
    "desc": "A crackling barrier that answers back.",
    "sfx": "umdh.storm",
    "p": {
     "absorption": 12,
     "dur": 220,
     "resist": 2,
     "retaliate": 8,
     "radius": 0
    }
   },
   {
    "slot": 4,
    "id": "wisdom_of_solomon",
    "name": "Wisdom of Solomon",
    "kind": "buff",
    "cost": 22,
    "cd": 300,
    "desc": "Sees the fight two moves ahead.",
    "sfx": "umdh.wisdom",
    "p": {
     "dur": 400,
     "reveal": 20,
     "effects": [
      [
       "strength",
       400,
       1
      ],
      [
       "speed",
       400,
       1
      ],
      [
       "night_vision",
       400,
       0
      ],
      [
       "haste",
       400,
       2
      ]
     ]
    }
   },
   {
    "slot": 5,
    "id": "power_of_gods",
    "name": "Power of the Gods",
    "kind": "composite",
    "cost": 150,
    "cd": 1100,
    "desc": "Six gods, one word.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "storm",
       "p": {
        "radius": 14,
        "bolts": 12,
        "interval": 6,
        "dmg": 16
       }
      },
      {
       "delay": 10,
       "kind": "chain",
       "p": {
        "targets": 10,
        "dmg": 14,
        "range": 14,
        "particle": "umdh:lightning_aura"
       }
      },
      {
       "delay": 25,
       "kind": "buff",
       "p": {
        "dur": 320,
        "effects": [
         [
          "strength",
          320,
          3
         ],
         [
          "resistance",
          320,
          2
         ],
         [
          "speed",
          320,
          2
         ],
         [
          "absorption",
          320,
          5
         ]
        ]
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "champion_flight",
    "name": "Champion Flight",
    "kind": "flight",
    "cost": 0,
    "cd": 20,
    "desc": "The lightning carries him.",
    "sfx": "umdh.whoosh",
    "p": {
     "speed": 1.25,
     "drain": 0.85,
     "hover": true
    }
   }
  ]
 },
 "green_arrow": {
  "id": "green_arrow",
  "name": "Green Arrow",
  "nameColored": "\u00a77Green Arrow",
  "universe": "dc",
  "role": "hero",
  "tier": 1,
  "lore": "You have failed this city.",
  "energy": 140,
  "regen": 6.0,
  "melee": 3.5,
  "passives": [
   "sharpshooter",
   "speed:1",
   "night_vision",
   "fall_reduce",
   "dodge"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "trick_arrow",
    "name": "Trick Arrow",
    "kind": "projectile",
    "cost": 8,
    "cd": 20,
    "desc": "Standard issue, if standard issue explodes sometimes.",
    "sfx": "umdh.bow",
    "p": {
     "entity": "umdh:trick_arrow",
     "count": 1,
     "spread": 0.0,
     "speed": 3.2,
     "dmg": 8
    }
   },
   {
    "slot": 2,
    "id": "explosive_arrow",
    "name": "Explosive Arrow",
    "kind": "projectile",
    "cost": 20,
    "cd": 90,
    "desc": "The one he warns people about.",
    "sfx": "umdh.bow",
    "p": {
     "entity": "umdh:explosive_arrow",
     "count": 1,
     "spread": 0.0,
     "speed": 3.0,
     "dmg": 10
    }
   },
   {
    "slot": 3,
    "id": "net_arrow",
    "name": "Net Arrow",
    "kind": "projectile",
    "cost": 16,
    "cd": 110,
    "desc": "Pins a target where it stands.",
    "sfx": "umdh.bow",
    "p": {
     "entity": "umdh:net_arrow",
     "count": 1,
     "spread": 0.0,
     "speed": 3.0,
     "dmg": 4,
     "effects": [
      [
       "slowness",
       200,
       4
      ],
      [
       "weakness",
       160,
       2
      ]
     ]
    }
   },
   {
    "slot": 4,
    "id": "ice_arrow",
    "name": "Ice Arrow",
    "kind": "projectile",
    "cost": 16,
    "cd": 100,
    "desc": "Freezes what it hits.",
    "sfx": "umdh.bow",
    "p": {
     "entity": "umdh:ice_arrow",
     "count": 1,
     "spread": 0.0,
     "speed": 3.0,
     "dmg": 7,
     "freeze": true,
     "effects": [
      [
       "slowness",
       220,
       4
      ]
     ]
    }
   },
   {
    "slot": 5,
    "id": "arrow_storm",
    "name": "Arrow Storm",
    "kind": "composite",
    "cost": 90,
    "cd": 900,
    "desc": "Empties the quiver into the sky.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "projectile",
       "p": {
        "entity": "umdh:trick_arrow",
        "count": 8,
        "spread": 0.35,
        "speed": 3.0,
        "dmg": 8
       }
      },
      {
       "delay": 15,
       "kind": "rain",
       "p": {
        "entity": "umdh:explosive_arrow",
        "count": 16,
        "radius": 9,
        "height": 14,
        "dmg": 9
       }
      },
      {
       "delay": 40,
       "kind": "buff",
       "p": {
        "dur": 300,
        "effects": [
         [
          "speed",
          300,
          2
         ],
         [
          "strength",
          300,
          1
         ]
        ]
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "zipline",
    "name": "Zipline",
    "kind": "swing",
    "cost": 5,
    "cd": 15,
    "desc": "Grapple arrow and a very fast winch.",
    "sfx": "umdh.grapple",
    "p": {
     "range": 40,
     "power": 1.8,
     "up": 0.65
    }
   }
  ]
 },
 "nightwing": {
  "id": "nightwing",
  "name": "Nightwing",
  "nameColored": "\u00a77Nightwing",
  "universe": "dc",
  "role": "hero",
  "tier": 1,
  "lore": "Gotham's first Robin, now his own man.",
  "energy": 150,
  "regen": 6.5,
  "melee": 4.5,
  "passives": [
   "martial_master",
   "jump:1",
   "fall_reduce",
   "dodge",
   "night_vision"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "escrima_strike",
    "name": "Escrima Strike",
    "kind": "cone",
    "cost": 12,
    "cd": 40,
    "desc": "Two electrified sticks, very fast.",
    "sfx": "umdh.escrima",
    "p": {
     "range": 4.5,
     "angle": 100,
     "dmg": 11,
     "kb": 0.9,
     "particle": "umdh:electric_slash"
    }
   },
   {
    "slot": 2,
    "id": "wing_dings",
    "name": "Wing Dings",
    "kind": "projectile",
    "cost": 12,
    "cd": 45,
    "desc": "Three at once, always.",
    "sfx": "umdh.batarang",
    "p": {
     "entity": "umdh:wing_ding",
     "count": 3,
     "spread": 0.14,
     "speed": 2.9,
     "dmg": 7
    }
   },
   {
    "slot": 3,
    "id": "shock_sticks",
    "name": "Shock Sticks",
    "kind": "mark",
    "cost": 18,
    "cd": 90,
    "desc": "Full charge into one target.",
    "sfx": "umdh.escrima",
    "p": {
     "range": 4.5,
     "dmg": 13,
     "stun": 60
    }
   },
   {
    "slot": 4,
    "id": "acrobat_flip",
    "name": "Acrobat Flip",
    "kind": "dash",
    "cost": 10,
    "cd": 55,
    "desc": "Out of danger and behind them.",
    "sfx": "umdh.leap",
    "p": {
     "power": 1.7,
     "up": 0.6,
     "dmg": 5,
     "radius": 1.8,
     "invuln": 12
    }
   },
   {
    "slot": 5,
    "id": "gothams_guardian",
    "name": "Gotham's Guardian",
    "kind": "composite",
    "cost": 85,
    "cd": 850,
    "desc": "Calls in everyone he ever trained with.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "summon",
       "p": {
        "entity": "umdh:bat_family_recruit",
        "count": 3,
        "dur": 700,
        "radius": 3
       }
      },
      {
       "delay": 8,
       "kind": "aura",
       "p": {
        "dur": 320,
        "radius": 5,
        "dps": 6,
        "tick": 10,
        "effects": [
         [
          "speed",
          320,
          3
         ],
         [
          "strength",
          320,
          2
         ],
         [
          "resistance",
          320,
          1
         ]
        ],
        "particle": "umdh:electric_slash"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "wing_grapple",
    "name": "Wing Grapple",
    "kind": "swing",
    "cost": 5,
    "cd": 15,
    "desc": "Line, swing, land on your feet.",
    "sfx": "umdh.grapple",
    "p": {
     "range": 42,
     "power": 1.9,
     "up": 0.7
    }
   }
  ]
 },
 "red_hood": {
  "id": "red_hood",
  "name": "Red Hood",
  "nameColored": "\u00a7aRed Hood",
  "universe": "dc",
  "role": "antihero",
  "tier": 2,
  "lore": "Jason Todd came back angry.",
  "energy": 165,
  "regen": 6.0,
  "melee": 5.5,
  "passives": [
   "undying",
   "berserk",
   "martial_master",
   "night_vision",
   "kb_resist"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "dual_pistols",
    "name": "Dual Pistols",
    "kind": "projectile",
    "cost": 12,
    "cd": 30,
    "desc": "Non-negotiable stopping power.",
    "sfx": "umdh.gunshot",
    "p": {
     "entity": "umdh:bullet",
     "count": 2,
     "spread": 0.06,
     "speed": 3.5,
     "dmg": 8
    }
   },
   {
    "slot": 2,
    "id": "frag_grenade",
    "name": "Frag Grenade",
    "kind": "projectile",
    "cost": 22,
    "cd": 120,
    "desc": "Cooked to three.",
    "sfx": "umdh.throw",
    "p": {
     "entity": "umdh:frag_grenade",
     "count": 1,
     "spread": 0.0,
     "speed": 1.8,
     "dmg": 6
    }
   },
   {
    "slot": 3,
    "id": "brutal_takedown",
    "name": "Brutal Takedown",
    "kind": "mark",
    "cost": 20,
    "cd": 90,
    "desc": "Ends it in one move.",
    "sfx": "umdh.impact",
    "p": {
     "range": 4.5,
     "dmg": 17,
     "armor_pierce": true,
     "bleed": 120
    }
   },
   {
    "slot": 4,
    "id": "smoke_fade",
    "name": "Smoke and Fade",
    "kind": "stealth",
    "cost": 18,
    "cd": 200,
    "desc": "Vanishes mid-firefight.",
    "sfx": "umdh.smoke",
    "p": {
     "dur": 160,
     "speed": 2,
     "blind_radius": 6
    }
   },
   {
    "slot": 5,
    "id": "outlaw_assault",
    "name": "Outlaw Assault",
    "kind": "composite",
    "cost": 100,
    "cd": 900,
    "desc": "No half measures.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "buff",
       "p": {
        "dur": 340,
        "effects": [
         [
          "strength",
          340,
          2
         ],
         [
          "speed",
          340,
          2
         ],
         [
          "resistance",
          340,
          2
         ]
        ]
       }
      },
      {
       "delay": 8,
       "kind": "projectile",
       "p": {
        "entity": "umdh:bullet",
        "count": 10,
        "spread": 0.4,
        "speed": 3.4,
        "dmg": 8
       }
      },
      {
       "delay": 40,
       "kind": "explode",
       "p": {
        "range": 16,
        "dmg": 20,
        "radius": 5,
        "particle": "umdh:explosion_ring"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "hood_grapple",
    "name": "Hood Grapple",
    "kind": "swing",
    "cost": 5,
    "cd": 15,
    "desc": "Same tech, worse attitude.",
    "sfx": "umdh.grapple",
    "p": {
     "range": 40,
     "power": 1.85,
     "up": 0.65
    }
   }
  ]
 },
 "raven": {
  "id": "raven",
  "name": "Raven",
  "nameColored": "\u00a7dRaven",
  "universe": "dc",
  "role": "hero",
  "tier": 4,
  "lore": "Daughter of Trigon, holding it together.",
  "energy": 285,
  "regen": 7.5,
  "melee": 3.0,
  "passives": [
   "magic_ward",
   "night_vision",
   "fall_immune",
   "soul_touched"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "soul_bolt",
    "name": "Soul Bolt",
    "kind": "projectile",
    "cost": 14,
    "cd": 35,
    "desc": "Azarath, Metrion, Zinthos.",
    "sfx": "umdh.dark_magic",
    "p": {
     "entity": "umdh:soul_bolt",
     "count": 1,
     "spread": 0.0,
     "speed": 2.6,
     "dmg": 10
    }
   },
   {
    "slot": 2,
    "id": "dark_grasp",
    "name": "Dark Grasp",
    "kind": "trap",
    "cost": 24,
    "cd": 170,
    "desc": "Shadow hands pull them into the floor.",
    "sfx": "umdh.dark_magic",
    "p": {
     "range": 18,
     "radius": 3,
     "block": "minecraft:web",
     "dur": 200,
     "effects": [
      [
       "slowness",
       220,
       4
      ],
      [
       "wither",
       100,
       1
      ]
     ]
    }
   },
   {
    "slot": 3,
    "id": "soul_drain",
    "name": "Soul Drain",
    "kind": "drain",
    "cost": 26,
    "cd": 140,
    "desc": "Takes life and gives it to you.",
    "sfx": "umdh.dark_magic",
    "p": {
     "range": 12,
     "dmg": 13,
     "heal_ratio": 0.9,
     "aoe": true,
     "ranged": true
    }
   },
   {
    "slot": 4,
    "id": "shadow_ward",
    "name": "Shadow Ward",
    "kind": "shield",
    "cost": 26,
    "cd": 220,
    "desc": "A cloak of raw soul-self.",
    "sfx": "umdh.shield_up",
    "p": {
     "absorption": 13,
     "dur": 220,
     "resist": 2,
     "reflect": 0.35,
     "radius": 0
    }
   },
   {
    "slot": 5,
    "id": "trigons_fury",
    "name": "Trigon's Fury",
    "kind": "composite",
    "cost": 150,
    "cd": 1150,
    "desc": "Lets a little of her father through.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "curse",
       "p": {
        "radius": 15,
        "effects": [
         [
          "wither",
          260,
          2
         ],
         [
          "blindness",
          160,
          1
         ],
         [
          "weakness",
          320,
          2
         ],
         [
          "slowness",
          320,
          2
         ]
        ],
        "particle": "umdh:dark_ring"
       }
      },
      {
       "delay": 15,
       "kind": "summon",
       "p": {
        "entity": "umdh:soul_wraith",
        "count": 4,
        "dur": 500,
        "radius": 4
       }
      },
      {
       "delay": 30,
       "kind": "aura",
       "p": {
        "dur": 320,
        "radius": 8,
        "dps": 9,
        "tick": 10,
        "particle": "umdh:dark_aura",
        "lifesteal": 0.5
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "shadow_portal",
    "name": "Shadow Portal",
    "kind": "blink",
    "cost": 12,
    "cd": 55,
    "desc": "Sinks into shadow and comes out elsewhere.",
    "sfx": "umdh.portal",
    "p": {
     "range": 42
    }
   }
  ]
 },
 "starfire": {
  "id": "starfire",
  "name": "Starfire",
  "nameColored": "\u00a7bStarfire",
  "universe": "dc",
  "role": "hero",
  "tier": 3,
  "lore": "Princess Koriand'r of Tamaran.",
  "energy": 245,
  "regen": 7.5,
  "melee": 5.5,
  "passives": [
   "fall_immune",
   "fire_immune",
   "solar_charge",
   "strength:1",
   "kb_resist",
   "night_vision"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "starbolt",
    "name": "Starbolt",
    "kind": "projectile",
    "cost": 14,
    "cd": 35,
    "desc": "A fistful of solar energy.",
    "sfx": "umdh.starbolt",
    "p": {
     "entity": "umdh:starbolt",
     "count": 1,
     "spread": 0.0,
     "speed": 2.7,
     "dmg": 11
    }
   },
   {
    "slot": 2,
    "id": "starbolt_barrage",
    "name": "Starbolt Barrage",
    "kind": "projectile",
    "cost": 28,
    "cd": 100,
    "desc": "Five at once, no aiming required.",
    "sfx": "umdh.starbolt",
    "p": {
     "entity": "umdh:starbolt",
     "count": 5,
     "spread": 0.26,
     "speed": 2.5,
     "dmg": 8
    }
   },
   {
    "slot": 3,
    "id": "solar_eyes",
    "name": "Solar Eyes",
    "kind": "beam",
    "cost": 22,
    "cd": 70,
    "desc": "Tamaranean eye-beams.",
    "sfx": "umdh.starbolt",
    "p": {
     "range": 28,
     "dmg": 13,
     "width": 0.9,
     "knock": 0.8,
     "ignite": 60,
     "particle": "umdh:star_beam"
    }
   },
   {
    "slot": 4,
    "id": "radiant_burst",
    "name": "Radiant Burst",
    "kind": "shock",
    "cost": 26,
    "cd": 120,
    "desc": "Releases stored solar energy in every direction.",
    "sfx": "umdh.starbolt",
    "p": {
     "radius": 8,
     "dmg": 14,
     "kb": 1.8,
     "up": 0.7,
     "ignite": 60,
     "particle": "umdh:star_burst"
    }
   },
   {
    "slot": 5,
    "id": "tamaranean_fury",
    "name": "Tamaranean Fury",
    "kind": "composite",
    "cost": 125,
    "cd": 1000,
    "desc": "Rage is fuel where she comes from.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "buff",
       "p": {
        "dur": 320,
        "effects": [
         [
          "strength",
          320,
          3
         ],
         [
          "speed",
          320,
          2
         ],
         [
          "fire_resistance",
          320,
          0
         ]
        ],
        "particle": "umdh:star_aura"
       }
      },
      {
       "delay": 10,
       "kind": "projectile",
       "p": {
        "entity": "umdh:starbolt",
        "count": 12,
        "spread": 0.6,
        "speed": 2.6,
        "dmg": 9
       }
      },
      {
       "delay": 35,
       "kind": "shock",
       "p": {
        "radius": 12,
        "dmg": 24,
        "kb": 2.4,
        "up": 1.0,
        "ignite": 100,
        "particle": "umdh:star_burst"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "tamaran_flight",
    "name": "Tamaranean Flight",
    "kind": "flight",
    "cost": 0,
    "cd": 20,
    "desc": "Joy is literally her fuel.",
    "sfx": "umdh.whoosh",
    "p": {
     "speed": 1.3,
     "drain": 0.85,
     "hover": true
    }
   }
  ]
 },
 "beast_boy": {
  "id": "beast_boy",
  "name": "Beast Boy",
  "nameColored": "\u00a7aBeast Boy",
  "universe": "dc",
  "role": "hero",
  "tier": 2,
  "lore": "Any animal, any time. Mostly a dinosaur.",
  "energy": 175,
  "regen": 6.5,
  "melee": 5.0,
  "passives": [
   "regen:1",
   "jump:1",
   "speed:1",
   "beast_sense",
   "fall_reduce"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "gorilla_smash",
    "name": "Gorilla Smash",
    "kind": "shock",
    "cost": 18,
    "cd": 80,
    "desc": "Silverback, both fists.",
    "sfx": "umdh.beast_roar",
    "p": {
     "radius": 6,
     "dmg": 13,
     "kb": 1.8,
     "up": 0.6,
     "particle": "umdh:impact_burst"
    }
   },
   {
    "slot": 2,
    "id": "rhino_charge",
    "name": "Rhino Charge",
    "kind": "dash",
    "cost": 20,
    "cd": 90,
    "desc": "Two tonnes at full speed.",
    "sfx": "umdh.beast_charge",
    "p": {
     "power": 2.1,
     "up": 0.2,
     "dmg": 14,
     "radius": 2.6,
     "pierce": true,
     "particle": "umdh:impact_burst"
    }
   },
   {
    "slot": 3,
    "id": "bird_form",
    "name": "Bird Form",
    "kind": "buff",
    "cost": 14,
    "cd": 120,
    "desc": "Hollow bones, brief flight.",
    "sfx": "umdh.wings",
    "p": {
     "dur": 160,
     "effects": [
      [
       "levitation",
       60,
       1
      ],
      [
       "slow_falling",
       160,
       0
      ],
      [
       "speed",
       160,
       2
      ]
     ]
    }
   },
   {
    "slot": 4,
    "id": "wolf_howl",
    "name": "Wolf Howl",
    "kind": "summon",
    "cost": 26,
    "cd": 300,
    "desc": "The pack arrives.",
    "sfx": "umdh.beast_roar",
    "p": {
     "entity": "umdh:beast_wolf",
     "count": 4,
     "dur": 600,
     "radius": 3,
     "fear": true
    }
   },
   {
    "slot": 5,
    "id": "trex_rampage",
    "name": "T-Rex Rampage",
    "kind": "composite",
    "cost": 105,
    "cd": 950,
    "desc": "The big one.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "buff",
       "p": {
        "dur": 400,
        "effects": [
         [
          "strength",
          400,
          3
         ],
         [
          "resistance",
          400,
          2
         ],
         [
          "health_boost",
          400,
          4
         ],
         [
          "absorption",
          400,
          4
         ]
        ],
        "particle": "umdh:beast_aura"
       }
      },
      {
       "delay": 10,
       "kind": "curse",
       "p": {
        "radius": 12,
        "effects": [
         [
          "weakness",
          300,
          2
         ]
        ],
        "fear": true,
        "particle": "umdh:roar_ring"
       }
      },
      {
       "delay": 20,
       "kind": "aura",
       "p": {
        "dur": 400,
        "radius": 5,
        "dps": 7,
        "tick": 10,
        "particle": "umdh:beast_aura"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "cheetah_sprint",
    "name": "Cheetah Sprint",
    "kind": "sprint",
    "cost": 0,
    "cd": 20,
    "desc": "Fastest land animal, on demand.",
    "sfx": "umdh.beast_charge",
    "p": {
     "speed": 2,
     "drain": 0.75,
     "trail": "umdh:beast_trail",
     "no_fall": true
    }
   }
  ]
 },
 "deathstroke": {
  "id": "deathstroke",
  "name": "Deathstroke",
  "nameColored": "\u00a7dDeathstroke",
  "universe": "dc",
  "role": "villain",
  "tier": 4,
  "lore": "The Terminator. Never hired cheap.",
  "energy": 230,
  "regen": 6.5,
  "melee": 7.0,
  "passives": [
   "healing_factor",
   "martial_master",
   "sharpshooter",
   "dodge",
   "kb_resist",
   "tactician"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "sword_combo",
    "name": "Sword Combo",
    "kind": "cone",
    "cost": 16,
    "cd": 45,
    "desc": "Promethium blade, four strikes.",
    "sfx": "umdh.slash",
    "p": {
     "range": 5,
     "angle": 95,
     "dmg": 15,
     "kb": 0.8,
     "bleed": 120,
     "particle": "umdh:slash"
    }
   },
   {
    "slot": 2,
    "id": "rifle_shot",
    "name": "Rifle Shot",
    "kind": "projectile",
    "cost": 18,
    "cd": 80,
    "desc": "One shot, very long range.",
    "sfx": "umdh.rifle",
    "p": {
     "entity": "umdh:rifle_round",
     "count": 1,
     "spread": 0.0,
     "speed": 4.2,
     "dmg": 18,
     "armor_pierce": true
    }
   },
   {
    "slot": 3,
    "id": "tactical_grenade",
    "name": "Tactical Grenade",
    "kind": "explode",
    "cost": 26,
    "cd": 150,
    "desc": "Thrown exactly where it needs to land.",
    "sfx": "umdh.explosion",
    "p": {
     "range": 20,
     "dmg": 17,
     "radius": 4.5,
     "particle": "umdh:explosion_ring"
    }
   },
   {
    "slot": 4,
    "id": "tactical_read",
    "name": "Tactical Read",
    "kind": "buff",
    "cost": 20,
    "cd": 260,
    "desc": "Reads the fight before it happens.",
    "sfx": "umdh.tech",
    "p": {
     "dur": 400,
     "reveal": 26,
     "crit": 1.5,
     "effects": [
      [
       "speed",
       400,
       2
      ],
      [
       "strength",
       400,
       1
      ],
      [
       "night_vision",
       400,
       0
      ]
     ]
    }
   },
   {
    "slot": 5,
    "id": "one_man_army",
    "name": "One Man Army",
    "kind": "composite",
    "cost": 130,
    "cd": 1050,
    "desc": "Contract fulfilled.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "buff",
       "p": {
        "dur": 360,
        "effects": [
         [
          "strength",
          360,
          3
         ],
         [
          "speed",
          360,
          2
         ],
         [
          "resistance",
          360,
          2
         ],
         [
          "regeneration",
          360,
          2
         ]
        ]
       }
      },
      {
       "delay": 10,
       "kind": "projectile",
       "p": {
        "entity": "umdh:rifle_round",
        "count": 6,
        "spread": 0.3,
        "speed": 4.0,
        "dmg": 14
       }
      },
      {
       "delay": 30,
       "kind": "aura",
       "p": {
        "dur": 360,
        "radius": 5,
        "dps": 8,
        "tick": 10,
        "particle": "umdh:slash"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "combat_roll",
    "name": "Combat Roll",
    "kind": "dash",
    "cost": 6,
    "cd": 40,
    "desc": "Trained out of every bad habit.",
    "sfx": "umdh.leap",
    "p": {
     "power": 1.7,
     "up": 0.3,
     "dmg": 0,
     "radius": 0,
     "invuln": 12
    }
   }
  ]
 },
 "reverse_flash": {
  "id": "reverse_flash",
  "name": "Reverse Flash",
  "nameColored": "\u00a76Reverse Flash",
  "universe": "dc",
  "role": "villain",
  "tier": 5,
  "lore": "Eobard Thawne. He has already won, several times.",
  "energy": 300,
  "regen": 9.0,
  "melee": 6.0,
  "passives": [
   "speed_force",
   "dodge",
   "speed:2",
   "regen:1",
   "fall_immune",
   "water_walk",
   "negative_force"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "negative_dash",
    "name": "Negative Dash",
    "kind": "dash",
    "cost": 14,
    "cd": 35,
    "desc": "Reverse lightning, forward motion.",
    "sfx": "umdh.speed_dash",
    "p": {
     "power": 2.8,
     "up": 0.15,
     "dmg": 12,
     "radius": 2.2,
     "particle": "umdh:negative_trail",
     "invuln": 8,
     "pierce": true
    }
   },
   {
    "slot": 2,
    "id": "phase_strike",
    "name": "Phase Strike",
    "kind": "mark",
    "cost": 20,
    "cd": 70,
    "desc": "His hand is inside your chest before you see him move.",
    "sfx": "umdh.speed_punch",
    "p": {
     "range": 4.5,
     "dmg": 20,
     "armor_pierce": true,
     "hits": 4
    }
   },
   {
    "slot": 3,
    "id": "time_steal",
    "name": "Time Steal",
    "kind": "drain",
    "cost": 30,
    "cd": 220,
    "desc": "Takes their speed and keeps it.",
    "sfx": "umdh.time",
    "p": {
     "range": 14,
     "dmg": 10,
     "heal_ratio": 0.5,
     "aoe": true,
     "ranged": true,
     "effects": [
      [
       "slowness",
       260,
       4
      ]
     ],
     "self_effects": [
      [
       "speed",
       260,
       2
      ]
     ]
    }
   },
   {
    "slot": 4,
    "id": "vibrating_hand",
    "name": "Vibrating Hand",
    "kind": "mark",
    "cost": 26,
    "cd": 160,
    "desc": "Executes anything already hurt.",
    "sfx": "umdh.speed_punch",
    "p": {
     "range": 4,
     "dmg": 16,
     "execute": 0.35,
     "armor_pierce": true
    }
   },
   {
    "slot": 5,
    "id": "negative_speed_force",
    "name": "Negative Speed Force",
    "kind": "composite",
    "cost": 165,
    "cd": 1150,
    "desc": "Rewrites the last ten seconds in his favour.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "curse",
       "p": {
        "radius": 14,
        "effects": [
         [
          "slowness",
          320,
          5
         ],
         [
          "mining_fatigue",
          320,
          3
         ],
         [
          "weakness",
          320,
          2
         ]
        ],
        "particle": "umdh:time_ring"
       }
      },
      {
       "delay": 8,
       "kind": "buff",
       "p": {
        "dur": 400,
        "effects": [
         [
          "speed",
          400,
          4
         ],
         [
          "strength",
          400,
          3
         ],
         [
          "resistance",
          400,
          2
         ],
         [
          "regeneration",
          400,
          2
         ]
        ],
        "particle": "umdh:negative_aura"
       }
      },
      {
       "delay": 15,
       "kind": "blitz",
       "p": {
        "dur": 220,
        "radius": 11,
        "hits": 16,
        "dmg": 13,
        "particle": "umdh:negative_trail"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "negative_speed",
    "name": "Negative Speed",
    "kind": "sprint",
    "cost": 0,
    "cd": 20,
    "desc": "Faster than the man he hates.",
    "sfx": "umdh.speed_run",
    "p": {
     "speed": 4,
     "drain": 1.0,
     "trail": "umdh:negative_trail",
     "no_fall": true,
     "water_walk": true
    }
   }
  ]
 },
 "joker": {
  "id": "joker",
  "name": "Joker",
  "nameColored": "\u00a7bJoker",
  "universe": "dc",
  "role": "villain",
  "tier": 3,
  "lore": "Why so serious?",
  "energy": 200,
  "regen": 6.5,
  "melee": 4.0,
  "passives": [
   "chaos",
   "poison_immune",
   "undying",
   "madness"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "joy_buzzer",
    "name": "Joy Buzzer",
    "kind": "mark",
    "cost": 14,
    "cd": 60,
    "desc": "A handshake you regret.",
    "sfx": "umdh.buzzer",
    "p": {
     "range": 4,
     "dmg": 12,
     "stun": 60,
     "effects": [
      [
       "nausea",
       120,
       1
      ]
     ]
    }
   },
   {
    "slot": 2,
    "id": "laughing_gas",
    "name": "Laughing Gas",
    "kind": "curse",
    "cost": 26,
    "cd": 180,
    "desc": "They die laughing. That's the joke.",
    "sfx": "umdh.laugh",
    "p": {
     "radius": 11,
     "effects": [
      [
       "poison",
       220,
       2
      ],
      [
       "nausea",
       240,
       1
      ],
      [
       "weakness",
       240,
       2
      ],
      [
       "blindness",
       100,
       1
      ]
     ],
     "particle": "umdh:gas_cloud"
    }
   },
   {
    "slot": 3,
    "id": "acid_flower",
    "name": "Acid Flower",
    "kind": "cone",
    "cost": 20,
    "cd": 100,
    "desc": "Boutonniere with a twist.",
    "sfx": "umdh.acid",
    "p": {
     "range": 8,
     "angle": 50,
     "dmg": 12,
     "effects": [
      [
       "poison",
       160,
       2
      ]
     ],
     "particle": "umdh:acid_cone"
    }
   },
   {
    "slot": 4,
    "id": "bomb_toy",
    "name": "Explosive Toy",
    "kind": "projectile",
    "cost": 24,
    "cd": 140,
    "desc": "Looks like a toy. Is a bomb.",
    "sfx": "umdh.throw",
    "p": {
     "entity": "umdh:joker_bomb",
     "count": 1,
     "spread": 0.0,
     "speed": 1.9,
     "dmg": 8
    }
   },
   {
    "slot": 5,
    "id": "last_laugh",
    "name": "The Last Laugh",
    "kind": "composite",
    "cost": 120,
    "cd": 1000,
    "desc": "Everybody gets a punchline.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "curse",
       "p": {
        "radius": 16,
        "effects": [
         [
          "poison",
          300,
          3
         ],
         [
          "nausea",
          300,
          1
         ],
         [
          "weakness",
          300,
          3
         ],
         [
          "blindness",
          160,
          1
         ]
        ],
        "particle": "umdh:gas_cloud"
       }
      },
      {
       "delay": 15,
       "kind": "summon",
       "p": {
        "entity": "umdh:joker_thug",
        "count": 5,
        "dur": 600,
        "radius": 4
       }
      },
      {
       "delay": 30,
       "kind": "explode",
       "p": {
        "range": 12,
        "dmg": 22,
        "radius": 6,
        "particle": "umdh:explosion_ring"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "manic_dash",
    "name": "Manic Dash",
    "kind": "dash",
    "cost": 8,
    "cd": 45,
    "desc": "Nobody expects him to move like that.",
    "sfx": "umdh.laugh",
    "p": {
     "power": 1.7,
     "up": 0.45,
     "dmg": 4,
     "radius": 1.8,
     "invuln": 10
    }
   }
  ]
 },
 "harley_quinn": {
  "id": "harley_quinn",
  "name": "Harley Quinn",
  "nameColored": "\u00a7aHarley Quinn",
  "universe": "dc",
  "role": "villain",
  "tier": 2,
  "lore": "Doctor Harleen Quinzel, PhD, with a mallet.",
  "energy": 170,
  "regen": 6.5,
  "melee": 5.0,
  "passives": [
   "chaos",
   "jump:2",
   "dodge",
   "speed:1",
   "fall_reduce"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "mallet_smash",
    "name": "Mallet Smash",
    "kind": "shock",
    "cost": 16,
    "cd": 60,
    "desc": "Big hammer, small subtlety.",
    "sfx": "umdh.mallet",
    "p": {
     "radius": 5.5,
     "dmg": 13,
     "kb": 2.2,
     "up": 0.7,
     "particle": "umdh:impact_burst"
    }
   },
   {
    "slot": 2,
    "id": "popgun",
    "name": "Popgun",
    "kind": "projectile",
    "cost": 12,
    "cd": 40,
    "desc": "It says BANG. It also does bang.",
    "sfx": "umdh.gunshot",
    "p": {
     "entity": "umdh:pop_round",
     "count": 2,
     "spread": 0.1,
     "speed": 3.0,
     "dmg": 8
    }
   },
   {
    "slot": 3,
    "id": "confetti_bomb",
    "name": "Confetti Bomb",
    "kind": "explode",
    "cost": 24,
    "cd": 130,
    "desc": "Festive and lethal.",
    "sfx": "umdh.explosion",
    "p": {
     "range": 16,
     "dmg": 15,
     "radius": 4.5,
     "particle": "umdh:confetti"
    }
   },
   {
    "slot": 4,
    "id": "hyena_call",
    "name": "Hyena Call",
    "kind": "summon",
    "cost": 24,
    "cd": 320,
    "desc": "Bud and Lou say hello.",
    "sfx": "umdh.hyena",
    "p": {
     "entity": "umdh:hyena",
     "count": 3,
     "dur": 600,
     "radius": 3
    }
   },
   {
    "slot": 5,
    "id": "chaos_carnival",
    "name": "Chaos Carnival",
    "kind": "composite",
    "cost": 100,
    "cd": 900,
    "desc": "Everything at once, none of it planned.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "summon",
       "p": {
        "entity": "umdh:hyena",
        "count": 4,
        "dur": 600,
        "radius": 4
       }
      },
      {
       "delay": 10,
       "kind": "buff",
       "p": {
        "dur": 320,
        "effects": [
         [
          "strength",
          320,
          2
         ],
         [
          "speed",
          320,
          3
         ],
         [
          "jump_boost",
          320,
          3
         ],
         [
          "resistance",
          320,
          1
         ]
        ]
       }
      },
      {
       "delay": 20,
       "kind": "explode",
       "p": {
        "range": 10,
        "dmg": 20,
        "radius": 6,
        "particle": "umdh:confetti"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "acrobat_leap",
    "name": "Acrobat Leap",
    "kind": "leap",
    "cost": 6,
    "cd": 35,
    "desc": "Gymnastics scholarship, wasted.",
    "sfx": "umdh.leap",
    "p": {
     "power": 1.5,
     "up": 1.2,
     "slam": true,
     "dmg": 6,
     "radius": 3
    }
   }
  ]
 },
 "darkseid": {
  "id": "darkseid",
  "name": "Darkseid",
  "nameColored": "\u00a76Darkseid",
  "universe": "dc",
  "role": "villain",
  "tier": 5,
  "lore": "The tyrant of Apokolips. There is no escape.",
  "energy": 360,
  "regen": 8.5,
  "melee": 10.0,
  "passives": [
   "omega",
   "fall_immune",
   "fire_immune",
   "kb_resist",
   "strength:3",
   "resistance:3",
   "night_vision",
   "dread"
  ],
  "abilities": [
   {
    "slot": 1,
    "id": "omega_beams",
    "name": "Omega Beams",
    "kind": "beam",
    "cost": 26,
    "cd": 60,
    "desc": "They do not miss. They never have.",
    "sfx": "umdh.omega_beam",
    "p": {
     "range": 40,
     "dmg": 20,
     "width": 1.0,
     "knock": 0.8,
     "homing": true,
     "pierce": true,
     "particle": "umdh:omega_beam"
    }
   },
   {
    "slot": 2,
    "id": "boom_tube_strike",
    "name": "Boom Tube Strike",
    "kind": "composite",
    "cost": 34,
    "cd": 160,
    "desc": "Arrives behind you and detonates.",
    "sfx": "umdh.boom_tube",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "blink",
       "p": {
        "range": 26
       }
      },
      {
       "delay": 3,
       "kind": "shock",
       "p": {
        "radius": 7,
        "dmg": 20,
        "kb": 2.2,
        "up": 0.9,
        "particle": "umdh:boom_ring"
       }
      }
     ]
    }
   },
   {
    "slot": 3,
    "id": "apokoliptian_fire",
    "name": "Apokoliptian Fire",
    "kind": "cone",
    "cost": 30,
    "cd": 130,
    "desc": "The fire pits of Apokolips, exhaled.",
    "sfx": "umdh.hellfire",
    "p": {
     "range": 13,
     "angle": 60,
     "dmg": 18,
     "ignite": 140,
     "kb": 1.0,
     "particle": "umdh:apokolips_fire"
    }
   },
   {
    "slot": 4,
    "id": "god_grip",
    "name": "God Grip",
    "kind": "drain",
    "cost": 32,
    "cd": 180,
    "desc": "Lifts them off the ground and takes what is left.",
    "sfx": "umdh.omega_beam",
    "p": {
     "range": 14,
     "dmg": 18,
     "heal_ratio": 0.7,
     "aoe": true,
     "ranged": true,
     "effects": [
      [
       "slowness",
       200,
       4
      ],
      [
       "weakness",
       200,
       3
      ]
     ]
    }
   },
   {
    "slot": 5,
    "id": "anti_life",
    "name": "Anti-Life Equation",
    "kind": "composite",
    "cost": 200,
    "cd": 1400,
    "desc": "The equation that proves free will is a lie.",
    "sfx": "umdh.ultimate",
    "p": {
     "steps": [
      {
       "delay": 0,
       "kind": "mind",
       "p": {
        "radius": 20,
        "dur": 900
       }
      },
      {
       "delay": 10,
       "kind": "curse",
       "p": {
        "radius": 20,
        "effects": [
         [
          "wither",
          400,
          2
         ],
         [
          "weakness",
          400,
          3
         ],
         [
          "slowness",
          400,
          3
         ],
         [
          "blindness",
          200,
          1
         ],
         [
          "mining_fatigue",
          400,
          3
         ]
        ],
        "particle": "umdh:omega_ring"
       }
      },
      {
       "delay": 30,
       "kind": "aura",
       "p": {
        "dur": 400,
        "radius": 10,
        "dps": 12,
        "tick": 10,
        "effects": [
         [
          "strength",
          400,
          4
         ],
         [
          "resistance",
          400,
          3
         ],
         [
          "absorption",
          400,
          8
         ]
        ],
        "particle": "umdh:omega_aura",
        "lifesteal": 0.5
       }
      },
      {
       "delay": 60,
       "kind": "explode",
       "p": {
        "range": 10,
        "dmg": 40,
        "radius": 9,
        "fire": true,
        "particle": "umdh:omega_ring"
       }
      }
     ]
    }
   },
   {
    "slot": 6,
    "id": "apokolips_flight",
    "name": "Apokoliptian Flight",
    "kind": "flight",
    "cost": 0,
    "cd": 20,
    "desc": "Gravity is a suggestion.",
    "sfx": "umdh.whoosh",
    "p": {
     "speed": 1.2,
     "drain": 0.9,
     "hover": true
    }
   }
  ]
 }
};

export const HERO_ORDER = ["iron_man", "spider_man", "miles_morales", "captain_america", "thor", "hulk", "doctor_strange", "scarlet_witch", "black_panther", "wolverine", "deadpool", "ant_man", "wasp", "venom", "carnage", "loki", "moon_knight", "ghost_rider", "daredevil", "magneto", "superman", "batman", "flash", "wonder_woman", "green_lantern", "aquaman", "cyborg", "martian_manhunter", "shazam", "green_arrow", "nightwing", "red_hood", "raven", "starfire", "beast_boy", "deathstroke", "reverse_flash", "joker", "harley_quinn", "darkseid"];

export const WEAPONS = {
 "mjolnir": {
  "id": "mjolnir",
  "name": "Mjolnir",
  "owner": "thor",
  "ability": {
   "id": "mjolnir_use",
   "name": "Call the Storm",
   "kind": "strike",
   "cd": 120,
   "sfx": "umdh.thunder",
   "p": {
    "range": 32,
    "dmg": 16,
    "radius": 3,
    "lightning": true
   }
  }
 },
 "stormbreaker": {
  "id": "stormbreaker",
  "name": "Stormbreaker",
  "owner": "thor",
  "ability": {
   "id": "stormbreaker_use",
   "name": "Bifrost Strike",
   "kind": "composite",
   "cd": 200,
   "sfx": "umdh.thunder",
   "p": {
    "steps": [
     {
      "delay": 0,
      "kind": "strike",
      "p": {
       "range": 34,
       "dmg": 20,
       "radius": 4,
       "lightning": true
      }
     },
     {
      "delay": 8,
      "kind": "shock",
      "p": {
       "radius": 7,
       "dmg": 14,
       "kb": 2.0,
       "up": 0.8,
       "particle": "umdh:shockwave"
      }
     }
    ]
   }
  }
 },
 "cap_shield": {
  "id": "cap_shield",
  "name": "Captain America's Shield",
  "owner": "captain_america",
  "ability": {
   "id": "cap_shield_use",
   "name": "Ricochet Throw",
   "kind": "projectile",
   "cd": 40,
   "sfx": "umdh.shield_throw",
   "p": {
    "entity": "umdh:shield_disc",
    "count": 1,
    "spread": 0.0,
    "speed": 2.6,
    "dmg": 11
   }
  }
 },
 "wolverine_claws": {
  "id": "wolverine_claws",
  "name": "Adamantium Claws",
  "owner": "wolverine",
  "ability": {
   "id": "claws_use",
   "name": "Claw Frenzy",
   "kind": "cone",
   "cd": 60,
   "sfx": "umdh.claw",
   "p": {
    "range": 4.5,
    "angle": 95,
    "dmg": 12,
    "kb": 0.6,
    "bleed": 140,
    "particle": "umdh:slash"
   }
  }
 },
 "iron_gauntlet": {
  "id": "iron_gauntlet",
  "name": "Iron Man Gauntlet",
  "owner": "iron_man",
  "ability": {
   "id": "gauntlet_use",
   "name": "Repulsor",
   "kind": "beam",
   "cd": 30,
   "sfx": "umdh.repulsor",
   "p": {
    "range": 24,
    "dmg": 9,
    "width": 0.7,
    "knock": 1.0,
    "particle": "umdh:repulsor_beam"
   }
  }
 },
 "eye_of_agamotto": {
  "id": "eye_of_agamotto",
  "name": "Eye of Agamotto",
  "owner": "doctor_strange",
  "ability": {
   "id": "eye_use",
   "name": "Rewind",
   "kind": "composite",
   "cd": 400,
   "sfx": "umdh.time",
   "p": {
    "steps": [
     {
      "delay": 0,
      "kind": "heal",
      "p": {
       "hp": 14,
       "absorption": 6
      }
     },
     {
      "delay": 3,
      "kind": "curse",
      "p": {
       "radius": 12,
       "effects": [
        [
         "slowness",
         240,
         4
        ],
        [
         "mining_fatigue",
         240,
         3
        ]
       ],
       "particle": "umdh:time_ring"
      }
     }
    ]
   }
  }
 },
 "cloak_relic": {
  "id": "cloak_relic",
  "name": "Cloak of Levitation",
  "owner": "doctor_strange",
  "ability": {
   "id": "cloak_use",
   "name": "Levitate",
   "kind": "flight",
   "cd": 20,
   "sfx": "umdh.thrusters",
   "p": {
    "speed": 0.9,
    "drain": 1.4,
    "hover": true
   }
  }
 },
 "strange_relic_staff": {
  "id": "strange_relic_staff",
  "name": "Staff of the Living Tribunal",
  "owner": "doctor_strange",
  "ability": {
   "id": "staff_use",
   "name": "Mandala Blast",
   "kind": "beam",
   "cd": 45,
   "sfx": "umdh.magic_cast",
   "p": {
    "range": 28,
    "dmg": 13,
    "width": 0.9,
    "knock": 1.0,
    "pierce": true,
    "particle": "umdh:mandala"
   }
  }
 },
 "web_shooter": {
  "id": "web_shooter",
  "name": "Web Shooter",
  "owner": "spider_man",
  "ability": {
   "id": "web_shooter_use",
   "name": "Web Line",
   "kind": "swing",
   "cd": 12,
   "sfx": "umdh.web_swing",
   "p": {
    "range": 40,
    "power": 1.9,
    "up": 0.55
   }
  }
 },
 "symbiote_blade": {
  "id": "symbiote_blade",
  "name": "Symbiote Blade",
  "owner": "venom",
  "ability": {
   "id": "symbiote_blade_use",
   "name": "Tendril Lash",
   "kind": "cone",
   "cd": 50,
   "sfx": "umdh.symbiote",
   "p": {
    "range": 6,
    "angle": 90,
    "dmg": 13,
    "kb": 1.0,
    "bleed": 120,
    "particle": "umdh:tendril"
   }
  }
 },
 "hellfire_chain": {
  "id": "hellfire_chain",
  "name": "Hellfire Chain",
  "owner": "ghost_rider",
  "ability": {
   "id": "hellchain_use",
   "name": "Chain Lash",
   "kind": "beam",
   "cd": 45,
   "sfx": "umdh.hellfire",
   "p": {
    "range": 22,
    "dmg": 12,
    "width": 0.9,
    "knock": 1.0,
    "ignite": 100,
    "particle": "umdh:hellfire"
   }
  }
 },
 "sais": {
  "id": "sais",
  "name": "Hand Sai",
  "owner": null,
  "ability": {
   "id": "sai_use",
   "name": "Flurry",
   "kind": "cone",
   "cd": 35,
   "sfx": "umdh.slash",
   "p": {
    "range": 3.5,
    "angle": 80,
    "dmg": 8,
    "kb": 0.4,
    "bleed": 80,
    "particle": "umdh:slash"
   }
  }
 },
 "batarang_item": {
  "id": "batarang_item",
  "name": "Batarang",
  "owner": "batman",
  "ability": {
   "id": "batarang_use",
   "name": "Throw",
   "kind": "projectile",
   "cd": 25,
   "sfx": "umdh.batarang",
   "p": {
    "entity": "umdh:batarang",
    "count": 1,
    "spread": 0.0,
    "speed": 2.8,
    "dmg": 8
   }
  }
 },
 "grapple_gun": {
  "id": "grapple_gun",
  "name": "Grapple Gun",
  "owner": "batman",
  "ability": {
   "id": "grapple_use",
   "name": "Fire Line",
   "kind": "swing",
   "cd": 15,
   "sfx": "umdh.grapple",
   "p": {
    "range": 44,
    "power": 1.9,
    "up": 0.7
   }
  }
 },
 "lasso_of_truth": {
  "id": "lasso_of_truth",
  "name": "Lasso of Truth",
  "owner": "wonder_woman",
  "ability": {
   "id": "lasso_use",
   "name": "Bind",
   "kind": "pull",
   "cd": 70,
   "sfx": "umdh.lasso",
   "p": {
    "radius": 16,
    "power": 1.8,
    "dmg": 8,
    "effects": [
     [
      "slowness",
      160,
      3
     ],
     [
      "glowing",
      300,
      0
     ]
    ]
   }
  }
 },
 "lantern_ring": {
  "id": "lantern_ring",
  "name": "Green Lantern Ring",
  "owner": "green_lantern",
  "ability": {
   "id": "ring_use",
   "name": "Construct Fist",
   "kind": "projectile",
   "cd": 50,
   "sfx": "umdh.construct",
   "p": {
    "entity": "umdh:construct_fist",
    "count": 1,
    "spread": 0.0,
    "speed": 2.3,
    "dmg": 14
   }
  }
 },
 "atlan_trident_weapon": {
  "id": "atlan_trident_weapon",
  "name": "Trident of Atlan",
  "owner": "aquaman",
  "ability": {
   "id": "trident_use",
   "name": "Tidal Throw",
   "kind": "projectile",
   "cd": 60,
   "sfx": "umdh.trident",
   "p": {
    "entity": "umdh:atlan_trident",
    "count": 1,
    "spread": 0.0,
    "speed": 2.7,
    "dmg": 16
   }
  }
 },
 "deathstroke_sword": {
  "id": "deathstroke_sword",
  "name": "Promethium Sword",
  "owner": "deathstroke",
  "ability": {
   "id": "ds_sword_use",
   "name": "Blade Combo",
   "kind": "cone",
   "cd": 45,
   "sfx": "umdh.slash",
   "p": {
    "range": 5,
    "angle": 95,
    "dmg": 13,
    "kb": 0.8,
    "bleed": 120,
    "particle": "umdh:slash"
   }
  }
 },
 "deathstroke_rifle": {
  "id": "deathstroke_rifle",
  "name": "Marksman Rifle",
  "owner": "deathstroke",
  "ability": {
   "id": "ds_rifle_use",
   "name": "Aimed Shot",
   "kind": "projectile",
   "cd": 70,
   "sfx": "umdh.rifle",
   "p": {
    "entity": "umdh:rifle_round",
    "count": 1,
    "spread": 0.0,
    "speed": 4.2,
    "dmg": 18,
    "armor_pierce": true
   }
  }
 },
 "escrima_sticks": {
  "id": "escrima_sticks",
  "name": "Escrima Sticks",
  "owner": "nightwing",
  "ability": {
   "id": "escrima_use",
   "name": "Shock Combo",
   "kind": "cone",
   "cd": 40,
   "sfx": "umdh.escrima",
   "p": {
    "range": 4.5,
    "angle": 100,
    "dmg": 11,
    "kb": 0.9,
    "particle": "umdh:electric_slash"
   }
  }
 },
 "green_arrow_bow": {
  "id": "green_arrow_bow",
  "name": "Trick Arrow Bow",
  "owner": "green_arrow",
  "ability": {
   "id": "ga_bow_use",
   "name": "Trick Shot",
   "kind": "projectile",
   "cd": 25,
   "sfx": "umdh.bow",
   "p": {
    "entity": "umdh:trick_arrow",
    "count": 1,
    "spread": 0.0,
    "speed": 3.3,
    "dmg": 9
   }
  }
 },
 "harley_mallet": {
  "id": "harley_mallet",
  "name": "Harley's Mallet",
  "owner": "harley_quinn",
  "ability": {
   "id": "mallet_use",
   "name": "Big Swing",
   "kind": "shock",
   "cd": 55,
   "sfx": "umdh.mallet",
   "p": {
    "radius": 5,
    "dmg": 13,
    "kb": 2.4,
    "up": 0.7,
    "particle": "umdh:impact_burst"
   }
  }
 },
 "joker_crowbar": {
  "id": "joker_crowbar",
  "name": "Crowbar",
  "owner": "joker",
  "ability": {
   "id": "crowbar_use",
   "name": "Wind Up",
   "kind": "mark",
   "cd": 60,
   "sfx": "umdh.impact",
   "p": {
    "range": 4,
    "dmg": 15,
    "stun": 50,
    "bleed": 100
   }
  }
 },
 "kryptonite_spear": {
  "id": "kryptonite_spear",
  "name": "Kryptonite Spear",
  "owner": null,
  "ability": {
   "id": "kspear_use",
   "name": "Radiation Lance",
   "kind": "beam",
   "cd": 55,
   "sfx": "umdh.krypton",
   "p": {
    "range": 22,
    "dmg": 12,
    "width": 0.8,
    "knock": 0.6,
    "kryptonite": true,
    "particle": "umdh:kryptonite_beam"
   }
  }
 },
 "nth_metal_mace": {
  "id": "nth_metal_mace",
  "name": "Nth Metal Mace",
  "owner": null,
  "ability": {
   "id": "nth_mace_use",
   "name": "Gravity Slam",
   "kind": "shock",
   "cd": 70,
   "sfx": "umdh.impact",
   "p": {
    "radius": 6,
    "dmg": 16,
    "kb": 2.6,
    "up": 1.0,
    "particle": "umdh:impact_burst"
   }
  }
 },
 "cosmic_staff": {
  "id": "cosmic_staff",
  "name": "Cosmic Staff",
  "owner": null,
  "ability": {
   "id": "cosmic_staff_use",
   "name": "Starfall",
   "kind": "composite",
   "cd": 160,
   "sfx": "umdh.cosmic",
   "p": {
    "steps": [
     {
      "delay": 0,
      "kind": "explode",
      "p": {
       "range": 26,
       "dmg": 20,
       "radius": 5,
       "fire": true,
       "particle": "umdh:star_burst"
      }
     },
     {
      "delay": 10,
      "kind": "rain",
      "p": {
       "entity": "umdh:starbolt",
       "count": 8,
       "radius": 7,
       "height": 12,
       "dmg": 8
      }
     }
    ]
   }
  }
 }
};

export const BOSS_DATA = {
 "thanos": {
  "id": "thanos",
  "title": "\u00a75Thanos, the Mad Titan",
  "hp": 900,
  "dmg": 24,
  "phases": [
   {
    "at": 1.0,
    "msg": "\u00a75Thanos: \u00a7fYou are not the only one cursed with knowledge.",
    "attacks": [
     "smash",
     "shock",
     "throw"
    ],
    "interval": 60
   },
   {
    "at": 0.66,
    "msg": "\u00a75Thanos raises the Gauntlet!",
    "attacks": [
     "smash",
     "beam",
     "summon_outriders",
     "shock"
    ],
    "interval": 45,
    "buff": [
     "strength",
     2
    ]
   },
   {
    "at": 0.33,
    "msg": "\u00a75Thanos: \u00a7fI am inevitable.",
    "attacks": [
     "beam",
     "meteor",
     "summon_outriders",
     "snap"
    ],
    "interval": 35,
    "buff": [
     "strength",
     3
    ]
   }
  ],
  "spawnItem": "umdh:sanctuary_beacon"
 },
 "ultron_prime": {
  "id": "ultron_prime",
  "title": "\u00a77Ultron Prime",
  "hp": 700,
  "dmg": 20,
  "phases": [
   {
    "at": 1.0,
    "msg": "\u00a77Ultron: \u00a7fThere are no strings on me.",
    "attacks": [
     "beam",
     "missiles",
     "shock"
    ],
    "interval": 55
   },
   {
    "at": 0.6,
    "msg": "\u00a77Ultron deploys the swarm!",
    "attacks": [
     "beam",
     "missiles",
     "summon_drones"
    ],
    "interval": 40
   },
   {
    "at": 0.25,
    "msg": "\u00a77Ultron: \u00a7fExtinction protocol engaged.",
    "attacks": [
     "beam",
     "meteor",
     "summon_drones",
     "shock"
    ],
    "interval": 30,
    "buff": [
     "speed",
     2
    ]
   }
  ],
  "spawnItem": "umdh:ultron_core"
 },
 "loki_boss": {
  "id": "loki_boss",
  "title": "\u00a72Loki, God of Mischief",
  "hp": 520,
  "dmg": 17,
  "phases": [
   {
    "at": 1.0,
    "msg": "\u00a72Loki: \u00a7fI am burdened with glorious purpose.",
    "attacks": [
     "daggers",
     "blink",
     "shock"
    ],
    "interval": 50
   },
   {
    "at": 0.66,
    "msg": "\u00a72Loki splits into illusions!",
    "attacks": [
     "daggers",
     "blink",
     "summon_illusions",
     "curse"
    ],
    "interval": 40
   },
   {
    "at": 0.3,
    "msg": "\u00a72Loki: \u00a7fEnough!",
    "attacks": [
     "daggers",
     "blink",
     "summon_illusions",
     "beam"
    ],
    "interval": 30
   }
  ],
  "spawnItem": "umdh:tesseract_shard"
 },
 "hela": {
  "id": "hela",
  "title": "\u00a73Hela, Goddess of Death",
  "hp": 760,
  "dmg": 22,
  "phases": [
   {
    "at": 1.0,
    "msg": "\u00a73Hela: \u00a7fKneel.",
    "attacks": [
     "blades",
     "shock",
     "curse"
    ],
    "interval": 50
   },
   {
    "at": 0.6,
    "msg": "\u00a73Hela raises the fallen!",
    "attacks": [
     "blades",
     "summon_wraiths",
     "curse",
     "shock"
    ],
    "interval": 38
   },
   {
    "at": 0.25,
    "msg": "\u00a73Hela: \u00a7fI am Asgard's Goddess of Death.",
    "attacks": [
     "blades",
     "beam",
     "summon_wraiths",
     "meteor"
    ],
    "interval": 28,
    "buff": [
     "strength",
     2
    ]
   }
  ],
  "spawnItem": "umdh:eternal_flame"
 },
 "kang": {
  "id": "kang",
  "title": "\u00a7bKang the Conqueror",
  "hp": 820,
  "dmg": 21,
  "phases": [
   {
    "at": 1.0,
    "msg": "\u00a7bKang: \u00a7fI have conquered a thousand of you.",
    "attacks": [
     "beam",
     "blink",
     "shock"
    ],
    "interval": 50
   },
   {
    "at": 0.66,
    "msg": "\u00a7bKang fractures the timeline!",
    "attacks": [
     "beam",
     "blink",
     "time_slow",
     "summon_drones"
    ],
    "interval": 38
   },
   {
    "at": 0.3,
    "msg": "\u00a7bKang: \u00a7fThen I will do it again.",
    "attacks": [
     "beam",
     "blink",
     "meteor",
     "time_slow",
     "summon_drones"
    ],
    "interval": 26,
    "buff": [
     "speed",
     2
    ]
   }
  ],
  "spawnItem": "umdh:time_core"
 },
 "darkseid_boss": {
  "id": "darkseid_boss",
  "title": "\u00a75Darkseid, Lord of Apokolips",
  "hp": 1100,
  "dmg": 28,
  "phases": [
   {
    "at": 1.0,
    "msg": "\u00a75Darkseid: \u00a7fYou are nothing.",
    "attacks": [
     "omega",
     "smash",
     "shock"
    ],
    "interval": 55
   },
   {
    "at": 0.66,
    "msg": "\u00a75Darkseid opens the Boom Tubes!",
    "attacks": [
     "omega",
     "smash",
     "summon_parademons",
     "shock"
    ],
    "interval": 42,
    "buff": [
     "strength",
     2
    ]
   },
   {
    "at": 0.33,
    "msg": "\u00a75Darkseid: \u00a7fThis is the Anti-Life Equation.",
    "attacks": [
     "omega",
     "meteor",
     "summon_parademons",
     "snap",
     "shock"
    ],
    "interval": 30,
    "buff": [
     "strength",
     3
    ]
   }
  ],
  "spawnItem": "umdh:mother_box_core"
 },
 "doomsday": {
  "id": "doomsday",
  "title": "\u00a72Doomsday",
  "hp": 1000,
  "dmg": 26,
  "phases": [
   {
    "at": 1.0,
    "msg": "\u00a72Doomsday roars.",
    "attacks": [
     "smash",
     "charge",
     "shock"
    ],
    "interval": 45
   },
   {
    "at": 0.6,
    "msg": "\u00a72Doomsday adapts - bone spikes erupt!",
    "attacks": [
     "smash",
     "charge",
     "spikes",
     "shock"
    ],
    "interval": 35,
    "buff": [
     "resistance",
     1
    ]
   },
   {
    "at": 0.25,
    "msg": "\u00a72Doomsday will not stay down.",
    "attacks": [
     "smash",
     "charge",
     "spikes",
     "meteor"
    ],
    "interval": 26,
    "buff": [
     "strength",
     3
    ]
   }
  ],
  "spawnItem": "umdh:doomsday_cocoon"
 },
 "brainiac": {
  "id": "brainiac",
  "title": "\u00a7aBrainiac, Collector of Worlds",
  "hp": 780,
  "dmg": 20,
  "phases": [
   {
    "at": 1.0,
    "msg": "\u00a7aBrainiac: \u00a7fYour world will be catalogued.",
    "attacks": [
     "beam",
     "shock",
     "summon_drones"
    ],
    "interval": 50
   },
   {
    "at": 0.6,
    "msg": "\u00a7aBrainiac deploys the Skull Ship fleet!",
    "attacks": [
     "beam",
     "summon_drones",
     "time_slow",
     "shock"
    ],
    "interval": 38
   },
   {
    "at": 0.25,
    "msg": "\u00a7aBrainiac: \u00a7fAssimilation is inevitable.",
    "attacks": [
     "beam",
     "meteor",
     "summon_drones",
     "curse"
    ],
    "interval": 28
   }
  ],
  "spawnItem": "umdh:brainiac_node"
 },
 "ares": {
  "id": "ares",
  "title": "\u00a74Ares, God of War",
  "hp": 720,
  "dmg": 23,
  "phases": [
   {
    "at": 1.0,
    "msg": "\u00a74Ares: \u00a7fWar is the truest thing you have.",
    "attacks": [
     "blades",
     "smash",
     "shock"
    ],
    "interval": 48
   },
   {
    "at": 0.6,
    "msg": "\u00a74Ares calls his legions!",
    "attacks": [
     "blades",
     "summon_soldiers",
     "shock",
     "charge"
    ],
    "interval": 36
   },
   {
    "at": 0.25,
    "msg": "\u00a74Ares: \u00a7fThen let it end in fire.",
    "attacks": [
     "blades",
     "meteor",
     "summon_soldiers",
     "smash"
    ],
    "interval": 26,
    "buff": [
     "strength",
     3
    ]
   }
  ],
  "spawnItem": "umdh:war_helm"
 },
 "reverse_flash_boss": {
  "id": "reverse_flash_boss",
  "title": "\u00a7eEobard Thawne, the Reverse Flash",
  "hp": 620,
  "dmg": 19,
  "phases": [
   {
    "at": 1.0,
    "msg": "\u00a7eReverse Flash: \u00a7fI have killed you a hundred times.",
    "attacks": [
     "blitz",
     "blink",
     "shock"
    ],
    "interval": 40
   },
   {
    "at": 0.66,
    "msg": "\u00a7eThe Negative Speed Force surges!",
    "attacks": [
     "blitz",
     "blink",
     "time_slow"
    ],
    "interval": 30,
    "buff": [
     "speed",
     2
    ]
   },
   {
    "at": 0.3,
    "msg": "\u00a7eReverse Flash: \u00a7fYou cannot outrun me.",
    "attacks": [
     "blitz",
     "blink",
     "time_slow",
     "shock"
    ],
    "interval": 22,
    "buff": [
     "speed",
     3
    ]
   }
  ],
  "spawnItem": "umdh:tachyon_device"
 }
};
