/* Cars: buy a whip in the Garage and trick it out (paint, rims, tires, mirrors, tint, spoilers, grills, lights, underglow,
   exhaust, stance, decals, plates, extras: 200 of each). Hoopties are cheap and busted; big bodies and donks cost real money.
   Outside, your car pulls up before you sit down. On the lot maps everybody's car is parked; on the other outside maps only a few. */
(function (root) {
  'use strict';
  const G3x = root.G3; if (!G3x) return;
  const { sphere, cylinder, box, torus } = G3x;
  // ---------- colors and finishes ----------
  const COLORS = [['red', 'Red', '#c8102e'], ['blue', 'Blue', '#1e4fd8'], ['black', 'Black', '#101114'], ['white', 'White', '#f4f4f2'], ['silver', 'Silver', '#b8bcc2'],
    ['green', 'Money green', '#1f7a3a'], ['purple', 'Purple', '#6a1fb0'], ['gold', 'Gold', '#d4a72c'], ['orange', 'Orange', '#f06a14'], ['yellow', 'Yellow', '#f5c518'],
    ['pink', 'Pink', '#ff5fa2'], ['teal', 'Teal', '#0f9b9b'], ['brown', 'Brown', '#6b3e1f'], ['maroon', 'Maroon', '#7a0f22'], ['navy', 'Navy', '#14214d'],
    ['lime', 'Lime', '#8bd11a'], ['sky', 'Baby blue', '#7cc4f2'], ['grape', 'Grape', '#4b1f6e'], ['bronze', 'Bronze', '#9c6b30'], ['grey', 'Grey', '#5c6066']];
  const FIN10 = [['steel', 'Steel', '#8d939b', 1], ['silver', 'Silver', '#c9ced6', 1.4], ['black', 'Black', '#16171a', 1.6], ['white', 'White', '#f2f2f2', 1.6], ['gunmetal', 'Gunmetal', '#4a5058', 1.8],
    ['chrome', 'Chrome', '#e6ecf2', 2.6], ['gold', 'Gold', '#e1b33c', 3.4], ['candyred', 'Candy red', '#c0102a', 3], ['candyblue', 'Candy blue', '#1438c8', 3], ['iced', 'Iced out', '#dff6ff', 6]];
  const r100 = n => Math.max(0, Math.round(n / 50) * 50);
  // build a list of 200: every style in every finish (or color)
  const mix = (styles, finishes, priceFn, nameFn) => { const L = []; styles.forEach((s, i) => finishes.forEach((f, j) => { L.push([s[0] + '_' + f[0], nameFn ? nameFn(s, f) : f[1] + ' ' + s[1], r100(priceFn(s, f, i, j)), { s: s[0], f: f[0], c: f[2], c2: s[3], x: s }]); })); return L; };

  // ---------- the cars ----------
  // [id, name, price, { body, len, h, junk (0 clean … 3 falling apart), paint, rims, tires }]
  const CARS_LIST = [
    ['hoop1', 'Hooptie sedan (primer & rust)', 0, { body: 'sedan', junk: 3, paint: '#7b7f86' }],
    ['hoop2', 'Three-hubcap bucket', 1200, { body: 'sedan', junk: 3, paint: '#8a5a3a' }],
    ['hoop3', 'Duct-tape minivan', 1500, { body: 'van', junk: 3, paint: '#b9b2a0' }],
    ['hoop4', 'Trash-bag-window wagon', 1800, { body: 'wagon', junk: 3, paint: '#5e6b4f' }],
    ['hoop5', 'Smokin’ station wagon (wood panels)', 2200, { body: 'wagon', junk: 2, paint: '#9b7b52', wood: 1 }],
    ['hoop6', 'No-bumper hatchback', 2000, { body: 'hatch', junk: 3, paint: '#c43b2f' }],
    ['hoop7', 'Two-tone junker (one door don’t match)', 2500, { body: 'sedan', junk: 2, paint: '#2d5aa0' }],
    ['hoop8', 'Expired-tags grandma sedan', 3000, { body: 'big', junk: 2, paint: '#c8b99a' }],
    ['hoop9', 'Spare-tire special', 2800, { body: 'coupe', junk: 2, paint: '#4f5b3a' }],
    ['hoop10', 'Busted pickup (bed full of junk)', 3500, { body: 'truck', junk: 2, paint: '#8b2e1e', bedJunk: 1 }],
    ['hoop11', 'Ex-cop cruiser (holes in the doors)', 4500, { body: 'big', junk: 1, paint: '#111827', cop: 1 }],
    ['hoop12', 'Ice-cream truck (no ice cream)', 5000, { body: 'van', junk: 2, paint: '#f4f1e6', icecream: 1 }],
    ['box', 'Old-school Box Body (’84)', 18000, { body: 'box', paint: '#7a0f22' }],
    ['bubble', 'Bubble Body (’94)', 22000, { body: 'bubble', paint: '#14214d' }],
    ['glass', 'Glasshouse (’75)', 26000, { body: 'glass', paint: '#1f7a3a' }],
    ['gbody', 'G-Body coupe', 20000, { body: 'coupe', paint: '#c8102e' }],
    ['cruiser', 'Panther cruiser', 15000, { body: 'big', paint: '#16171a' }],
    ['family', 'Family sedan', 12000, { body: 'sedan', paint: '#b8bcc2' }],
    ['hatchgo', 'Zippy hatchback', 9000, { body: 'hatch', paint: '#f5c518' }],
    ['wagon', 'Clean station wagon', 11000, { body: 'wagon', paint: '#5c6066' }],
    ['pickup', 'Work pickup', 16000, { body: 'truck', paint: '#f4f4f2' }],
    ['van', 'Conversion van', 14000, { body: 'van', paint: '#6b3e1f' }],
    ['lowrider', 'Lowrider (’64 style)', 45000, { body: 'lowrider', paint: '#0f9b9b' }],
    ['slab', 'Houston slab (candy paint)', 60000, { body: 'big', paint: '#6a1fb0', slab: 1 }],
    ['donk', 'Donk on 26s', 75000, { body: 'box', paint: '#f06a14', donk: 1 }],
    ['bigbody', 'Big Body luxury sedan', 95000, { body: 'big', paint: '#101114' }],
    ['suv', 'Luxury SUV (the truck)', 110000, { body: 'suv', paint: '#101114' }],
    ['muscle', 'Muscle car', 85000, { body: 'muscle', paint: '#1e4fd8' }],
    ['sports', 'Sports coupe', 140000, { body: 'sports', paint: '#c8102e' }],
    ['vert', 'Drop-top convertible', 160000, { body: 'vert', paint: '#f4f4f2' }],
    ['limo', 'Stretch limo', 250000, { body: 'limo', paint: '#101114' }],
    ['super', 'Supercar', 500000, { body: 'super', paint: '#f5c518' }],
    ['hearse', 'Hearse (for the opps)', 90000, { body: 'wagon', paint: '#101114', hearse: 1 }],
    ['trap', 'Trap van (tinted all the way)', 30000, { body: 'van', paint: '#2b2b2b', tintAll: 1 }],
    ['taxi', 'Hood taxi (gypsy cab)', 13000, { body: 'big', paint: '#f5c518', taxi: 1 }],
    ['golden', 'All-gold big body', 1000000, { body: 'big', paint: '#e1b33c', shine: 1 }]
  ];
  // ---------- every car has a class (the Garage tabs) and a trunk size ----------
  const CLASSES = [['hoop', '🚙 Hoopties'], ['old', '🏁 Old school'], ['sedan', '🚗 Sedans & coupes'], ['lux', '👑 Big bodies'], ['low', '🌴 Lowriders & donks'],
    ['truck', '🛻 Trucks'], ['suv', '🚙 SUVs'], ['van', '🚐 Vans'], ['bus', '🚌 Buses'], ['sport', '🏎️ Sports cars']];
  const CLS0 = { box: 'old', bubble: 'old', glass: 'old', gbody: 'old', cruiser: 'sedan', family: 'sedan', hatchgo: 'sedan', wagon: 'sedan', taxi: 'sedan', pickup: 'truck', van: 'van', trap: 'van',
    lowrider: 'low', slab: 'low', donk: 'low', bigbody: 'lux', suv: 'suv', muscle: 'sport', sports: 'sport', vert: 'sport', limo: 'lux', super: 'sport', hearse: 'lux', golden: 'lux' };
  CARS_LIST.forEach(c => { c[3].cls = /^hoop/.test(c[0]) ? 'hoop' : CLS0[c[0]] || 'sedan'; });
  // [id, name, price, body, paint, extra]
  const MORE = {
    hoop: [['hoop13', 'Cardboard-window coupe', 1600, 'coupe', '#6f6a5e'], ['hoop14', 'Bondo bucket (all filler)', 1900, 'sedan', '#c9c2ae'], ['hoop15', 'Tow-strap pickup', 2600, 'truck', '#5b4632', { bedJunk: 1 }], ['hoop16', 'Bungee-cord trunk sedan', 2100, 'big', '#4d5b6b'],
      ['hoop17', 'Check-engine-light hatch', 1400, 'hatch', '#7d8f3a'], ['hoop18', 'Church-van reject', 3200, 'van', '#e9e4d4'], ['hoop19', 'Squeaky-belt wagon', 2400, 'wagon', '#7a5c3d'], ['hoop20', 'Ghost-ride grandma sedan', 2900, 'big', '#9b8f7a']],
    old: [['cutlass', 'Supreme Coupe (’86)', 17000, 'coupe', '#14214d'], ['regal', 'Grand Turbo (’87)', 21000, 'coupe', '#101114'], ['montecarlo', 'Monaco SS (’87)', 19000, 'coupe', '#c8102e'], ['caprice77', 'Grand Classic (’77)', 16000, 'big', '#1f7a3a'],
      ['impala67', 'Low Ranger (’67)', 30000, 'big', '#6a1fb0'], ['deville', 'Coupe deVille (’79)', 28000, 'glass', '#f4f1e6'], ['lincoln', 'Executive car (’89)', 24000, 'big', '#2b2b2b'], ['grandprix', 'Grand Prix (’72)', 23000, 'coupe', '#9c6b30'],
      ['elcamino', 'El Camino (’78)', 25000, 'truck', '#7a0f22'], ['bonneville', 'Bonneville (’73)', 20000, 'big', '#0f9b9b'], ['delta88', 'Delta 88 (’76)', 18500, 'glass', '#5c6066'], ['fleetwood', 'Fleetwood Brougham (’92)', 32000, 'bubble', '#101114'],
      ['ss96', 'Low Ranger SS (’96)', 34000, 'bubble', '#2a1a40'], ['chevelle', 'Chevelle (’70)', 38000, 'muscle', '#f06a14'], ['skylark', 'Skylark (’72)', 22000, 'coupe', '#7cc4f2'], ['catalina', 'Catalina (’71)', 19500, 'glass', '#8bd11a']],
    sedan: [['camry', 'Everyday sedan', 9500, 'sedan', '#b8bcc2'], ['accord', 'Clean commuter', 10500, 'sedan', '#14214d'], ['charger', 'Hemi muscle sedan', 32000, 'big', '#101114'], ['c300', 'Baby Royale (big grille sedan)', 28000, 'big', '#f4f4f2'],
      ['altima', 'Midsize sedan (dent in the bumper)', 7500, 'sedan', '#7a0f22'], ['civic', 'Tuner coupe', 8500, 'coupe', '#1e4fd8'], ['maxima', 'Maxima', 14000, 'sedan', '#5c6066'], ['gti', 'Hot hatch', 18000, 'hatch', '#c8102e'],
      ['monte06', 'Monaco (’06)', 11000, 'coupe', '#9c6b30'], ['crownvic', 'Ex-cop cruiser', 12500, 'big', '#2b2b2b'], ['grandmarq', 'Grand Marquee sedan', 13500, 'big', '#c8b99a'], ['gwagon', 'Station wagon (sport)', 16000, 'wagon', '#16171a'],
      ['coupe2', 'Two-door coupe', 15000, 'coupe', '#ff5fa2'], ['taxi2', 'Yellow cab', 12000, 'big', '#f5c518', { taxi: 1 }], ['sedan2', 'Rental sedan (not returning it)', 8000, 'sedan', '#f4f4f2']],
    lux: [['maybach', 'Sovereign (two-tone)', 400000, 'limo', '#101114', { shine: 1, Lx: 0.75 }], ['phantom', 'Phantom (suicide doors)', 450000, 'big', '#14214d', { shine: 1, Lx: 1.1 }], ['bentley', 'Royale Flyer (British luxury)', 260000, 'big', '#f4f1e6', { shine: 1 }], ['sclass', 'S-Class', 120000, 'big', '#2b2b2b', { shine: 1 }],
      ['7series', '7-Series', 115000, 'big', '#1e3a8a', { shine: 1 }], ['ghost', 'Ghost', 350000, 'big', '#7a0f22', { shine: 1 }], ['ct6', 'CT6', 90000, 'big', '#5c6066'], ['escalade_sed', 'Big Boss sedan', 80000, 'big', '#101114'],
      ['continental', 'Continental (’61, suicide doors)', 150000, 'glass', '#1f2937', { shine: 1 }], ['partylimo', 'Party limo (pole inside)', 300000, 'limo', '#ff5fa2'], ['hummerlimo', 'Big Army limo', 380000, 'limo', '#f4f4f2', { Hx: 1.3 }], ['pope', 'Armored big body', 500000, 'big', '#2b2b2b', { Hx: 1.15 }],
      ['gold2', 'Rose-gold big body', 900000, 'big', '#e8a88b', { shine: 1 }], ['chrome', 'Chrome-wrapped big body', 700000, 'big', '#e6ecf2', { shine: 1 }], ['stretch2', 'Stretch SUV limo', 420000, 'limo', '#101114', { Hx: 1.35 }], ['mayback2', 'Pullman', 600000, 'limo', '#3a2a10', { shine: 1, Lx: 0.85 }]],
    low: [['low2', 'Lowrider (’63, candy)', 50000, 'lowrider', '#c8102e'], ['low3', 'Lowrider (’58, bubble top)', 65000, 'lowrider', '#7cc4f2'], ['low4', 'Lowrider wagon', 42000, 'wagon', '#f06a14', { Hx: 0.85 }], ['low5', 'Lowrider truck (bagged)', 48000, 'truck', '#6a1fb0'],
      ['donk2', 'Donk on 28s', 90000, 'box', '#1e4fd8', { donk: 1 }], ['donk3', 'Bubble donk on 30s', 110000, 'bubble', '#8bd11a', { donk: 1 }], ['donk4', 'Glasshouse donk', 120000, 'glass', '#ff5fa2', { donk: 1 }], ['donk5', 'Monaco donk', 95000, 'coupe', '#f5c518', { donk: 1 }],
      ['slab2', 'Slab Boss sedan (pokin’ trunk)', 70000, 'big', '#0f9b9b', { slab: 1 }], ['slab3', 'Slab Executive', 72000, 'big', '#1f7a3a', { slab: 1 }], ['hihop', 'Hopper (3-wheel king)', 85000, 'lowrider', '#e1b33c', { shine: 1 }], ['low6', 'Lowrider coupe', 46000, 'coupe', '#14214d'],
      ['donk6', 'Grand Classic donk on 32s', 140000, 'big', '#c8102e', { donk: 1 }], ['low7', 'Lowrider Low Ranger (’61)', 70000, 'lowrider', '#4b1f6e'], ['low8', 'Lowrider Supreme Coupe', 52000, 'coupe', '#9c6b30'], ['slab4', 'Slab Executive car (candy)', 76000, 'big', '#7a0f22', { slab: 1 }], ['donk7', 'Box donk on 30s', 125000, 'box', '#f4f4f2', { donk: 1 }]],
    truck: [['f150', 'Half-ton pickup', 28000, 'truck', '#1e4fd8'], ['ram', 'Big Horn truck (big grille)', 42000, 'truck', '#c8102e'], ['dually', 'Dually (6 wheels)', 65000, 'truck', '#101114', { Wx: 1.15 }], ['raptor', 'Off-road pickup', 75000, 'truck', '#f06a14', { Hx: 1.15 }],
      ['silverado', 'Lifted work truck', 55000, 'truck', '#f4f4f2', { Hx: 1.1 }], ['tundra', 'Tundra', 45000, 'truck', '#5c6066'], ['mini', 'Mini truck (bagged)', 15000, 'truck', '#7cc4f2', { Lx: 0.8, Hx: 0.85 }], ['towtruck', 'Tow truck', 60000, 'truck', '#f5c518', { Lx: 1.2 }],
      ['flatbed', 'Flatbed', 50000, 'truck', '#2b2b2b', { Lx: 1.25 }], ['icetruck', 'Ice-cream truck (real ice cream)', 40000, 'van', '#f4f1e6', { icecream: 1 }], ['cyber', 'Electric pickup (wedge)', 90000, 'truck', '#c9ced6', { wedge: 1 }], ['monster', 'Monster truck', 150000, 'truck', '#8bd11a', { Hx: 1.4 }],
      ['work2', 'Contractor truck (ladder rack)', 32000, 'truck', '#f4f4f2'], ['f350', 'Super-duty diesel', 70000, 'truck', '#14214d', { Wx: 1.1 }], ['ranchero', 'Ranchero', 26000, 'truck', '#9c6b30', { Hx: 0.85 }], ['hd', 'HD lifted dually', 110000, 'truck', '#e1b33c', { Wx: 1.15, Hx: 1.2, shine: 1 }], ['cop2', 'Ex-cop truck', 30000, 'truck', '#111827', { cop: 1 }], ['avalanche', 'Avalanche', 34000, 'truck', '#7a0f22'], ['denali_t', 'Luxe pickup', 60000, 'truck', '#2b2b2b', { shine: 1 }]],
    suv: [['tahoe', 'Midsize SUV', 55000, 'suv', '#101114'], ['yukon', 'Luxe frontier SUV', 72000, 'suv', '#f4f4f2', { shine: 1 }], ['escalade', 'Big Boss SUV', 95000, 'suv', '#101114', { shine: 1 }], ['navigator', 'Captain SUV', 90000, 'suv', '#14214d', { shine: 1 }],
      ['gwag', 'Boxy war wagon', 160000, 'suv', '#2b2b2b', { Lx: 0.92, Hx: 1.12 }], ['rangerover', 'Estate Rover', 130000, 'suv', '#5c6066', { shine: 1 }], ['hummer', 'Big Army truck (wide body)', 85000, 'suv', '#f5c518', { Wx: 1.15 }], ['jeep', 'Trail rig (doors off)', 35000, 'suv', '#1f7a3a', { Lx: 0.8 }],
      ['durango', 'Ranch SUV', 40000, 'suv', '#c8102e'], ['explorer', 'Explorer', 30000, 'suv', '#b8bcc2'], ['suburban', 'Crew-cab SUV (fits the whole crew)', 62000, 'suv', '#2b2b2b', { Lx: 1.12 }], ['urus', 'Super SUV', 260000, 'suv', '#f06a14', { Hx: 0.9, shine: 1 }],
      ['cullinan', 'Cullinan', 380000, 'suv', '#e8e0d0', { shine: 1 }], ['bronco', 'Trailmaster 4x4', 45000, 'suv', '#0f9b9b', { Lx: 0.85 }], ['trackhawk', 'Trackhawk', 95000, 'suv', '#6a1fb0'], ['expedition', 'Family-size SUV', 58000, 'suv', '#7a0f22'], ['fbi', 'Black SUV (the feds?)', 70000, 'suv', '#0b0b0b', { tintAll: 1 }], ['bmwx', 'X-series SUV', 80000, 'suv', '#1e3a8a'], ['lifted', 'Lifted SUV on mud tires', 68000, 'suv', '#9c6b30', { Hx: 1.15 }]],
    van: [['sprinter', 'Tall cargo van', 50000, 'van', '#f4f4f2', { Lx: 1.15 }], ['party', 'Party van (disco ball)', 40000, 'van', '#6a1fb0'], ['astro', 'Old work van', 15000, 'van', '#5c6066'], ['minivan', 'Soccer-mom minivan', 18000, 'van', '#14214d', { Hx: 0.85 }],
      ['shag', 'Shaggin’ wagon (’70s)', 22000, 'van', '#9c6b30'], ['plumber', 'Plumber van', 20000, 'van', '#f4f4f2'], ['candyvan', 'Candy van (free candy)', 12000, 'van', '#f4f1e6'], ['mystery', 'Mystery van', 28000, 'van', '#7cc4f2'],
      ['bread', 'Bread van', 30000, 'van', '#f5c518', { Lx: 1.2, Hx: 1.15 }], ['box2', 'Box truck', 45000, 'van', '#f4f4f2', { Lx: 1.35, Hx: 1.3 }], ['camper', 'Camper van', 55000, 'van', '#f4f1e6', { Hx: 1.15 }], ['limovan', 'Luxury party van (captain chairs)', 150000, 'van', '#101114', { Lx: 1.2, shine: 1 }],
      ['swat', 'Ex-SWAT van', 60000, 'van', '#111827', { Hx: 1.1 }], ['merch', 'Merch van (bootleg DVDs)', 16000, 'van', '#2b2b2b'], ['food', 'Food truck (wings & fries)', 48000, 'van', '#c8102e', { Lx: 1.25, Hx: 1.25 }], ['newsvan', 'Old news van (dish on top)', 25000, 'van', '#f4f4f2'], ['delivery', 'Delivery van', 22000, 'van', '#6b3e1f'], ['ambulance', 'Old ambulance', 35000, 'van', '#f4f4f2', { Hx: 1.15 }]],
    bus: [['shortbus', 'Short bus', 20000, 'shortbus', '#f5c518'], ['schoolbus', 'School bus', 45000, 'bus', '#f5c518'], ['churchbus', 'Church bus', 40000, 'bus', '#f4f4f2'], ['partybus', 'Party bus (lights & pole)', 220000, 'bus', '#101114', { shine: 1 }],
      ['tourbus', 'Tour bus (the rapper’s)', 450000, 'bus', '#2b2b2b', { Lx: 1.15, Hx: 1.15, shine: 1 }], ['citybus', 'City bus', 60000, 'bus', '#f4f4f2', { Lx: 1.05 }], ['prisonbus', 'Prison bus (bars on the windows)', 50000, 'bus', '#f4f4f2', { tintAll: 1 }], ['dbldeck', 'Double-decker', 140000, 'bus', '#c8102e', { Hx: 1.6 }],
      ['hippie', 'Hippie bus', 35000, 'shortbus', '#f06a14'], ['greyhound', 'Long-distance bus', 120000, 'bus', '#b8bcc2', { Lx: 1.15 }], ['shuttle', 'Airport shuttle', 30000, 'shortbus', '#f4f4f2'], ['trolley', 'Trolley', 70000, 'bus', '#7a0f22', { Lx: 0.85 }],
      ['skoolie', 'Skoolie (bus house)', 65000, 'bus', '#1f7a3a'], ['candybus', 'Candy-paint party bus', 260000, 'bus', '#6a1fb0', { shine: 1 }], ['goldbus', 'Gold party bus', 600000, 'bus', '#e1b33c', { shine: 1 }], ['blackbus', 'Murdered-out bus', 180000, 'bus', '#0b0b0b', { tintAll: 1 }], ['vanpool', 'Church van-bus', 28000, 'shortbus', '#14214d'], ['jailbus2', 'County bus', 42000, 'bus', '#5c6066'], ['minibus', 'Minibus', 26000, 'shortbus', '#7cc4f2'], ['rockbus', 'Rock-star bus', 380000, 'bus', '#ff5fa2', { shine: 1 }]],
    sport: [['vette', 'Sting supercar', 90000, 'sports', '#c8102e'], ['viper', 'Viper', 120000, 'sports', '#1e4fd8'], ['gtr', 'GT-R', 130000, 'sports', '#c9ced6'], ['911', '911 Turbo', 180000, 'sports', '#f4f4f2'],
      ['lambo', 'Raging Bull (doors go up)', 420000, 'super', '#8bd11a'], ['ferrari', 'Stallion supercar', 380000, 'super', '#c8102e'], ['mclaren', 'Track supercar', 400000, 'super', '#f06a14'], ['bugatti', 'Velocé hypercar', 1500000, 'super', '#14214d', { shine: 1 }],
      ['hellcat', 'Demon muscle (supercharged)', 85000, 'muscle', '#101114'], ['mustang', 'Wild Horse GT', 55000, 'muscle', '#f5c518'], ['camaro', 'Street Cat muscle coupe', 52000, 'muscle', '#f06a14'], ['supra', 'Supra', 70000, 'sports', '#f06a14'],
      ['rx7', 'RX-7 (drift king)', 45000, 'sports', '#c8102e'], ['vertlambo', 'Raging Bull roadster', 460000, 'vert', '#f5c518'], ['wraith', 'Wraith coupe', 330000, 'coupe', '#2b2b2b', { shine: 1 }], ['ev', 'Electric super sedan', 110000, 'sports', '#f4f4f2']]
  };
  for (const cls in MORE) for (const [id, nm, p, body, paint, ex] of MORE[cls]) CARS_LIST.push([id, nm, p, Object.assign({ body, paint, cls }, ex || {})]);
  // how much a trunk holds (the stickup kid can't touch it)
  const TRUNK = { hoop: 5000, old: 40000, sedan: 30000, lux: 120000, low: 25000, truck: 150000, suv: 120000, van: 300000, bus: 750000, sport: 15000, top: 500000 };
  const trunkOfSpec = s => Math.round((s.trunkCap || (TRUNK[s.cls] || 30000) * (s.Lx || 1) * (s.Hx || 1) * (s.junk ? 1 / s.junk : 1)) / 500) * 500;
  // ---------- 200 of each part ----------
  const PAINT = mix(
    [['flat', 'Flat', 1, null], ['gloss', 'Gloss', 1.5, null], ['metal', 'Metallic', 2.4, null], ['pearl', 'Pearl', 3.2, null], ['candy', 'Candy', 6, null],
     ['flake', 'Flake', 7, null], ['matte', 'Matte', 4, null], ['chrome', 'Chrome wrap', 12, null], ['two', 'Two-tone', 3.5, null], ['primer', 'Primer & rust', 0.3, null]],
    COLORS, (s, f) => s[2] * 900, (s, f) => s[1] + ' ' + f[1]);
  PAINT.forEach((p, i) => { p[3].fin = p[3].s; p[3].c = COLORS[i % 20][2]; }); PAINT.unshift(['stock', 'Factory paint (car’s own color)', 0, { fin: 'stock' }]); PAINT.length = 200;
  const RIM_STYLES = [['steel', 'Steel wheels 15″', 150, 0.36, 0], ['hubcap', 'Hubcaps 15″', 200, 0.36, 0], ['five', '5-spoke 17″', 900, 0.4, 5], ['mesh', 'Mesh 17″', 1100, 0.4, 12],
    ['split', 'Split-spoke 18″', 1500, 0.42, 10], ['deep', 'Deep dish 18″', 2200, 0.42, 6], ['wire', 'Wire wheels 14″', 2500, 0.34, 24], ['elbows', 'Elbows / swangas 17″', 6000, 0.4, 8],
    ['spinner', 'Spinners 20″', 4500, 0.46, 5], ['blade', 'Chrome blades 20″', 3800, 0.46, 7], ['forged', 'Forged 20″', 5200, 0.46, 6], ['lip', 'Big-lip 22″', 6500, 0.5, 8],
    ['star', 'Star 22″', 5800, 0.5, 5], ['twist', 'Twist 24″', 8500, 0.54, 9], ['donk', 'Donk 26″', 12000, 0.58, 6], ['donk28', 'Donk 28″', 16000, 0.62, 8],
    ['donk30', 'Donk 30″', 22000, 0.66, 10], ['donk32', 'Donk 32″', 30000, 0.7, 8], ['donk34', 'Donk 34″', 40000, 0.74, 10], ['donk36', 'Donk 36″ (the biggest)', 55000, 0.78, 12], ['rally', 'Rally 16″', 700, 0.38, 6], ['cross', 'Cross-spoke 20″', 4800, 0.46, 4], ['turbine', 'Turbine 19″', 4000, 0.44, 14]];
  const RIMS = mix(RIM_STYLES.map(s => [s[0], s[1], s[2], s]), FIN10, (s, f) => s[2] * f[3]);
  RIMS[0] = ['steel_steel', 'Stock steel wheels 15″', 0, RIMS[0][3]];
  const TIRE_TYPES = [['bald', 'Bald', 20], ['mixed', 'Mismatched', 30], ['retread', 'Retread', 45], ['stock', 'All-season', 90], ['white', 'Whitewall', 180], ['thinw', 'Thin whitewall', 200],
    ['gold', 'Gold-wall', 320], ['red', 'Red-line', 220], ['letters', 'Raised letters', 210], ['low', 'Low-profile', 300], ['band', 'Rubber-band thin', 380], ['mud', 'Mud terrain', 260],
    ['slick', 'Drag slicks', 450], ['vogue', 'Gold-stripe luxury', 520], ['glow', 'Glow-wall', 600], ['chrome', 'Chrome-wall', 700], ['spare', 'Donut spare (one corner)', 10],
    ['snow', 'Snow tires', 160], ['street', 'Street performance', 340], ['racing', 'Racing', 480], ['bigmud', 'Big mud tires (lift-ready)', 900], ['monster', 'Monster tires (max lift)', 2500]];
  const TIRE_COLS = [['black', 'black', '#111'], ['white', 'white', '#f2f2f2'], ['gold', 'gold', '#e1b33c'], ['red', 'red', '#c8102e'], ['blue', 'blue', '#1e4fd8'],
    ['green', 'green', '#1f9a4a'], ['purple', 'purple', '#7a2fd0'], ['pink', 'pink', '#ff5fa2'], ['yellow', 'yellow', '#f5c518'], ['silver', 'silver', '#c9ced6']];
  const TIRES = mix(TIRE_TYPES, TIRE_COLS, (s, f) => s[2] * 4 * (f[0] === 'black' ? 1 : 1.3), (s, f) => s[1] + ' tires, ' + f[1] + ' letters');
  TIRES[30] = TIRES[0]; TIRES[0] = ['stock_black', 'All-season tires', 0, { s: 'stock', c: '#111' }];
  const PART = (styles, cols, base, nm) => mix(styles, cols, (s, f) => s[2] * (f[3] || 1) * base, nm);
  const MIRRORS = PART([['stock', 'Stock mirrors', 0], ['tape', 'Duct-taped mirror', 0.1], ['missing', 'One mirror missing', 0.05], ['cracked', 'Cracked mirrors', 0.1], ['bullet', 'Bullet mirrors', 1.5],
    ['aero', 'Aero mirrors', 1.6], ['led', 'LED signal mirrors', 2.2], ['tow', 'Tow mirrors', 1.4], ['round', 'Round mini mirrors', 1.2], ['cam', 'Camera mirrors', 3.5],
    ['batwing', 'Batwing mirrors', 2.6], ['carbon', 'Carbon mirrors', 3], ['classic', 'Classic chrome mirrors', 1.8], ['oval', 'Oval mirrors', 1.1], ['wide', 'Wide-angle mirrors', 1.3],
    ['heated', 'Heated mirrors', 1.7], ['fold', 'Power-fold mirrors', 2.4], ['race', 'Racing mirrors', 2.8], ['spike', 'Spiked mirrors', 2], ['gold', 'Gold-trim mirrors', 4]], FIN10, 120, (s, f) => s[1] + ' (' + f[1].toLowerCase() + ')');
  MIRRORS[0] = ['stock_steel', 'Stock mirrors', 0, MIRRORS[0][3]];
  const TINT_SH = [['none', 'No tint', 0, 0.1], ['light', 'Light tint 50%', 1, 0.35], ['mid', 'Tint 35%', 1.4, 0.5], ['dark', 'Tint 20%', 1.8, 0.65], ['limo', 'Limo 5%', 2.4, 0.86],
    ['mirror', 'Mirror tint', 3.5, 0.8], ['bag', 'Trash bag & tape', 0.05, 0.95], ['cracked', 'Cracked windshield', 0.05, 0.3], ['rainbow', 'Rainbow chameleon', 4, 0.6], ['frost', 'Frosted', 2, 0.7]];
  const TINT_COL = COLORS.slice(0, 20);
  const TINT = mix(TINT_SH, TINT_COL, (s, f) => s[2] * 260, (s, f) => s[1] + (s[0] === 'none' || s[0] === 'bag' || s[0] === 'cracked' ? '' : ', ' + f[1].toLowerCase()));
  TINT.forEach(t => { t[3].a = t[3].x[3]; }); TINT[0] = ['none_red', 'No tint', 0, { s: 'none', a: 0.1, c: '#9fc4e8' }];
  const SPOILERS = PART([['none', 'No spoiler', 0], ['lip', 'Trunk lip', 1], ['duck', 'Ducktail', 1.3], ['wing', 'Wing', 2], ['gt', 'GT wing', 3], ['tall', 'Tall wing', 2.6], ['swan', 'Swan-neck wing', 3.4],
    ['roof', 'Roof spoiler', 1.5], ['split', 'Split wing', 2.8], ['ricer', 'Ricer wing (way too big)', 2.2], ['bike', 'Bike-rack spoiler', 0.4], ['wood', 'Plywood spoiler', 0.2], ['fin', 'Shark fin', 1.8],
    ['twin', 'Twin wing', 3], ['led', 'LED wing', 3.6], ['carbon', 'Carbon wing', 4], ['whale', 'Whale tail', 2.4], ['flip', 'Flip-up wing', 3.2], ['mini', 'Mini lip', 0.8], ['drag', 'Drag wing', 3.8]], FIN10, 150, (s, f) => s[1] + (s[0] === 'none' ? '' : ' (' + f[1].toLowerCase() + ')'));
  SPOILERS[0] = ['none_steel', 'No spoiler', 0, SPOILERS[0][3]];
  const GRILLS = PART([['stock', 'Stock grille', 0], ['mesh', 'Mesh grille', 1], ['billet', 'Billet grille', 1.6], ['honey', 'Honeycomb grille', 1.4], ['bars', 'Chrome bars', 1.8], ['teeth', 'Gold-teeth grille', 4],
    ['led', 'LED grille', 3], ['cracked', 'Cracked grille', 0.05], ['missing', 'No grille (hole)', 0.02], ['egg', 'Egg-crate grille', 1.2], ['star', 'Star grille', 2.2], ['diamond', 'Diamond grille', 3.5],
    ['split', 'Split grille', 1.5], ['vert', 'Vertical bars', 1.7], ['dollar', '$ grille', 2.8], ['flame', 'Flame grille', 2.4], ['skull', 'Skull grille', 2.6], ['wide', 'Wide-mouth grille', 1.9], ['retro', 'Retro grille', 1.3], ['iced', 'Bust-down grille', 6]], FIN10, 180, (s, f) => s[1] + (s[0] === 'missing' ? '' : ' (' + f[1].toLowerCase() + ')'));
  GRILLS[0] = ['stock_steel', 'Stock grille', 0, GRILLS[0][3]];
  const LIGHT_COL = [['white', 'White', '#fffbe8'], ['halogen', 'Warm', '#ffd27a'], ['blue', 'Blue', '#7cc4ff'], ['purple', 'Purple', '#c08cff'], ['red', 'Red', '#ff4a4a'], ['green', 'Green', '#6bff8a'], ['gold', 'Gold', '#ffcf3a'], ['pink', 'Pink', '#ff8ac8'], ['ice', 'Ice', '#dff6ff'], ['amber', 'Amber', '#ffa63a']];
  const LIGHTS = PART([['stock', 'Stock lights', 0], ['halo', 'Halo rings', 1.5], ['angel', 'Angel eyes', 1.6], ['smoked', 'Smoked lights', 1.2], ['oneout', 'One light out', 0.02], ['bothout', 'Both lights out (taped)', 0.01],
    ['projector', 'Projector lights', 2], ['led', 'LED strip', 2.2], ['quad', 'Quad lights', 1.8], ['pop', 'Pop-up lights', 2.4], ['fog', 'Fog lights', 1.3], ['bar', 'Light bar', 2.6],
    ['blink', 'Hazards stuck on', 0.3], ['retro', 'Round retro', 1.1], ['slit', 'Slit lights', 2.8], ['star', 'Starlight', 3], ['xenon', 'Xenon', 2.5], ['neon', 'Neon trim', 2.7], ['strobe', 'Strobe', 3.2], ['cat', 'Cat-eye', 1.9]],
    LIGHT_COL, 420, (s, f) => s[1] + (s[0].endsWith('out') ? '' : ', ' + f[1].toLowerCase()));
  LIGHTS[0] = ['stock_white', 'Stock lights', 0, LIGHTS[0][3]];
  const GLOW = mix([['none', 'No underglow', 0], ['solid', 'Underglow', 1], ['pulse', 'Pulsing underglow', 1.4], ['strobe', 'Strobe underglow', 1.6], ['rainbow', 'Rainbow underglow', 2.4],
    ['wheel', 'Wheel-well glow', 1.3], ['trunk', 'Trunk glow', 1.2], ['grille', 'Grille glow', 1.2], ['sides', 'Side-skirt glow', 1.5], ['all', 'Glow everything', 2.8]], COLORS, (s, f) => s[2] * 900, (s, f) => s[1] + (s[0] === 'none' ? '' : ', ' + f[1].toLowerCase()));
  GLOW[0] = ['none_red', 'No underglow', 0, GLOW[0][3]];
  const EXHAUST = PART([['stock', 'Stock pipe', 0], ['rusty', 'Rusty pipe (dragging)', 0.02], ['smoke', 'Blue smoke (burning oil)', 0.01], ['dual', 'Dual tips', 1.2], ['quad', 'Quad tips', 2], ['big', 'Big-bore tip', 1.4],
    ['side', 'Side pipes', 2.4], ['stack', 'Smoke stacks', 2.6], ['delete', 'Muffler delete (loud)', 0.6], ['flame', 'Flame thrower tips', 4], ['oval', 'Oval tips', 1.1], ['angled', 'Angled tips', 1.3],
    ['burnt', 'Burnt titanium', 2.8], ['center', 'Center exit', 2.2], ['shotgun', 'Shotgun pipes', 2.5], ['turn', 'Turn-down', 0.5], ['carbon', 'Carbon tips', 2.6], ['slash', 'Slash-cut', 1.2], ['rolled', 'Rolled tips', 1], ['whistle', 'Whistle tip', 0.8]], FIN10, 140, (s, f) => s[1] + (['rusty', 'smoke', 'delete'].includes(s[0]) ? '' : ' (' + f[1].toLowerCase() + ')'));
  EXHAUST[0] = ['stock_steel', 'Stock pipe', 0, EXHAUST[0][3]];
  const RIDE = mix([['stock', 'Stock height', 0, 0, 0], ['sag', 'Saggy back (busted shocks)', 0.02, -0.08, 0.05], ['low', 'Lowered', 1, -0.1, 0], ['slammed', 'Slammed', 1.6, -0.18, 0], ['lift', 'Lifted', 2, 0.25, 0],
    ['donk', 'Donk lift', 3, 0.45, 0], ['hydro', 'Hydraulics (bouncing)', 4, 0, 0], ['three', '3-wheel motion', 5, 0, 0.12], ['lean', 'Leaning (hydraulics)', 3.5, 0, 0.08], ['dance', 'Dancing hydraulics', 6, 0, 0]],
    [['1', 'level 1', '', 1], ['2', 'level 2', '', 1.1], ['3', 'level 3', '', 1.2], ['4', 'level 4', '', 1.3], ['5', 'level 5', '', 1.4], ['6', 'level 6', '', 1.5], ['7', 'level 7', '', 1.6], ['8', 'level 8', '', 1.7], ['9', 'level 9', '', 1.8], ['10', 'level 10', '', 2],
     ['11', 'level 11', '', 2.1], ['12', 'level 12', '', 2.2], ['13', 'level 13', '', 2.3], ['14', 'level 14', '', 2.4], ['15', 'level 15', '', 2.5], ['16', 'level 16', '', 2.6], ['17', 'level 17', '', 2.7], ['18', 'level 18', '', 2.8], ['19', 'level 19', '', 2.9], ['20', 'level 20', '', 3]],
    (s, f) => s[2] * 1500 * f[3], (s, f) => s[1] + ' · ' + f[1]);
  RIDE.forEach(r => { const s = r[3].x, k = +r[3].f / 10; r[3].dy = s[3] * k; r[3].tilt = s[4] * k; }); RIDE[0] = ['stock_1', 'Stock height', 0, { s: 'stock', dy: 0, tilt: 0 }];
  const DECAL_ART = [['none', 'No decals', 0], ['flames', 'Flames', 1], ['stripes', 'Racing stripes', 0.8], ['rip', 'RIP memorial', 0.7], ['money', 'Money print', 1.6], ['leaf', 'Kush leaf', 1.2], ['stars', 'Stars', 0.9],
    ['tribal', 'Tribal', 1], ['block', 'Block letters', 1.1], ['drip', 'Paint drip', 1.4], ['camo', 'Camo', 1.2], ['zebra', 'Zebra', 1.3], ['checker', 'Checkerboard', 1.1], ['lightning', 'Lightning', 1], ['dice', 'Dice', 0.9],
    ['cards', 'Playing cards', 1], ['crown', 'Crown', 1.3], ['skull', 'Skulls', 1.1], ['graffiti', 'Graffiti', 1.5], ['rust', 'Rust & dents', 0.05]];
  const DECALS = mix(DECAL_ART, COLORS.slice(0, 10), (s, f) => s[2] * 700, (s, f) => s[1] + (s[0] === 'none' || s[0] === 'rust' ? '' : ' (' + f[1].toLowerCase() + ')'));
  DECALS[0] = ['none_red', 'No decals', 0, { s: 'none' }];
  const PLATE_TXT = ['TRAP 1', 'BIG BODY', 'NO CAP', 'FREE EM', 'PAPERS', '4EVA', 'ON GOD', 'DRIP', 'HOOD RICH', 'BOSS UP', 'EXPIRED', 'PAPER TAG', 'CANDY', 'SLAB', 'DONK', 'BLOCK', 'PUSHIN P', 'MOB', 'OUTSIDE', 'BANKROLL'];
  const PLATE_STY = [['std', 'standard', '#f4f4f2', 1, '#1e3a8a'], ['black', 'black', '#111', 1.2, '#f2c94c'], ['gold', 'gold frame', '#f4f4f2', 2, '#b8860b'], ['chrome', 'chrome frame', '#f4f4f2', 1.6, '#5c6066'],
    ['red', 'red', '#c8102e', 1.3, '#fff'], ['blue', 'blue', '#1e3a8a', 1.3, '#fff'], ['green', 'green', '#1f7a3a', 1.3, '#fff'], ['iced', 'iced frame', '#e6f7ff', 3.5, '#0d47a1'], ['rusty', 'rusty bent', '#c9b38a', 0.2, '#5c3a1a'], ['led', 'LED glow', '#111', 2.4, '#7cf0ff']];
  const PLATES = []; PLATE_TXT.forEach((t, i) => PLATE_STY.forEach(s => PLATES.push(['p' + i + '_' + s[0], '“' + t + '” plate (' + s[1] + ')', r100((t === 'EXPIRED' || t === 'PAPER TAG' ? 40 : 600) * s[3]), { t, bg: s[2], fg: s[4] }])));
  PLATES[0] = ['p_stock', 'Plain plate', 0, { t: 'HD 4472', bg: '#f4f4f2', fg: '#1e3a8a' }];
  const EXTRA_ART = [['none', 'No extras', 0], ['dice', 'Fuzzy dice', 0.3], ['tree', 'Air-freshener tree', 0.05], ['flag', 'Flag on the antenna', 0.4], ['ball', 'Antenna ball', 0.1], ['rack', 'Roof rack', 1],
    ['speakers', 'Trunk speakers (knock)', 4], ['club', 'Steering wheel club', 0.3], ['sale', '“For sale” sign', 0.02], ['tarp', 'Tarp on the roof', 0.05], ['mattress', 'Mattress on the roof', 0.1], ['bike', 'Bike rack', 0.8],
    ['ladder', 'Ladder rack', 0.9], ['horn', 'Bull horns', 2], ['crown', 'Crown on the roof', 5], ['bag', 'Trash bags in the back', 0.02], ['toys', 'Dashboard bobbleheads', 0.6], ['plush', 'Plush toys', 0.5], ['spare', 'Spare tire on the trunk', 0.4], ['cash', 'Cash in the windows', 8]];
  const EXTRAS = mix(EXTRA_ART, COLORS.slice(0, 10), (s, f) => s[2] * 900, (s, f) => s[1] + (['none', 'sale', 'tarp', 'mattress', 'bag', 'cash', 'club', 'speakers'].includes(s[0]) ? '' : ' (' + f[1].toLowerCase() + ')'));
  EXTRAS[0] = ['none_red', 'No extras', 0, { s: 'none' }];
  const CARS_G = CARS_LIST.map(([id, nm, p, spec]) => [id, nm, p, spec]);
  // ---------- sound: speakers & amps (the car looks the same; it lets you play music out your car) ----------
  const SPK = [['none', 'No speakers', 0], ['door', 'Door speakers', 400], ['6x9', '6×9s in the back deck', 900], ['tweet', 'Tweeters', 700], ['two10', 'Two 10" subs', 2200], ['two12', 'Two 12" subs', 3500], ['four12', 'Four 12" subs', 6500], ['two15', 'Two 15" subs', 7000],
    ['four15', 'Four 15" subs (rattle the block)', 12000], ['two18', 'Two 18" subs', 15000], ['wall', 'Sub wall in the trunk', 30000], ['horns', 'Horns & mids (SPL build)', 18000], ['ported', 'Ported box, two 12s', 5500], ['band', 'Bandpass box', 6000], ['comp', 'Competition SPL wall', 60000]];
  const AMPS = [['none', 'No amp', 0], ['200', '200-watt amp', 300], ['500', '500-watt amp', 800], ['1000', '1,000-watt mono', 1800], ['2000', '2,000-watt mono', 3500], ['3500', '3,500-watt mono', 6000], ['5000', '5,000-watt mono', 9000], ['8000', '8,000-watt mono', 14000],
    ['12k', '12,000 watts (two amps)', 22000], ['20k', '20,000 watts (amp rack)', 40000], ['4ch', '4-channel amp', 1500], ['5ch', '5-channel amp', 2500], ['cap', 'Amp + big capacitor', 5000], ['alt', 'Amp + high-output alternator', 12000], ['batt', 'Amp rack + extra batteries', 30000]];
  const SPEAKERS = SPK.map(s => [s[0], s[1], s[2], { s: s[0] }]), AMPLIST = AMPS.map(s => [s[0], s[1], s[2], { s: s[0] }]);
  // ---------- top tier: Suspicious Bag stuff for every part (40 each) and the bootleg man's own (100 each) ----------
  const BGx = root.BAGS, BLx = root.BOOTLEG, LXc = BGx ? BGx.LUXE : [], lxc = i => LXc[((i % LXc.length) + LXc.length) % LXc.length];
  const LUX_CARS = [['big', 'Big Body'], ['box', 'Box Classic (’70s)'], ['bubble', 'Bubble Classic'], ['glass', 'Glasshouse'], ['lowrider', 'Lowrider'], ['suv', 'Truck (SUV)'], ['sports', 'Sports coupe'], ['vert', 'Drop-top'], ['limo', 'Limo'], ['super', 'Supercar'],
    ['muscle', 'Muscle car'], ['coupe', 'G-Body'], ['truck', 'Pickup'], ['van', 'Tall cargo van'], ['wagon', 'Wagon'], ['sedan', 'Sedan'], ['hatch', 'Hatch'], ['big', 'Donk'], ['box', 'Box donk'], ['big', 'Slab']];
  function luxTiers() {
    if (!BGx) return;
    const tier = BGx.tier;
    // cars: real metal paint with a diamond pinstripe down both sides
    for (let i = 0; i < 40; i++) { const L = lxc(i * 3 + 2), B = LUX_CARS[i % 20], id = 'lx' + i; CARS_G.push([id, L[0] + ' ' + B[1], 0, { cls: 'top', body: B[0], paint: L[1], shine: 1, lux: L, donk: /Donk/.test(B[1]) ? 1 : 0, slab: B[1] === 'Slab' ? 1 : 0 }]); BGx.add('c_car', id, 2 + tier(i)); }
    for (let i = 0; i < 100; i++) { const bag = i >= 50, B = LUX_CARS[(i * 7) % 20], id = 'bl' + i;
      if (bag) { const L = lxc(i * 7 + 1); CARS_G.push([id, L[0] + ' ' + B[1] + ' (bootleg)', 0, { cls: 'top', body: B[0], paint: L[1], shine: 1, lux: L }]); BGx.add('c_car', id, 2 + tier(i - 50)); BLx.add('c_car', id); }
      else { const base = CARS_LIST[12 + (i % 24)]; CARS_G.push([id, 'Bootleg ' + base[1].replace(/\s*\(.*\)/, '') + ' #' + (i + 1), 0, Object.assign({}, base[3], { paint: '#' + [i * 37 % 200 + 30, i * 91 % 200 + 30, i * 53 % 200 + 30].map(v => v.toString(16).padStart(2, '0')).join('') })]); BLx.add('c_car', id, Math.round(base[2] * 0.7 / 500) * 500 || 8000); } }
    // every part list: copy the nicest looks and set them in metal and stones
    const parts = { c_paint: PAINT, c_rims: RIMS, c_tires: TIRES, c_mirror: MIRRORS, c_tint: TINT, c_spoiler: SPOILERS, c_grill: GRILLS, c_lights: LIGHTS, c_glow: GLOW, c_exhaust: EXHAUST, c_ride: RIDE, c_decal: DECALS, c_plate: PLATES, c_extra: EXTRAS, c_spk: SPEAKERS, c_amp: AMPLIST };
    const word = { c_paint: 'paint', c_rims: '', c_tires: 'tires', c_mirror: 'mirrors', c_tint: 'tint', c_spoiler: '', c_grill: '', c_lights: '', c_glow: '', c_exhaust: '', c_ride: '', c_decal: '', c_plate: '', c_extra: '', c_spk: '', c_amp: '' };
    for (const cat in parts) { const L0 = parts[cat], top = L0.filter(x => x[2] > 0).sort((a, b) => b[2] - a[2]), pick = k => top[(k * 7) % Math.max(1, Math.min(top.length, 60))] || L0[L0.length - 1];
      const mk = (src, L, id, nm) => { const o = Object.assign({}, src[3], { lux: L }); if ('c' in o || cat !== 'c_plate') o.c = L[2]; if (cat === 'c_rims' || cat === 'c_mirror' || cat === 'c_spoiler' || cat === 'c_exhaust' || cat === 'c_grill') { o.c = L[1]; o.f = 'lux'; } if (cat === 'c_paint') { o.fin = 'lux'; o.c = L[1]; } if (cat === 'c_plate') { o.bg = '#0b0b0f'; o.fg = L[1]; } if (cat === 'c_tint') { o.c = L[2]; } if (cat === 'c_decal') o.c = L[1]; return [id, nm, 0, o]; };
      const clean = n => n.replace(/\s*\((steel|silver|black|white|gunmetal|chrome|gold|candy red|candy blue|iced out|[a-z ]+)\)$/i, '').replace(/^(Steel|Silver|Black|White|Gunmetal|Chrome|Gold|Candy red|Candy blue|Iced out|Red|Blue|Money green|Purple|Orange|Yellow|Pink|Teal|Brown|Maroon|Navy|Lime|Baby blue|Grape|Bronze|Grey) /, '');
      for (let i = 0; i < 40; i++) { const L = lxc(i * 3 + cat.length), src = pick(i), id = 'lx' + i; L0.push(mk(src, L, id, L[0] + ' ' + clean(src[1]).replace(/^./, c => c.toLowerCase()) + (word[cat] ? '' : ''))); BGx.add(cat, id, tier(i)); }
      for (let i = 0; i < 100; i++) { const bag = i >= 50, id = 'bl' + i, src = pick(i * 3 + 1);
        if (bag) { const L = lxc(i * 7 + cat.length); L0.push(mk(src, L, id, L[0] + ' ' + clean(src[1]).replace(/^./, c => c.toLowerCase()) + ' (bootleg)')); BGx.add(cat, id, tier(i - 50)); BLx.add(cat, id); }
        else { const s2 = L0[1 + (i * 13) % Math.max(1, Math.min(L0.length - 1, 199))]; L0.push([id, 'Bootleg ' + s2[1].replace(/^./, c => c.toLowerCase()), 0, Object.assign({}, s2[3])]); BLx.add(cat, id, Math.max(800, Math.round((s2[2] || 1000) * 0.8 / 50) * 50)); } } }
  }
  luxTiers();

  // a couple of the same name can show up (different colors of the same thing): make every name and id unique
  const uniq = L => { const seen = {}; L.forEach(x => { if (seen[x[0]]) x[0] += '_' + seen[x[0]]; seen[x[0]] = (seen[x[0]] || 0) + 1; }); return L; };
  const G = {
    c_car: { name: '🚗 Car', list: CARS_G }, c_paint: { name: '🎨 Paint', list: uniq(PAINT) }, c_rims: { name: '⚙️ Rims', list: uniq(RIMS) }, c_tires: { name: '🛞 Tires', list: uniq(TIRES) },
    c_mirror: { name: '🪞 Mirrors', list: uniq(MIRRORS) }, c_tint: { name: '🕶️ Tint', list: uniq(TINT) }, c_spoiler: { name: '🪽 Spoiler', list: uniq(SPOILERS) }, c_grill: { name: '😬 Grille', list: uniq(GRILLS) },
    c_lights: { name: '💡 Lights', list: uniq(LIGHTS) }, c_glow: { name: '🌈 Underglow', list: uniq(GLOW) }, c_exhaust: { name: '💨 Exhaust', list: uniq(EXHAUST) }, c_ride: { name: '⬆️ Stance', list: uniq(RIDE) },
    c_decal: { name: '🔥 Decals', list: uniq(DECALS) }, c_plate: { name: '🔖 Plate', list: uniq(PLATES) }, c_extra: { name: '🎲 Extras', list: uniq(EXTRAS) }, c_spk: { name: '🔊 Speakers', list: uniq(SPEAKERS) }, c_amp: { name: '🎛️ Amps', list: uniq(AMPLIST) },
    c_spin: { name: '🌀 Spinner mod', mod: 1, list: [['none', 'No spinner mod', 0, {}], ['spin', 'Spinner mod: any rims you put on spin', 0, { spin: 1 }]] },
    c_sw: { name: '🕹️ Switches', mod: 1, list: [['none', 'No switches', 0, {}], ['sw', 'Hydraulic switches: a controller pops up at the table and your car moves with your finger', 0, { sw: 1 }], ['sw2', 'Pro switches: faster, higher hops and a 3-wheel button', 0, { sw: 2 }]] },
    c_glowsw: { name: '🌈 Glow switch', mod: 1, list: [['none', 'No glow switch', 0, {}], ['gsw', 'Underglow switch: change the color under your car while you play', 0, { gsw: 1 }]] },
    // Northside chop shop only (they show on the car; hp makes it faster on the drag strip). Bought in Northside, never in the Garage.
    c_motor: { name: '🔧 Motor', mod: 1, north: 1, list: [['none', 'Whatever came in it', 0, { hp: 0 }], ['rebuilt', 'Rebuilt stock motor', 6000, { hp: 40 }], ['cam', 'Lumpy cam & headers', 14000, { hp: 80, look: 'headers' }],
      ['stacks', 'Velocity stacks through the hood', 26000, { hp: 130, look: 'stacks' }], ['scoop', 'Big hood scoop & 4-barrel', 34000, { hp: 160, look: 'scoop' }], ['turbo', 'Single turbo, pipes through the grille', 48000, { hp: 210, look: 'turbo' }],
      ['twin', 'Twin turbos poking out the hood', 70000, { hp: 280, look: 'twin' }], ['blower', 'Blower sticking out the hood', 95000, { hp: 350, look: 'blower' }], ['blower2', 'Polished blower with a bug catcher', 140000, { hp: 430, look: 'blower2' }],
      ['tunnel', 'Tunnel ram, two carbs up top', 180000, { hp: 500, look: 'tunnel' }], ['monster', 'The Monster: twin blowers, chrome everything', 300000, { hp: 650, look: 'monster' }]] },
    c_pipes: { name: '🔥 Pipes', mod: 1, north: 1, list: [['none', 'Under the car like normal', 0, { hp: 0 }], ['side', 'Side pipes under the doors', 9000, { hp: 15, look: 'side' }], ['sidec', 'Chrome side pipes', 16000, { hp: 20, look: 'side', chrome: 1 }],
      ['zoomies', 'Zoomies out the front fenders', 24000, { hp: 30, look: 'zoomies' }], ['dumps', 'Open dumps behind the front wheels', 12000, { hp: 20, look: 'dumps' }], ['stackx', 'Stacks out the bed (big rig style)', 20000, { hp: 15, look: 'stackx' }],
      ['flame', 'Flame-thrower tips (they spit fire)', 40000, { hp: 25, look: 'flame' }], ['headerx', 'Headers coming out the hood', 32000, { hp: 35, look: 'headerx' }]] },
    c_nos: { name: '💨 Nitrous', mod: 1, north: 1, list: [['none', 'No juice', 0, { hp: 0 }], ['one', 'One bottle in the back seat', 15000, { hp: 0, nos: 1 }], ['two', 'Two bottles', 32000, { hp: 0, nos: 2 }], ['three', 'Three bottles (blue)', 55000, { hp: 0, nos: 3 }]] },
    c_alarm: { name: '🚨 Alarm', mod: 1, north: 1, list: [['none', 'No alarm', 0, {}], ['basic', 'Chirp alarm (stops most of them)', 5000, { al: 0.6 }], ['kill', 'Alarm and kill switch (stops nearly all)', 15000, { al: 0.9 }], ['gps', 'Alarm, kill switch and GPS tracker (stops all of them)', 40000, { al: 1 }]] },
    c_dmg: { name: '🩹 Damage', mod: 1, north: 1, list: [['none', 'Clean', 0, {}], ['jacked', 'Got jacked: dirty, glass busted, rims bent', 0, { d: 1 }]] }
  };
  if (BGx) { BGx.add('c_spin', 'spin', 3); BGx.add('c_sw', 'sw', 4); BGx.add('c_sw', 'sw2', 8); BGx.add('c_glowsw', 'gsw', 3); RIMS.forEach(r => { if (/^donk3[46]_/.test(r[0])) BGx.add('c_rims', r[0], /^donk36/.test(r[0]) ? 3 : 2); }); TIRES.forEach(t => { if (/^monster_/.test(t[0])) BGx.add('c_tires', t[0], 2); }); }
  const ORDER = Object.keys(G);
  const byId = (cat, v) => { const g = G[cat]; if (!g) return null; return g.list.find(x => x[0] === v) || null; };
  const price = (cat, v) => { const x = byId(cat, v); return x ? x[2] : 0; };
  const DEFAULT = { c_car: 'hoop1' }; ORDER.slice(1).forEach(k => DEFAULT[k] = G[k].list[0][0]); const NORTH = ORDER.filter(k => G[k].north);
  const cfgOf = c => { const o = Object.assign({}, DEFAULT); if (c) for (const k of ORDER) if (c[k] && byId(k, c[k])) o[k] = c[k]; return o; };
  // the short form that rides along with a player's look online
  const pack = c => { const o = {}; const f = cfgOf(c); ORDER.forEach(k => { if (f[k] !== DEFAULT[k]) o[k.slice(2)] = f[k]; }); return o; };
  const unpack = o => { const c = {}; if (o && typeof o === 'object') Object.keys(o).forEach(k => { if (G['c_' + k]) c['c_' + k] = String(o[k]).slice(0, 40); }); return cfgOf(c); };
  // computer players: mostly hoopties and regular cars, now and then something nice
  function randomCar(seed) {
    let s = (seed || Math.floor(Math.random() * 1e9)) >>> 0; const rnd = () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296, pick = L => L[Math.floor(rnd() * L.length)][0];
    const tier = rnd(), cars = CARS_LIST.filter(x => x[3].cls !== 'bus' && x[3].cls !== 'lux' || x[2] < 0).filter(x => tier < 0.45 ? x[2] <= 5000 : tier < 0.85 ? x[2] > 5000 && x[2] <= 60000 : x[2] > 60000 && x[2] < 1000000);
    const c = { c_car: (cars[Math.floor(rnd() * cars.length)] || CARS_LIST[0])[0] }, junk = (byId('c_car', c.c_car)[3].junk || 0) > 0;
    if (!junk || rnd() < 0.3) for (const k of ORDER.slice(1)) if (!G[k].mod && rnd() < (junk ? 0.25 : 0.55)) c[k] = pick(G[k].list.filter(x => !/^(lx|bl)\d/.test(x[0]) && (junk ? x[2] < 3000 : true)));
    return cfgOf(c);
  }

  // ---------- the 3D car ----------
  // front of the car points to +x. About 4.6 long, so it sits right with the cop car and the people walking by.
  const BODY = {
    sedan: { L: 4.5, W: 1.85, H: 0.62, cab: [0.05, 2.1, 0.58], nose: 0.95 }, big: { L: 5.0, W: 1.95, H: 0.66, cab: [-0.1, 2.3, 0.6], nose: 1.15 },
    box: { L: 4.9, W: 1.9, H: 0.66, cab: [-0.15, 2.2, 0.62], nose: 1.2, square: 1 }, bubble: { L: 4.9, W: 1.92, H: 0.7, cab: [-0.1, 2.3, 0.58], nose: 1.1, round: 1 },
    glass: { L: 5.2, W: 1.95, H: 0.68, cab: [-0.2, 2.0, 0.6], nose: 1.3, glass: 1 }, coupe: { L: 4.6, W: 1.85, H: 0.6, cab: [-0.2, 1.7, 0.55], nose: 1.2 },
    hatch: { L: 3.8, W: 1.72, H: 0.6, cab: [-0.35, 2.0, 0.62], nose: 0.8 }, wagon: { L: 5.0, W: 1.9, H: 0.62, cab: [-0.55, 3.0, 0.62], nose: 1.0 },
    truck: { L: 5.2, W: 1.95, H: 0.78, cab: [0.7, 1.6, 0.72], nose: 1.1, bed: 1 }, van: { L: 4.9, W: 1.95, H: 0.7, cab: [-0.1, 4.2, 1.05], nose: 0.5 },
    suv: { L: 5.0, W: 2.0, H: 0.8, cab: [-0.35, 3.2, 0.82], nose: 1.0 }, lowrider: { L: 5.2, W: 1.95, H: 0.55, cab: [-0.25, 1.9, 0.52], nose: 1.4 },
    muscle: { L: 4.8, W: 1.9, H: 0.6, cab: [-0.4, 1.7, 0.5], nose: 1.5 }, sports: { L: 4.5, W: 1.95, H: 0.5, cab: [-0.3, 1.8, 0.45], nose: 1.4 },
    vert: { L: 4.8, W: 1.9, H: 0.58, cab: [-0.3, 1.5, 0.0], nose: 1.4, open: 1 }, limo: { L: 7.6, W: 1.95, H: 0.66, cab: [-0.4, 5.2, 0.6], nose: 1.2 },
    super: { L: 4.6, W: 2.05, H: 0.42, cab: [-0.2, 1.9, 0.42], nose: 1.6, wedge: 1 },
    bus: { L: 10.5, W: 2.5, H: 1.0, cab: [-0.2, 9.6, 1.35], nose: 0.4, bus: 1 }, shortbus: { L: 6.6, W: 2.3, H: 0.95, cab: [-0.5, 5.0, 1.25], nose: 1.1, bus: 1 }
  };
  const texCache = {};
  function plateTex(W3, spec) { const k = 'plate_' + spec.t + spec.bg + spec.fg; if (texCache[k] && texCache[k].w === W3) return texCache[k].t;
    const t = W3.canvasTex(k, 128, 64, (x, w, h) => { x.fillStyle = spec.bg; x.fillRect(0, 0, w, h); x.strokeStyle = spec.fg; x.lineWidth = 5; x.strokeRect(3, 3, w - 6, h - 6); x.fillStyle = spec.fg; x.font = 'bold ' + (spec.t.length > 7 ? 22 : 28) + 'px Impact, sans-serif'; x.textAlign = 'center'; x.fillText(spec.t, w / 2, 42); });
    texCache[k] = { w: W3, t }; return t; }
  function decalTex(W3, art, col) { const k = 'decal_' + art + col; if (texCache[k] && texCache[k].w === W3) return texCache[k].t;
    const t = W3.canvasTex(k, 256, 64, (x, w, h) => { x.clearRect(0, 0, w, h); x.fillStyle = col; x.strokeStyle = col; x.lineWidth = 6;
      if (art === 'flames') for (let i = 0; i < 7; i++) { x.beginPath(); x.moveTo(0, 10 + i * 7); x.quadraticCurveTo(60 + i * 18, 0 + i * 6, 120 + i * 14, 32); x.quadraticCurveTo(60 + i * 10, 64 - i * 4, 0, 54 - i * 6); x.fill(); }
      else if (art === 'stripes') { x.fillRect(0, 20, w, 8); x.fillRect(0, 36, w, 8); }
      else if (art === 'rip') { x.font = 'bold 30px Impact'; x.fillText('R.I.P. LIL MIKE', 20, 44); }
      else if (art === 'money') { x.font = 'bold 34px Impact'; for (let i = 0; i < 6; i++) x.fillText('$', 10 + i * 42, 46); }
      else if (art === 'block') { x.font = 'bold 40px Impact'; x.fillText('BLOCK BOYZ', 14, 48); }
      else if (art === 'graffiti') { x.font = 'italic bold 36px Impact'; x.fillText('EASTSIDE', 18, 46); x.strokeStyle = '#111'; x.lineWidth = 2; x.strokeText('EASTSIDE', 18, 46); }
      else if (art === 'rust') { for (let i = 0; i < 26; i++) { x.fillStyle = ['#7c3f1d', '#a0522d', '#5a2e14'][i % 3]; x.beginPath(); x.arc(Math.random() * w, Math.random() * h, 3 + Math.random() * 10, 0, 7); x.fill(); } }
      else if (art === 'checker') { for (let i = 0; i < 16; i++) for (let j = 0; j < 4; j++) if ((i + j) % 2) x.fillRect(i * 16, j * 16, 16, 16); }
      else if (art === 'lightning') { x.beginPath(); x.moveTo(0, 32); for (let i = 1; i <= 8; i++) x.lineTo(i * 32, i % 2 ? 12 : 52); x.stroke(); }
      else if (art === 'drip') { x.fillRect(0, 0, w, 14); for (let i = 0; i < 12; i++) x.fillRect(8 + i * 21, 10, 7, 14 + Math.random() * 40); }
      else { x.font = 'bold 34px sans-serif'; const sym = { leaf: '☘', stars: '★', tribal: '✺', camo: '▓', zebra: '▚', dice: '⚃', cards: '♠', crown: '♛', skull: '☠' }[art] || '★'; for (let i = 0; i < 6; i++) x.fillText(sym, 8 + i * 42, 44); } });
    texCache[k] = { w: W3, t }; return t; }
  // build the car; returns a group with .anim (for spinners, hydraulics and underglow pulsing)
  function build(W3, cfgIn) {
    const c = cfgOf(cfgIn), car = byId('c_car', c.c_car) || CARS_LIST[0], cs = car[3], B0 = BODY[cs.body] || BODY.sedan, lx = cs.Lx || 1, hx = cs.Hx || 1, wx2 = cs.Wx || 1;
    const B = Object.assign({}, B0, { L: B0.L * lx, W: B0.W * wx2, H: B0.H * hx, cab: [B0.cab[0] * lx, B0.cab[1] * lx, B0.cab[2] * hx], wedge: B0.wedge || cs.wedge });
    const m = W3.m, g = W3.group(), body = W3.group([0, 0, 0]); g.kids.push(body);
    const toon = (col, o) => W3.mat(col, Object.assign({ toon: 2, spec: 1.1, shin: 60, outline: 0.012 }, o || {}));
    const P = byId('c_paint', c.c_paint)[3], junk = cs.junk || 0;
    const fin = P.fin || 'stock', col = fin === 'stock' ? cs.paint : P.c;
    const paint = fin === 'lux' || cs.lux && fin === 'stock' ? toon(col, { spec: 3.3, shin: 230 }) : fin === 'stock' ? toon(col, cs.shine ? { spec: 3, shin: 180 } : {}) : fin === 'flat' || fin === 'primer' || fin === 'matte' ? toon(col, { spec: 0.15, shin: 10 }) : fin === 'chrome' ? toon(col, { spec: 3.4, shin: 220 }) : toon(col, { spec: fin === 'candy' || fin === 'flake' ? 3 : fin === 'pearl' ? 2.4 : 1.8, shin: 160 });
    const paint2 = fin === 'two' ? toon('#f4f4f2', { spec: 1.6, shin: 120 }) : paint, dark = toon('#18191c', { spec: 0.4 }), chrome = toon('#e6ecf2', { spec: 3.2, shin: 200 });
    const ICEM = col2 => W3.mat(col2, { toon: 2, spec: 3.9, shin: 320, outline: 0 }), stoneRow = (mat, x0, x1, y, z, step, r) => { for (let x = x0; x <= x1 + 1e-6; x += step) body.kids.push(W3.node(m('sph6', sphere(6)), mat, [x, y, z], [0, 0, 0.78], [r, r, r * 0.7])); };
    const R = byId('c_ride', c.c_ride)[3], RIM = byId('c_rims', c.c_rims)[3], rimSpec = (RIM.x && RIM.x[3]) || RIM_STYLES[0], TI0 = byId('c_tires', c.c_tires)[3], tSz = TI0.s === 'monster' ? 0.32 : TI0.s === 'bigmud' ? 0.14 : 0;
    const rimOnly = cs.donk ? Math.max(0.58, rimSpec[3]) : B.bus ? Math.max(0.5, rimSpec[3]) : rimSpec[3], wr = rimOnly + tSz, liftOK = tSz > 0 || cs.donk, rideDy = (R.s === 'lift' || R.s === 'donk') ? (liftOK ? (R.dy || 0) * (tSz > 0.2 ? 1.6 : 1.25) : Math.min(R.dy || 0, 0.08)) : (R.dy || 0);
    const lift = 0.05 + Math.max(0, rimOnly - 0.4) * 1.1 + rideDy + (cs.donk ? 0.3 : 0) + tSz * 0.6, y0 = wr + lift, L = B.L, Wd = B.W, Hh = B.H;
    const bx = (mat, p, s, r) => { const n = W3.node(m('box', box(1, 1, 1)), mat, p, r || [0, 0, 0], s); body.kids.push(n); return n; };
    // lower body, hood and trunk, the cabin and its glass
    bx(paint, [0, y0 + Hh / 2, 0], [L, Hh, Wd]);
    if (B.wedge) bx(paint, [L * 0.32, y0 + Hh + 0.04, 0], [L * 0.34, 0.08, Wd * 0.96], [0, 0, -0.12]);
    if (B.square) bx(paint, [0, y0 + Hh + 0.02, 0], [L * 0.98, 0.04, Wd * 1.0]);
    const [cx, cl, ch] = B.cab; const T = byId('c_tint', c.c_tint)[3], tintA = cs.tintAll ? 0.95 : T.a || 0.1;
    const glassM = T.s === 'bag' ? toon('#0b0b0b', { spec: 0.6 }) : W3.mat(T.s === 'mirror' ? '#cfd8e3' : T.s === 'none' ? '#9fc4e8' : T.c || '#222', { spec: 2.6, shin: 160, alpha: 0.35 + tintA * 0.6, blend: true });
    if (!B.open) { bx(paint2, [cx, y0 + Hh + ch / 2, 0], [cl, ch, Wd * 0.9]); bx(glassM, [cx, y0 + Hh + ch * 0.48, 0], [cl * 1.01, ch * 0.72, Wd * 0.92]); }
    else { bx(glassM, [cx + cl * 0.5, y0 + Hh + 0.22, 0], [0.06, 0.4, Wd * 0.88], [0, 0, 0.35]); bx(dark, [cx - 0.1, y0 + Hh + 0.12, Wd * 0.22], [0.6, 0.35, 0.7]); bx(dark, [cx - 0.1, y0 + Hh + 0.12, -Wd * 0.22], [0.6, 0.35, 0.7]); }
    if (B.bus) { for (let i = 0; i < Math.round(cl / 0.9); i++) for (const z of [-1, 1]) bx(glassM, [cx - cl / 2 + 0.45 + i * 0.9, y0 + Hh + ch * 0.55, z * Wd * 0.455], [0.7, ch * 0.45, 0.03]); bx(toon('#16171a'), [L / 2 - 0.6, y0 + Hh * 0.9, Wd * 0.46], [0.6, Hh * 1.4, 0.03]); if (/party|tour|candy|gold|rock/.test(car[0])) for (let i = 0; i < 10; i++) bx(W3.mat(['#ff2bd6', '#2bd6ff', '#ffe066'][i % 3], { unlit: true }), [-L / 2 + 0.5 + i * L / 10, y0 + Hh + ch + 0.02, 0], [0.25, 0.04, Wd * 0.6]); }
    if (B.bed) { bx(dark, [-L * 0.28, y0 + Hh + 0.02, 0], [L * 0.38, 0.06, Wd * 0.86]); bx(paint, [-L * 0.28, y0 + Hh + 0.18, Wd * 0.45], [L * 0.4, 0.34, 0.06]); bx(paint, [-L * 0.28, y0 + Hh + 0.18, -Wd * 0.45], [L * 0.4, 0.34, 0.06]);
      if (cs.bedJunk) for (let i = 0; i < 6; i++) bx(toon(['#5a4a32', '#2b2b2b', '#8a8f98', '#7c2d12'][i % 4]), [-L * 0.28 + (i % 3 - 1) * 0.5, y0 + Hh + 0.25 + (i > 2 ? 0.25 : 0), (i % 2 - 0.5) * 0.6], [0.45, 0.4, 0.45], [0, i, 0]); }
    if (cs.wood) { bx(toon('#8b5a2b', { spec: 0.6 }), [0, y0 + Hh * 0.55, Wd / 2 + 0.01], [L * 0.8, Hh * 0.4, 0.02]); bx(toon('#8b5a2b', { spec: 0.6 }), [0, y0 + Hh * 0.55, -Wd / 2 - 0.01], [L * 0.8, Hh * 0.4, 0.02]); }
    if (cs.cop) { bx(toon('#f4f4f2'), [0.1, y0 + Hh * 0.6, Wd / 2 + 0.01], [1.6, Hh * 0.5, 0.02]); bx(toon('#f4f4f2'), [0.1, y0 + Hh * 0.6, -Wd / 2 - 0.01], [1.6, Hh * 0.5, 0.02]); }
    if (cs.taxi) bx(toon('#111'), [cx, y0 + Hh + ch + 0.1, 0], [0.5, 0.18, 0.3]);
    if (cs.icecream) { bx(toon('#ff8ac8'), [cx, y0 + Hh + ch + 0.25, 0], [0.5, 0.5, 0.5]); bx(toon('#f5e6c8'), [cx, y0 + Hh + ch + 0.05, 0], [0.3, 0.3, 0.3]); }
    if (cs.hearse) bx(toon('#c9b38a', { spec: 0.4 }), [-L * 0.25, y0 + Hh + ch * 0.6, Wd * 0.455], [1.0, 0.25, 0.02]);
    // bumpers (hoopties lose theirs)
    if (junk < 3) { bx(junk ? toon('#5c6066') : chrome, [L / 2 + 0.04, y0 + 0.12, 0], [0.1, 0.18, Wd * 1.02]); bx(junk ? toon('#5c6066') : chrome, [-L / 2 - 0.04, y0 + 0.12, 0], [0.1, 0.18, Wd * 1.02]); }
    else bx(toon('#5c6066'), [-L / 2 - 0.02, y0 + 0.05, Wd * 0.3], [0.08, 0.16, Wd * 0.45], [0.25, 0, 0.15]); // the back bumper hanging off
    // grille, lights, plate
    const GR = byId('c_grill', c.c_grill)[3], grC = GR.f === 'lux' ? toon(GR.c, { spec: 3.3, shin: 230 }) : GR.s === 'teeth' || GR.c === '#e1b33c' ? toon('#e1b33c', { spec: 3, shin: 180 }) : GR.s === 'iced' || GR.f === 'iced' ? toon('#dff6ff', { spec: 3.4, shin: 240 }) : GR.s === 'missing' ? dark : toon(GR.c || '#8d939b', { spec: 2.2, shin: 140 });
    bx(grC, [L / 2 + 0.01, y0 + Hh * 0.55, 0], [0.04, Hh * 0.45, Wd * 0.46]);
    if (GR.lux) for (const yy of [0.4, 0.55, 0.7]) for (let k2 = -4; k2 <= 4; k2++) body.kids.push(W3.node(m('sph6', sphere(6)), ICEM(GR.lux[2]), [L / 2 + 0.04, y0 + Hh * yy, k2 * Wd * 0.05], [0, 0, 0.78], [0.026, 0.026, 0.02]));
    if (GR.s === 'teeth') for (let i = 0; i < 6; i++) bx(toon('#fff8dc', { spec: 2 }), [L / 2 + 0.035, y0 + Hh * 0.55, (i - 2.5) * Wd * 0.075], [0.02, Hh * 0.32, Wd * 0.05]);
    const LI = byId('c_lights', c.c_lights)[3], lc = LI.c || '#fffbe8', lOn = W3.mat(lc, { unlit: true }), lOff = toon('#2b2b2b');
    for (const z of [-1, 1]) { bx(LI.s === 'bothout' || (LI.s === 'oneout' && z < 0) ? lOff : lOn, [L / 2 + 0.015, y0 + Hh * 0.62, z * Wd * 0.36], [0.04, 0.14, 0.32]); if (LI.lux) for (let k2 = 0; k2 < 12; k2++) { const a = k2 / 12 * 6.283; body.kids.push(W3.node(m('sph6', sphere(6)), ICEM(LI.lux[2]), [L / 2 + 0.04, y0 + Hh * 0.62 + Math.sin(a) * 0.1, z * Wd * 0.36 + Math.cos(a) * 0.2], [0, 0, 0], [0.022, 0.022, 0.018])); } }
    const tail = W3.mat('#ff2a2a', { unlit: true }); for (const z of [-1, 1]) bx(tail, [-L / 2 - 0.015, y0 + Hh * 0.62, z * Wd * 0.38], [0.04, 0.12, 0.28]);
    const PL = byId('c_plate', c.c_plate)[3]; if (PL.lux) for (let k2 = -5; k2 <= 5; k2++) for (const yy of [0.25, 0.55]) body.kids.push(W3.node(m('sph6', sphere(6)), ICEM(PL.lux[2]), [-L / 2 - 0.07, y0 + Hh * yy, k2 * 0.05], [0, 0, 0], [0.02, 0.02, 0.016])); body.kids.push(W3.node(m('plane1', G3x.plane(1, 1)), W3.mat([1, 1, 1], { tex: plateTex(W3, PL), unlit: true, twoSide: true }), [-L / 2 - 0.06, y0 + Hh * 0.4, 0], [Math.PI / 2, 0, Math.PI / 2], [0.52, 1, 0.26]));
    // mirrors
    const MI = byId('c_mirror', c.c_mirror)[3], miM = MI.f === 'lux' ? toon(MI.c, { spec: 3.3, shin: 230 }) : MI.f === 'chrome' || MI.s === 'classic' ? chrome : toon(MI.c || col, { spec: 1.6 });
    if (!B.open || true) for (const z of [-1, 1]) { if (MI.s === 'missing' && z < 0) continue; const n = bx(MI.s === 'tape' && z > 0 ? toon('#9ca3af') : miM, [cx + cl / 2 - 0.1, y0 + Hh + 0.08, z * (Wd / 2 + 0.12)], MI.s === 'tow' ? [0.12, 0.3, 0.2] : MI.s === 'round' ? [0.14, 0.14, 0.12] : [0.14, 0.12, 0.22]); }
    // spoiler
    const SP = byId('c_spoiler', c.c_spoiler)[3];
    if (SP.s && SP.s !== 'none') { const spM = SP.f === 'lux' ? toon(SP.c, { spec: 3.3, shin: 230 }) : SP.s === 'wood' ? toon('#c8a36a', { spec: 0.3 }) : toon(SP.c || '#16171a', { spec: 2 }), tall = { tall: 0.55, swan: 0.5, gt: 0.4, ricer: 0.75, drag: 0.6, twin: 0.45 }[SP.s] || 0.12;
      if (tall > 0.15) for (const z of [-0.5, 0.5]) bx(spM, [-L / 2 + 0.35, y0 + Hh + tall / 2, z * Wd * 0.7], [0.08, tall, 0.06]);
      bx(spM, [-L / 2 + 0.3, y0 + Hh + tall + 0.03, 0], [0.4, 0.05, Wd * (SP.s === 'ricer' ? 1.25 : 0.95)]); }
    // decals on both sides
    const DE = byId('c_decal', c.c_decal)[3];
    if (DE.s && DE.s !== 'none') { const tx = decalTex(W3, DE.s, DE.c || '#c8102e'); for (const z of [-1, 1]) body.kids.push(W3.node(m('plane1', G3x.plane(1, 1)), W3.mat([1, 1, 1], { tex: tx, alpha: 0.95, blend: true, twoSide: true }), [0, y0 + Hh * 0.5, z * (Wd / 2 + 0.015)], [0, 0, 0], [L * 0.8, 1, Hh * 0.6])); }
    // top tier: a line of stones down both sides (car or paint), stones around the plate
    { const PL2 = P.lux || cs.lux; if (PL2) for (const z of [-1, 1]) stoneRow(ICEM(PL2[2]), -L * 0.44, L * 0.44, y0 + Hh * 0.78, z * (Wd / 2 + 0.02), 0.11, 0.028); }
    // hooptie damage: primer patches, a door that don't match, rust
    if (junk) { const pr = ['#8a8f98', '#7c3f1d', '#c8c2b0', '#5a2e14']; for (let i = 0; i < junk * 3; i++) bx(toon(pr[i % 4], { spec: 0.2 }), [(i * 0.37 % 1 - 0.5) * L * 0.8, y0 + Hh * (0.3 + (i % 3) * 0.2), (i % 2 ? 1 : -1) * (Wd / 2 + 0.012)], [0.35 + (i % 3) * 0.15, 0.18, 0.01]);
      if (junk >= 2) bx(toon(['#2d5aa0', '#c8b99a', '#8b2e1e'][junk % 3], { spec: 0.6 }), [cx + 0.1, y0 + Hh * 0.5, Wd / 2 + 0.014], [1.0, Hh * 0.85, 0.01]); }
    // wheels: tire, sidewall color, rim with spokes (spinners turn)
    const TI = byId('c_tires', c.c_tires)[3], tireM = toon('#121212', { spec: 0.3 }), wallM = TI.s === 'stock' || TI.s === 'bald' || TI.s === 'mud' || TI.s === 'slick' ? null : toon(TI.c || '#f2f2f2', { spec: 0.6 });
    const rimM = RIM.f === 'lux' ? toon(RIM.c, { spec: 3.4, shin: 240 }) : RIM.f === 'chrome' ? chrome : RIM.f === 'iced' ? toon('#dff6ff', { spec: 3.4, shin: 240 }) : toon(RIM.c || '#8d939b', { spec: RIM.f === 'gold' ? 3 : 1.8, shin: 150 });
    const spokes = rimSpec[4] || 0, spin = rimSpec[0] === 'spinner', anim = { spin: [], bounce: 0, glow: null, hyd: R.s || 'stock', smoke: null };
    const wx = L * (B.bus ? 0.36 : 0.33) * (B.L > 6 && !B.bus ? 1.3 : 1), wheels = [];
    for (const x of [wx, -wx]) for (const z of [-1, 1]) {
      const wg = W3.group([x, wr, z * (Wd / 2 - 0.05)]); body.kids.push(wg); wheels.push(wg);
      const tw = tSz > 0.2 ? 0.42 : tSz > 0 ? 0.34 : cs.donk || wr > 0.5 ? 0.24 : 0.28, rimR = Math.max(0.2, rimOnly - (TI.s === 'band' || TI.s === 'low' || rimOnly > 0.5 ? 0.07 : 0.13));
      const spare = TI.s === 'spare' && x < 0 && z > 0;
      wg.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 20)), tireM, [0, 0, -tw / 2], [Math.PI / 2, 0, 0], [spare ? wr * 0.85 : wr, tw, spare ? wr * 0.85 : wr]));
      if (wallM) wg.kids.push(W3.node(m('carWall', torus(1, 0.1, 22, 6)), wallM, [0, 0, z * tw / 2], [Math.PI / 2, 0, 0], [rimR + 0.05, 0.6, rimR + 0.05]));
      if (junk >= 2 && rimSpec[0] === 'hubcap' && x < 0 && z < 0) continue; // a hubcap's gone
      const hub = W3.group([0, 0, z * (tw / 2 + 0.005)]), o = t => z > 0 ? 0 : -t; wg.kids.push(hub);
      hub.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 20)), rimM, [0, 0, o(0.03)], [Math.PI / 2, 0, 0], [rimR, 0.03, rimR]));
      for (let k = 0; k < Math.min(spokes, 12); k++) { const a = k / Math.min(spokes, 12) * Math.PI * 2; hub.kids.push(W3.node(m('box', box(1, 1, 1)), rimSpec[0] === 'elbows' ? chrome : dark, [Math.cos(a) * rimR * 0.5, Math.sin(a) * rimR * 0.5, z * (rimSpec[0] === 'elbows' ? 0.12 : 0.025)], [0, 0, a], [rimR * 0.9, 0.04, rimSpec[0] === 'elbows' ? 0.2 : 0.02])); }
      hub.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 12)), chrome, [0, 0, z * 0.03 + o(0.04)], [Math.PI / 2, 0, 0], [rimR * 0.22, 0.04, rimR * 0.22]));
      if (RIM.lux) for (let k2 = 0; k2 < 14; k2++) { const a = k2 / 14 * 6.283; hub.kids.push(W3.node(m('sph6', sphere(6)), ICEM(RIM.lux[2]), [Math.cos(a) * rimR * 0.82, Math.sin(a) * rimR * 0.82, z * 0.035 + (z > 0 ? 0 : -0.01)], [0, 0, 0], [0.024, 0.024, 0.018])); }
      if (spin || byId('c_spin', c.c_spin)[3].spin) anim.spin.push(hub);
    }
    // exhaust (smoke for the busted ones)
    const EX = byId('c_exhaust', c.c_exhaust)[3], exM = EX.f === 'lux' ? toon(EX.c, { spec: 3.3, shin: 230 }) : EX.s === 'rusty' ? toon('#7c3f1d') : toon(EX.c || '#8d939b', { spec: 2.2 }), tips = { dual: 2, quad: 4, shotgun: 2, stack: 2 }[EX.s] || 1;
    for (let i = 0; i < tips; i++) { const z = tips === 1 ? Wd * 0.3 : (i - (tips - 1) / 2) * 0.28; if (EX.s === 'stack') bx(exM, [-L * 0.1, y0 + Hh + 0.5, (i ? 1 : -1) * (Wd / 2 + 0.08)], [0.12, 1.0, 0.12]); else body.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 10)), exM, [-L / 2 - 0.12, y0 + (EX.s === 'rusty' ? -0.05 : 0.08), z], [0, 0, Math.PI / 2], [0.07, 0.26, 0.07])); }
    if (EX.s === 'smoke' || junk === 3) { anim.smoke = []; for (let i = 0; i < 4; i++) { const n = W3.node(m('sph', sphere(10)), W3.mat('#9aa3b0', { alpha: 0.35, blend: true }), [-L / 2 - 0.4 - i * 0.35, y0 + 0.15 + i * 0.12, Wd * 0.3], [0, 0, 0], [0.18 + i * 0.08, 0.18 + i * 0.08, 0.18 + i * 0.08]); body.kids.push(n); anim.smoke.push(n); } }
    // underglow
    const GL = byId('c_glow', c.c_glow)[3];
    const GSW = byId('c_glowsw', c.c_glowsw)[3].gsw; anim.sw = byId('c_sw', c.c_sw)[3].sw || 0; anim.gsw = !!GSW;
    if ((GL.s && GL.s !== 'none') || GSW) { const gm = W3.mat(GL.s && GL.s !== 'none' ? GL.c || '#7cc4ff' : '#2bd6ff', { unlit: true, alpha: 0.55, blend: true }); const n = W3.node(m('box', box(1, 1, 1)), gm, [0, 0.03, 0], [0, 0, 0], [L * 1.05, 0.01, Wd * 1.3]); g.kids.push(n); anim.glow = { n, s: GL.s && GL.s !== 'none' ? GL.s : 'solid', mat: gm }; }
    // extras
    const XT = byId('c_extra', c.c_extra)[3], xc = XT.c || '#c8102e';
    if (XT.s === 'dice') for (const d of [-0.12, 0.12]) bx(toon(xc), [cx + cl / 2 - 0.25, y0 + Hh + ch * 0.6 + d * 0.3, d], [0.12, 0.12, 0.12]);
    else if (XT.s === 'flag' || XT.s === 'ball') { bx(dark, [-L * 0.3, y0 + Hh + 0.5, -Wd * 0.4], [0.02, 1.0, 0.02]); bx(toon(xc), XT.s === 'flag' ? [-L * 0.3 - 0.25, y0 + Hh + 0.85, -Wd * 0.4] : [-L * 0.3, y0 + Hh + 1.02, -Wd * 0.4], XT.s === 'flag' ? [0.5, 0.3, 0.02] : [0.1, 0.1, 0.1]); }
    else if (XT.s === 'rack' || XT.s === 'ladder') { bx(toon(XT.s === 'rack' ? '#16171a' : '#c9ced6'), [cx, y0 + Hh + ch + 0.05, 0], [cl * 0.9, 0.06, Wd * 0.8]); }
    else if (XT.s === 'mattress' || XT.s === 'tarp') bx(toon(XT.s === 'tarp' ? '#1e4fd8' : '#e8dfc8', { spec: 0.2 }), [cx, y0 + Hh + ch + 0.12, 0], [cl * 1.1, 0.2, Wd * 0.85], [0, 0.06, 0.03]);
    else if (XT.s === 'speakers') for (const z of [-0.4, 0.4]) body.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 16)), toon('#16171a'), [-L / 2 + 0.6, y0 + Hh + 0.2, z], [0, 0, Math.PI / 2], [0.25, 0.2, 0.25]));
    else if (XT.s === 'crown') bx(toon('#e1b33c', { spec: 3, shin: 200 }), [cx, y0 + Hh + ch + 0.15, 0], [0.5, 0.3, 0.5]);
    else if (XT.s === 'horn') bx(toon('#f4f1e6'), [L / 2 - 0.2, y0 + Hh + 0.08, 0], [0.1, 0.12, Wd * 1.1]);
    else if (XT.s === 'sale') bx(toon('#ffd400'), [cx + cl / 2 - 0.05, y0 + Hh + ch * 0.4, Wd * 0.45], [0.02, 0.3, 0.4]);
    else if (XT.s === 'spare') body.kids.push(W3.node(m('tireSpare', torus(1, 0.35, 18, 8)), tireM, [-L / 2 - 0.15, y0 + Hh * 0.6, 0], [0, Math.PI / 2, 0], [0.35, 0.35, 0.35]));
    else if (XT.s === 'cash') bx(toon('#4d7c0f'), [cx, y0 + Hh + ch * 0.45, 0], [cl * 0.95, ch * 0.5, Wd * 0.85]);
    else if (XT.s === 'bag') bx(toon('#0b0b0b', { spec: 0.6 }), [cx - cl * 0.25, y0 + Hh + ch * 0.4, 0], [cl * 0.5, ch * 0.6, Wd * 0.8]);
    // stance: tilted (saggy back, lean, 3-wheel)
    if (R.tilt) body.rot = [R.s === 'three' ? R.tilt : 0, 0, R.s === 'sag' ? R.tilt : R.s === 'lean' ? R.tilt : 0];
    if (R.s === 'three') wheels[1].pos[1] += 0.25;
    g.anim = anim; g.body = body; g.L = L; g.W = Wd; g.win = { x: cx, l: cl, y: y0 + Hh + ch * 0.48, h: ch, open: !!B.open };
    g.dims = { y0, Hh, L, Wd, cx, cl, ch, wr, wheels, open: !!B.open, truck: cs.body === 'truck' }; try { if (root.CHOP) root.CHOP.deco(W3, g, c); } catch (e) {} // Northside parts and damage
    return g;
  }
  // per frame: spinners spin, hydraulics bounce, underglow pulses, smoke drifts
  function tick(g, t, dt) {
    const a = g && g.anim; if (!a) return;
    for (const h of a.spin) h.rot = [0, 0, (h.rot ? h.rot[2] : 0) - dt * 4];
    if (g.ctl) { const c = g.ctl, k = Math.min(1, dt * (a.sw === 2 ? 14 : 9)); g.cur = g.cur || { p: 0, r: 0, h: 0 }; const u = g.cur; u.p += ((c.pitch || 0) - u.p) * k; u.r += ((c.roll || 0) - u.r) * k; u.h += ((c.hop || 0) - u.h) * k * 1.6; if (c.hop) c.hop = Math.max(0, c.hop - dt * 2.2);
      const max = a.sw === 2 ? 0.3 : 0.2; g.body.rot = [u.r * max, 0, u.p * max]; g.body.pos = [0, Math.max(0, u.h) * (a.sw === 2 ? 0.9 : 0.55) + (Math.abs(u.p) + Math.abs(u.r)) * 0.18, 0]; }
    else if (a.hyd === 'hydro' || a.hyd === 'dance') g.body.pos = [0, Math.abs(Math.sin(t * (a.hyd === 'dance' ? 5 : 3))) * 0.35, 0];
    if (!g.ctl && a.hyd === 'dance') g.body.rot = [Math.sin(t * 2.5) * 0.12, 0, Math.cos(t * 3) * 0.1];
    if (a.glow) { const s = a.glow.s, k = s === 'pulse' ? 0.35 + Math.abs(Math.sin(t * 2.5)) * 0.5 : s === 'strobe' ? (Math.floor(t * 8) % 2 ? 0.8 : 0.1) : 0.55; a.glow.n.scl[1] = 0.01; a.glow.mat.alpha = k; }
    if (a.smoke) a.smoke.forEach((n, i) => { const k = ((t * 0.6 + i / 4) % 1); n.pos = [n.pos[0], 0.4 + k * 1.2, n.pos[2]]; const s = 0.15 + k * 0.5; n.scl = [s, s, s]; });
  }

  // the garage: a car on a turntable in a shop with a lift, a tool box and tires stacked up
  function garageScene(W3, cfg) {
    const m = W3.m, scene = W3.group([0, 0, 0], [0, 0, 0], []), toon = (c, o) => W3.mat(c, Object.assign({ toon: 2, spec: 0.3, shin: 30, outline: 0.01 }, o || {}));
    const floor = W3.canvasTex('garageFloor', 512, 512, (x, w, h) => { x.fillStyle = '#55585d'; x.fillRect(0, 0, w, h); for (let i = 0; i < 5000; i++) { x.fillStyle = 'rgba(0,0,0,' + Math.random() * 0.08 + ')'; x.fillRect(Math.random() * w, Math.random() * h, 2, 2); } for (let i = 0; i < 14; i++) { x.fillStyle = 'rgba(10,10,10,.25)'; x.beginPath(); x.ellipse(Math.random() * w, Math.random() * h, 10 + Math.random() * 40, 6 + Math.random() * 20, Math.random() * 3, 0, 7); x.fill(); } x.strokeStyle = 'rgba(255,214,0,.7)'; x.lineWidth = 6; x.beginPath(); x.arc(w / 2, h / 2, 150, 0, 7); x.stroke(); });
    scene.kids.push(W3.node(m('plane40', G3x.plane(40, 40)), W3.mat([1, 1, 1], { tex: floor, spec: 0.3, shin: 40 })));
    const wall = W3.canvasTex('garageWall', 512, 256, (x, w, h) => { x.fillStyle = '#3b3f46'; x.fillRect(0, 0, w, h); x.fillStyle = 'rgba(0,0,0,.25)'; for (let y = 0; y < h; y += 16) x.fillRect(0, y, w, 2); x.fillStyle = '#ffd400'; x.fillRect(0, h * 0.62, w, 10); x.font = 'bold 44px Impact, sans-serif'; x.fillStyle = '#f8fafc'; x.textAlign = 'center'; x.fillText('TRAP HOUSE CUSTOMS', w / 2, 70); x.font = 'bold 20px Impact, sans-serif'; x.fillStyle = '#facc15'; x.fillText('RIMS · TINT · PAINT · HYDROS · NO CREDIT CHECK', w / 2, 104);
      for (let i = 0; i < 6; i++) { x.fillStyle = '#1f2937'; x.fillRect(30 + i * 80, 140, 60, 6); x.fillStyle = ['#ef4444', '#3b82f6', '#9ca3af', '#f59e0b', '#10b981', '#e5e7eb'][i]; x.fillRect(40 + i * 80, 146, 8, 26); x.fillRect(58 + i * 80, 146, 6, 20); } });
    scene.kids.push(W3.node(m('box', box(1, 1, 1)), W3.mat([1, 1, 1], { tex: wall, unlit: true }), [0, 4, -9], [0, 0, 0], [26, 8, 0.2]));
    for (const sx of [-1, 1]) scene.kids.push(W3.node(m('box', box(1, 1, 1)), toon('#2f3238'), [sx * 12, 4, 0], [0, 0, 0], [0.2, 8, 20]));
    // a tool chest, a stack of tires, a rim on the wall, shop lights
    scene.kids.push(W3.node(m('box', box(1, 1, 1)), toon('#c81e1e', { spec: 1.6 }), [-7.5, 0.9, -7.6], [0, 0, 0], [2.4, 1.8, 1.0]));
    for (let i = 0; i < 4; i++) scene.kids.push(W3.node(m('tireSpare', torus(1, 0.35, 18, 8)), toon('#141414'), [7.2, 0.25 + i * 0.5, -7.2], [0, i * 0.4, 0], [0.75, 0.75, 0.75]));
    for (const lx of [-4, 4]) { scene.kids.push(W3.node(m('box', box(1, 1, 1)), toon('#d1d5db'), [lx, 7.4, -1], [0, 0, 0], [3, 0.12, 0.6])); scene.kids.push(W3.node(m('box', box(1, 1, 1)), W3.mat('#f0f9ff', { unlit: true }), [lx, 7.32, -1], [0, 0, 0], [2.8, 0.04, 0.45])); }
    scene.kids.push(W3.node(m('cyl', cylinder(1, 1, 1, 40)), toon('#2b2d31', { spec: 1.2 }), [0, 0.04, 0], [0, 0, 0], [3.6, 0.08, 3.6]));
    const spin = W3.group([0, 0.08, 0], [0, -0.6, 0]); scene.kids.push(spin);
    const car = build(W3, cfg); spin.kids.push(car); scene.car = car; scene.spin = spin;
    W3.scene = scene; W3.table = W3.group(); W3.cardLayer = W3.group(); scene.kids.push(W3.cardLayer); W3.itemLayer = W3.group(); scene.kids.push(W3.itemLayer);
    return scene;
  }
  const classOf = id => { const x = byId('c_car', id); return x ? x[3].cls || 'sedan' : 'hoop'; }, trunkOf = cfg => { const x = byId('c_car', cfgOf(cfg).c_car); return x ? trunkOfSpec(x[3]) : 0; };
  const GLOW_COLS = ['#2bd6ff', '#ff2bd6', '#7cff4a', '#ffe066', '#ff3b3b', '#9b5cff', '#ffffff', '#ff8a1f'];
  root.CARS = { G, ORDER, price, byId, DEFAULT, cfgOf, pack, unpack, randomCar, build, tick, garageScene, LIST: CARS_LIST, CLASSES: CLASSES.concat([['top', '💎 Top tier']]), classOf, trunkOf, GLOW_COLS, NORTH, MODS: ['c_spin', 'c_sw', 'c_glowsw'] };
})(window);
