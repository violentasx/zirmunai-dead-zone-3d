export const META_STORAGE_KEY = 'zirmunai_dead_zone_meta_v2';

export const GAME_DATA = {
  ammoTypes: {
    infinite: { label: 'Begalinė', packSize: 0, packPrice: 0 },
    pistol: { label: 'Pistoleto šoviniai (9mm/.45)', packSize: 60, packPrice: 40 },
    shells: { label: 'Šratinio šoviniai (12ga)', packSize: 32, packPrice: 70 },
    rifle: { label: 'Automato / Minigun juosta', packSize: 160, packPrice: 100 },
    rockets: { label: 'Raketos / Granatos (HE)', packSize: 10, packPrice: 160 },
    energy: { label: 'Plazmos / Energijos celės', packSize: 100, packPrice: 175 },
    fuel: { label: 'Napalmo balionai', packSize: 120, packPrice: 145 }
  },

  heroes: [
    {
      id: 'commando',
      name: 'Viktoras',
      title: 'Šturmo Komandosas',
      color: '#2e7d32',
      visorColor: '#fbbf24',
      baseHp: 125,
      baseArmor: 50,
      baseSpeed: 9.4,
      startWeapons: { 1: 'nail_gun', 2: 'mossberg_500', 3: 'akm_rifle', 4: null, 5: null },
      startSlot: 3,
      melee: {
        name: 'Taktinis Kirtis',
        desc: 'Platus 150° ugninis smūgis priešais save – didelė žala ir stiprus atstūmimas.',
        cooldown: 2.2,
        damage: 95,
        range: 4.4,
        arcDeg: 155,
        knockback: 18,
        color: '#f59e0b',
        kind: 'cleave'
      },
      super: {
        name: 'Orbitalinis Antskrydis',
        desc: 'Iškviečia 9 sprogstamąsias raketas į taikiklio zoną Žirmūnų gatvėje (ilgiausias CD).',
        cooldown: 36,
        duration: 3.2,
        color: '#ef4444',
        kind: 'airstrike'
      }
    },
    {
      id: 'titan',
      name: 'Gediminas',
      title: 'Sunkusis Titanas',
      color: '#1d4ed8',
      visorColor: '#38bdf8',
      baseHp: 175,
      baseArmor: 100,
      baseSpeed: 8.4,
      startWeapons: { 1: 'nail_gun', 2: 'fabarm_sdass', 3: 'akm_rifle', 4: null, 5: null },
      startSlot: 2,
      melee: {
        name: 'Seisminis Kūjis',
        desc: '360° žemę drebinantis smūgis aplink save – nustumia ir sutraiško visus arti esančius zombius.',
        cooldown: 2.8,
        damage: 120,
        range: 5.2,
        arcDeg: 360,
        knockback: 24,
        color: '#38bdf8',
        kind: 'slam'
      },
      super: {
        name: 'Tvirtovės Overdrive',
        desc: '9 sek. nepramušamas energijos skydas, begalinė amunicija ir +110% šaudymo greitis!',
        cooldown: 40,
        duration: 9.0,
        color: '#22d3ee',
        kind: 'overdrive'
      }
    },
    {
      id: 'shadow',
      name: 'Aistė',
      title: 'Kiber Žvalgė',
      color: '#7e22ce',
      visorColor: '#f472b6',
      baseHp: 105,
      baseArmor: 40,
      baseSpeed: 10.8,
      startWeapons: { 1: 'desert_eagle', 2: 'mossberg_500', 3: 'akm_rifle', 4: null, 5: null },
      startSlot: 1,
      melee: {
        name: 'Plazmos Katanos Šuolis',
        desc: 'Greitas šuolis pirmyn su plazmos kirtimu kiaurai per zombių minią ir kritine žala.',
        cooldown: 1.9,
        damage: 115,
        range: 5.5,
        arcDeg: 130,
        knockback: 14,
        color: '#e879f9',
        kind: 'dash_slash'
      },
      super: {
        name: 'EMP Audros Kupolas',
        desc: '7 sek. elektrinė audra aplink Aistę: nuolatiniai grandininiai žaibai ir -60% priešų greitis!',
        cooldown: 34,
        duration: 7.0,
        color: '#c084fc',
        kind: 'emp_storm'
      }
    }
  ],

  weapons: [
    {
      id: 'nail_gun', slot: 1, category: 'pistol', name: 'Nail Gun',
      description: 'Pramoninis vinių pistoletas su begaline amunicija.',
      damage: 20, damageType: 'ballistic', fireRateRpm: 360, pellets: 1, spreadDeg: 3.0,
      projectileSpeed: 70, pierceCount: 0, splashRadius: 0, knockback: 3.2,
      magSize: 24, reloadSec: 0.95, ammoType: 'infinite', infiniteAmmo: true,
      strengthReq: 0, price: 0, muzzleLightRadius: 15, color: '#ffd966', sfxProfile: 'nail_pop'
    },
    {
      id: 'desert_eagle', slot: 1, category: 'pistol', name: 'Desert Eagle .50',
      description: 'Galingas rankinis pistoletas – kerta kiaurai pirmą zombį.',
      damage: 68, damageType: 'ballistic', fireRateRpm: 235, pellets: 1, spreadDeg: 1.8,
      projectileSpeed: 94, pierceCount: 1, splashRadius: 0, knockback: 8.5,
      magSize: 10, reloadSec: 1.15, ammoType: 'pistol', infiniteAmmo: false,
      strengthReq: 0, price: 400, muzzleLightRadius: 20, color: '#ffca28', sfxProfile: 'hand_cannon'
    },
    {
      id: 'mossberg_500', slot: 2, category: 'shotgun', name: 'Mossberg 500',
      description: '8 šratų kūgis ir stiprus atstūmimas siauruose Žirmūnų kiemuose.',
      damage: 19, damageType: 'ballistic', fireRateRpm: 96, pellets: 8, spreadDeg: 20.5,
      projectileSpeed: 70, pierceCount: 0, splashRadius: 0, knockback: 10.5,
      magSize: 8, reloadSec: 1.5, ammoType: 'shells', infiniteAmmo: false,
      strengthReq: 0, price: 360, muzzleLightRadius: 24, color: '#ffab40', sfxProfile: 'shotgun_pump'
    },
    {
      id: 'fabarm_sdass', slot: 2, category: 'shotgun', name: 'FABARM SDASS Heavy',
      description: 'Taktinis 10 šratų šratinis su kiaurai kertančiu pirmu smūgiu.',
      damage: 25, damageType: 'ballistic', fireRateRpm: 122, pellets: 10, spreadDeg: 17.0,
      projectileSpeed: 76, pierceCount: 1, splashRadius: 0, knockback: 12.5,
      magSize: 10, reloadSec: 1.45, ammoType: 'shells', infiniteAmmo: false,
      strengthReq: 0, price: 980, muzzleLightRadius: 26, color: '#ff9100', sfxProfile: 'shotgun_heavy'
    },
    {
      id: 'akm_rifle', slot: 3, category: 'assault_rifle', name: 'AKM Assault Rifle',
      description: 'Patikimas automatinis šautuvas vidutiniam atstumui.',
      damage: 30, damageType: 'ballistic', fireRateRpm: 600, pellets: 1, spreadDeg: 4.2,
      projectileSpeed: 90, pierceCount: 0, splashRadius: 0, knockback: 4.0,
      magSize: 35, reloadSec: 1.35, ammoType: 'rifle', infiniteAmmo: false,
      strengthReq: 0, price: 620, muzzleLightRadius: 20, color: '#ffca28', sfxProfile: 'rifle_ak'
    },
    {
      id: 'volcano_minigun', slot: 3, category: 'minigun', name: 'Volcano G2000 Minigun',
      description: 'Šešiavamzdis rotacinis kulkosvaidis – šluoja ištisas gatves traseriais.',
      damage: 34, damageType: 'ballistic', fireRateRpm: 1320, pellets: 1, spreadDeg: 6.4,
      projectileSpeed: 98, pierceCount: 1, splashRadius: 0, knockback: 3.6,
      magSize: 220, reloadSec: 2.3, ammoType: 'rifle', infiniteAmmo: false,
      strengthReq: 0, price: 2200, muzzleLightRadius: 28, color: '#ffb300', sfxProfile: 'minigun_brrrt'
    },
    {
      id: 'rpg_7v', slot: 4, category: 'rocket_launcher', name: 'RPG-7V Anti-Tank',
      description: 'Didelio sprogimo spindulio raketsvaidis – naikina šarvuotus milžinus.',
      damage: 270, damageType: 'explosive', fireRateRpm: 68, pellets: 1, spreadDeg: 1.4,
      projectileSpeed: 50, pierceCount: 0, splashRadius: 10.5, knockback: 22.0,
      magSize: 3, reloadSec: 1.75, ammoType: 'rockets', infiniteAmmo: false,
      strengthReq: 0, price: 1400, muzzleLightRadius: 32, color: '#ff5722', sfxProfile: 'rocket_whoosh'
    },
    {
      id: 'rocket_volcano_tf5', slot: 4, category: 'rocket_launcher', name: 'Rocket Volcano TF5',
      description: 'Greito šaudymo raketų baterija bosams ir masinėms bangoms.',
      damage: 225, damageType: 'explosive', fireRateRpm: 175, pellets: 1, spreadDeg: 5.8,
      projectileSpeed: 56, pierceCount: 0, splashRadius: 9.8, knockback: 20.0,
      magSize: 12, reloadSec: 2.5, ammoType: 'rockets', infiniteAmmo: false,
      strengthReq: 0, price: 4200, muzzleLightRadius: 34, color: '#ff3d00', sfxProfile: 'rocket_barrage'
    },
    {
      id: 'flamethrower_gh5', slot: 5, category: 'flame', name: 'Flamethrower GH5',
      description: 'Deganti napalmo srovė – apšviečia naktį ir padega zombius.',
      damage: 17, damageType: 'fire', fireRateRpm: 920, pellets: 1, spreadDeg: 14.5,
      projectileSpeed: 31, pierceCount: 4, splashRadius: 2.5, knockback: 0.8,
      magSize: 120, reloadSec: 1.9, ammoType: 'fuel', infiniteAmmo: false,
      strengthReq: 0, price: 1200, muzzleLightRadius: 30, color: '#ff6d00', sfxProfile: 'flame_roar'
    },
    {
      id: 'plasma_rifle', slot: 5, category: 'plasma', name: 'Plasma Rifle Mk IV',
      description: 'Žydri plazmos sviediniai – ignoruoja 50% šarvų ir sprogsta.',
      damage: 90, damageType: 'energy', fireRateRpm: 350, pellets: 1, spreadDeg: 1.8,
      projectileSpeed: 74, pierceCount: 0, splashRadius: 4.8, knockback: 6.5,
      magSize: 40, reloadSec: 1.65, ammoType: 'energy', infiniteAmmo: false,
      strengthReq: 0, price: 2000, muzzleLightRadius: 26, color: '#00e5ff', sfxProfile: 'plasma_bolt'
    },
    {
      id: 'g5000_ion_cannon', slot: 5, category: 'energy', name: 'G5000 Ion Cannon',
      description: 'Kerta kiaurai 6 priešus iš eilės, ignoruoja 80% šarvų.',
      damage: 185, damageType: 'energy', fireRateRpm: 170, pellets: 1, spreadDeg: 0.5,
      projectileSpeed: 122, pierceCount: 6, splashRadius: 3.0, knockback: 9.0,
      magSize: 25, reloadSec: 2.0, ammoType: 'energy', infiniteAmmo: false,
      strengthReq: 0, price: 3800, muzzleLightRadius: 30, color: '#40c4ff', sfxProfile: 'ion_beam'
    },
    {
      id: 'magma_minigun', slot: 5, category: 'magma', name: 'Magma Minigun',
      description: 'Išlydytos magmos rotacinis kulkosvaidis su ugnies sprogimais.',
      damage: 64, damageType: 'magma', fireRateRpm: 1100, pellets: 1, spreadDeg: 5.2,
      projectileSpeed: 84, pierceCount: 1, splashRadius: 4.5, knockback: 5.2,
      magSize: 180, reloadSec: 2.5, ammoType: 'energy', infiniteAmmo: false,
      strengthReq: 0, price: 6000, muzzleLightRadius: 34, color: '#ff3d00', sfxProfile: 'magma_rotary'
    }
  ],

  // Roguelike level-up upgrade pool (pick 1 of 3 every level!)
  levelUpgrades: [
    { id: 'dmg_up', name: 'Ginklų Kalibras', rarity: 'common', icon: '💥', desc: '+22% visų ginklų žala (DMG).', apply: (p) => { p.mods.dmgMult += 0.22; } },
    { id: 'fire_rate', name: 'Greitašauda Spyruoklė', rarity: 'common', icon: '⚡', desc: '+20% šaudymo greitis (Attack Speed).', apply: (p) => { p.mods.fireRateMult += 0.20; } },
    { id: 'move_spd', name: 'Adrenalino Batai', rarity: 'common', icon: '🏃', desc: '+14% judėjimo greitis.', apply: (p) => { p.mods.speedMult += 0.14; } },
    { id: 'vitality', name: 'Kovinis Stimuliatorius', rarity: 'common', icon: '❤️', desc: '+30 Max HP ir iškart atstato 45 HP.', apply: (p) => { p.maxHp += 30; p.hp = Math.min(p.maxHp, p.hp + 45); } },
    { id: 'armor_boost', name: 'Titano Plokštės', rarity: 'common', icon: '🛡️', desc: '+45 Max Šarvai ir atstato +65 šarvų.', apply: (p) => { p.maxArmor += 45; p.armor = Math.min(p.maxArmor, p.armor + 65); } },
    { id: 'crit_master', name: 'Snaiperio Optika', rarity: 'rare', icon: '🎯', desc: '+14% kritinio smūgio šansas ir +35% crit žala.', apply: (p) => { p.mods.critChance += 0.14; p.mods.critMult += 0.35; } },
    { id: 'pierce_up', name: 'Šarvamušės Kulkos', rarity: 'rare', icon: '🔩', desc: '+1 kiaurai pramušamas priešas kiekvienam šūviui.', apply: (p) => { p.mods.bonusPierce += 1; } },
    { id: 'multishot', name: 'Dvigubas Šūvis', rarity: 'epic', icon: '🔫', desc: '+1 papildoma kulka kiekviename šūvyje!', apply: (p) => { p.mods.bonusPellets += 1; } },
    { id: 'reload_mag', name: 'Taktinė Dėtuvė', rarity: 'common', icon: '🔄', desc: '-25% užtaisymo laikas ir +35% amunicijos atsargų.', apply: (p) => { p.mods.reloadMult *= 0.75; p.reserveAmmo.shells += 24; p.reserveAmmo.rifle += 110; p.reserveAmmo.rockets += 4; p.reserveAmmo.energy += 60; } },
    { id: 'vampire_rounds', name: 'Vampyro Kulkos', rarity: 'rare', icon: '🩸', desc: '+3 HP atstatymas už kiekvieną nužudytą zombį.', apply: (p) => { p.mods.lifeOnKill += 3; } },
    { id: 'melee_master', name: 'Galingas Melee Kirtis', rarity: 'rare', icon: '⚔️', desc: '+50% Melee žala ir -22% Melee cooldown.', apply: (p) => { p.mods.meleeDmgMult += 0.5; p.mods.meleeCdMult *= 0.78; } },
    { id: 'super_haste', name: 'Super Energijos Šerdis', rarity: 'epic', icon: '🌟', desc: '-20% Super galios cooldown ir +30% Super žala.', apply: (p) => { p.mods.superCdMult *= 0.8; p.mods.superDmgMult += 0.3; } }
  ],

  // Boss Kill LEGENDARY Upgrade Pool (pick 1 of 3 golden cards!)
  legendaryUpgrades: [
    {
      id: 'leg_turret',
      name: 'Automatinis Gatling Bokštelis',
      icon: '🗼',
      tag: 'LEGENDARY TURRET',
      desc: 'Pastato galingą autonominį 3D kulkosvaidžio bokštelį Žirmūnų gatvėje + leidžia bet kada perkelti su [T] (gali turėti kelis!).'
    },
    {
      id: 'leg_minigun',
      name: 'Volcano G2000 Minigun + 400 Šov.',
      icon: '🔥',
      tag: 'LEGENDARY WEAPON',
      desc: 'Atrakina šešiavamzdį Volcano Minigun (Slot 3) ir prideda +25% kulkų žalos.'
    },
    {
      id: 'leg_rpg',
      name: 'Rocket Volcano TF5 + 24 Raketos',
      icon: '🚀',
      tag: 'LEGENDARY WEAPON',
      desc: 'Atrakina greito šaudymo 12-raketų bateriją (Slot 4) su milžinišku sprogimo spinduliu!'
    },
    {
      id: 'leg_magma',
      name: 'Magma Minigun + 250 Energijos',
      icon: '🌋',
      tag: 'LEGENDARY WEAPON',
      desc: 'Atrakina legendinį Magma Minigun (Slot 5) – degantys išlydytos magmos sprogimai.'
    },
    {
      id: 'leg_ion',
      name: 'G5000 Ion Cannon + 150 Energijos',
      icon: '⚡',
      tag: 'LEGENDARY WEAPON',
      desc: 'Atrakina šarvus tirpdantį G5000 Ion Cannon (Slot 5), kertantį kiaurai 6 zombius!'
    },
    {
      id: 'leg_drone',
      name: 'Sunkusis Plazmos Dronas M-50',
      icon: '🛸',
      tag: 'LEGENDARY COMPANION',
      desc: 'Iškviečia autonominį 3D plazmos droną, kuris skrenda šalia ir naikina zombius (arba padvigubina jo galią!).'
    },
    {
      id: 'leg_lightning',
      name: 'Grandininiai Žaibai (Chain Lightning)',
      icon: '⛈️',
      tag: 'LEGENDARY PASSIVE',
      desc: 'Kas 3-ias šūvis paleidžia 3D žaibo lanką per 4 artimiausius zombius!'
    },
    {
      id: 'leg_explosive_kills',
      name: 'Sprogstantys Zombiai',
      icon: '💣',
      tag: 'LEGENDARY PASSIVE',
      desc: 'Kiekvienas nužudytas zombis sprogsta 4.5 m spinduliu, padarydamas grandininę žalą aplinkiniams!'
    }
  ],

  // Persistent Meta-Progression Upgrades bought with Coins (saved in localStorage across runs!)
  metaUpgrades: [
    { id: 'meta_hp', name: 'Nuolatinės Gyvybės', icon: '❤️', maxLevel: 10, baseCost: 80, costStep: 65, descPerLvl: '+25 Max HP kiekvieno žaidimo pradžioje' },
    { id: 'meta_armor', name: 'Nuolatiniai Šarvai', icon: '🛡️', maxLevel: 8, baseCost: 90, costStep: 75, descPerLvl: '+35 pradinių šarvų ir +4% žalos sugėrimo' },
    { id: 'meta_dmg', name: 'Nuolatinė Ginklų Galia', icon: '💥', maxLevel: 10, baseCost: 110, costStep: 85, descPerLvl: '+12% bazinė visų ginklų žala' },
    { id: 'meta_firerate', name: 'Šaudymo Greitis', icon: '⚡', maxLevel: 8, baseCost: 110, costStep: 85, descPerLvl: '+8% bazinis šaudymo greitis' },
    { id: 'meta_speed', name: 'Sprinto Batai', icon: '🏃', maxLevel: 6, baseCost: 95, costStep: 80, descPerLvl: '+6% bazinis judėjimo greitis' },
    { id: 'meta_greed', name: 'Monetų Magnetas', icon: '🪙', maxLevel: 6, baseCost: 85, costStep: 70, descPerLvl: '+22% monetų vertė ir didesnis pritraukimas' },
    { id: 'meta_ammo', name: 'Karinės Atsargos', icon: '🎒', maxLevel: 5, baseCost: 90, costStep: 75, descPerLvl: '+35% pradinės amunicijos ir +1 vaistinėlė' },
    { id: 'meta_super', name: 'Super Galios Įkrova', icon: '🌟', maxLevel: 5, baseCost: 120, costStep: 95, descPerLvl: '-8% Super cooldown ir +20% Super žala' }
  ],

  // 4-tier color threat scaling (escalates as sky darkens!)
  colorTiers: {
    green:  { tier: 1, label: 'Infekuotas',     skin: '#55875a', clothes: '#33423b', accent: '#86efac', hpMult: 1.0, speedMult: 1.0,  dmgMult: 1.0,  armor: 0.0,  xpMult: 1.0, coinMult: 1.0, regen: 0 },
    yellow: { tier: 2, label: 'Mutavęs',        skin: '#b89b2f', clothes: '#4a3d1c', accent: '#fde047', hpMult: 1.85, speedMult: 1.13, dmgMult: 1.45, armor: 0.1,  xpMult: 1.6, coinMult: 1.6, regen: 0 },
    red:    { tier: 3, label: 'Elitinis',       skin: '#b32d2d', clothes: '#451619', accent: '#f87171', hpMult: 3.4, speedMult: 1.24, dmgMult: 2.2,  armor: 0.25, xpMult: 2.8, coinMult: 2.8, regen: 0 },
    blue:   { tier: 4, label: 'Alfa Čempionas', skin: '#2a62cc', clothes: '#172a52', accent: '#60a5fa', hpMult: 6.2, speedMult: 1.22, dmgMult: 3.1,  armor: 0.4,  xpMult: 5.2, coinMult: 5.2, regen: 5 }
  },

  monsters: {
    infected_runner: {
      id: 'infected_runner', name: 'Bėgikas Zombis', role: 'melee_swarmer',
      baseHp: 30, baseSpeed: 7.8, baseDamage: 9, attackRange: 2.3, attackCd: 0.72,
      radius: 0.95, scale: 1.65, baseXp: 16, baseCoins: 6
    },
    feral_brute: {
      id: 'feral_brute', name: 'Plėšrus Mutantas', role: 'melee_bruiser',
      baseHp: 82, baseSpeed: 6.5, baseDamage: 18, attackRange: 2.7, attackCd: 0.85,
      radius: 1.2, scale: 2.05, baseXp: 34, baseCoins: 14
    },
    armed_infected: {
      id: 'armed_infected', name: 'Ginkluotas Infekuotas', role: 'ranged_shooter',
      baseHp: 115, baseSpeed: 5.4, baseDamage: 17, attackRange: 24.0, attackCd: 1.55,
      radius: 1.18, scale: 1.95, baseXp: 52, baseCoins: 20, preferredRange: 16.0
    },
    toxic_spitter: {
      id: 'toxic_spitter', name: 'Toksinis Spjaudytojas', role: 'fast_spitter',
      baseHp: 90, baseSpeed: 8.5, baseDamage: 14, attackRange: 19.5, attackCd: 1.25,
      radius: 1.1, scale: 1.85, baseXp: 48, baseCoins: 18
    },
    juggernaut_tank: {
      id: 'juggernaut_tank', name: 'Šarvuotas Milžinas', role: 'heavy_tank',
      baseHp: 390, baseSpeed: 4.5, baseDamage: 35, attackRange: 23.0, attackCd: 1.85,
      radius: 1.85, scale: 2.75, baseXp: 155, baseCoins: 55, armorBonus: 0.35
    }
  }
};

export function loadMetaProgress() {
  try {
    const raw = localStorage.getItem(META_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      return {
        coins: Math.max(0, Number(parsed.coins) || 0),
        upgrades: parsed.upgrades && typeof parsed.upgrades === 'object' ? parsed.upgrades : {},
        bestWave: Number(parsed.bestWave) || 0,
        bestKills: Number(parsed.bestKills) || 0
      };
    }
  } catch { /* ignore storage errors */ }
  return { coins: 120, upgrades: {}, bestWave: 0, bestKills: 0 };
}

export function saveMetaProgress(meta) {
  try {
    localStorage.setItem(META_STORAGE_KEY, JSON.stringify(meta));
  } catch { /* ignore */ }
}

export function getMetaCost(upg, currentLvl) {
  return upg.baseCost + currentLvl * upg.costStep;
}
