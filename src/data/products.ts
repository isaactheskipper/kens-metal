export type GradeSpec = {
  label: string
  value: string
}

export type Grade = {
  name: string
  standard?: string
  summary: string
  applications?: string[]
  forms?: string[]
  specs?: GradeSpec[]
}

export type ProductCategory = {
  slug: string
  name: string
  shortName: string
  index: string
  image: string
  intro: string
  description: string[]
  grades: Grade[]
  applications: string[]
  forms?: string
  note?: string
}

export const products: ProductCategory[] = [
  {
    slug: 'stainless-steel',
    name: 'Stainless Steel',
    shortName: 'Stainless',
    index: '01',
    image: 'stainless',
    intro: 'Corrosion resistance, low maintenance and a familiar lustre.',
    description: [
      'Stainless steel is a steel alloy with increased corrosion resistance compared to carbon or alloy steel. Common alloying ingredients include chromium — usually at least 11% — nickel or molybdenum, with alloy content often in the 15–30% range.',
      'Kens Metal stocks five grades for food handling and processing, medical instruments, hardware, appliances, and structural or architectural work.',
    ],
    grades: [
      {
        name: 'Grade 304',
        standard: 'AISI 304',
        summary:
          'The most versatile and widely used austenitic stainless steel. An 18% chromium, 8% nickel alloy with good all-round corrosion and oxidation resistance, excellent low-temperature properties and a strong response to cold working.',
        applications: [
          'Food processing equipment',
          'Kitchen benches, sinks and troughs',
          'Architectural panelling and railings',
          'Chemical containers and heat exchangers',
        ],
        forms: ['Sheets', 'Rods', 'Angle', 'Round tubes', 'Square tubes', 'Pipes'],
        specs: [
          { label: 'Tensile strength', value: '515 MPa min.' },
          { label: 'Yield strength', value: '205 MPa min.' },
          { label: 'Elongation', value: '40% min.' },
          { label: 'Brinell hardness', value: '201 HB max.' },
        ],
      },
      {
        name: 'Grade 316',
        standard: 'AISI 316',
        summary:
          'The standard molybdenum-bearing grade and second in importance to 304. Molybdenum gives 316 better overall corrosion resistance, particularly against pitting and crevice corrosion in chloride environments.',
        applications: [
          'Marine and polluted environments',
          'Food and beverage processing',
          'Hot water systems',
          'Chemical and petrochemical plant',
        ],
        forms: ['Sheets', 'Round tubes', 'Square tubes'],
        specs: [
          { label: 'Tensile strength', value: '515 MPa min.' },
          { label: 'Yield strength', value: '205 MPa min.' },
          { label: 'Elongation', value: '40% min.' },
          { label: 'Brinell hardness', value: '217 HB max.' },
        ],
      },
      {
        name: 'Grade 309 / 309S',
        standard: 'AISI 309 / 309S',
        summary:
          'A highly alloyed austenitic stainless steel for elevated-temperature service. High chromium and nickel content provide oxidation resistance, high-temperature strength and creep resistance.',
        applications: [
          'Oven linings',
          'Boiler baffles',
          'Fire box sheets',
          'Furnace components',
        ],
        forms: ['Sheets'],
        specs: [
          { label: 'Tensile strength', value: '620 MPa' },
          { label: 'Yield strength', value: '310 MPa' },
          { label: 'Elongation', value: '45%' },
          { label: 'Brinell hardness', value: '147 HB' },
        ],
      },
      {
        name: 'Grade 205 / 201A',
        standard: '1% nickel',
        summary:
          'An extremely high-strength grade with advantages over 304 in certain structural applications. Copper reduces the work-hardening rate and improves drawability; nitrogen improves resistance to pitting corrosion.',
        applications: [
          'Utensils and tableware',
          'Steel furniture and fittings',
          'Decorative pipes and tubes',
          'Architectural panels and handrails',
        ],
        forms: ['Sheets', 'Round tubes', 'Square tubes'],
        specs: [
          { label: 'Tensile strength', value: '650 MPa min.' },
          { label: 'Yield strength', value: '325 MPa min.' },
          { label: 'Elongation', value: '40% min.' },
          { label: 'Rockwell hardness', value: '100 HRB max.' },
        ],
      },
      {
        name: 'Grade 430',
        standard: 'AISI 430',
        summary:
          'A non-hardenable ferritic stainless steel containing straight chromium. Known for good corrosion resistance and formability, with practical mechanical properties. Magnetic in all conditions.',
        applications: ['General fabrication', 'Appliances', 'Interior trim'],
        forms: ['Sheets'],
        specs: [
          { label: 'Tensile strength', value: '483 MPa min.' },
          { label: 'Yield strength', value: '310 MPa min.' },
          { label: 'Elongation', value: '22% min.' },
          { label: 'Brinell hardness', value: '183 HB max.' },
        ],
      },
    ],
    applications: [
      'Food & beverage processing',
      'Medical instruments',
      'Architectural metalwork',
      'Appliances & hardware',
      'Chemical & process plant',
      'Heat exchangers',
    ],
    forms: 'Sheets, rods, angle, round and square tubes, and pipes. Availability varies by grade.',
    note: 'Grade 205 is not recommended for external use in coastal or salty environments, or for handling highly corrosive industrial chemicals.',
  },
  {
    slug: 'engineering-steels',
    name: 'Engineering Steels',
    shortName: 'Engineering steels',
    index: '02',
    image: 'engineering',
    intro: 'Medium and high-tensile alloy steels for parts under load.',
    description: [
      'Alloy steels are made by combining carbon steel with one or more alloying elements — manganese, silicon, nickel, titanium, copper, chromium and aluminium. These additions produce properties not found in regular carbon steel.',
      'Depending on the grade and combination, the result can be increased hardness, corrosion resistance or strength, improved formability, or a change in weldability. Kens Metal stocks EN8, EN9, EN19 and EN24.',
    ],
    grades: [
      {
        name: 'EN8',
        standard: 'AISI 1045 · DIN CK45',
        summary:
          'A medium-tensile unalloyed medium carbon steel supplied black hot rolled or normalised. Good weldability, machinability, strength and impact properties. Can be heat treated for surface hardness and moderate wear resistance.',
        applications: ['Motor and dynamo shafts', 'Crankshafts and connecting rods', 'Axles and brackets', 'Railway couplings'],
      
      specs: [
        { label: "Carbon", value: "0.36 - 0.44 %" },
        { label: "Silicon", value: "0.10 - 0.40 %" },
        { label: "Manganese", value: "0.60 - 1.00 %" },
        { label: "Sulphur", value: "0.05 % max" },
        { label: "Phosphorus", value: "0.05 % max" },
      ],},
      {
        name: 'EN9',
        standard: 'AISI 1055 · DIN CK55',
        summary:
          'A higher-carbon steel that can be flame or induction hardened for high surface hardness and excellent wear resistance. Suited to components where abrasion resistance matters more than toughness.',
        applications: ['Sprockets and small gears', 'Keys and cams', 'Machine tools', 'Grinding balls and ball race rings'],
      
      specs: [
        { label: "Carbon", value: "0.50 - 0.60 %" },
        { label: "Silicon", value: "0.10 - 0.40 %" },
        { label: "Manganese", value: "0.50 - 0.90 %" },
        { label: "Sulphur", value: "0.05 % max" },
        { label: "Phosphorus", value: "0.05 % max" },
      ],},
      {
        name: 'EN19',
        standard: 'AISI 4140 · DIN 42CrMo4',
        summary:
          'A high-quality alloy steel combining tensile strength with good ductility and shock resistance. The grade lends itself to applications where strength is the primary consideration.',
        applications: ['Engine gearboxes', 'High-tensile bolts and studs', 'Propeller shaft joints', 'Oil & gas components'],
      
      specs: [
        { label: "Carbon", value: "0.36 - 0.44 %" },
        { label: "Silicon", value: "0.10 - 0.35 %" },
        { label: "Manganese", value: "0.70 - 1.00 %" },
        { label: "Chromium", value: "0.90 - 1.20 %" },
        { label: "Molybdenum", value: "0.25 - 0.35 %" },
        { label: "Sulphur", value: "0.035 % max" },
        { label: "Phosphorus", value: "0.040 % max" },
      ],},
      {
        name: 'EN24',
        standard: 'AISI 4340 · DIN 35CrNiMo6',
        summary:
          'A high-tensile alloy steel usually supplied machinable in the “T” condition. Combines tensile strength, shock resistance, good ductility and wear resistance.',
        applications: ['Differential shafts', 'Connecting rods and push rods', 'Axles and pinion sleeves', 'Power transmission gears'],
      
      specs: [
        { label: "Carbon", value: "0.36 - 0.44 %" },
        { label: "Silicon", value: "0.10 - 0.35 %" },
        { label: "Manganese", value: "0.45 - 0.70 %" },
        { label: "Nickel", value: "1.30 - 1.70 %" },
        { label: "Chromium", value: "1.00 - 1.40 %" },
        { label: "Molybdenum", value: "0.20 - 0.35 %" },
        { label: "Sulphur", value: "0.035 % max" },
        { label: "Phosphorus", value: "0.040 % max" },
      ],},
    ],
    applications: [
      'Shafts & axles',
      'Gears & sprockets',
      'Bolts & studs',
      'Oil & gas components',
      'Machine components',
      'Automotive parts',
    ],
    note: 'Full chemical and mechanical properties are available in the engineering catalogue or from the sales desk.',
  },
  {
    slug: 'wear-plate',
    name: 'Wear Plate',
    shortName: 'Wear plate',
    index: '03',
    image: 'wear',
    intro: 'Hardened plate and chrome overlay for abrasion and impact.',
    description: [
      'Wear-resistant plate is produced from billet castings from an electric furnace, rolled on a four-high mill and heat treated. Pure manganese and careful austenitic treatment give the steel its special property of hardening under impact.',
      'The high-carbon abrasive-resistant alloy offers good resistance to sliding and impact abrasion. Chrome overlay plate adds a layer of chromium carbide alloy for severe abrasion with moderate impact.',
    ],
    grades: [
      {
        name: 'Wear Resistance Plates',
        standard: 'Roc 400 grade',
        summary:
          'A high-carbon abrasive-resistant alloy steel plate. Hardens under impacts and offers good resistance to sliding and impact abrasion, making it suitable for high-impact or high-abrasion applications.',
        applications: ['Dump truck bottoms and sides', 'Chute and dryer liners', 'Gravel crushers', 'Vibrating conveyors'],
      
      specs: [
        { label: "Carbon", value: "0.15 %" },
        { label: "Manganese", value: "1.30 %" },
        { label: "Silicon", value: "0.40 %" },
        { label: "Sulphur", value: "0.015 %" },
        { label: "Phosphorus", value: "0.030 %" },
        { label: "Nickel", value: "0.20 %" },
        { label: "Chromium", value: "0.30 %" },
        { label: "Molybdenum", value: "0.03 %" },
        { label: "Vanadium", value: "0.08 %" },
        { label: "Boron", value: "0.005 %" },
        { label: "Niobium", value: "0.05 %" },
      ],},
      {
        name: 'Overlay Plates',
        summary:
          'Mild steel plate overlaid by bulk welding with a chromium carbide alloy layer — very hard carbides in an iron matrix. Suited to high-stress severe abrasion with moderate impact and heat resistance. Can be cut, formed, rolled and welded.',
        applications: ['Dump truck bodies', 'Crusher liners', 'Tree and stone cutter blades', 'Chutes and hoppers'],
      
      specs: [
        { label: "Carbon", value: "3.5 %" },
        { label: "Manganese", value: "1.1 %" },
        { label: "Silicon", value: "0.8 %" },
        { label: "Chromium", value: "18.0 %" },
        { label: "Surface hardness", value: "HRC 54-57" },
      ],},
    ],
    applications: [
      'Mining & quarrying',
      'Crushers & conveyors',
      'Dump truck bodies',
      'Chutes & hoppers',
      'Cement & sugar plant',
      'Cutting blades',
    ],
    note: 'Wear plate is not suitable for hot forming. Heating above 200 °C reduces its mechanical properties.',
  },
  {
    slug: 'mild-steel',
    name: 'Mild Steel',
    shortName: 'Mild steel',
    index: '04',
    image: 'mild',
    intro: 'Weldable low-carbon steel, structural sections and seamless pipe.',
    description: [
      'Mild or low-carbon steel has excellent weldability, a good balance of toughness, strength and ductility, and improved machining characteristics in the hot-rolled condition.',
      'The range covers AISI 1018 for carburised parts, structural steel to ASTM A36 / S235JR, seamless pipe and fittings to ASTM A106 Grade B, and ST52 carbon steel hollow bar.',
    ],
    grades: [
      {
        name: 'AISI 1018',
        standard: 'Mild / low carbon steel',
        summary:
          'Excellent weldability and a uniform, harder case after carburising. Offers a good balance of toughness, strength and ductility, with improved machining characteristics and Brinell hardness in the hot-rolled condition.',
        applications: ['Nuts, bolts and chains', 'Hinges and machinery parts', 'Pipes and general fabrication', 'Carburised components'],
      
      specs: [
        { label: "Carbon", value: "0.16 - 0.24 %" },
        { label: "Silicon", value: "0.10 - 0.40 %" },
        { label: "Manganese", value: "0.50 - 0.90 %" },
        { label: "Sulphur", value: "0.05 % max" },
        { label: "Phosphorus", value: "0.05 % max" },
      ],},
      {
        name: 'Structural Steel',
        standard: 'ASTM A36 / S235JR',
        summary:
          'An adaptable structural product combining good welding properties with guaranteed strengths. Favoured where strength must be maximised while weight is minimised.',
        applications: ['Buildings and factories', 'Bridges and road barriers', 'Train tracks', 'Shopping malls and offices'],
      
      specs: [
        { label: "Listed grade", value: "S235 (ASTM A36/235SJR)" },
        { label: "Carbon", value: "0.22 % max" },
        { label: "Manganese", value: "1.60 % max" },
        { label: "Phosphorus", value: "0.05 % max" },
        { label: "Sulphur", value: "0.05 % max" },
        { label: "Silicon", value: "0.05 % max" },
      ],},
      {
        name: 'Seamless Steel Pipe',
        standard: 'ASTM A106 Grade B',
        summary:
          'Seamless pipe and fittings made from a solid round billet, heated and formed into a hollow tube. Available in Sch 20, Sch 40, Sch 80 and Sch 160.',
        applications: ['Oil and gas refineries', 'Power plants and boilers', 'Petrochemical plant', 'Water and drainage lines'],
      
      specs: [
        { label: "Carbon", value: "0.30 % max" },
        { label: "Manganese", value: "0.29 - 1.06 %" },
        { label: "Phosphorus", value: "0.05 %" },
        { label: "Sulphur", value: "0.06 % max" },
        { label: "Silicon", value: "0.10 % max" },
        { label: "Chromium", value: "0.40 %" },
        { label: "Molybdenum", value: "0.15 %" },
        { label: "Nickel", value: "0.40 %" },
      ],},
      {
        name: 'Hollow Bar',
        standard: 'ST52 carbon steel',
        summary:
          'Suitable for a wide variety of general engineering purposes wherever a circular component is being manufactured — from a plain bush to a complex precision part.',
        applications: ['Bushes and cylinders', 'Piston rods and rams', 'Shafts and couplings', 'Agricultural and mining equipment'],
      
      specs: [
        { label: "Carbon", value: "0.22 %" },
        { label: "Manganese", value: "1.60 %" },
        { label: "Sulphur", value: "0.05 %" },
        { label: "Phosphorus", value: "0.05 %" },
        { label: "Silicon", value: "0.55 %" },
      ],},
    ],
    applications: [
      'Structural frames',
      'General fabrication',
      'Pipes & fittings',
      'Machined components',
      'Agriculture',
      'Construction',
    ],
  },
  {
    slug: 'cast-iron',
    name: 'Cast Iron',
    shortName: 'Cast iron',
    index: '05',
    image: 'castiron',
    intro: 'Grey and ductile bars for damping, wear and machined components.',
    description: [
      'Grey cast iron is a pearlitic iron that combines strength and wear resistance with good machinability and an excellent surface finish. Its graphite structure gives excellent noise and vibration damping and thermal conductivity.',
      'Ductile cast iron has an increased pearlitic-ferritic structure, resulting in higher wear resistance and strength with improved heat-treatment response. Both are stocked as round bars.',
    ],
    grades: [
      {
        name: 'Grey Cast Iron Bars',
        standard: 'FC 300',
        summary:
          'A pearlitic grey iron with a good combination of strength and wear resistance, good machinability and excellent surface finish. Excellent noise and vibration damping and thermal conductivity. Not recommended for hardening or heat treatment.',
        applications: ['Gears, pulleys and cams', 'Plungers and inking rollers', 'Machine bases and frames', 'Maintenance items'],
        forms: ['Round bars'],
      
      specs: [
        { label: "Total carbon", value: "3.35 %" },
        { label: "Silicon", value: "2.50 %" },
        { label: "Sulphur", value: "0.01 %" },
        { label: "Phosphorus", value: "0.70 %" },
        { label: "Manganese", value: "0.55 %" },
        { label: "Balance", value: "Iron" },
      ],},
      {
        name: 'Ductile Cast Iron Bars',
        standard: 'FE 55006',
        summary:
          'Higher wear resistance and strength than FC 300, with improved heat-treatment response. Can be oil quenched and hardened to a minimum of 50 Rc on the outer skin, and responds well to conventional surface hardening.',
        applications: ['Gear blanks and pulleys', 'Bushes and spacers', 'Pistons and glands', 'Valve bodies and manifold blocks'],
        forms: ['Round bars'],
      
      specs: [
        { label: "Carbon", value: "3.40 - 3.85 %" },
        { label: "Silicon", value: "2.30 - 3.10 %" },
        { label: "Manganese", value: "0.10 - 0.30 %" },
        { label: "Sulphur", value: "0.02 % max" },
        { label: "Phosphorus", value: "0.10 % max" },
      ],},
    ],
    applications: [
      'Gears & pulleys',
      'Bushes & bearings',
      'Valve bodies',
      'Machine frames',
      'Pumps & compressors',
      'Damping applications',
    ],
    forms: 'Round bars.',
  },
  {
    slug: 'tool-steel',
    name: 'Tool Steel',
    shortName: 'Tool steel',
    index: '06',
    image: 'tool',
    intro: 'D2, P20 and H13 for dies, moulds and hot work.',
    description: [
      'Tool steel is a term used for high-hardness, abrasion-resistant steels. Specific applications include dies for stamping or extrusion, cutting, mouldmaking, and impact applications such as hammers.',
      'Kens Metal stocks cold work D2, plastic mould P20 and hot work H13 in round, flat and square bar.',
    ],
    grades: [
      {
        name: 'Cold Work Tool Steel',
        standard: 'D2 · AISI D2',
        summary:
          'An air-hardening, high-carbon, high-chromium tool steel with high wear and abrasion resistance. Heat treatable to 55–62 HRC and machinable in the annealed condition. Shows little distortion on correct hardening.',
        applications: ['Fine blanking and press tools', 'Punches, dies and shear blades', 'Granulating and slitting knives', 'Cold extrusion and deep drawing tools'],
      
      specs: [
        { label: "Carbon", value: "1.40 - 1.60 %" },
        { label: "Manganese", value: "0.60 %" },
        { label: "Silicon", value: "0.60 %" },
        { label: "Cobalt", value: "1.00 %" },
        { label: "Chromium", value: "11.00 - 13.00 %" },
        { label: "Molybdenum", value: "0.70 - 1.20 %" },
        { label: "Vanadium", value: "0.90 - 1.10 %" },
        { label: "Phosphorus", value: "0.03 %" },
        { label: "Nickel", value: "0.30 %" },
        { label: "Copper", value: "0.25 %" },
        { label: "Sulphur", value: "0.03 %" },
      ],},
      {
        name: 'Plastic Mould Tool Steel',
        standard: 'P20 · DIN 1.2311',
        summary:
          'A pre-hardened mould steel supplied at 280–325 BHN, requiring no further heat treatment. Machines into complex, large dies and takes a good polish. May be nitrided to increase surface hardness.',
        applications: ['Pressing tools', 'Injection moulding tools', 'Large moulds and dies', 'Hard chrome plated tooling'],
      
      specs: [
        { label: "Carbon", value: "0.30 - 0.40 %" },
        { label: "Manganese", value: "0.70 - 1.50 %" },
        { label: "Silicon", value: "0.20 - 0.80 %" },
        { label: "Chromium", value: "1.40 - 2.00 %" },
        { label: "Molybdenum", value: "0.20 - 0.45 %" },
        { label: "Copper", value: "0.25 %" },
        { label: "Phosphorus", value: "0.03 %" },
        { label: "Sulphur", value: "0.03 %" },
      ],},
      {
        name: 'Hot Work Tool Steel',
        standard: 'H13 · AISI H13',
        summary:
          'A chromium hot-work steel with an excellent combination of high toughness and fatigue resistance. Good strength, wear resistance and thermal shock resistance, with tolerance for a degree of water cooling in service.',
        applications: ['Hot forging and pressing dies', 'Extrusion dies, mandrels and punches', 'Hot shear blades', 'Stamping dies and plastic moulds'],
      
      specs: [
        { label: "Chromium", value: "4.75 - 5.50 %" },
        { label: "Molybdenum", value: "1.10 - 1.75 %" },
        { label: "Silicon", value: "0.80 - 1.20 %" },
        { label: "Vanadium", value: "0.80 - 1.20 %" },
        { label: "Carbon", value: "0.32 - 0.45 %" },
        { label: "Nickel", value: "0.03 %" },
        { label: "Copper", value: "0.25 %" },
        { label: "Manganese", value: "0.20 - 0.50 %" },
        { label: "Phosphorus", value: "0.03 %" },
        { label: "Sulphur", value: "0.03 %" },
      ],},
    ],
    applications: [
      'Press tools & dies',
      'Injection moulds',
      'Cutting blades',
      'Hot work tooling',
      'Cold forming',
      'Impact tooling',
    ],
    forms: 'Round bar, flat bar and square bar.',
  },
  {
    slug: 'aluminium',
    name: 'Aluminium',
    shortName: 'Aluminium',
    index: '07',
    image: 'aluminium',
    intro: 'Lightweight 6063, 1050 and 7075 stock.',
    description: [
      'Aluminium is a lightweight, strong and flexible metal. Its properties include durability, impermeability, high thermal and electrical conductivity, corrosion resistance and 100% recyclability.',
      'Kens Metal stocks 6063 for architectural extrusions, 1050 for general sheet metal work, and 7075 for high-strength applications.',
    ],
    grades: [
      {
        name: 'Aluminium 6063',
        standard: 'AA 6063 · T6',
        summary:
          'A low-to-medium strength alloy that can create complex shapes and sections. Good corrosion resistance, high surface finish and easy anodising. Commonly called the architectural alloy and normally used in intricate extrusions.',
        applications: ['Window frames, doors and roofs', 'Hand railing and furniture', 'Sign frames and shop fittings', 'Irrigation tubing'],
        forms: ['Round rods', 'Flats', 'Angles'],
      
      specs: [
        { label: "Manganese", value: "0.00 - 0.10 %" },
        { label: "Iron", value: "0.00 - 0.35 %" },
        { label: "Magnesium", value: "0.45 - 0.90 %" },
        { label: "Silicon", value: "0.20 - 0.60 %" },
        { label: "Zinc", value: "0.00 - 0.10 %" },
        { label: "Copper", value: "0.00 - 0.10 %" },
        { label: "Aluminium", value: "Balance" },
      ],},
      {
        name: 'Aluminium 1050',
        standard: 'AA 1050',
        summary:
          'A popular grade for general sheet metal work where moderate strength is required. Excellent corrosion resistance, high ductility and a highly reflective finish. Can be strengthened by cold working, not heat treatment.',
        applications: ['Chemical process equipment', 'Food industry containers', 'Architectural flashings', 'Lamp reflectors and cable sheathing'],
        forms: ['Sheet'],
      
      specs: [
        { label: "Copper", value: "0 - 0.05 %" },
        { label: "Magnesium", value: "0 - 0.05 %" },
        { label: "Silicon", value: "0 - 0.25 %" },
        { label: "Iron", value: "0 - 0.40 %" },
        { label: "Manganese", value: "0 - 0.05 %" },
        { label: "Zinc", value: "0 - 0.07 %" },
        { label: "Titanium", value: "0 - 0.05 %" },
        { label: "Aluminium", value: "Balance" },
      ],},
      {
        name: 'Aluminium 7075',
        standard: 'AA 7075',
        summary:
          'A zinc-alloyed aluminium with strength comparable to many steels, good fatigue strength and average machinability. High hardness and strength, but poor weldability and corrosion resistance.',
        applications: ['Aircraft and aerospace', 'Rock climbing equipment', 'Bicycle components', 'Hang glider airframes'],
        forms: ['Flats', 'Round rods'],
      
      specs: [
        { label: "Silicon", value: "0.40 % max" },
        { label: "Iron", value: "0.50 % max" },
        { label: "Copper", value: "1.2 - 2.0 %" },
        { label: "Manganese", value: "0.30 % max" },
        { label: "Magnesium", value: "2.1 - 2.9 %" },
        { label: "Chromium", value: "0.18 - 0.28 %" },
        { label: "Zinc", value: "5.1 - 6.1 %" },
        { label: "Titanium", value: "0.15 % max" },
        { label: "Others", value: "0.15 % max" },
        { label: "Aluminium", value: "Remainder" },
      ],},
    ],
    applications: [
      'Architectural profiles',
      'Transport & aerospace',
      'Electrical conductors',
      'Food equipment',
      'Shop fitting',
      'General fabrication',
    ],
    forms: 'Round rods, flats, angles and sheet. Availability varies by grade.',
  },
  {
    slug: 'nylon',
    name: 'Nylon & Engineering Plastics',
    shortName: 'Nylon',
    index: '08',
    image: 'nylon',
    intro: 'PA6, POM C and PTFE for wear, seals and insulation.',
    description: [
      'Engineering plastics offer a wide array of benefits and can effectively replace metals or ceramics in many cases. They often provide the only alternative for unusual technical applications.',
      'Kens Metal stocks PA6 nylon, POM C copolymer and PTFE in rod and sheet form.',
    ],
    grades: [
      {
        name: 'PA6 Nylon',
        standard: 'Polyamide 6',
        summary:
          'The most widely used engineering plastic. Very tough even at low temperatures, with high surface hardness, mechanical shock resistance, abrasion resistance, good insulation and good chemical properties.',
        applications: ['Shaft sleeves and bearing bushes', 'Worm gears and rollers', 'Piston and seal rings', 'Slide blocks and pulleys'],
        forms: ['Rods', 'Sheets'],
      },
      {
        name: 'POM C',
        standard: 'Acetal copolymer',
        summary:
          'A copolymer grade combining strength, stiffness and wear resistance. Absorbs very little moisture, machines easily and is porosity-free, making it suitable for food contact and medical applications. Service range −50 °C to +110 °C.',
        applications: ['Precision gears and springs', 'Bearings and bushes', 'Conveyor chain and cam parts', 'Impellers and pump cases'],
        forms: ['Rods', 'Sheets'],
      },
      {
        name: 'PTFE',
        standard: 'Glass-fibre filled',
        summary:
          'A PTFE substrate modified with glass fibre. Extreme temperature range (−200 °C to 260 °C), broad chemical resistance, weather resistance, high insulation and low friction. Self-lubricating and non-stick.',
        applications: ['Corrosion-resistant seals and gaskets', 'Valve seats and sliders', 'Chemical plant linings', 'High-frequency cable insulation'],
        forms: ['Rods', 'Sheets'],
      },
    ],
    applications: [
      'Wear parts',
      'Bushes & bearings',
      'Seals & gaskets',
      'Electrical insulation',
      'Food contact parts',
      'Chemical plant',
    ],
    forms: 'Rods and sheets.',
  },
  {
    slug: 'copper-base-alloys',
    name: 'Copper Base Alloys',
    shortName: 'Copper alloys',
    index: '09',
    image: 'copper',
    intro: 'Copper, brass and bronze in rods, bars and tube.',
    description: [
      'Copper alloys are metal alloys with copper as their principal component. They have high resistance to corrosion. The best-known traditional types are bronze, where tin is a significant addition, and brass, which uses zinc instead.',
      'Kens Metal stocks pure copper, LG2 bronze, aluminium bronze AB2, phosphor bronze PB1 and brass.',
    ],
    grades: [
      {
        name: 'Copper',
        standard: '99.99% Cu',
        summary:
          'Excellent electrical and thermal conductivity, good strength, formability and corrosion resistance. Soft and malleable, with a freshly exposed pink or peach surface. Readily soldered, brazed and welded.',
        applications: ['Electrical wiring and busbars', 'Earth rods and electrodes', 'Bushes and connectors', 'Thermal conductors'],
        forms: ['Rods', 'Sheets', 'Plates', 'Tubes', 'Busbars / flats'],
      
      specs: [
        { label: "Copper", value: "99.99 %" },
      ],},
      {
        name: 'Bronze LG2',
        standard: 'Tin bronze',
        summary:
          'A general-purpose bronze with a dull-gold colour, harder than copper. Corrosion resistant to seawater and steam at temperatures up to 270 °C, with low metal-on-metal friction.',
        applications: ['Bushings and bearings', 'Marine hardware', 'Sculptures and medals', 'Musical instruments'],
        forms: ['Rods', 'Hollow bars'],
      
      specs: [
        { label: "Tin", value: "4 - 6 %" },
        { label: "Zinc", value: "4 - 6 %" },
        { label: "Lead", value: "4 - 6 %" },
        { label: "Copper", value: "Balance" },
      ],},
      {
        name: 'Aluminium Bronze AB2',
        standard: 'AB2',
        summary:
          'A bronze with aluminium as the main alloying addition. Increased strength combined with excellent resistance to corrosion and wear. Suitable for demanding industrial and marine service.',
        applications: ['Plastic mould tools', 'Propellers and heavy-duty pumps', 'Petrochemical engineering', 'Non-sparking tools'],
        forms: ['Rods', 'Hollow bars'],
      
      specs: [
        { label: "Aluminium", value: "8.5 - 10.5 %" },
        { label: "Iron", value: "3.5 - 5.5 %" },
        { label: "Nickel", value: "4.5 - 6.5 %" },
        { label: "Copper", value: "Balance" },
      ],},
      {
        name: 'Phosphor Bronze PB1',
        standard: 'PB1',
        summary:
          'A tin bronze with phosphorus. Notable for toughness, strength, low coefficient of friction, high fatigue resistance and fine grain. Phosphorus raises strength and wear resistance.',
        applications: ['Bushings and bearing material', 'Springs and washers', 'Bellows and electrical products', 'Corrosion-resistant equipment'],
        forms: ['Rods', 'Hollow bars'],
      
      specs: [
        { label: "Copper", value: "Balance" },
        { label: "Tin", value: "8 - 10 %" },
        { label: "Phosphorus", value: "0.5 % min" },
      ],},
      {
        name: 'Brass',
        standard: 'CuZn',
        summary:
          'Copper alloyed with zinc. Increased zinc improves strength and ductility, with colour ranging from red to yellow. Highly workable, durable and resistant to corrosion.',
        applications: ['Nuts, washers and bolts', 'Musical instruments', 'Decorative architectural work', 'Fittings and fasteners'],
        forms: ['Rods', 'Round tubes', 'Sheets', 'Plates', 'Flats', 'T sections'],
      
      specs: [
        { label: "Copper", value: "58 - 62 %" },
        { label: "Lead", value: "1 - 3 %" },
        { label: "Zinc", value: "37 - 42 %" },
      ],},
    ],
    applications: [
      'Electrical conductors',
      'Bushes & bearings',
      'Marine hardware',
      'Architectural brasswork',
      'Pumps & valves',
      'Decorative metalwork',
    ],
    forms: 'Rods, hollow bars, sheets, plates, tubes, busbars, flats and T sections. Availability varies by grade.',
  },
]

export const getProduct = (slug: string) => products.find((product) => product.slug === slug)

export const gradeId = (name: string) =>
  name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')

export const allGrades = products.flatMap((product) =>
  product.grades.map((grade) => ({
    grade: grade.name,
    standard: grade.standard,
    category: product.name,
    slug: product.slug,
  })),
)

/** Search suggestions shown in the material toolbar and grade lookup. */
export const CATALOG_SUGGESTIONS = ['Stainless', 'EN24', 'Grade 316', 'Wear plate', 'H13', '6063'] as const
export const GRADE_SUGGESTIONS = ['304', '316', 'EN24', 'H13', '6063', 'PA6', 'LG2', 'ST52'] as const
