window.AS2 = window.AS2 || {};

window.AS2.DATA = {
  ammoTypes: {
    infinite: { label: "Begalinė", packSize: 0, packPrice: 0 },
    pistol: { label: "Pistoleto šoviniai (9mm/.45)", packSize: 60, packPrice: 40 },
    shells: { label: "Šratinio šoviniai (12ga)", packSize: 32, packPrice: 75 },
    rifle: { label: "Automato / Minigun juosta", packSize: 160, packPrice: 110 },
    rockets: { label: "Raketos / Granatos (HE)", packSize: 10, packPrice: 170 },
    energy: { label: "Plazmos / Energijos celės", packSize: 100, packPrice: 185 },
    fuel: { label: "Napalmo balionai", packSize: 120, packPrice: 150 }
  },

  weapons: [
    {
      id: "nail_gun", slot: 1, category: "pistol", name: "Nail Gun",
      description: "Pramoninis vinių pistoletas su begaline amunicija. Paskutinė gynybos linija.",
      damage: 16, damageType: "ballistic", fireRateRpm: 340, pellets: 1, spreadDeg: 3.5,
      projectileSpeed: 920, pierceCount: 0, splashRadius: 0, knockback: 28,
      magSize: 24, reloadSec: 1.0, ammoType: "infinite", infiniteAmmo: true,
      strengthReq: 0, price: 0, muzzleLightRadius: 120, color: "#ffd966", sfxProfile: "nail_pop"
    },
    {
      id: "desert_eagle", slot: 1, category: "pistol", name: "Desert Eagle .50",
      description: "Galingas rankinis pistoletas – kerta per 1 lengvą priešą kiaurai.",
      damage: 64, damageType: "ballistic", fireRateRpm: 220, pellets: 1, spreadDeg: 1.8,
      projectileSpeed: 1320, pierceCount: 1, splashRadius: 0, knockback: 95,
      magSize: 8, reloadSec: 1.2, ammoType: "pistol", infiniteAmmo: false,
      strengthReq: 10, price: 420, muzzleLightRadius: 195, color: "#ffca28", sfxProfile: "hand_cannon"
    },
    {
      id: "mossberg_500", slot: 2, category: "shotgun", name: "Mossberg 500",
      description: "Klasikinis šratinis su 8 šratų kūgiu ir stipriu atstūmimu (knockback).",
      damage: 16, damageType: "ballistic", fireRateRpm: 92, pellets: 8, spreadDeg: 22.0,
      projectileSpeed: 950, pierceCount: 0, splashRadius: 0, knockback: 125,
      magSize: 8, reloadSec: 1.6, ammoType: "shells", infiniteAmmo: false,
      strengthReq: 0, price: 380, muzzleLightRadius: 230, color: "#ffab40", sfxProfile: "shotgun_pump"
    },
    {
      id: "fabarm_sdass", slot: 2, category: "shotgun", name: "FABARM SDASS Heavy",
      description: "Taktinis 10 šratų šratinis su kiaurai kertančiu pirmu smūgiu.",
      damage: 22, damageType: "ballistic", fireRateRpm: 120, pellets: 10, spreadDeg: 17.5,
      projectileSpeed: 1060, pierceCount: 1, splashRadius: 0, knockback: 145,
      magSize: 10, reloadSec: 1.5, ammoType: "shells", infiniteAmmo: false,
      strengthReq: 15, price: 1100, muzzleLightRadius: 260, color: "#ff9100", sfxProfile: "shotgun_heavy"
    },
    {
      id: "akm_rifle", slot: 3, category: "assault_rifle", name: "AKM Assault Rifle",
      description: "Patikimas automatinis šautuvas vidutiniam atstumui ir greitoms ordoms.",
      damage: 27, damageType: "ballistic", fireRateRpm: 600, pellets: 1, spreadDeg: 4.8,
      projectileSpeed: 1240, pierceCount: 0, splashRadius: 0, knockback: 42,
      magSize: 35, reloadSec: 1.4, ammoType: "rifle", infiniteAmmo: false,
      strengthReq: 0, price: 650, muzzleLightRadius: 190, color: "#ffca28", sfxProfile: "rifle_ak"
    },
    {
      id: "volcano_minigun", slot: 3, category: "minigun", name: "Volcano G2000 Minigun",
      description: "Šešiavamzdis rotacinis kulkosvaidis – šluoja ištisas ordas traseriais.",
      damage: 30, damageType: "ballistic", fireRateRpm: 1320, pellets: 1, spreadDeg: 7.2,
      projectileSpeed: 1360, pierceCount: 1, splashRadius: 0, knockback: 38,
      magSize: 200, reloadSec: 2.4, ammoType: "rifle", infiniteAmmo: false,
      strengthReq: 25, price: 2400, muzzleLightRadius: 280, color: "#ffb300", sfxProfile: "minigun_brrrt"
    },
    {
      id: "rpg_7v", slot: 4, category: "rocket_launcher", name: "RPG-7V Anti-Tank",
      description: "Didelio sprogimo spindulio raketsvaidis – laužo įtrūkusias sienas ir šarvus.",
      damage: 240, damageType: "explosive", fireRateRpm: 62, pellets: 1, spreadDeg: 1.5,
      projectileSpeed: 690, pierceCount: 0, splashRadius: 155, knockback: 300,
      magSize: 3, reloadSec: 1.8, ammoType: "rockets", infiniteAmmo: false,
      strengthReq: 15, price: 1450, muzzleLightRadius: 320, color: "#ff5722", sfxProfile: "rocket_whoosh"
    },
    {
      id: "rocket_volcano_tf5", slot: 4, category: "rocket_launcher", name: "Rocket Volcano TF5",
      description: "Greito šaudymo raketų baterija – naikina bosus ir milžiniškas minias.",
      damage: 205, damageType: "explosive", fireRateRpm: 175, pellets: 1, spreadDeg: 6.5,
      projectileSpeed: 760, pierceCount: 0, splashRadius: 140, knockback: 260,
      magSize: 12, reloadSec: 2.6, ammoType: "rockets", infiniteAmmo: false,
      strengthReq: 35, price: 4400, muzzleLightRadius: 350, color: "#ff3d00", sfxProfile: "rocket_barrage"
    },
    {
      id: "flamethrower_gh5", slot: 5, category: "flame", name: "Flamethrower GH5",
      description: "Deganti napalmo srovė – apšviečia tamsą ir padega priešus (DoT žala).",
      damage: 14, damageType: "fire", fireRateRpm: 920, pellets: 1, spreadDeg: 16.0,
      projectileSpeed: 440, pierceCount: 4, splashRadius: 34, knockback: 6,
      magSize: 120, reloadSec: 2.0, ammoType: "fuel", infiniteAmmo: false,
      strengthReq: 10, price: 1250, muzzleLightRadius: 300, color: "#ff6d00", sfxProfile: "flame_roar"
    },
    {
      id: "plasma_rifle", slot: 5, category: "plasma", name: "Plasma Rifle Mk IV",
      description: "Švytintys žydri plazmos sviediniai – ignoruoja 50% šarvų ir sprogsta.",
      damage: 82, damageType: "energy", fireRateRpm: 340, pellets: 1, spreadDeg: 2.2,
      projectileSpeed: 980, pierceCount: 0, splashRadius: 68, knockback: 75,
      magSize: 40, reloadSec: 1.7, ammoType: "energy", infiniteAmmo: false,
      strengthReq: 20, price: 2100, muzzleLightRadius: 270, color: "#00e5ff", sfxProfile: "plasma_bolt"
    },
    {
      id: "g5000_ion_cannon", slot: 5, category: "energy", name: "G5000 Ion Cannon",
      description: "Kerta kiaurai 6 priešus iš eilės, ignoruoja 80% šarvų.",
      damage: 170, damageType: "energy", fireRateRpm: 165, pellets: 1, spreadDeg: 0.5,
      projectileSpeed: 1750, pierceCount: 6, splashRadius: 42, knockback: 115,
      magSize: 25, reloadSec: 2.1, ammoType: "energy", infiniteAmmo: false,
      strengthReq: 30, price: 3900, muzzleLightRadius: 310, color: "#40c4ff", sfxProfile: "ion_beam"
    },
    {
      id: "magma_minigun", slot: 5, category: "magma", name: "Magma Minigun",
      description: "Galingiausias vėlyvojo žaidimo ginklas – išlydytos magmos pliūpsnis su ugnimi.",
      damage: 56, damageType: "magma", fireRateRpm: 1080, pellets: 1, spreadDeg: 5.8,
      projectileSpeed: 1160, pierceCount: 1, splashRadius: 58, knockback: 62,
      magSize: 180, reloadSec: 2.6, ammoType: "energy", infiniteAmmo: false,
      strengthReq: 40, price: 6200, muzzleLightRadius: 340, color: "#ff3d00", sfxProfile: "magma_rotary"
    }
  ],

  colorTiers: {
    green:  { tier: 1, label: "Green",  body: "#3da34d", accent: "#8ef09b", hpMult: 1.0, speedMult: 1.0,  dmgMult: 1.0, armor: 0.0,  xpMult: 1.0, cashMult: 1.0, regen: 0 },
    yellow: { tier: 2, label: "Yellow", body: "#d4a017", accent: "#fff07c", hpMult: 1.8, speedMult: 1.14, dmgMult: 1.45, armor: 0.1,  xpMult: 1.6, cashMult: 1.5, regen: 0 },
    red:    { tier: 3, label: "Red",    body: "#d32f2f", accent: "#ff8a80", hpMult: 3.3, speedMult: 1.26, dmgMult: 2.2, armor: 0.25, xpMult: 2.8, cashMult: 2.5, regen: 0 },
    blue:   { tier: 4, label: "Blue",   body: "#1e66f5", accent: "#82b1ff", hpMult: 6.2, speedMult: 1.22, dmgMult: 3.1, armor: 0.4,  xpMult: 5.2, cashMult: 4.8, regen: 5 }
  },

  monsters: {
    mutant_frog: {
      id: "mutant_frog", name: "Mutant Frog", role: "melee_swarmer",
      baseHp: 30, baseSpeed: 138, baseDamage: 9, attackRange: 26, attackCd: 0.72,
      radius: 13, baseXp: 14, baseCash: 10, legs: 2
    },
    biped_raptor: {
      id: "biped_raptor", name: "Biped Raptor", role: "melee_bruiser",
      baseHp: 82, baseSpeed: 118, baseDamage: 17, attackRange: 34, attackCd: 0.85,
      radius: 17, baseXp: 30, baseCash: 22, legs: 4
    },
    armed_biped: {
      id: "armed_biped", name: "Armed Cyborg Biped", role: "ranged_shooter",
      baseHp: 115, baseSpeed: 96, baseDamage: 18, attackRange: 340, attackCd: 1.55,
      radius: 18, baseXp: 48, baseCash: 34, preferredRange: 250
    },
    giant_spider: {
      id: "giant_spider", name: "Giant Acid Spider", role: "fast_spitter",
      baseHp: 90, baseSpeed: 160, baseDamage: 14, attackRange: 265, attackCd: 1.25,
      radius: 19, baseXp: 44, baseCash: 30, legs: 8
    },
    alien_rhino: {
      id: "alien_rhino", name: "Armored Alien Rhino", role: "heavy_tank",
      baseHp: 390, baseSpeed: 74, baseDamage: 36, attackRange: 310, attackCd: 1.9,
      radius: 29, baseXp: 140, baseCash: 105, armorBonus: 0.35
    }
  },

  startingPerks: [
    { id: "vampire", name: "Vampire", description: "Atstato +3 HP už kiekvieną nužudytą monstrą." },
    { id: "self_treatment", name: "Self-Treatment", description: "Pasyviai regeneruoja +4 HP per sekundę." },
    { id: "economist", name: "Economist", description: "+40% daugiau pinigų iš priešų ir dėžių." },
    { id: "analyst", name: "Analyst", description: "+35% daugiau XP už kiekvieną nužudymą." },
    { id: "night_vision", name: "Night Vision", description: "Naktinis matymas įjungtas iškart – matai viską tamsoje." },
    { id: "observer", name: "Observer", description: "Radare ryškiai žymi paslėptas sienas ir dėžes." }
  ],

  armors: [
    { id: "green_armor", name: "Green Tactical Vest", durability: 100, absorption: 0.5, speedPenalty: 0, strengthReq: 0, price: 280, color: "#4caf50" },
    { id: "yellow_steel", name: "Yellow Alloy Plate", durability: 220, absorption: 0.7, speedPenalty: 0.04, strengthReq: 15, price: 950, color: "#fbc02d" },
    { id: "red_titanium", name: "Red Bio-Titanium Suit", durability: 380, absorption: 0.9, speedPenalty: 0.08, strengthReq: 30, price: 2500, color: "#e53935" }
  ],

  implants: [
    { id: "imp_speed", name: "Adrenaline Speed Implant", intReq: 5, price: 750, desc: "+22% judėjimo greitis." },
    { id: "imp_accuracy", name: "Neural Targeting Implant", intReq: 10, price: 950, desc: "-40% kulkų sklaida ir +15% kritinio smūgio tikimybė." },
    { id: "imp_regen", name: "Nano-Repair Implant", intReq: 15, price: 1450, desc: "+5 HP/s pasyvi regeneracija." },
    { id: "imp_extra_life", name: "Emergency Phase Implant", intReq: 20, price: 2600, desc: "Kartą išgelbėja nuo mirties: teleportuoja į saugią vietą ir atstato 60% HP." }
  ],

  drones: [
    { id: "drone_m20", name: "Combat Drone M-20", damage: 18, fireRateRpm: 320, range: 340, price: 1100, color: "#38bdf8" },
    { id: "drone_m50", name: "Heavy Plasma Drone M-50", damage: 42, fireRateRpm: 440, range: 430, price: 2900, color: "#00e5ff" }
  ]
};
