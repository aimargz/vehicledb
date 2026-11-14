// ---------------------------------------------------------------
// Guide content for WrenchWise.
// Everything here is PARAPHRASED from the linked sources (found via web search).
// Please double-check each link before you submit. Edit freely.
// Intervals are intentionally vague: the sample pool had no verified
// intervals, so every guide says "check your owner's manual".
// ---------------------------------------------------------------

const S = {
  aaaOil:    { label: "AAA: How often to change engine oil", url: "https://www.aaa.com/autorepair/articles/how-often-should-you-change-engine-oil" },
  castrol:   { label: "Castrol: Miles between oil changes", url: "https://www.castrol.com/en_us/united-states/home/learn/car-maintenance/how-many-miles-between-oil-changes.html" },
  kbbOil:    { label: "Kelley Blue Book: How often to change oil", url: "https://www.kbb.com/car-advice/how-often-should-i-change-my-oil" },
  carsOil:   { label: "Cars.com: Oil changes, what you need to know", url: "https://www.cars.com/articles/oil-changes-what-you-need-to-know-1420684517311" },
  napaOil:   { label: "NAPA Know How: Synthetic blend oil changes", url: "https://knowhow.napaonline.com/synthetic-blend-oil-change-how-often-do-you-need-one/" },
  bumperOil: { label: "Bumper: Oil change guide", url: "https://www.bumper.ca/car-advice/ownership/oil-change-guide/" },
  bumperTrip:{ label: "Bumper: Road trip inspection checklist", url: "https://www.bumper.ca/car-advice/ownership/road-trip-car-inspection-checklist/" },
  nhtsaTires:{ label: "NHTSA: Tires", url: "https://www.nhtsa.gov/tires" },
  nhtsaPdf:  { label: "NHTSA: Tire safety checklist (PDF)", url: "https://www.nhtsa.gov/sites/nhtsa.gov/files/one.pdf" },
  mdTires:   { label: "Maryland SHA: Tire care tip sheet (PDF)", url: "https://www.roads.maryland.gov/oc/dsww2013ThursdayTipSheets.pdf" },
  autoUpkeep:{ label: "Auto Upkeep: Maintain and inspect your tires", url: "https://www.blog.autoupkeep.com/national-tire-safety-week-how-to-maintain-and-inspect-your-tires/" },
  ifixit:    { label: "iFixit: Seven maintenance tasks you can do yourself", url: "https://www.ifixit.com/News/16537/seven-car-maintenance-tasks-you-can-totally-handle-yourself" },
  capOne:    { label: "Capital One: Five DIY maintenance jobs", url: "https://www.capitalone.com/cars/learn/managing-your-money-wisely/five-diy-maintenance-jobs-that-any-car-owner-can-do/1663" },
  aaaDiy:    { label: "AAA: DIY maintenance tasks", url: "https://mwg.aaa.com/via/car/diy-maintenance-tasks" },
  gearJunkie:{ label: "GearJunkie: Vehicle maintenance checklist (DIY)", url: "https://gearjunkie.com/motors/vehicle-maintenance-checklist-diy" },
  carGurusDiy:{label: "CarGurus: Easy DIY maintenance jobs", url: "https://www.cargurus.com/Cars/articles/easy-diy-car-maintenance-jobs-anyone-can-manage" },
  carGurusProb:{label:"CarGurus: 10 common car problems", url: "https://www.cargurus.com/Cars/articles/10-common-car-problems-and-how-to-fix-them" },
  aaaLights: { label: "AAA: Car warning lights meaning", url: "https://www.acg.aaa.com/connect/blogs/4c/auto/car-warning-lights-meaning" },
  aaaSJ:     { label: "AAA South Jersey: What's wrong with my car?", url: "https://southjersey.aaa.com/automotive/whats-wrong-with-my-car" },
  aaaBelts:  { label: "AAA: Car care, belts and hoses (PDF)", url: "https://exchange.aaa.com/wp-content/uploads/2012/09/AAA-Car-Care-Belts-Hoses.pdf" },
  yahooBrake:{ label: "Yahoo Autos: 7 things your car is trying to tell you", url: "https://autos.yahoo.com/s/7-things-your-car-is-trying-to-tell-you-.html" },
  aa1car:    { label: "AA1Car: 5 car noises you should never ignore", url: "https://www.aa1car.com/library/5_car_noises.htm" },
  dsport:    { label: "DSPORT: Engine 101, engine basics", url: "https://dsportmag.com/the-tech/engine-101-part-1-engine-basics-for-dummies/" },
  whoCanFix: { label: "Who Can Fix My Car: How car engines work", url: "https://www.whocanfixmycar.com/advice/how-do-car-engines-work" },
  motorist:  { label: "Motorist: Basics of an automobile engine", url: "https://motorist.org/what-are-the-basics-of-an-automobile-engine/" },
  manualLoc: { label: "SafeRide: Owner's manual locator (all brands)", url: "https://www.saferidenews.com/vehicle-om/" }
};

// difficulty: 1 = Beginner, 2 = Intermediate
const TASKS = [
  {
    id: "check-oil", title: "Check Your Engine Oil", cat: "Fluids", difficulty: 1,
    summary: "The two-minute check that catches low oil before it becomes a big problem.",
    interval: "Regularly, and before long trips.",
    steps: [
      "Park on level ground with the engine cold.",
      "Pull the dipstick and wipe it with a clean, lint-free cloth.",
      "Push it all the way back in, pull it out again, and read the level between the marks.",
      "If it is low, top up with the oil type listed in your owner's manual. Very dark oil or an odd smell is a hint to schedule a full change."
    ],
    tools: ["Lint-free rag", "Owner's manual"],
    safety: "Do not run the engine low on oil. Running out can cause severe engine damage.",
    keywords: ["oil", "dipstick", "level", "fluids", "top up"],
    sources: [S.aaaOil, S.bumperTrip]
  },
  {
    id: "oil-change", title: "Oil & Filter Change", cat: "Fluids", difficulty: 2,
    summary: "Fresh oil and a new filter are the most important routine service for engine life.",
    interval: "Follow your manual's mileage or time limit, whichever comes first. Many newer cars land around 7,500 to 10,000 miles, and an oil-life monitor overrides rules of thumb. Shorter for severe use (short trips, towing, extreme weather).",
    steps: [
      "Look up the oil viscosity (like 0W-20), oil capacity, and filter type in your owner's manual.",
      "Drain the old oil, then swap the filter. A thin coat of fresh oil on the new filter's gasket helps it seal.",
      "Refill with the specified oil and recheck the level on the dipstick.",
      "Replace the filter every time you change the oil. Skipping it leaves dirty oil circulating."
    ],
    tools: ["Socket or wrench for drain plug", "Correct oil + filter", "Drain pan", "Funnel"],
    safety: "Hot oil burns. Let the engine cool a bit, and dispose of used oil at a recycling drop-off.",
    keywords: ["oil", "filter", "synthetic", "viscosity", "5w-30", "0w-20", "interval", "oil change", "turbo"],
    note: "Turbocharged engines (a lot of them in the sample pool) usually need synthetic oil. Always confirm in the manual.",
    sources: [S.castrol, S.kbbOil, S.carsOil, S.bumperOil, S.napaOil]
  },
  {
    id: "tire-care", title: "Tire Pressure, Tread & Rotation", cat: "Tires & Brakes", difficulty: 1,
    summary: "Check pressure monthly, check tread with a penny, and rotate on a schedule.",
    interval: "Pressure and tread: about monthly. Rotation: roughly every 5,000 to 8,000 miles, often with an oil change.",
    steps: [
      "Check pressure when tires are cold, using your own gauge. Gas station gauges are not always accurate. The correct number is on the door placard or in the manual, not on the tire sidewall.",
      "Do not forget the spare, and do not rely only on the TPMS warning light.",
      "Penny test: place a penny upside down in a groove. If you can see the top of Lincoln's head, the tread is worn out. Replacing a bit earlier (about 4/32 inch) improves stopping.",
      "Rotate tires on a schedule to even out wear."
    ],
    tools: ["Tire pressure gauge", "Penny (or tread depth gauge)"],
    safety: "Under-inflated tires are a leading cause of tire trouble. Fix a low TPMS warning promptly.",
    keywords: ["tire", "tires", "pressure", "psi", "tread", "penny", "rotation", "tpms"],
    sources: [S.nhtsaTires, S.nhtsaPdf, S.mdTires, S.autoUpkeep]
  },
  {
    id: "air-filter", title: "Engine Air Filter", cat: "Filters", difficulty: 1,
    summary: "One of the easiest swaps on any car. Often no tools, just a few clips.",
    interval: "Sources commonly cite about once a year or roughly 12,000 to 20,000 miles. Your manual is the final word, and dusty roads shorten it.",
    steps: [
      "Engine off and cool. Find the air filter box and open the clips (some use a Phillips screwdriver).",
      "Note how the old filter sits before lifting it out.",
      "A grey or discolored filter is due. A new one looks white or brightly colored.",
      "Wipe out the housing, drop in the new filter the same way, and close the clips."
    ],
    tools: ["Replacement filter", "Screwdriver (some cars)", "Damp cloth"],
    safety: "Make sure the housing is fully latched so unfiltered air cannot get in.",
    keywords: ["air filter", "filter", "intake", "airbox", "engine air"],
    sources: [S.ifixit, S.capOne, S.aaaDiy]
  },
  {
    id: "cabin-filter", title: "Cabin Air Filter", cat: "Filters", difficulty: 1,
    summary: "Cleans the air coming through your vents. Usually tucked behind the glove box.",
    interval: "Inspect yearly and replace about every 15,000 to 30,000 miles (check your manual).",
    steps: [
      "Look for the filter door behind the glove box (it may need to be unclipped). On some cars it is under the dash or in the engine bay.",
      "Slide the old filter out and note the airflow arrow.",
      "Slide the new one in the same direction and put everything back."
    ],
    tools: ["Replacement filter", "Small screwdriver (sometimes)"],
    safety: "Weak airflow or a musty smell from the vents is the usual sign it is overdue.",
    keywords: ["cabin", "cabin filter", "ac", "a/c", "vents", "pollen", "filter"],
    sources: [S.ifixit, S.capOne, S.gearJunkie]
  },
  {
    id: "battery-terminals", title: "Clean Battery Terminals", cat: "Electrical", difficulty: 2,
    summary: "Crusty buildup on the posts can cause weak starts and charging problems.",
    interval: "Whenever you spot white, blue, or green crust, and at oil changes.",
    steps: [
      "Engine off. Disconnect the cables (negative first) and wear gloves and eye protection.",
      "Scrub posts and clamps with a wire brush and a baking soda and water mix, then wipe dry.",
      "Coat the posts with a light anti-corrosion product and reconnect (positive first).",
      "Badly corroded cable ends may need replacing. A voltmeter can tell you if the battery itself is weak."
    ],
    tools: ["Wire brush", "Baking soda + water", "Wrench", "Gloves + eye protection", "Anti-corrosion spray or gel"],
    safety: "Battery acid is hazardous. Keep sparks away and work in a ventilated area.",
    keywords: ["battery", "terminal", "corrosion", "jump start", "voltage", "electrical", "alternator"],
    sources: [S.gearJunkie, S.aaaDiy]
  },
  {
    id: "brake-check", title: "Brake Pad Check", cat: "Tires & Brakes", difficulty: 2,
    summary: "Know what squealing and grinding mean, and how to peek at your pads.",
    interval: "Glance at them regularly and any time you hear a new noise.",
    steps: [
      "Listen: squealing usually means the built-in wear indicator is touching, which is an early warning.",
      "Grinding means the pad material is gone and metal is hitting the disc. Stop driving and get it fixed.",
      "Many cars let you see the pad through the wheel spokes. Roughly a quarter inch or more of pad should be visible.",
      "A soft or spongy pedal, pulling to one side, or a brake warning light means get it inspected right away."
    ],
    tools: ["Flashlight"],
    safety: "Brakes are a safety system. When in doubt, have a professional inspect them.",
    keywords: ["brake", "brakes", "pads", "rotor", "squeal", "grinding", "stopping"],
    sources: [S.aaaLights, S.yahooBrake, S.bumperTrip]
  },
  {
    id: "coolant-check", title: "Coolant Level & Overheating", cat: "Cooling", difficulty: 1,
    summary: "A quick look at the reservoir can head off an overheating engine.",
    interval: "Check periodically and before long trips.",
    steps: [
      "Only with the engine cold, look at the translucent reservoir and confirm the level sits between MIN and MAX.",
      "A sweet smell, steam, or puddles under the car suggests a leak.",
      "Rusty or murky coolant instead of a clear color means the system needs a flush.",
      "If the temperature gauge climbs, pull over safely and let the engine cool at least 15 to 30 minutes before checking anything."
    ],
    tools: ["Flashlight", "Correct coolant (see manual)"],
    safety: "Never open the radiator cap on a warm engine. The system is pressurized and can cause severe burns.",
    keywords: ["coolant", "antifreeze", "radiator", "overheating", "temperature", "water pump", "thermostat", "cooling"],
    sources: [S.bumperTrip, S.aaaSJ, S.aa1car]
  },
  {
    id: "belts-hoses", title: "Belts & Hoses Inspection", cat: "Cooling", difficulty: 1,
    summary: "A visual check with the engine cold that spots problems before they strand you.",
    interval: "Hoses: about monthly. Replace belts per your manual.",
    steps: [
      "Engine off and cold. Look for cracks, fraying, glazing on belts, and swollen or damp spots on hoses.",
      "Squeeze the radiator hoses. They should feel firm, not soft or spongy.",
      "Dried coolant residue near hose ends hints at a slow leak.",
      "Squealing belts can mean wear (it is also common on very cold days)."
    ],
    tools: ["Flashlight", "Gloves"],
    safety: "Never touch belts or hoses with the engine running or hot.",
    keywords: ["belt", "serpentine", "hose", "timing belt", "leak", "squeal"],
    sources: [S.aaaBelts, S.bumperTrip]
  },
  {
    id: "spark-plugs", title: "Spark Plugs", cat: "Engine", difficulty: 2,
    summary: "A classic enthusiast DIY. The right plug type and replacement timing depend on your engine.",
    interval: "Varies a lot by engine. Check your manual for the exact interval.",
    steps: [
      "Look up the exact plug type and gap for your engine in the manual or a parts-store lookup.",
      "Many modern engines use a coil on each plug instead of plug wires, so the layout varies.",
      "Work on a cool engine and keep parts organized."
    ],
    tools: ["Spark plug socket", "Torque wrench", "Correct plugs"],
    safety: "Use the specified torque. Overtightening can damage the cylinder head.",
    keywords: ["spark plug", "plugs", "ignition", "misfire", "coil", "tune up"],
    sources: [S.carGurusDiy, S.dsport]
  },
  {
    id: "warning-lights", title: "Warning Lights & Check Engine", cat: "Diagnostics", difficulty: 1,
    summary: "What to do when a light comes on, from a loose gas cap to something serious.",
    interval: "Act when it happens.",
    steps: [
      "A check engine light can mean anything from a loose gas cap to a failing catalytic converter. The light alone cannot tell you, so have the code read.",
      "Temperature or oil pressure warnings need immediate attention. Pull over safely.",
      "A tire pressure light means check and inflate to the recommended pressure.",
      "A brake warning light means low fluid or a braking system issue, so get it checked right away."
    ],
    tools: ["OBD-II code reader (or free reading at many parts stores)"],
    safety: "Flashing or red warning lights should not be driven on.",
    keywords: ["check engine", "warning light", "light", "code", "obd", "dashboard", "diagnostic"],
    sources: [S.carGurusProb, S.aaaLights, S.bumperTrip]
  }
];

const PARTS = [
  { id: "spark-plug", name: "Spark Plug", system: "Ignition", does: "Fires a spark that ignites the compressed air and fuel mixture in each cylinder.", watch: "Replace per your manual. The plug type is matched to your engine.", keywords: ["ignition", "misfire", "plugs"], sources: [S.dsport, S.motorist] },
  { id: "ignition-coil", name: "Ignition Coil", system: "Ignition", does: "Delivers the high-voltage current to the spark plug. Many engines have one coil per plug and no plug wires.", watch: "Newer coil-on-plug designs are easy to spot by the lack of long plug wires.", keywords: ["coil", "ignition", "distributor"], sources: [S.dsport] },
  { id: "fuel-injector", name: "Fuel Injector", system: "Intake & Fuel", does: "Sprays fuel into the engine at the right moment to mix with air.", watch: "Mounted on or near the cylinder head.", keywords: ["fuel", "injector", "intake"], sources: [S.motorist] },
  { id: "engine-block", name: "Engine Block", system: "Core", does: "The main casing (cylinder block) that houses the cylinders and the engine's main moving parts.", watch: "In the sample pool, the layout shows up as I3, I4, I6, V6, or V8.", keywords: ["block", "cylinder", "v6", "v8", "i4", "inline"], sources: [S.whoCanFix, S.motorist] },
  { id: "cylinder-head", name: "Cylinder Head", system: "Core", does: "The detachable top section of the engine that holds the valves, spark plugs, and often the injectors.", watch: "Sealed to the block by the head gasket.", keywords: ["head", "valves", "cylinder"], sources: [S.motorist] },
  { id: "head-gasket", name: "Head Gasket", system: "Core", does: "Seals the joint between the cylinder head and the engine block.", watch: "Overheating is hard on this seal. Keep an eye on coolant.", keywords: ["gasket", "head gasket", "seal", "overheating"], sources: [S.motorist] },
  { id: "piston", name: "Piston & Rings", system: "Rotating assembly", does: "The piston moves up and down in the cylinder. The rings seal the cylinder and scrape oil from the walls so it does not burn.", watch: "Oil use can rise as rings wear, so check your dipstick.", keywords: ["piston", "rings", "cylinder"], sources: [S.dsport, S.whoCanFix] },
  { id: "connecting-rod", name: "Connecting Rod", system: "Rotating assembly", does: "Links each piston to the crankshaft and can pivot at both ends.", watch: "Rarely a DIY item. Good oil changes protect its bearings.", keywords: ["rod", "bearings"], sources: [S.whoCanFix] },
  { id: "crankshaft", name: "Crankshaft", system: "Rotating assembly", does: "Turns the pistons' up-and-down motion into rotation that eventually drives the wheels.", watch: "Sits in the crankcase above the oil pan. Front and rear seals can leak oil over time.", keywords: ["crank", "crankshaft", "main bearings", "rear main seal"], sources: [S.whoCanFix, S.dsport] },
  { id: "camshaft", name: "Camshaft", system: "Valvetrain", does: "Opens and closes the valves at the right time, kept in sync with the crankshaft by the timing belt or chain.", watch: "Timing matters: if the belt or chain slips, the engine will not run properly.", keywords: ["cam", "camshaft", "valvetrain", "timing"], sources: [S.whoCanFix, S.motorist] },
  { id: "valves", name: "Intake & Exhaust Valves", system: "Valvetrain", does: "Gates that let the air-fuel mixture in and exhaust gases out.", watch: "Ticking or tapping noises are worth having checked.", keywords: ["valve", "intake", "exhaust", "tapping"], sources: [S.motorist] },
  { id: "timing-belt", name: "Timing Belt / Chain", system: "Valvetrain", does: "Connects the crankshaft and camshaft so valves and pistons stay in sync. Belts are reinforced rubber, chains are metal.", watch: "A worn belt or chain that breaks can lead to very expensive repairs. Replace per your manual.", keywords: ["timing", "belt", "chain"], sources: [S.motorist] },
  { id: "oil-pan", name: "Oil Pan", system: "Lubrication", does: "Holds the engine oil at the bottom of the engine, where the pump picks it up.", watch: "Leaks often come from the pan gasket or crankshaft seals.", keywords: ["oil", "pan", "sump", "drain plug", "leak"], sources: [S.dsport, S.whoCanFix] },
  { id: "oil-pump", name: "Oil Pump", system: "Lubrication", does: "Pushes oil from the pan, through the filter, and onto bearings and cylinder walls under pressure.", watch: "An oil pressure warning light needs immediate attention.", keywords: ["oil", "pump", "pressure", "lubrication"], sources: [S.dsport, S.motorist] },
  { id: "oil-filter", name: "Oil Filter", system: "Lubrication", does: "Traps dirt and tiny metal particles so they do not circulate with the oil.", watch: "Change it with every oil change.", keywords: ["oil", "filter"], sources: [S.dsport, S.carsOil] },
  { id: "radiator", name: "Radiator", system: "Cooling", does: "Releases engine heat into the air as coolant flows through it.", watch: "Debris can block it. Never open the cap hot.", keywords: ["radiator", "coolant", "cooling", "overheating"], sources: [S.bumperTrip, S.aaaSJ] },
  { id: "water-pump", name: "Water Pump", system: "Cooling", does: "Keeps coolant circulating through the engine and radiator.", watch: "If it fails, the engine overheats quickly.", keywords: ["water pump", "coolant", "pump", "overheating"], sources: [S.whoCanFix, S.aa1car] },
  { id: "thermostat", name: "Thermostat", system: "Cooling", does: "Controls coolant flow so the engine reaches and holds its proper temperature.", watch: "A thermostat stuck closed can cause overheating.", keywords: ["thermostat", "temperature", "coolant"], sources: [S.aa1car] },
  { id: "turbocharger", name: "Turbocharger", system: "Intake & Fuel", does: "Forces extra air into the engine so a smaller engine can make more power. Many engines in the sample pool are Turbo or Twin-Turbo.", watch: "Turbo engines usually specify synthetic oil, so follow the manual closely.", keywords: ["turbo", "twin-turbo", "boost", "forced induction", "supercharger"], verify: true, sources: [S.whoCanFix] }
];

const RESOURCES = [
  { group: "Find your owner's manual", items: [S.manualLoc] },
  { group: "Oil & fluids", items: [S.aaaOil, S.castrol, S.kbbOil, S.carsOil, S.bumperOil] },
  { group: "Tires & brakes", items: [S.nhtsaTires, S.nhtsaPdf, S.mdTires, S.aaaLights] },
  { group: "DIY basics", items: [S.ifixit, S.capOne, S.aaaDiy, S.gearJunkie, S.carGurusDiy] },
  { group: "Engine basics", items: [S.dsport, S.whoCanFix, S.motorist] },
  { group: "Cooling, belts & diagnostics", items: [S.aaaBelts, S.aaaSJ, S.aa1car, S.carGurusProb] }
];