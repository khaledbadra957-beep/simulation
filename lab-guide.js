/* Lab Guide — one shared helper for every simulation on the site.
   Adds a "Guide" button that opens a panel with two sides:
   Students: the big idea, a "Try this" checklist (ticks are remembered on this device), words to know.
   Teachers: learning goals, a 15-minute lesson flow, common misconceptions, discussion questions.
   Also adds Present mode (bigger text, no intro paragraph) for the classroom screen.
   Content lives in GUIDES below, keyed by the page's file name. */
(function () {
  'use strict';
  var GUIDES = {
    'capacitors-lab.html': {
      big: 'Capacitance tells us the charge per volt. Divide charge by potential difference.',
      tryThis: ['Read the charge at 12 V.', 'Find the slope of the line.', 'Solve Example 6 for the sphere.', 'Double the voltage between the plates.', 'Try the ten challenge questions.'],
      words: [['Capacitance', 'Charge stored per volt'], ['Farad', 'One coulomb per volt'], ['Dielectric', 'An insulator between the plates']],
      goals: ['Calculate capacitance from charge and voltage.', 'Explain the slope of the graph.'],
      flow: [['2 min', 'Predict', 'What happens when voltage doubles?'], ['5 min', 'Explore', 'Change voltage without changing the plates.'], ['3 min', 'Calculate', 'Use the book graph and Example 6.'], ['5 min', 'Go further', 'Compare series and parallel connections.']],
      mis: [['More charge always means greater capacitance.', 'Voltage can increase with charge. Their ratio can stay constant.'], ['The slope gives charge.', 'The slope gives charge per volt.']],
      qs: ['What does the graph slope represent?', 'What is the capacitance in Example 6?', 'What happens when voltage doubles?']
    },
    'chemical-change-lab.html': {
      big: 'In a chemical change the atoms rearrange into new substances, but no atoms are created or destroyed, so mass is conserved.',
      tryThis: [
        'Spot the signs: run three experiments and decide physical or chemical before pressing Check.',
        'Find one experiment that shows a colour change and one that makes a gas.',
        'Mass is conserved: weigh vinegar + baking soda in an open flask, then in a closed flask. Explain the difference.',
        'Atoms rearrange: step through Bonds break → Atoms rearrange → Bonds form and count each atom before and after.',
        'Balance two equations without using the hint.'
      ],
      words: [['Chemical change', 'a new substance forms'], ['Physical change', 'the same substance, a different form or shape'], ['Reactant', 'a substance you start with'], ['Product', 'a substance that forms']],
      goals: ['Name the signs of a chemical change (colour, gas, precipitate, energy change).', 'Explain why mass seems to change in an open flask but not in a closed one.', 'Show with particle diagrams that atoms are only rearranged.', 'Balance simple equations by counting atoms.'],
      flow: [['3 min', 'Predict', 'Show the 9 experiments; students vote physical or chemical for each.'], ['5 min', 'Explore', 'Tab 1 in pairs; record the evidence for each decision.'], ['4 min', 'Explain', 'Tab 2: open vs closed flask. Where did the “missing” mass go?'], ['3 min', 'Apply', 'Tab 4: balance one equation together, one alone.']],
      mis: [['Dissolving or melting is a chemical change.', 'No new substance forms; the Spot-the-signs feedback says why.'], ['Gas has no mass, so mass is lost.', 'The closed flask keeps the gas and the balance does not change.'], ['Balancing means changing the small numbers.', 'Only coefficients change; formulas stay the same.']],
      qs: ['Is boiling water a chemical change? What evidence would you need?', 'Why does the open flask get lighter?', 'In a balanced equation, what stays the same on both sides?']
    },
    'chemical-equilibrium-lab.html': {
      big: 'At equilibrium the forward and reverse reactions still happen, at the same rate. A disturbance makes one side faster until the rates are equal again.',
      tryThis: [
        'Press Start again and wait. Switch the graph to Forward and reverse rates: when do the two lines meet?',
        'With “Predict before each change” on, add NO₂. Predict, then check the graph.',
        'Squeeze to ½ volume. Which side has fewer gas particles?',
        'Heat by 50 K, then cool by 50 K. Watch the colour and the value of Kc.',
        'Add a catalyst. Did the amounts change? Did anything get faster?',
        'Tab 2: make Q < K, then Q > K, and press “Let it reach equilibrium” each time.'
      ],
      words: [['Dynamic equilibrium', 'both reactions continue at equal rates'], ['Kc', 'the ratio of product to reactant concentrations at equilibrium'], ['Q', 'the same ratio at any moment'], ['Le Châtelier', 'a system shifts to reduce a disturbance']],
      goals: ['Describe equilibrium as dynamic, with equal forward and reverse rates.', 'Predict shifts for changes in concentration, pressure (volume) and temperature.', 'Explain why only temperature changes the value of K, and why a catalyst changes neither K nor the position.', 'Compare Q with K to predict the direction of a reaction and use an ICE table.'],
      flow: [['3 min', 'Predict', 'Show the brown flask. Ask: when the colour stops changing, has the reaction stopped?'], ['5 min', 'Explore', 'Tab 1 in pairs with prediction on: each pair tries 4 different disturbances.'], ['4 min', 'Explain', 'Rates graph on the board: forward and reverse lines meet. Link to Q and K.'], ['3 min', 'Apply', 'Tab 2: one H₂/I₂ ICE table together, then the Challenge tab.']],
      mis: [['At equilibrium the reaction stops.', 'Green and rose flashes keep happening; both rate lines stay above zero.'], ['At equilibrium the amounts are equal.', 'The concentration graph settles at different values.'], ['A catalyst shifts equilibrium to the products.', 'Adding the catalyst leaves the amounts unchanged; it only speeds up both reactions.']],
      qs: ['Why does adding NO₂ end with more NO₂ than before, but less than you added?', 'Why does K change with temperature but not with pressure?', 'What would happen if you could remove N₂O₄ as it formed?']
    },
    'enthalpy-lab.html': {
      big: 'Heat is energy transferred because of a temperature difference. q = m c ΔT, and ΔH tells you how much energy a reaction releases or absorbs.',
      tryThis: [
        'Lesson 1: heat two samples with the same burners. Which warms faster: the one with the higher or the lower specific heat?',
        'Lesson 2: drop a hot metal into the calorimeter and predict the final temperature before you look.',
        'Lesson 3: change the mass in a thermochemical equation and see how q changes.',
        'Lesson 4: build a target equation with Hess’s law and check the enthalpy diagram.',
        'Use enthalpies of formation to calculate ΔH°rxn for ethanol burning.'
      ],
      words: [['Specific heat c', 'energy to warm 1 g by 1 °C'], ['Calorimeter', 'an insulated cup that traps heat'], ['ΔH', 'enthalpy change of a reaction'], ['Exothermic', 'releases heat, ΔH < 0']],
      goals: ['Use q = m c ΔT and explain the meaning of specific heat.', 'Analyse calorimetry data: heat lost by the metal = heat gained by the water.', 'Use thermochemical equations, Hess’s law and enthalpies of formation to find ΔH.'],
      flow: [['3 min', 'Predict', 'Sand and water in the sun: which heats faster? Why?'], ['5 min', 'Explore', 'Lessons 1–2 in pairs, recording ΔT.'], ['4 min', 'Explain', 'Work one calorimetry problem with the step-by-step panel.'], ['3 min', 'Apply', 'Hess’s law target equation together.']],
      mis: [['Heat and temperature are the same thing.', 'Same heat input gives different ΔT for different c.'], ['ΔH depends on how fast the reaction happens.', 'Hess’s law: the path does not matter.'], ['The final temperature is the average of the two starting temperatures.', 'Only true when m·c is equal for both.']],
      qs: ['Why is water used to cool car engines?', 'If two steps add to the target, why do their ΔH values add too?', 'What sign does ΔH have when an ice pack gets cold?']
    },
    'entropy-lab.html': {
      big: 'Entropy measures how many ways particles and energy can be arranged. Spreading out (melting, boiling, dissolving, more gas moles) usually means ΔS > 0.',
      tryThis: [
        'Spreading out: remove the wall. Does the gas ever all go back to the left on its own?',
        'Try 4 particles, then 40. How does the chance of “all on the left” change?',
        'Changes & ΔG: predict the sign of ΔS for at least four changes. Find one where ΔS < 0.',
        'Move the temperature: when does a change with ΔH > 0 and ΔS > 0 become spontaneous?',
        'Spontaneous?: get a streak of 5 using ΔG = ΔH − TΔS.'
      ],
      words: [['Microstate', 'one exact arrangement of the particles'], ['Ω', 'number of microstates for what we observe'], ['Entropy S', 'S = k ln Ω: grows with the number of arrangements'], ['ΔS', 'change in entropy'], ['Spontaneous', 'happens without continuous outside help'], ['ΔG = ΔH − TΔS', 'decides spontaneity']],
      goals: ['Predict the sign of ΔS from changes of state, dissolving and moles of gas.', 'Use ΔG = ΔH − TΔS to decide when a change is spontaneous.'],
      flow: [['3 min', 'Predict', 'A messy room vs a tidy room: which has more arrangements?'], ['6 min', 'Explore', 'Students try every change and record the sign of ΔS.'], ['3 min', 'Explain', 'Sort the changes into ΔS > 0 and ΔS < 0 on the board.'], ['3 min', 'Apply', 'Temperature slider: find the temperature where ice melts.']],
      mis: [['Entropy is “disorder” you can see.', 'Count arrangements of particles and energy, not messiness.'], ['Spontaneous means fast.', 'Spontaneity says nothing about the rate.'], ['A reaction with ΔS < 0 can never happen.', 'It can if ΔH is negative enough and T is low enough: ΔG = ΔH − TΔS is still negative.']],
      qs: ['Why is it almost impossible for all the air in the room to gather in one corner?', 'Why does dissolving salt usually increase entropy?', 'Why does water freeze below 0 °C even though ΔS < 0?']
    },
    'equilibrium-table-lab.html': {
      big: 'One table solves every equilibrium problem: initial state, during (with x), final state. x_max comes from the limiting reactant, x_f from the data, then τ = x_f ÷ x_max tells you if the reaction is total (τ = 1) or limited (τ < 1, equilibrium), and K uses the final concentrations.',
      tryThis: [
        'Step by step: open H₂ + I₂ ⇌ 2HI and press Next step until the table is full.',
        'Drag x past x_f. Why does the reaction never get there?',
        'Compare the two esterification problems: how does an excess of acid change τ (the yield)?',
        'Open SO₂ + O₂: which reactant is limiting, and why is it not the one with the smaller amount?',
        'Calculator: type a problem from your book and compare with your own answer.',
        'You calculate: get three perfect tables in a row.'
      ],
      words: [['Progress x', 'how far the reaction has gone (mol)'], ['x_max', 'progress if the reaction were total'], ['Limiting reactant', 'the one that gives the smallest x_max'], ['x_f', 'the real final progress'], ['τ = x_f ÷ x_max', 'final degree of progress'], ['K', 'products over reactants at equilibrium']],
      goals: ['Build the table of progress (initial, during, final) for a balanced equation.', 'Find x_max and the limiting reactant.', 'Use data at the final state (amount, concentration, pH, τ or K) to find x_f.', 'Calculate τ and decide whether a reaction is total or limited.', 'Write K and calculate it from the final concentrations.'],
      flow: [['3 min', 'Predict', 'Does every reaction use up its limiting reactant? Vote before the lab.'], ['6 min', 'Explore', 'Step by step with two problems; students copy each row into their notebooks.'], ['3 min', 'Explain', 'Compare τ for the precipitation (τ = 1) and the esterification (τ ≈ 0.67).'], ['5 min', 'Apply', 'You calculate: pairs solve two random tables.']],
      mis: [['The reactant with the smaller amount is always limiting.', 'Divide each amount by its coefficient first (SO₂ in 2SO₂ + O₂).'], ['At equilibrium the amounts of reactants and products are equal.', 'They are constant, not equal: compare the final row.'], ['x_f is always x_max.', 'Only for a total reaction; at equilibrium x_f < x_max.'], ['Water always appears in K.', 'Leave out the solvent and solids; water made in esterification stays in.']],
      qs: ['Why can a limited reaction never reach x_max?', 'What does τ = 0.67 mean for the yield of an ester?', 'How could you increase τ for an esterification?']
    },
    'esterification-lab.html': {
      big: 'Acid + alcohol ⇌ ester + water is slow, limited and athermic. The class of the alcohol sets the yield; excess reagent or removing water raises it.',
      tryThis: [
        'Tab 1: build ethyl ethanoate. Which atoms make the water? (Look at the boxes.)',
        'Name three esters before revealing the name.',
        'Tab 2: run 1 mol + 1 mol with a primary alcohol at room temperature. Note the time and yield.',
        'Repeat with heat and H₂SO₄. What changed and what stayed the same?',
        'Repeat with 2 mol of acid, then with water removed. Compare the yields.',
        'Tab 3: solve Mr Khaled’s example without opening the solutions.'
      ],
      words: [['Ester', 'R–COO–R′, alkyl alkanoate'], ['Yield', 'n obtained ÷ n theoretical × 100'], ['ATSR', 'according to the stoichiometric ratio'], ['Limited', 'stops at equilibrium, not at completion']],
      goals: ['Write and name the ester from a given acid and alcohol.', 'Build the mole table (t₀, Δn, t_eq) and calculate the yield.', 'Explain the yields 67 %, 60 % and ≈5 % by alcohol class.', 'Separate kinetic factors (heat, catalyst) from factors that change the yield (excess, removing a product).'],
      flow: [['3 min', 'Predict', 'Show the banana smell ester. What two molecules made it?'], ['4 min', 'Explore', 'Tab 1 naming quiz in pairs.'], ['5 min', 'Explain', 'Tab 2: four runs on the board, fill the runs table together.'], ['3 min', 'Apply', 'Tab 3 exercise, steps 1–5.']],
      mis: [['Heating or a catalyst increases the yield.', 'The runs table shows the same yield, only a shorter time.'], ['The name starts with the acid.', 'Alkyl (alcohol) first, then alkanoate (acid).'], ['Theoretical yield uses the reagent in excess.', 'ATSR with the limiting reagent.']],
      qs: ['Why does removing water push the reaction to completion?', 'Why do tertiary alcohols give almost no ester?', 'How is saponification different from hydrolysis?']
    },
    'five-types-of-chemical-reactions.html': {
      big: 'Most reactions fit five patterns: synthesis, decomposition, combustion, single replacement and double replacement.',
      tryThis: [
        'Choose Synthesis. Place the atoms of the reactants, then press Verify Atoms & React.',
        'Do the same for Decomposition. How is it the reverse of synthesis?',
        'Combustion: what two products always form when a hydrocarbon burns completely?',
        'Single replacement: which element swaps places?',
        'Predict the type from the equation before you build it.'
      ],
      words: [['Synthesis', 'A + B → AB'], ['Decomposition', 'AB → A + B'], ['Single replacement', 'A + BC → AC + B'], ['Double replacement', 'AB + CD → AD + CB']],
      goals: ['Classify a reaction from its general pattern.', 'Predict the products of the five reaction types.', 'Count atoms to check conservation.'],
      flow: [['2 min', 'Predict', 'Show five equations; students guess the type of each.'], ['7 min', 'Explore', 'Build every reaction in pairs.'], ['3 min', 'Explain', 'Write the five general patterns on the board.'], ['3 min', 'Apply', 'Classify five new equations.']],
      mis: [['Every reaction with oxygen is combustion.', 'Combustion of a fuel gives CO₂ and H₂O.'], ['Single and double replacement are the same.', 'Count how many swaps happen.'], ['A synthesis always joins two elements.', 'Compounds can combine too, e.g. CaO + H₂O → Ca(OH)₂: still one product.'], ['Decomposition always gives elements.', 'It can give compounds, e.g. CaCO₃ → CaO + CO₂.']],
      qs: ['Why do metals only replace less reactive metals?', 'Is rusting synthesis or combustion?']
    },
    'galvanic-cell-lab.html': {
      big: 'In a galvanic cell the metal with the bigger tendency to lose electrons is oxidised at the anode; electrons flow through the wire to the cathode, and ions in the salt bridge keep the solutions neutral.',
      tryThis: [
        'Predict the anode for Zn and Cu, then tap the switch on the picture.',
        'Follow one yellow electron from the anode to the cathode. Which way does the current I go?',
        'Drag the salt bridge up out of the beakers. What happens to the current? Why?',
        'Watch the masses: which electrode gets lighter, which gets heavier?',
        'Swap Cu for Ag. Write the overall equation (why 2Ag⁺?).',
        'Tab 2: watch one atom leave the anode in 3D. Switch to Ball-and-stick.'
      ],
      words: [['Anode (−)', 'oxidation, loses electrons'], ['Cathode (+)', 'reduction, gains electrons'], ['Salt bridge', 'keeps neutrality and closes the circuit'], ['E°cell', 'E°cathode − E°anode']],
      goals: ['Identify the anode and cathode using the tendency to lose electrons (E°).', 'Describe electron flow, current direction and ion flow in the salt bridge.', 'Write half-equations, the overall equation and the symbolic representation.', 'Explain mass changes of the electrodes and colour changes of the solutions.'],
      flow: [['2 min', 'Predict', 'Zinc strip in blue CuSO₄: what will happen to the zinc and the colour?'], ['6 min', 'Explore', 'Tab 1 in pairs: predict, close the switch, remove the bridge, try a second pair of metals.'], ['4 min', 'Explain', 'Draw the cell on the board using the stage: e⁻, I, anions and cations in the bridge.'], ['3 min', 'Apply', 'Tab 3 axis: two new metals; Tab 4 protocol order.']],
      mis: [['Electrons travel through the salt bridge.', 'Only ions move in the bridge; electrons stay in the wire.'], ['The anode is positive.', 'In a galvanic cell the anode is the negative electrode.'], ['The bigger electrode is the cathode.', 'It is decided by E°, not size.']],
      qs: ['Why does the cell stop when the salt bridge is removed?', 'Why does the blue colour fade?', 'Which metal pair would give the largest voltage?']
    },
    'keplers-laws.html': {
      big: 'Planets move on ellipses with the Sun at one focus, sweep equal areas in equal times, and T² is proportional to a³.',
      tryThis: [
        'Warm-up: mark where Mars appears each week. Why does it seem to go backward?',
        'First law: change the eccentricity. Where is the Sun?',
        'Second law: compare the swept areas. Where is the planet fastest?',
        'Third law: find which column makes T² ÷ a³ the same for every planet.',
        'Jupiter’s moons: predict a moon’s period from its distance.'
      ],
      words: [['Ellipse', 'an oval with two foci'], ['Eccentricity', 'how stretched the ellipse is'], ['Periapsis / apoapsis', 'closest / furthest point'], ['Period T', 'time for one orbit']],
      goals: ['Describe an elliptical orbit and the position of the Sun.', 'Explain why a planet moves faster near periapsis.', 'Use T² ∝ a³ to compare orbits.'],
      flow: [['3 min', 'Predict', 'Retrograde Mars puzzle.'], ['5 min', 'Explore', 'First and second law tabs.'], ['4 min', 'Explain', 'Equal areas → speed changes.'], ['3 min', 'Apply', 'Third law with Jupiter’s moons.']],
      mis: [['Orbits are circles.', 'Eccentricity slider shows real ellipses.'], ['Seasons come from distance to the Sun.', 'Earth’s orbit is almost circular.'], ['A planet moves at the same speed all the way round.', 'It is fastest near the Sun (perihelion): equal areas in equal times.'], ['The Sun is at the centre of the orbit.', 'The Sun is at one focus; the centre of the ellipse is empty.']],
      qs: ['Why does a comet speed up near the Sun?', 'A planet twice as far: how much longer is its year?']
    },
    'kinetics-lab.html': {
      big: 'We follow a reaction in time by measuring n(I₂). The rate (slope of the tangent) decreases because the reagents are used up; temperature, concentration and a catalyst make it faster.',
      tryThis: [
        'Before mixing, decide which reagent is limiting using n/coefficient.',
        'Mix and start. Watch the beaker colour and the table fill in.',
        'Tick Show t½: is t½ half of the total time?',
        'Draw a tangent at 2 min and at 12 min. Which slope is bigger? Why?',
        'Keep the curve, then repeat at 40 °C. Compare the two curves.',
        'Tab 2: do Mr Khaled’s example, then press New numbers.'
      ],
      words: [['Limiting reagent', 'smallest n ÷ coefficient'], ['t½', 'time to form half of the maximum product'], ['Instantaneous rate', 'slope of the tangent'], ['Kinetic factors', 'temperature, concentration, catalyst']],
      goals: ['Find the limiting reagent and the maximum amount of product (ATSR).', 'Read t½ from a curve and decide whether a reaction is finished.', 'Find rates from tangents and relate them using the coefficients.', 'Explain the effect of kinetic factors.'],
      flow: [['2 min', 'Predict', 'Which reagent runs out first? Vote.'], ['5 min', 'Explore', 'Tab 1: run, show t½, draw two tangents.'], ['4 min', 'Explain', 'Compare a 20 °C and a 40 °C curve with Keep this curve.'], ['4 min', 'Apply', 'Tab 2 exercise, steps 1–4.']],
      mis: [['t½ is half of the time the experiment lasted.', 'It is defined by half of n(I₂)max.'], ['The rate stays constant.', 'Tangent slopes fall over time.'], ['The reaction ends when the table ends.', 'Compare with n(I₂)max (step 2).']],
      qs: ['Why does the curve flatten?', 'How would doubling V(H₂O₂) change n(I₂)max?', 'Why is the sample put in ice water?']
    },
    'solutions-lab.html': {
      big: "A solution is a mixture with the solute spread as single particles. How much dissolves depends on the solute, the solvent and the temperature. Dissolved particles also change the freezing and boiling points: only their number matters, not what they are.",
      tryThis: ["Add KCl at 20 °C until crystals stay. How many grams dissolved? Check the curve.", "Heat the saturated KCl. What happens to the crystals?", "Make a hot saturated KNO₃ solution, take out the crystals, cool it slowly, then drop in a seed crystal.", "Which solid dissolves less when heated?", "Freezing & boiling: compare 1 m sugar, 1 m NaCl and 1 m CaCl₂. Why are they different?", "Mixtures: turn on the torch. In which beakers can you see the beam?", "Wait a minute: which mixture settles? Which one can a filter separate?"],
      words: [["Solubility", "the most solute that dissolves in a given amount of solvent at a given temperature"], ["Saturated", "holds the most solute it can; extra solid stays undissolved"], ["Supersaturated", "holds more than the solubility; a seed crystal makes the extra come out"], ["Molarity (M)", "mol of solute ÷ L of solution"], ["Molality (m)", "mol of solute ÷ kg of solvent"], ["Colligative property", "depends on the number of solute particles, not their kind"], ["Henry’s law", "S₁/P₁ = S₂/P₂ for a gas"], ["Tyndall effect", "a beam of light is scattered by colloid particles"]],
      goals: ["Read solubility curves and decide if a solution is unsaturated, saturated or supersaturated.", "Calculate percent by mass, molarity, molality and dilutions.", "Use Henry’s law for gases.", "Calculate freezing point depression and boiling point elevation, including the number of ions.", "Tell solutions, colloids and suspensions apart."],
      flow: [["2 min", "Predict", "Does more sugar dissolve in hot tea or in cold tea? Does more CO₂ stay in a warm or a cold soda?"], ["6 min", "Explore", "Solubility: find the saturation point of two salts at 20 °C and 60 °C."], ["5 min", "Explain", "Freezing & boiling: why does CaCl₂ melt ice better than NaCl?"], ["4 min", "Apply", "Mixtures, then the Exercise tab."]],
      mis: [["Stirring makes more solute dissolve.", "Stirring makes it dissolve faster; the solubility stays the same."], ["All solids dissolve better when hot.", "Ca(OH)₂ dissolves less when heated, and gases always dissolve less."], ["NaCl and sugar lower the freezing point the same at the same molality.", "NaCl gives two particles (Na⁺ and Cl⁻), so twice the effect."], ["Milk is a solution.", "Milk is a colloid: it scatters a light beam."]],
      qs: ["Why does a seed crystal make a supersaturated solution crystallise?", "Why does 1 m CaCl₂ lower the freezing point three times as much as 1 m sugar?", "Why do fish struggle in warm water?"]
    },
    'acids-bases-ph-lab.html': {
      big: "Acids raise [H⁺] and bases raise [OH⁻] in water, and their product is always Kw = 1.0 × 10⁻¹⁴ at 25 °C. pH = −log[H⁺]. Strong acids and bases ionise completely; weak ones only a little, so at the same concentration they have a higher pH (acid) and conduct less.",
      tryThis: ["Inside the beaker: zoom in on 0.10 M HCl, then on 0.10 M acetic acid. Count the H₃O⁺ ions.", "Pick phenolphthalein, then change from acid to base. At what pH does it turn pink?", "Make 0.10 M HCl, then dilute it ten times. How much does the pH change?", "Compare 0.10 M HCl and 0.10 M acetic acid. Which has the lower pH? Why?", "Read [H⁺] × [OH⁻] for three different solutions. What do you notice?", "Strong or weak: which bulb is brighter? What does the particle picture show?", "Add 5 drops of 1.0 M HCl to water, then to the acetic acid buffer. Compare the pH change.", "Keep adding acid to the buffer. When does it stop working?", "Salts: which salt solutions are acidic, neutral or basic? Look at where each one came from."],
      words: [["Arrhenius acid", "produces H⁺ ions in water"], ["Brønsted–Lowry acid", "an H⁺ donor; a base is an H⁺ acceptor"], ["Conjugate acid–base pair", "two species that differ by one H⁺"], ["Strong acid", "ionises completely in water"], ["Ka", "acid ionisation constant: [H₃O⁺][A⁻] ÷ [HA]"], ["pH", "−log[H⁺]; pH + pOH = 14.00 at 25 °C"], ["Buffer", "a weak acid and its conjugate base that resist pH change"], ["Salt hydrolysis", "ions of a salt react with water to change the pH"]],
      goals: ["Use Kw, pH and pOH to move between [H⁺], [OH⁻], pH and pOH.", "Explain the difference between strong and weak acids and bases.", "Calculate Ka from the pH of a weak acid.", "Explain how a buffer works and predict the pH of a salt solution."],
      flow: [["2 min", "Predict", "Lemon juice and vinegar are both acids. Which do you think is stronger? What would you measure?"], ["6 min", "Explore", "pH scale: dilute HCl and acetic acid step by step."], ["5 min", "Explain", "Strong or weak: the bulbs and the particle pictures."], ["4 min", "Apply", "Buffer drops, then the Exercise tab."]],
      mis: [["A strong acid is the same as a concentrated acid.", "Strong means it ionises completely; concentrated means a lot of acid per litre."], ["pH 4 is twice as acidic as pH 2.", "Each pH unit is ×10: pH 2 has 100 times more H⁺ than pH 4."], ["Neutral salts form from every neutralisation.", "NH₄Cl is acidic and KF is basic because their ions react with water."], ["A buffer keeps the pH fixed for any amount of acid.", "Once the conjugate base is used up, the pH falls quickly."]],
      qs: ["Why does 0.10 M HCl have a lower pH than 0.10 M acetic acid?", "What is [OH⁻] in a solution with pH 3.00?", "Why is a solution of NH₄Cl acidic?"]
    },
    'ionic-compounds-lab.html': {
      big: "Metals lose electrons to become positive ions and nonmetals gain them to become negative ions, so both reach a noble-gas configuration. The ions attract in a crystal lattice; the formula unit is the smallest ratio that makes the total charge zero.",
      tryThis: ["Make potassium oxide. How many potassium atoms does one oxygen atom need? Why?", "Build aluminium sulfide. How many electrons move in total?", "Build calcium phosphate. Why are there brackets round PO₄?", "Make iron(II) chloride and iron(III) chloride. What does the Roman numeral tell you?", "Properties: which has the bigger lattice energy, NaCl or MgO? Why?", "Hit the ionic crystal and the metal. Why does one shatter and the other bend?", "Conductivity: when does NaCl conduct, and why not as a solid?"],
      words: [["Cation", "positive ion; metals lose electrons"], ["Anion", "negative ion; nonmetals gain electrons"], ["Formula unit", "the simplest ratio of ions in an ionic compound"], ["Polyatomic ion", "a group of atoms with one charge, e.g. SO₄²⁻"], ["Oxyanion", "polyatomic ion with oxygen: -ate has more O than -ite"], ["Lattice energy", "energy needed to separate 1 mol of an ionic crystal"], ["Electrolyte", "ionic compound that conducts when molten or dissolved"], ["Electron sea model", "metal cations in a sea of delocalised electrons"]],
      goals: ["Predict ion charges from the periodic table and show electron transfer with electron-dot structures.", "Write formulas of binary and polyatomic ionic compounds so the charges add up to zero.", "Name ionic compounds, including Stock names and oxyanions.", "Explain lattice energy, brittleness and conductivity of ionic compounds and the properties of metals."],
      flow: [["2 min", "Predict", "Sodium is a soft metal, chlorine a poisonous gas. Why is NaCl safe to eat?"], ["7 min", "Explore", "Formula builder: K₂O, Al₂S₃, Ca₃(PO₄)₂ in pairs."], ["4 min", "Explain", "Properties: lattice energy and the hammer test."], ["4 min", "Apply", "Exercise tab: write and name five compounds."]],
      mis: [["The formula shows a molecule of NaCl.", "It is a ratio of ions in a giant lattice (a formula unit)."], ["Subscripts come from the number of electrons in the atom.", "They come from balancing the charges to zero."], ["Polyatomic ions break apart in compounds.", "They stay together as one ion; use brackets when you need more than one."], ["Ionic solids conduct electricity.", "Only when molten or dissolved: the ions must be free to move."]],
      qs: ["Why is the formula of aluminium sulfide Al₂S₃?", "Why does MgO have a much larger lattice energy than NaCl?", "Why does a metal bend when you hit it but an ionic crystal shatters?"]
    },
    'solid-state-lab.html': {
      big: "Moving charges make devices work.",
      tryThis: ["Narrow the energy gap.", "Add arsenic to silicon.", "Reverse the battery.", "Change the base current."],
      words: [["Hole", "An empty electron state in the valence band."], ["Bias", "Voltage applied across a junction."]],
      goals: ["Compare materials using energy bands.", "Control a lamp with current."],
      flow: [["3 min", "Bands", "Raise the temperature."], ["3 min", "Doping", "Count both charge signs."], ["5 min", "Diode", "Find the threshold."], ["3 min", "Switch", "Watch the lamp."]],
      mis: [["Doping charges the material.", "Fixed ions balance mobile charges."]],
      qs: ["Which carriers do donors supply?", "Which bias narrows the depletion layer?", "What controls the collector current?"]
    },
    'molecule-shapes-lab.html': {
      big: "Atoms share electron pairs so that each atom has an octet (H has two). Electron pairs round the central atom push each other as far apart as possible (VSEPR), which sets the shape. Polar bonds in a symmetric shape cancel; in an unsymmetric shape they make a polar molecule.",
      tryThis: ["Build NH₃ step by step. How many valence electrons are there? Where do the last two go?", "Build CO₂. Why must it have double bonds?", "Build PO₄³⁻. Where do the three extra electrons come from?", "XeF₄ has 36 valence electrons. Where are the two lone pairs?", "Shape: compare CH₄, NH₃ and H₂O. Why do the angles get smaller?", "Polarity: CO₂ and H₂O both have polar bonds. Why is only water polar?", "Find a molecule with fewer than eight electrons round the central atom."],
      words: [["Lewis structure", "diagram of the valence electrons as bonds and dots"], ["Lone pair", "a pair of valence electrons not in a bond"], ["Sigma (σ) bond", "single bond: electrons between the nuclei"], ["Pi (π) bond", "the second and third bonds of a double or triple bond"], ["VSEPR", "electron pairs repel and spread as far apart as possible"], ["Hybrid orbitals", "mixed orbitals such as sp³ that point to the shape"], ["Electronegativity", "pull of an atom on shared electrons"], ["Polar molecule", "has a δ+ end and a δ− end"]],
      goals: ["Draw Lewis structures of molecules and polyatomic ions, including multiple bonds, resonance and octet exceptions.", "Predict molecular shape, bond angle and hybridization with VSEPR.", "Classify bonds by electronegativity difference and decide if a molecule is polar."],
      flow: [["2 min", "Predict", "Why is water bent and not straight like CO₂?"], ["7 min", "Explore", "Lewis: NH₃, CO₂ and PO₄³⁻ step by step."], ["5 min", "Explain", "Shape: CH₄ → NH₃ → H₂O angles."], ["4 min", "Apply", "Polarity of CO₂, H₂O, CCl₄, then the Exercise tab."]],
      mis: [["Lone pairs do not affect the shape.", "They push the bonds closer together: 109.5° → 107° → 104.5°."], ["Molecules with polar bonds are always polar.", "In CO₂ and CCl₄ the bond dipoles cancel because the shape is symmetric."], ["Every atom always has exactly eight electrons.", "H has two; B in BF₃ has six; P in PCl₅ and S in SF₆ have more than eight."], ["A double bond is two sigma bonds.", "One sigma bond and one pi bond."]],
      qs: ["Why does CO₂ have two double bonds?", "Why is the bond angle in water smaller than in methane?", "Why is CCl₄ nonpolar although each C–Cl bond is polar?"]
    },
    'mole-lab.html': {
      big: "A mole is 6.02 × 10²³ particles, and its mass in grams is the molar mass. Moles connect mass to particles, and the coefficients of a balanced equation give the mole ratios between reactants and products.",
      tryThis: ["Weigh 1 mol of carbon, of water and of sucrose. Why are the masses different?", "How many atoms are in 10 g of helium? In 10 g of gold?", "Hydrate: heat the crucible, weigh it, heat again. Why do we heat until the mass stops changing?", "Find x for CuSO₄·xH₂O from your masses.", "Stoichiometry: mix 3 mol N₂ with 3 mol H₂. Which runs out first?", "Change the amounts so there is no excess. What ratio do you need?", "Type an actual yield and work out the percent yield."],
      words: [["Mole", "6.02 × 10²³ representative particles"], ["Avogadro’s number", "6.02 × 10²³"], ["Molar mass", "mass of 1 mol, in g/mol"], ["Empirical formula", "simplest whole-number ratio of atoms"], ["Hydrate", "compound with water in its crystals, e.g. CuSO₄·5H₂O"], ["Mole ratio", "ratio of coefficients in a balanced equation"], ["Limiting reactant", "the reactant that runs out first"], ["Percent yield", "actual yield ÷ theoretical yield × 100"]],
      goals: ["Convert between mass, moles and particles of elements and compounds.", "Calculate percent composition and find empirical and molecular formulas.", "Find the formula of a hydrate from heating data.", "Use mole ratios to find masses, the limiting reactant, theoretical yield and percent yield."],
      flow: [["2 min", "Predict", "Which has more atoms: 10 g of helium or 10 g of gold?"], ["6 min", "Explore", "Mole map: three substances, three conversions."], ["5 min", "Explain", "Hydrate: heat to constant mass and find x."], ["5 min", "Apply", "Stoichiometry: limiting reactant, then the Exercise tab."]],
      mis: [["One mole of any substance has the same mass.", "Same number of particles, different masses: the molar mass changes."], ["The reactant with the smaller mass is limiting.", "Compare moles using the mole ratio, not grams."], ["Percent yield can be over 100 %.", "Above 100 % means the product was wet or impure."], ["Water in a hydrate is not part of its mass.", "It is: heating drives it off and the mass drops."]],
      qs: ["Why do 1 mol of carbon and 1 mol of gold have different masses?", "How do you know which reactant is limiting?", "Why must a hydrate be heated until its mass stays the same?"]
    },
    'density-lab.html': {
      big: "Density is mass per unit volume, D = m/V. It does not depend on how much of the substance you have, so it helps identify substances. Every measurement has an uncertain last digit, which is why we use significant figures.",
      tryThis: ["Mystery rock: follow the story. Dig up the rock, weigh it, read the water at eye level, drop it in and read again. Is it gold?", "Set Your eye to above, then below the water. How does the reading change? Why must you read at eye level?", "Try rocks B, C and D. Which rock raises the water most? Which has the greatest density?", "The king’s crown: Archimedes’ story. Is the crown pure gold? Weigh it, sink it and compare its density with gold (19.3 g/cm³).", "Find the mass and volume of mystery metal A. Which metal is it?", "Read the cylinder: why do we read the bottom of the meniscus at eye level?", "Measure two different metals with the same mass. Which has the bigger volume?", "What is your percent error? Where could the error come from?", "Graph: add five samples of the same metal. Why do the points make a straight line through zero?", "Compare the lines for aluminum and lead. Which is steeper? Why?"],
      words: [["Density", "mass ÷ volume, g/cm³ or g/mL"], ["Meniscus", "the curved surface of a liquid; read the bottom"], ["Water displacement", "volume of an object = rise in water level"], ["Accuracy", "how close a measurement is to the accepted value"], ["Precision", "how close repeated measurements are to each other"], ["Percent error", "|error| ÷ accepted value × 100"], ["Significant figures", "all certain digits plus one estimated digit"], ["Slope", "rise ÷ run; on a mass–volume graph it is the density"], ["Parallax error", "a wrong reading when your eye is not level with the scale"]],
      goals: ["Measure mass and volume (by water displacement) and calculate density.", "Read instruments with one estimated digit and use significant figures.", "Calculate percent error and judge accuracy and precision.", "Find density from the slope of a mass–volume graph."],
      flow: [["2 min", "Predict", "A small lead ball and a big aluminum block have the same mass. Which has the larger density?"], ["7 min", "Explore", "Measure: identify two mystery metals."], ["4 min", "Explain", "Graph: why is the slope the density?"], ["5 min", "Apply", "Exercise tab: density, percent error and significant figures."]],
      mis: [["A bigger piece of iron has a bigger density.", "Density stays the same; mass and volume both grow."], ["Heavy objects always sink.", "Objects sink when their density is greater than the liquid’s."], ["More decimal places always means more accurate.", "Precision is about repeatability; accuracy is about being close to the true value."], ["Zeros are never significant.", "Zeros between digits and trailing zeros after a decimal point are significant."]],
      qs: ["Why can density identify a metal but mass cannot?", "Why is the volume of the metal equal to the rise of the water level?", "Why does 25.0 mL have three significant figures but 25 mL only two?"]
    },
    'mixtures-lab.html': {
      big: "In a mixture each substance keeps its own properties, so we can separate it by physical means: magnetism, solubility, particle size, boiling point and how strongly a substance sticks to paper. No new substance forms and no mass is lost.",
      tryThis: ["Try to filter the dry mixture. Why does nothing happen?", "What order of steps separates all three substances? Is there more than one order?", "Filter before using the magnet. What ends up on the filter paper?", "Evaporate the filtrate or distil it: what do you get back each time?", "Chromatography: which ink is a mixture of dyes? How can you tell?", "Measure the Rf values of the unknown. Which inks does it contain?"],
      words: [["Mixture", "a combination of substances that keep their own properties"], ["Heterogeneous mixture", "not the same throughout (sand and salt)"], ["Homogeneous mixture (solution)", "the same throughout (salt water)"], ["Filtration", "separates an insoluble solid from a liquid"], ["Filtrate", "the liquid that passes through the filter"], ["Distillation", "separates by boiling point; the vapour is condensed"], ["Crystallization", "a dissolved solid forms crystals as the solvent evaporates"], ["Chromatography", "separates by how strongly substances stick to the paper; Rf = dye distance ÷ solvent distance"]],
      goals: ["Classify matter as element, compound, homogeneous or heterogeneous mixture.", "Choose and order separation techniques based on physical properties.", "Use the law of conservation of mass.", "Calculate Rf values and use them to identify substances."],
      flow: [["2 min", "Predict", "How would you get the salt back out of salty sand?"], ["7 min", "Explore", "Separate the mixture; record the mass of each part."], ["5 min", "Explain", "Chromatography: Rf values of the inks."], ["4 min", "Apply", "Exercise tab and classify challenge."]],
      mis: [["Dissolving destroys the salt.", "The salt is still there: evaporate the water and it comes back."], ["Filtration can separate salt from water.", "Dissolved particles pass through the filter; you need evaporation or distillation."], ["Black ink is one substance.", "Chromatography shows it is a mixture of several dyes."], ["Mass is lost when water evaporates.", "The water’s mass leaves as vapour; total mass is conserved if you collect it (distillation)."]],
      qs: ["Why does filtration not separate salt from salt water?", "Why must water be added before filtering the sand and salt mixture?", "How can chromatography show that black ink is a mixture?"]
    },
    'atom-lab.html': {
      big: "An atom is mostly empty space with a tiny, dense, positive nucleus of protons and neutrons, surrounded by electrons. The number of protons (atomic number) decides the element; different numbers of neutrons make isotopes, and the atomic mass is their weighted average.",
      tryThis: ["Fire alpha particles with the plum-pudding model, then the nuclear model. What is different?", "Why do only a few alpha particles bounce back?", "Build carbon-12, then add two neutrons. Is it still carbon? What changed?", "Make a sodium ion, Na⁺. What did you change?", "Average atomic mass: why is chlorine’s 35.45 and not 36?", "Change the abundances of the two isotopes. Which way does the average move?"],
      words: [["Nucleus", "tiny, dense, positive centre of the atom"], ["Proton", "positive particle in the nucleus"], ["Neutron", "neutral particle in the nucleus"], ["Electron", "negative particle, about 1/1840 the mass of a proton"], ["Atomic number", "number of protons"], ["Mass number", "protons + neutrons"], ["Isotopes", "atoms of the same element with different numbers of neutrons"], ["Atomic mass", "weighted average mass of an element’s isotopes, in amu"]],
      goals: ["Describe the experiments that revealed electrons and the nucleus.", "Use atomic number and mass number to find protons, neutrons and electrons in atoms, ions and isotopes.", "Calculate average atomic mass from isotope masses and abundances."],
      flow: [["2 min", "Predict", "If an atom were a solid ball of positive charge, what would happen to alpha particles fired at it?"], ["6 min", "Explore", "Gold foil: compare the two models and count the bounces."], ["5 min", "Explain", "Build carbon-12, carbon-14 and Na⁺."], ["4 min", "Apply", "Atomic mass of chlorine, then the Exercise tab."]],
      mis: [["Atoms are solid little balls.", "They are mostly empty space; the nucleus is about 1/10 000 of the atom’s width."], ["Isotopes are different elements.", "Same protons, same element; only the neutrons differ."], ["Atomic mass is the mass number of the most common isotope.", "It is the weighted average of all the isotopes."], ["Ions have a different number of protons.", "Ions gain or lose electrons; the protons stay the same."]],
      qs: ["Why did a few alpha particles bounce straight back from the gold foil?", "How are carbon-12 and carbon-14 alike and different?", "Why is the atomic mass of chlorine 35.45 amu?"]
    },
    'redox-lab.html': {
      big: "In a redox reaction electrons move from one substance to another: the one that loses electrons is oxidized (its oxidation number rises), the one that gains them is reduced. Electrons lost must equal electrons gained, and that is the key to balancing.",
      tryThis: ["Find the oxidation number of Cl in KClO₃. Which rules did you use?", "Why is O −1 in H₂O₂ but −2 in H₂O?", "Balance Fe + Cu²⁺. Which is the oxidizing agent?", "Balance Cu + HNO₃. Why do only some of the N atoms change?", "Balance MnO₄⁻ + Sn²⁺ in acid. Where do the H⁺ and H₂O come from?", "Check every balanced equation: are both the atoms and the charges equal?"],
      words: [["Oxidation", "loss of electrons; oxidation number increases"], ["Reduction", "gain of electrons; oxidation number decreases"], ["Oxidizing agent", "the substance that is reduced"], ["Reducing agent", "the substance that is oxidized"], ["Oxidation number", "the charge an atom would have if its electrons went to the more electronegative atom"], ["Half-reaction", "the oxidation or the reduction part, with electrons shown"], ["Spectator ion", "an ion that does not change"], ["LEO GER", "Lose Electrons Oxidation, Gain Electrons Reduction"]],
      goals: ["Assign oxidation numbers using the rules.", "Identify the substances oxidized and reduced and the oxidizing and reducing agents.", "Balance redox equations by the oxidation-number method and by half-reactions, in acid solution."],
      flow: [["2 min", "Predict", "An iron nail goes into blue copper sulfate solution. What happens to the nail and the colour?"], ["6 min", "Explore", "Oxidation numbers: five formulas with the rules."], ["6 min", "Explain", "Balance: Fe + Cu²⁺ and ClO₄⁻ + Br⁻ step by step."], ["4 min", "Apply", "Exercise tab: balance MnO₄⁻ + Sn²⁺."]],
      mis: [["Oxidation always needs oxygen.", "Oxidation is losing electrons; many redox reactions have no oxygen."], ["The oxidizing agent is oxidized.", "The oxidizing agent takes electrons, so it is reduced."], ["Oxidation numbers are real charges.", "In covalent compounds they are bookkeeping numbers, not real charges."], ["Balancing atoms is enough.", "Charge must balance too: electrons lost = electrons gained."]],
      qs: ["In Fe + Cu²⁺ → Fe²⁺ + Cu, which is the reducing agent?", "What is the oxidation number of Mn in MnO₄⁻?", "Why do we add H₂O and H⁺ when balancing in acid solution?"]
    },
    'electrolysis-lab.html': {
      big: "A voltaic cell turns a spontaneous redox reaction into electricity. An electrolytic cell uses electricity to drive a non-spontaneous reaction. In both, oxidation happens at the anode and reduction at the cathode.",
      tryThis: ["Set the power supply to 0.5 V, then 1.5 V. Which way do the electrons flow each time?", "Which electrode is the anode in each case? Why does it swap?", "Electrolyse molten NaCl. What forms at each electrode?", "Now electrolyse brine. Why is hydrogen made instead of sodium?", "Electrolyse water: compare the two gas volumes.", "Silver-plate the key. How does the current change the mass of silver?"],
      words: [["Electrolysis", "using electrical energy to drive a non-spontaneous redox reaction"], ["Electrolytic cell", "a cell that needs a power supply"], ["Anode", "electrode where oxidation happens"], ["Cathode", "electrode where reduction happens"], ["Electroplating", "coating an object with a metal by electrolysis"], ["Brine", "concentrated sodium chloride solution"], ["Downs cell", "electrolysis of molten NaCl to make sodium and chlorine"], ["Faraday constant", "96 485 C per mole of electrons"]],
      goals: ["Compare voltaic and electrolytic cells.", "Predict the products of electrolysis of molten salts, brine and water.", "Explain electroplating and purification of copper.", "(Extension) calculate the mass of metal deposited."],
      flow: [["2 min", "Predict", "Can you recharge a cell by pushing current backwards? What has to happen?"], ["6 min", "Explore", "Voltaic or electrolytic: sweep the voltage past 1.10 V."], ["6 min", "Explain", "Electrolysis: molten NaCl against brine."], ["4 min", "Apply", "Electroplating, then the Exercise tab."]],
      mis: [["The anode is always positive.", "In a voltaic cell the anode is negative; in an electrolytic cell it is positive. It is always where oxidation happens."], ["Electrolysis of brine gives sodium.", "Water is reduced more easily than Na⁺, so hydrogen forms."], ["Electrolysis makes equal volumes of H₂ and O₂.", "Water splits 2 : 1: twice as much hydrogen."], ["Any voltage will run an electrolytic cell.", "The supply must be greater than the cell’s own E°."]],
      qs: ["Why must the power supply be more than 1.10 V to reverse the Zn–Cu cell?", "Why does brine give hydrogen at the cathode but molten NaCl gives sodium?", "At which electrode is the key placed for silver plating?"]
    },
    'organic-reactions-lab.html': {
      big: "Organic reactions are classified by what happens to the molecule: substitution swaps one atom or group for another, elimination removes atoms to make a double bond, addition adds atoms across a double bond, condensation joins two molecules and releases a small one such as water. Polymers are long chains made by addition or condensation.",
      tryThis: ["Compare ethene + H₂ with ethane → ethene + H₂. Why are they opposite types?", "Bromine water + ethene: which bond breaks? Why does the colour disappear?", "Ethanol can lose water two ways. Which reaction makes ethene?", "Esterification: which atoms form the water?", "Grow polyethene, then PVC. What is different in the repeating unit?", "Make nylon. What small molecule is released at every link?"],
      words: [["Substitution", "one atom or group is replaced by another"], ["Elimination", "atoms are removed and a double bond forms"], ["Addition", "atoms add to the carbons of a double or triple bond"], ["Condensation", "two molecules join and release a small molecule (often water)"], ["Dehydration", "elimination of water"], ["Hydration", "addition of water"], ["Monomer", "the small unit a polymer is made from"], ["Polymer", "a large molecule made of many repeating units"]],
      goals: ["Classify organic reactions as substitution, elimination, addition, condensation or oxidation–reduction.", "Predict the products of common reactions of alkanes, alkenes, alkyl halides, alcohols and acids.", "Describe addition and condensation polymerization and draw the repeating unit."],
      flow: [["2 min", "Predict", "What could you add to ethene to make ethanol?"], ["7 min", "Explore", "Reaction types: one example of each type."], ["4 min", "Explain", "Polymers: addition chain against condensation chain."], ["5 min", "Apply", "Exercise tab: predict products."]],
      mis: [["Addition and substitution are the same.", "Addition needs a double bond and gives one product; substitution swaps atoms and gives two products."], ["Polymers are mixtures of monomers.", "The monomers are joined by covalent bonds into one long molecule."], ["Condensation reactions need water.", "They give off water (or another small molecule)."], ["Bromine reacts with alkanes the same way as with alkenes.", "With alkenes it adds quickly in the dark; with alkanes it substitutes only in UV light."]],
      qs: ["Why is ethene + H₂O called an addition reaction?", "Why does bromine water lose its colour with ethene but not with ethane?", "How does the repeating unit of PVC show its monomer?"]
    },
    'nuclear-lab.html': {
      big: "A nucleus is stable when its neutron-to-proton ratio is inside the band of stability. Unstable nuclei decay to move towards the band: alpha decay (heavy nuclei), beta decay (too many neutrons), positron emission or electron capture (too few). Mass number and charge are conserved in every nuclear equation.",
      tryThis: ["Choose carbon-14. Where is it compared with the band? Which decay moves it towards the band?", "Choose carbon-11. Why does it not beta-decay?", "Run the uranium-238 series. How many alpha and beta decays are there?", "Half-life: how much of 10.0 g of Sr-90 is left after 3 half-lives?", "Fission: fire one neutron with no control rods. Then push the rods in. What changes?", "Why is a chain reaction only possible above the critical mass?"],
      words: [["Band of stability", "the region of stable nuclei on a neutron–proton chart"], ["Alpha particle", "⁴₂He nucleus"], ["Beta particle", "a fast electron, ⁰₋₁e, from n → p + e⁻"], ["Positron", "⁰₊₁e, emitted when p → n"], ["Electron capture", "the nucleus captures an inner electron: p + e⁻ → n"], ["Half-life", "time for half of a radioactive sample to decay"], ["Fission", "a heavy nucleus splits into smaller nuclei, releasing neutrons and energy"], ["Critical mass", "the smallest mass that keeps a chain reaction going"]],
      goals: ["Use the band of stability to predict the type of decay.", "Write and balance nuclear equations (α, β⁻, β⁺, electron capture, transmutation).", "Use N = N₀(½)ⁿ for half-life calculations.", "Explain fission, chain reactions, critical mass and control rods."],
      flow: [["2 min", "Predict", "Why are there no stable nuclei with 100 protons?"], ["6 min", "Explore", "Band of stability: C-14, C-11, U-238 series."], ["5 min", "Explain", "Half-life with Sr-90 and C-14."], ["5 min", "Apply", "Fission and control rods, then the Exercise tab."]],
      mis: [["Half-life means it is all gone after two half-lives.", "After two half-lives one quarter is left."], ["Beta particles come from the electron cloud.", "They are made in the nucleus when a neutron turns into a proton."], ["Alpha decay is the most dangerous outside the body.", "Alpha is stopped by paper; it is most harmful if swallowed or breathed in."], ["A nuclear reactor can explode like a bomb.", "Reactor fuel is not enriched enough; control rods keep the chain reaction steady."]],
      qs: ["Why does carbon-14 undergo beta decay?", "What is left of 8.0 g of a radioisotope after 3 half-lives?", "What do control rods do in a nuclear reactor?"]
    },
    'states-of-matter-lab.html': {
      big: "Particles in every state of matter are always moving. Adding energy makes them move faster (temperature rises) or breaks the forces between them (a phase change, temperature stays the same). Stronger intermolecular forces mean higher melting and boiling points.",
      tryThis: ["Heat the ice. Why does the temperature stop rising at 0 °C and at 100 °C?", "Inside the particles (3D): follow the story as the gold particle. At 0 °C, are the particles in ice and in water moving at different average speeds?", "Which plateau is longer, melting or boiling? What does that tell you about the forces?", "Double the mass. What happens to the length of each part of the curve?", "Forces: compare CH₄, NH₃ and H₂O. They have almost the same mass, so why are their boiling points so different?", "Halogens: why does the boiling point rise from F₂ to I₂?", "Phase diagram: take water at 1 atm from −20 °C to 120 °C. Then try it at 0.3 kPa.", "Carbon dioxide: why does dry ice not melt at 1 atm?"],
      words: [["Kinetic-molecular theory", "particles are always moving; temperature measures their average kinetic energy"], ["Intermolecular forces", "attractions between molecules: dispersion, dipole–dipole, hydrogen bonds"], ["Hydrogen bond", "strong dipole attraction between H on N, O or F and a lone pair on N, O or F"], ["Vapor pressure", "pressure of the vapor above a liquid in a closed container"], ["Boiling point", "temperature at which vapor pressure equals the outside pressure"], ["Sublimation", "solid → gas without melting"], ["Triple point", "the only T and P where solid, liquid and gas exist together"], ["Critical point", "above it, liquid and gas cannot be told apart"]],
      goals: ["Explain the states of matter with the kinetic-molecular theory.", "Rank substances by the strength of their intermolecular forces and predict boiling points.", "Read and explain a heating curve and calculate the energy for each part.", "Read phase diagrams of water and carbon dioxide."],
      flow: [["2 min", "Predict", "Ice at −20 °C is heated steadily. Sketch the temperature against time."], ["6 min", "Explore", "Heating curve: run it, then explain the two flat parts."], ["5 min", "Explain", "Forces: rank the three sets by boiling point."], ["4 min", "Apply", "Phase diagram paths, then the Exercise tab."]],
      mis: [["When ice melts its temperature rises.", "It stays at 0 °C until all of it has melted: the energy breaks forces."], ["Boiling breaks the bonds inside water molecules.", "Boiling separates molecules; the O–H bonds stay."], ["Bubbles in boiling water are air.", "They are water vapor."], ["Heavier molecules always boil higher.", "Water (18 g/mol) boils far higher than CH₄ (16 g/mol) because of hydrogen bonds."]],
      qs: ["Why does the temperature stay at 100 °C while water boils?", "Why does H₂O boil at 100 °C but CH₄ at −161.5 °C?", "Why does dry ice sublime instead of melting at 1 atm?"]
    },
    'roller-coaster-lab.html': {
      big: "Energy is never created or destroyed. On a frictionless track the cart's mechanical energy (KE + GPE) stays the same: GPE = mgh turns into KE = ½mv² and back. With friction some mechanical energy becomes thermal energy, but the total energy is still conserved.",
      tryThis: ["Follow the story from the top. Where is the cart fastest? Where is it slowest?", "At the bottom, use ½mv² = mgh to check the speed of 19.8 m/s from a 20 m start.", "Double the cart mass. Does the speed at the bottom change? Does the KE change?", "Make the second hill taller than the start. What happens, and why?", "Move the reference level up to 5 m. Which numbers change, and which do not?", "Turn on friction. Which bar grows? What happens to the total?"],
      words: [["Kinetic energy (KE)", "energy of motion: KE = ½mv²"], ["Gravitational potential energy (GPE)", "energy from height in the object–Earth system: GPE = mgh"], ["Reference level", "the height chosen as h = 0"], ["Mechanical energy", "KE + GPE"], ["Conservation of energy", "in a closed, isolated system energy is not created or destroyed"], ["Thermal energy", "energy of the particles' random motion; friction produces it"]],
      goals: ["Calculate GPE = mgh and KE = ½mv² for a moving cart.", "Explain conservation of mechanical energy on a frictionless track.", "Use ½mv² = mgh to find speeds and heights.", "Explain what friction does to mechanical and total energy."],
      flow: [["2 min", "Predict", "Where on the track is the cart fastest? Can it climb a hill taller than the start?"], ["5 min", "Explore", "Follow the guided story, riding in the cart."], ["4 min", "Explain", "Check 19.8 m/s at the bottom with ½mv² = mgh; change the mass."], ["4 min", "Apply", "Friction scene, then the Challenge tab."]],
      mis: [["A heavier cart goes faster down the hill.", "Without friction v = √(2gh): the mass cancels."], ["Friction destroys energy.", "It changes mechanical energy into thermal energy; the total is the same."], ["GPE has one true value.", "GPE depends on the reference level; changes in GPE do not."], ["At the top of a hill the cart has no energy.", "It has GPE, and KE too if it is still moving."]],
      qs: ["Why does the cart reach the same speed at the bottom whatever its mass?", "Why can't a cart with no motor climb a hill taller than its start?", "Where does the energy go when friction slows the cart?"]
    },
    'motion-graphs-lab.html': {
      big: "Motion can be shown as a motion diagram, a table, or graphs, and they all tell the same story. The slope of a position–time graph is the velocity; the slope of a velocity–time graph is the acceleration, and the area under it is the displacement. In free fall every object accelerates downward at g = 9.8 m/s², even at the top of its flight.",
      tryThis: ["Follow the road story. Where are the dots equally spaced? Where do the gaps grow?", "Make the start velocity negative. What happens to the slope of the x–t graph?", "Set a = 3.5 m/s² from rest and pause at 25 m/s. Find the area under the v–t graph.", "Change the reaction time from 0.45 s to 1.0 s. How much longer is the stopping distance?", "Throw the ball up at 20 m/s and pause at the top. What are v and a?", "Drop the hammer and feather on the Moon, then on Earth.", "Set a height marker. Compare both crossing times.", "Throw it up. Watch average speed and average velocity."],
      words: [["Position", "where an object is, measured from the origin (here the gold 0 m post)"], ["Displacement Δx", "change in position: xf − xi"], ["Velocity", "rate of change of position, with direction: slope of the x–t graph"], ["Acceleration", "rate of change of velocity: slope of the v–t graph"], ["Motion diagram", "pictures of an object at equal time intervals"], ["Free fall", "motion when only gravity acts; a = g = 9.8 m/s² downward"], ["Distance", "total length of the path"], ["Displacement", "final height minus starting height in free fall"], ["Average speed", "distance divided by elapsed time"], ["Average velocity", "displacement divided by elapsed time"]],
      goals: ["Draw and read motion diagrams, x–t, v–t and a–t graphs for the same motion.", "Find velocity as the slope of an x–t graph and acceleration as the slope of a v–t graph.", "Find displacement as the area under a v–t graph and with xf = xi + vit + ½at².", "Explain free fall: a = −9.8 m/s² on the way up, at the top and on the way down."],
      flow: [["2 min", "Predict", "Sketch the x–t graph of a car that speeds up. Will it be straight?"], ["8 min", "Explore", "Road story scenes 1–6, riding in the car for scenes 4 and 6."], ["6 min", "Explain", "Free-fall story: thrown at 20 m/s, at the top, hammer and feather."], ["4 min", "Apply", "Challenge tab with the book's examples."]],
      mis: [["A graph shows the path of the object.", "An x–t graph shows position against time; the car moves in a straight line."], ["Negative velocity means slowing down.", "The sign is the direction. Slowing down means v and a have opposite signs."], ["At the top of its flight the ball's acceleration is zero.", "v = 0 there, but a = −9.8 m/s²; gravity never switches off."], ["Heavy objects fall faster.", "Without air all objects fall with the same acceleration (hammer and feather on the Moon)."], ["Distance always equals displacement.", "Back at the start, displacement is zero. Distance includes both parts."], ["Speeding up requires positive velocity.", "During descent v and a are negative. The ball speeds up."]],
      qs: ["How can you tell from a motion diagram that an object is speeding up?", "Why is the velocity–time graph of a thrown ball one straight line, through zero at the top?", "Why does reaction time add so much to the stopping distance at high speed?", "Drop a ball for 5 s on Earth. Find speed and distance.", "Throw a stone downward at 15 m/s. Find velocity and displacement after 7 s.", "Throw a stone downward at 24 m/s. It lands after 7 s. How tall is the cliff?", "Drop a rock from 700 m. Find fall time and impact velocity.", "Catch a ball at its starting height. Which two quantities are zero?", "A ball passes a window and returns. Compare both velocities without air resistance."]
    },
    'forces-lab.html': {
      big: "A force is a push or a pull. Draw the forces on one object and add them with their directions. The net force sets the acceleration. Third-law forces act on different objects.",
      tryThis: ["Pushing a cart: push with 100 N from each person, first the same way, then opposite ways. Watch the free-body diagram and Fnet.", "Keep the net force the same and double the mass. Compare the slopes of the v–t graphs.", "Set a short push time. After the push stops, what does the cart do? Why?", "Show the third-law partners. Which object does each force act on?", "Elevator: compare the scale at rest, speeding up going up, at constant velocity, slowing down, and in free fall.", "Falling and drag: hold the brass cylinders, then drop them. Compare their weights and their accelerations.", "Drop one and four coffee filters in air, then with no air. Watch drag grow until it equals the weight."],
      words: [["System", "the object or group of objects we choose to study"], ["External world", "everything outside the system"], ["Agent", "the object that exerts a force"], ["Contact force", "a force from an object that touches the system"], ["Field force", "a force that acts without contact, such as gravity"], ["Free-body diagram", "a drawing of the forces acting on the chosen object"], ["Net force Fnet", "the sum of the forces, with their directions"], ["Inertia", "the tendency of an object to keep its velocity"], ["Equilibrium", "a state in which Fnet = 0"], ["Weight Fg", "the force of gravity: Fg = mg"], ["Normal force", "a push from a surface at right angles to that surface"], ["Apparent weight", "the support force measured by the scale"], ["Tension", "a pull from a tight string or rope"], ["Drag force", "a force from air or another fluid that opposes motion through it"], ["Terminal velocity", "the steady velocity reached when drag balances weight"], ["Interaction pair", "two equal and opposite forces that act on different objects"]],
      goals: ["Draw force arrows on one object and name the agent of each force.", "Use Newton’s first law and Fnet = ma to connect forces and motion.", "Find weight with Fg = mg and explain how acceleration changes a scale reading.", "Explain terminal velocity and identify third-law pairs."],
      flow: [["2 min", "Predict", "Draw the forces on a ball held still in a hand."], ["8 min", "Explore", "Pushing a cart: same-way and opposite pushes, double the mass, let go. Then the Elevator tab: compare the scale readings."], ["6 min", "Explain", "Falling and drag: use the force bars to explain terminal velocity. Show the third-law pairs on the cart."], ["4 min", "Apply", "Use the Challenge tab to check force directions and calculations."]],
      mis: [["An object needs a net force to keep moving.", "When Fnet = 0, velocity stays the same. The object can be moving or at rest."], ["Mass and weight are the same.", "Mass is measured in kg. Weight is a force in N: Fg = mg."], ["The scale always reads more when the elevator moves up.", "The reading depends on acceleration. Upward acceleration raises the reading. Downward acceleration lowers it."], ["Gravity stops in free fall.", "The scale reads zero because it falls with you. Gravity still acts."], ["An object at terminal velocity has stopped.", "The object falls at a steady velocity because drag balances weight."], ["A bigger object in a pair pushes harder.", "Both forces have the same size. Different masses can give different accelerations."], ["The normal force always equals weight.", "In an elevator, the normal force changes when the acceleration changes."]],
      qs: ["Why can the table have two pushes and zero net horizontal force?", "Why does the same net force give a smaller slope on the v–t graph for a heavier cart?", "What does a scale read in free fall? What is the real weight?", "Why is acceleration zero at terminal velocity?", "What are the two interaction pairs for a ball at rest on a table?"]
    },
    'ramp-friction-lab.html': {
      big: "Static friction balances the push until its limit. Sliding friction is μk × FN. On a ramp, split weight into a part along the ramp and a part across it. To add vectors, put each tail at the previous tip.",
      tryThis: ["Friction on a floor: push gently, then harder. Watch static friction match the push until the box slips, then drop to kinetic friction.", "Example 3: push 49 N on the 25.0 kg box (μk = 0.20). Why does it keep a constant 1.0 m/s?", "Let the box slide with no push on oak, then on nonstick. Compare how far it goes.", "Forces on a ramp: raise the board slowly. At what angle does the box slip? Use μs = tan φ.", "Ichiko on the 27° slide: what is her speed after 1.0 s? Then try 35° and 15°.", "Vectors: change the angle between A and B. When is the resultant longest? Shortest?", "Follow the hike and the three ropes. Check each answer with components."],
      words: [["Static friction", "friction between surfaces that have not started sliding"], ["Kinetic friction", "friction between surfaces sliding past each other"], ["Normal force FN", "the push from a surface, at right angles to it"], ["Component", "the part of a vector along one axis"], ["Resultant", "the sum of vectors"], ["Equilibrant", "a vector equal and opposite to the resultant"]],
      goals: ["Compare static and kinetic friction.", "Use Ff,k = μk FN to find friction and acceleration.", "Find the components of weight on a ramp.", "Add vectors and find the equilibrant."],
      flow: [["2 min", "Predict", "Will the box move as soon as you push it?"], ["8 min", "Explore", "Find when the box slips on the floor and on the ramp."], ["6 min", "Explain", "Use the force arrows and the vector grid to show how components add."], ["4 min", "Apply", "Try the Challenge questions."]],
      mis: [["Static friction is always μs FN.", "That is its maximum. A smaller push needs less static friction."], ["The normal force always equals weight.", "On a ramp without other perpendicular forces, FN = Fg cos θ."], ["A box at constant speed has no friction.", "The push balances kinetic friction. The net force is zero."], ["Vector lengths always add.", "Add the components. Direction matters."]],
      qs: ["Why does the box stay still under a gentle push?", "Why does doubling the push in Example 4 make the box speed up?", "How can you find μs with a tilting board?", "Which way does the equilibrant point?"]
    },
    'projectile-circular-lab.html': {
      big: "A projectile moves across at constant speed while it falls freely, so the two motions can be worked out separately. On a circle the velocity points along the tangent and the acceleration points to the centre: ac = v²/r. To change frames, add the velocities tip to tail.",
      tryThis: ["Drop one ball and throw another from the same height. Which lands first? Then choose “Run alongside”.", "Example 1: how far from the counter does the plate land? Check t = √(2y ÷ g).", "Example 2: freeze at the top. Which part of the velocity is zero there?", "Launch at 30°, 45° and 60° with the same speed. Which goes farthest?", "Halve the stopper’s period, then double the radius. Compare the string force each time.", "Let go of the string. Does the stopper fly outward or along the tangent?", "Ride the bus, then watch from the ground. Why do the speeds differ?", "Cross the river: how far downstream does the boat land?"],
      words: [["Projectile", "an object moving under gravity after release"], ["Strobe", "a series of positions recorded at equal time steps"], ["Tangent", "the straight line that touches the circle at one point"], ["Centripetal acceleration", "acceleration toward the centre of a circle"], ["Period T", "the time for one turn"], ["Relative velocity", "velocity measured from a chosen frame"]],
      goals: ["Separate horizontal motion from vertical motion.", "Find the speed, acceleration and force in circular motion.", "Add relative velocities with directions."],
      flow: [["2 min", "Predict", "Which ball lands first, the one you drop or the one you launch horizontally?"], ["8 min", "Explore", "Compare the strobe positions. Then halve the stopper’s period and cut its string."], ["6 min", "Explain", "Use tip-to-tail arrows to find the marble’s velocity relative to the water."], ["4 min", "Apply", "Try the Challenge questions."]],
      mis: [["Horizontal speed changes the fall time.", "With the same height and the same vertical velocity, both balls land together."], ["Both parts of the velocity are zero at the top.", "Only vy is zero there. vx stays constant and gravity still acts."], ["A released stopper flies outward along the radius.", "It moves along the tangent at the release point. There is no outward force."], ["The marble’s speed is 4.0 + 0.75 = 4.75 m/s.", "East and north are at right angles. Use √(4.0² + 0.75²) = 4.1 m/s."]],
      qs: ["Why do the two balls land together?", "Why does the stopper accelerate at constant speed?", "Which way does the marble move relative to the water?"]
    },
    'momentum-lab.html': {
      big: "Momentum p = mv. A force acting for a time changes it: FΔt = Δp. In an isolated system the total momentum stays the same in every collision; kinetic energy (KE = p²/2m) stays the same only when the collision is elastic.",
      tryThis: ["Stop the car in 21 s, 3.8 s and 0.22 s. What stays the same? What changes?", "Drop the egg on the floor, then on the pillow. Compare the forces.", "Make the carts bounce (e = 1), then stick (e = 0). Watch the total momentum bar and the KE bar.", "Push the carts apart. Which cart gets more kinetic energy, and why?", "Crash the cars at the crossroads. Which way do they slide?"],
      mis: [["A bigger force always means a bigger change in momentum.", "Δp = FΔt: a small force for a long time can give the same Δp as a big force for a short time."], ["Momentum is lost when objects stick.", "Momentum is conserved; it is kinetic energy that is lost."], ["Objects with the same momentum have the same kinetic energy.", "KE = p²/2m: the lighter one has more KE."]]
    },
    'optics-lab.html': {
      big: "Follow the light. A real image forms where rays meet. A virtual image appears where their backward extensions meet. / تتبّع الضوء. تتكوّن الصورة الحقيقية حيث تتلاقى الأشعة، وتظهر الصورة الوهمية حيث تتلاقى امتداداتها إلى الخلف.",
      tryThis: ["Turn the plane mirror. Follow the new normal. / أدر المرآة المستوية وتتبّع العمود المقام الجديد.", "Move the candle through the focus. Can a screen catch the image? / حرّك الشمعة عبر البؤرة. هل يمكن استقبال الصورة على شاشة؟", "Send light from water to air. Increase the angle until the ray stays in the water. / أرسل الضوء من الماء إلى الهواء وزِد الزاوية حتى يبقى الشعاع في الماء."],
      words: [["Normal / العمود المقام", "A line perpendicular to a surface. / خط عمودي على السطح."], ["Focal point / البؤرة", "Where parallel rays meet or appear to come from. / موضع تجمّع الأشعة المتوازية أو حيث يبدو أنها صادرة منه."], ["Magnification / التكبير", "Signed image height divided by object height. / نسبة طول الصورة بإشارته إلى طول الجسم."]],
      goals: ["Trace light to a screen or an eye. / تتبّع الضوء حتى الشاشة أو العين.", "Use signed distances. / استخدم المسافات بإشاراتها الصحيحة.", "Predict bending and total internal reflection. / تنبّأ بالانكسار والانعكاس الكلي الداخلي."],
      flow: [["Predict / توقّع", "Choose a scene / اختر مشهدًا", "Point to the expected image. / أشر إلى موضع الصورة المتوقع."], ["Explore / استكشف", "Change one control / غيّر متغيرًا واحدًا", "Watch the light arrive. / راقب وصول الضوء."], ["Explain / فسّر", "Read the signed values / اقرأ القيم بإشاراتها", "Compare the ray diagram and bench. / قارن مخطط الأشعة بالمنضدة."]],
      mis: [["A virtual image glows behind the mirror. / تضيء الصورة الوهمية خلف المرآة.", "Only backward extensions meet there. / تتلاقى امتدادات الأشعة فقط هناك."], ["All light entering glass bends toward the surface. / ينحرف الضوء الداخل إلى الزجاج نحو السطح دائمًا.", "It bends toward the normal when it enters at an angle from air. / عند دخوله من الهواء بزاوية مائلة ينحرف نحو العمود المقام."]],
      qs: ["Can a screen catch a virtual image? / هل يمكن استقبال صورة وهمية على شاشة؟", "Which lens helps a nearsighted eye? / ما نوع العدسة التي تصحّح قصر النظر؟"]
    },
    'fluids-lab.html': {
      big: "Pressure depends on area and depth. A fluid pushes up on an immersed object. / يعتمد الضغط على المساحة والعمق. يؤثر المائع بقوة دفع إلى أعلى في الجسم المغمور.",
      tryThis: ["Rock the stool onto two legs. Compare the floor pressure. / أمِل المقعد على ساقين وقارن الضغط على الأرض.", "Lower the granite into water. Read the spring scale. / أنزل الجرانيت في الماء واقرأ الميزان الزنبركي.", "Follow the dye through the throat. Read all three tubes. / تتبّع الصبغة في المقطع الضيق وقارن أعمدة الماء الثلاثة."],
      words: [["Gauge pressure / الضغط المقيس", "Pressure above atmospheric pressure. / مقدار زيادة الضغط على الضغط الجوي."], ["Displaced volume / الحجم المزاح", "Volume of fluid pushed aside. / حجم المائع الذي أزاحه الجسم."], ["Flow rate / معدل التدفق الحجمي", "Volume passing a section each second. / حجم المائع الذي يمر بمقطع في كل ثانية."]],
      goals: ["Use P = F/A and ΔP = ρgh. / احسب الضغط من القوة والمساحة أو من العمق.", "Compare weight and buoyancy. / قارن الوزن بقوة الطفو.", "Connect speed and pressure in a horizontal pipe. / اربط السرعة بالضغط في أنبوب أفقي."],
      flow: [["Predict / توقّع", "Choose a sample / اختر عينة", "Will it rise, hover or sink? / هل ترتفع أم تبقى معلّقة أم تغوص؟"], ["Measure / قِس", "Restart / أعد التشغيل", "Compare the forces as it rises. / قارن القوتين أثناء الصعود."], ["Explain / فسّر", "Read the scale / اقرأ الميزان", "Use displaced volume in your answer. / استخدم الحجم المزاح في إجابتك."]],
      mis: [["A floating block displaces its full volume. / يزيح الجسم الطافي حجمه كله.", "Only its submerged part displaces water. / يزيح الجزء المغمور فقط ماءً."], ["Both pistons move the same distance. / يتحرك المكبسان المسافة نفسها.", "Equal volumes move. The larger piston travels less. / يتساوى الحجمان المزاحان ويتحرك المكبس الأكبر مسافة أقصر."]],
      qs: ["Why does the granite seem lighter in water? / لماذا يبدو الجرانيت أخف في الماء؟", "Why is the middle column lower? / لماذا ينخفض العمود الأوسط؟"]
    },
    'waveoptics-lab.html': {
      big: "Light waves add. The screen records their intensity. / تتراكب موجات الضوء وتسجل الشاشة شدتها.",
      tryThis: ["Change slit spacing. Follow the first bright fringe. / غيّر المسافة بين الشقين وتتبع الهدب المضيء الأول.", "Double the film thickness. Compare reflected brightness. / ضاعف سمك الغشاء وقارن شدة الضوء المنعكس."],
      words: [["Coherent / مترابط", "A stable phase difference. / فرق طور ثابت."], ["Central band / الهدب المركزي", "The region between the first dark bands. / المنطقة بين أول هدبين مظلمين."]],
      goals: ["Measure a wavelength from fringes. / احسب الطول الموجي من الأهداب.", "Use diffraction to measure a slit or track spacing. / استخدم الحيود لقياس عرض الشق أو تباعد المسارات."],
      flow: [["Predict / توقّع", "Widen the slit / وسّع الشق", "Will the central band widen? / هل يتسع الهدب المركزي؟"], ["Measure / قِس", "Read the screen / اقرأ الشاشة", "Compare both first minima. / قارن موضعي أول هدبين مظلمين."]],
      mis: [["A dark fringe receives no waves. / لا تصل موجات إلى الهدب المظلم.", "Two arriving waves can cancel. / قد تتلاشى محصلة موجتين عند وصولهما."]],
      qs: ["Which reflection reverses phase in oil on water? / أي انعكاس يقلب الطور في الزيت فوق الماء؟", "Why use the full central width? / لماذا نستخدم عرض الهدب المركزي كاملًا؟"]
    },
    'magnetism-lab.html': {
      big: "Moving electric charges make magnetic fields, and magnetic fields push on moving charges. Field lines point from N to S outside a magnet. Three right-hand rules link current, field and force: F = ILB on a wire (driving a DC motor) and F = qvB on a single charge.",
      tryThis: ["Fields: drag the compass all the way around the bar magnet, then switch to iron filings. Compare N–S (attract) and N–N (repel), and align the magnetic domains from 0 % to 100 %.", "Wires and coils: turn on the current in Ørsted's wire and watch the compass underneath. On the straight wire, compare B at 1 cm, 2 cm and 3 cm.", "Solenoid: double the number of turns, then reverse the current. Use the second right-hand rule to predict which end is the N pole.", "Force on a wire: check Example 1 (5.0 A, 0.10 m, 0.20 N → B = 0.40 T) and the practice wire (8.0 A, 0.50 m, 0.40 T → F = 1.6 N). Flip between crosses (into page) and dots (out of page).", "Motor: step slowly through 0°, 90° and 125°. Watch the split-ring commutator reverse the coil current so the torque keeps turning one way.", "Charges: fire an electron at 3.0 × 10⁶ m/s into a 4.0 × 10⁻² T field (Example 2), then switch to a positive charge (+e) and compare which way it curves."],
      words: [["Magnetic field B", "a region around a magnet or current where magnetic forces act, measured in tesla (T); direction is the way a compass N pole points"], ["Magnetic domain", "a tiny group of atoms whose magnetic fields line up; random in unmagnetised iron, aligned in a magnet"], ["Solenoid", "a long coil of wire that acts like a bar magnet when current flows through it"], ["First right-hand rule", "thumb along conventional current I in a straight wire; curled fingers show the circular magnetic field B"], ["Second right-hand rule", "curled fingers follow conventional current I around a coil; thumb points to the electromagnet's N pole"], ["Third right-hand rule", "flat right hand: fingers along B, thumb along I (or +q velocity v); palm pushes in the direction of force F (opposite for electrons)"], ["Split-ring commutator", "two half-rings in a DC motor that swap brushes every half turn, reversing coil current so it keeps spinning one way"]],
      goals: ["Sketch magnetic field lines around bar magnets, straight wires and solenoids using the first and second right-hand rules.", "Calculate magnetic force and field strength on a current-carrying wire with F = ILB and find force direction with dots and crosses.", "Explain how forces on a coil and a split-ring commutator keep a DC motor turning in one direction.", "Use F = qvB to find the force on a moving charge and explain why its path is a circle."],
      flow: [["3 min", "Explore fields", "Drag the compass around the bar magnet, switch to iron filings, and align the domains in an iron bar."], ["5 min", "Currents make fields", "Run Ørsted's wire, check the 1/r drop at 1, 2 and 3 cm, and test how turns and current strengthen a solenoid."], ["7 min", "Forces & the motor", "Verify Example 1 on Force on a wire, then step through the DC motor at 0°, 90° and 125° to explain the commutator."], ["5 min", "Charges & Challenge", "Compare electron and positive-charge circles in Example 2, then answer Challenge questions."]],
      mis: [["Magnetic field lines start on N and end on S.", "Magnetic field lines form closed loops: they go from N to S outside the magnet and continue from S back to N inside."], ["Any metal sticks to a magnet.", "Only ferromagnetic materials (iron, nickel, cobalt) form magnetic domains that align strongly with a magnet."], ["A stationary charge feels a force in a steady magnetic field.", "F = qvB: if speed v = 0 (or motion is parallel to B), the magnetic force is zero."], ["An electron curves the same way as a positive charge.", "The third right-hand rule gives the force on a positive charge (+q); an electron (−e) feels a force in the opposite direction."]],
      qs: ["Why does an unmagnetised iron nail become a magnet when placed near a strong pole?", "At 1 cm from a straight wire the magnetic field is B₁. What is it at 3 cm with the same current?", "Why does a DC motor stop or rock back and forth if it has no split-ring commutator?"]
    },
    'shm-lab.html': {
      big: "Simple harmonic motion happens whenever a restoring force pulls an object back toward equilibrium in proportion to its displacement (F = −kx). The slope of a force-stretch graph is k and the area under it is PE = ½kx². A mass on a spring has period T = 2π√(m/k), a simple pendulum has T = 2π√(l/g), and small pushes at the natural frequency cause resonance.",
      tryThis: ["Hooke's law: check the first and last rows of Table 1 (0.030 m → 1.9 N and 0.12 m → 7.8 N), then hang new loads and press Add point (+) to plot your own middle points. Switch to Example 1 (56 N bag of potatoes, 18 cm stretch) to verify k ≈ 310 N/m and PE ≈ 5.0 J.", "Mass on a spring: watch PE (spring) and KE trade places twice every cycle. Double the pull amplitude A and check that the period T does not change, then increase mass m or soften k.", "Simple pendulum: check Example 2 (l = 36.9 cm, T = 1.22 s → g ≈ 9.79 m/s²). Press Time 10 swings to measure 10T, divide by 10, and find g. Change bob mass m to confirm T stays the same.", "Resonance: push the swing at its natural frequency f₀ and watch small pushes build a large amplitude, then try pushing too slowly or too fast."],
      words: [["Periodic motion", "any motion that repeats in a regular cycle with period T (time for one complete cycle)"], ["Simple harmonic motion (SHM)", "oscillation where the restoring force is directly proportional to displacement from equilibrium"], ["Hooke's law (F = −kx)", "force exerted by a spring equals minus the spring constant k times displacement x from equilibrium"], ["Elastic potential energy", "energy stored in a stretched or compressed spring, PE = ½kx² (equal to the triangular area under an F–x graph)"], ["Simple pendulum", "a bob suspended on a line of length l; for small angles its period is T = 2π√(l/g), independent of mass and amplitude"], ["Resonance", "large growth in oscillation amplitude when small periodic pushes match the system's natural frequency"]],
      goals: ["Use Hooke's law (F = −kx) and Force-vs-Stretch graphs to find spring constant k from the slope and elastic potential energy PE = ½kx² from the area.", "Describe how position, velocity, acceleration, PE and KE change during one cycle of mass-spring simple harmonic motion, and predict T = 2π√(m/k).", "Measure the period of a simple pendulum by timing 10 swings and calculate gravitational field g using T = 2π√(l/g).", "Explain why periodic pushes at the natural frequency produce resonance while pushes at other frequencies do not."],
      flow: [["5 min", "Hooke's law & energy", "Plot student points between Table 1's endpoints on the F–x graph, then check Example 1 (56 N, 18 cm → k ≈ 310 N/m, PE ≈ 5.0 J)."], ["5 min", "Mass-spring SHM", "Trace x, v, a and PE ↔ KE bars through one cycle; test mass m, spring constant k and amplitude A on period T."], ["6 min", "Pendulum & 10-swing timer", "Time 10 swings on Example 2 (36.9 cm) to find T and g ≈ 9.79 m/s², and verify mass does not change T."], ["4 min", "Resonance & Challenge", "Compare pushes at f₀ vs off-frequency on the swing, then answer Challenge questions."]],
      mis: [["Pulling a spring farther (larger amplitude A) makes its period T longer.", "A larger amplitude stores more energy so the mass moves faster and covers the wider path in the exact same period T = 2π√(m/k)."], ["A heavier pendulum bob swings faster (shorter period).", "Mass cancels out: T = 2π√(l/g) depends only on length l and gravity g (for small angles)."], ["Velocity and acceleration are both zero at the equilibrium point.", "At equilibrium (x = 0), force and acceleration are zero, while speed |v| and kinetic energy KE reach their maximum!"], ["Doubling the stretch x doubles the stored spring energy.", "PE = ½kx² depends on x squared: doubling the stretch multiplies stored elastic energy by 4."]],
      qs: ["On a Force-vs-Stretch graph for a spring, what physical quantities do the slope and the area under the line represent?", "If you quadruple the mass hanging on an oscillating spring without changing k, how does its period T change?", "Why do we time 10 swings of a pendulum and divide by 10 instead of timing just 1 swing?"]
    },
    'sound-lab.html': {
      big: "Sound is a longitudinal pressure wave whose speed depends on the medium and temperature (331 m/s in 0 °C air, 343 m/s in 20 °C air, and much faster in liquids and solids). Motion of the source or listener shifts the detected frequency by fd = fs(v − vd)/(v − vs). Standing sound waves resonate at odd harmonics in a closed pipe (λ/4, 3λ/4, 5λ/4) and at all harmonics in an open pipe (λ/2, λ, 3λ/2).",
      tryThis: ["Speed of sound: race a pulse through air, helium, water, seawater, copper and iron. Switch air from 0 °C (331 m/s) to 20 °C (343 m/s) and compare the bar chart.", "Doppler: turn Sound on and watch the 523 Hz guitar move toward the listener at 24.6 m/s in 20 °C air (Example 1: formula gives fd ≈ 563 Hz). Listen to the pitch drop as it passes, and press Play fs / Play fd to compare.", "Air columns: check the 0.39 m open pipe at its lowest note (L = λ/2 → λ = 0.78 m). Step through harmonics n = 1, 2, 3, 4, 5 to see why the closed pipe resonates at odd harmonics only (λ/4, 3λ/4, 5λ/4), and press Play this harmonic.", "Resonance tube: lower the water under the 392 Hz tuning fork (Example 2). Mark the two loud points at 21.0 cm and 65.3 cm, find λ = 2 × 0.443 m = 0.886 m from the λ/2 gap, and get v = fλ ≈ 347 m/s."],
      words: [["Doppler effect", "change in detected frequency fd = fs(v − vd)/(v − vs) when source or detector moves (positive direction is from source to detector)"], ["Closed-pipe resonator", "a pipe closed at one end and open at the other; resonates at L = λ/4, 3λ/4, 5λ/4 (odd harmonics only)"], ["Open-pipe resonator", "a pipe open at both ends; resonates at L = λ/2, λ, 3λ/2 (all harmonics)"], ["Displacement node & antinode", "a node (N) is where air particles do not oscillate (closed end); an antinode (A) is where displacement amplitude is maximum (open end)"], ["Resonance spacing (λ/2)", "in a vertical water resonance tube, successive loud air-column lengths are separated by half a wavelength (ΔL = λ/2)"]],
      goals: ["Compare the speed of sound across gases, liquids and solids, and between 0 °C air (331 m/s) and 20 °C air (343 m/s).", "Apply fd = fs(v − vd)/(v − vs) with the positive direction from source to detector for approaching and receding sources and listeners.", "Contrast standing-wave harmonics, wavelengths and frequencies in closed pipes (odd harmonics) versus open pipes (all harmonics).", "Determine wavelength λ and sound speed v = fλ from two successive resonance lengths in a water-filled resonance tube."],
      flow: [["4 min", "Speed in media", "Race a pulse across all 7 book table speeds and switch air temperature between 0 °C and 20 °C."], ["6 min", "Doppler & sound", "Run Example 1 (523 Hz guitar at 24.6 m/s → fd ≈ 563 Hz), turn Sound on to hear the pass-by pitch drop, and test listener motion vd."], ["5 min", "Closed vs open pipes", "Measure λ = 0.78 m on the 0.39 m open pipe, step through harmonics 1–5, and play each resonant note."], ["5 min", "Resonance tube & Challenge", "Find the 21.0 cm and 65.3 cm loud depths for the 392 Hz fork to compute v ≈ 347 m/s, then solve the 10 Challenge problems."]],
      mis: [["Sound travels fastest in air because air is light and easy to move through.", "Sound needs stiffness to pass vibrations quickly from atom to atom: it travels at 343 m/s in 20 °C air, ~1500 m/s in water, and nearly 5000 m/s in iron!"], ["As a siren approaches at constant speed, the pitch keeps climbing higher and higher.", "At constant approach speed vs, fd stays at one constant higher frequency while approaching, then drops to one constant lower frequency after passing."], ["Both closed and open pipes have all harmonics (f₁, 2f₁, 3f₁…).", "An open pipe has all harmonics (λ/2, λ, 3λ/2…), whereas a pipe closed at one end must have a node at one end and an antinode at the other, allowing odd harmonics only (λ/4, 3λ/4, 5λ/4…)."], ["In a resonance tube, λ equals 4 times the first loud length L₁ exactly.", "The open-end antinode sits slightly above the tube rim (end correction), so 4L₁ underestimates λ; doubling the gap 2(L₂ − L₁) cancels the end correction cleanly!"]],
      qs: ["In fd = fs(v − vd)/(v − vs), what is the sign of vs when a sound source moves away from a stationary listener, and does fd become higher or lower than fs?", "An open pipe is 0.39 m long. What is the wavelength λ of its lowest resonant note, and what would λ be if one end of that 0.39 m pipe were closed?", "Why do we subtract two loud water levels (L₂ − L₁ = λ/2) in a resonance tube instead of just multiplying the first loud level by 4?"]
    },
    'generators-lab.html': {
      big: "Motion through a field can induce voltage.",
      tryThis: ["Reverse the wire motion.", "Stop the loop at peak voltage.", "Compare the two rings.", "Swap the winding counts."],
      words: [["EMF", "Induced voltage"], ["Slip rings", "Rotating contacts for alternating current"]],
      goals: ["Calculate EMF and current.", "Compare primary and secondary voltages."],
      flow: [["3 min", "Predict", "What happens when motion reverses?"], ["5 min", "Explore", "Compare the loop with its graph."], ["4 min", "Explain", "Test the ring and the brake."], ["3 min", "Apply", "Solve the transformer example."]],
      mis: [["Both currents increase together.", "Higher voltage means lower current here."]],
      qs: ["When does EMF reach zero?", "Which ring jumps?", "Which winding has higher voltage?"]
    },
    'power-circuits-lab.html': {
      big: "Power tells how fast energy transfers.",
      tryThis: ["Double the heating time. Compare costs.", "Measure the output across the second resistor.", "Open a parallel branch. Watch the total.", "Switch on all three appliances."],
      words: [["Power", "Energy transferred per unit time."], ["Kilowatt-hour", "Energy used by one kilowatt in one hour."], ["Junction", "A point where branches meet."], ["Voltage divider", "Series resistors share the supply voltage."]],
      goals: ["Distinguish power from energy.", "Apply the loop and junction rules.", "Explain why protection opens a circuit."],
      flow: [["3 min", "Power", "Compare 10.0 s and 30.0 min."], ["4 min", "Series", "Find the 5 V output."], ["3 min", "Parallel", "Compare the three branch currents."], ["4 min", "Home", "Predict which appliance trips the breaker."]],
      mis: [["Each series resistor gets the full voltage.", "The two drops share the supply."], ["A higher resistance always raises power.", "At fixed voltage, power falls."]],
      qs: ["Which quantity changes with heating time?", "What stays equal across parallel branches?", "Why does the lamp dim?"]
    },
    'quantum-lab.html': {
      big: "Energy moves in discrete amounts.",
      tryThis: ["Heat the filament. Follow the peak.", "Try red light. Raise the brightness.", "Record three points for one metal.", "Compare jumps ending on levels one and two."],
      words: [["Quantum", "One packet of energy."], ["Work function", "Minimum energy to release an electron."], ["Threshold frequency", "Lowest frequency that can release electrons."], ["Ground state", "Lowest energy state."]],
      goals: ["Connect light frequency with photon energy.", "Compare wavelengths for different particles.", "Explain the lines in hydrogen’s spectrum."],
      flow: [["2 min", "Glow", "Heat the filament and track the peak."], ["5 min", "Photons", "Plot kinetic energy against frequency."], ["3 min", "Waves", "Compare an electron and a baseball."], ["4 min", "Atom", "Compare emission and absorption lines."]],
      mis: [["Brighter light always frees electrons.", "Each photon needs enough energy."], ["Higher levels have lower energy.", "Their energies approach zero from below."]],
      qs: ["Where does the peak move during heating?", "What does the graph slope represent?", "Which visible jumps does this model show?"]
    },
    'charged-waves-lab.html': {
      big: "Fields can steer a charged beam.",
      tryThis: ["Balance both forces. Switch off the electric field.", "Compare the radius with the dashed track.", "Select isotopes. Compare where they land.", "Turn the wave to see both fields."],
      words: [["Cathode ray", "A beam of electrons."], ["Radius", "Distance from the centre to the track."], ["Isotopes", "Atoms of one element with different masses."], ["Wavelength", "Distance between neighbouring crests."]],
      goals: ["Balance electric and magnetic forces.", "Infer ion mass from a curved track.", "Relate wavelength to frequency in a vacuum."],
      flow: [["4 min", "Thomson", "Straighten the beam. Find its speed."], ["3 min", "Circle", "Change speed. Compare the radii."], ["4 min", "Spectrometer", "Compare isotope landing positions."], ["3 min", "Waves", "Compare green light and microwaves."]],
      mis: [["A heavier ion bends more.", "At equal charge and voltage, it bends less."], ["Higher frequency means longer waves.", "At fixed speed, wavelength decreases."]],
      qs: ["When does the electron beam stay straight?", "Why is the detector distance twice the radius?", "How are the wave fields oriented?"]
    },
    'binding-energy-lab.html': {
      big: "Binding a nucleus releases energy.",
      tryThis: ["Compare the two balance pans.", "Look for the peak near iron.", "Insert the control rods. Watch the neutrons.", "Change a down quark into an up quark."],
      words: [["Nucleon", "A proton or a neutron."], ["Mass defect", "Separate mass minus bound mass."], ["Binding energy", "Energy needed to separate all nucleons."], ["Antiparticle", "The positron is the electron’s antiparticle."]],
      goals: ["Find the mass defect in atomic mass units.", "Compare binding energy per nucleon.", "Relate quark composition to electric charge."],
      flow: [["4 min", "Mass defect", "Compare helium and carbon."], ["3 min", "Curve", "Trace light and heavy nuclei toward iron."], ["4 min", "Reactions", "Compare a reactor with the Sun."], ["3 min", "Quarks", "Build a proton and a neutron."]],
      mis: [["Binding adds mass.", "Bound nuclei have less mass."], ["Fusion always releases energy.", "Iron lies near the curve’s peak."]],
      qs: ["What does the balance show?", "Why divide binding energy by mass number?", "How does a neutron become a proton?"]
    },
    'electrons-lab.html': {
      big: 'Electrons fill orbitals from the lowest energy up (aufbau), two per orbital with opposite spins (Pauli), one per orbital before pairing (Hund). The outer electrons explain where an element sits in the table and its trends.',
      tryThis: [
        'Build oxygen box by box. Try to pair the 2p electrons too early: which rule stops you?',
        'Build potassium. Why does the 19th electron go into 4s and not 3d?',
        'Show chromium and copper: what is different from the rule?',
        'Trends: tap Na, then compare with Cl. Which is bigger? Which holds its electrons more tightly?',
        'Find the two small dips in ionization energy across period 2 (Be→B and N→O).',
        'Ionic radius: tap Na, then Cl. Why does one shrink and the other grow when it becomes an ion?',
        'Ionization energy: select carbon and look at its successive ionization energies. Where is the big jump?',
        'Light: drop the electron from n = 3, 4, 5 and 6 to n = 2. Which line has the most energy?'
      ],
      words: [['Orbital', 'a region that holds up to 2 electrons'], ['Valence electrons', 'electrons in the highest energy level'], ['Ionization energy', 'energy to remove the first electron'], ['Electronegativity', 'pull on electrons in a bond'], ['Photon', 'a packet of light, E = hν'], ['Electron-dot structure', 'symbol with one dot per valence electron'], ['Ionic radius', 'cations smaller, anions larger than their atoms']],
      goals: ['Write electron configurations, noble-gas notation and orbital diagrams for H to Kr.', 'Use aufbau, Pauli and Hund to explain each step.', 'Draw electron-dot structures from valence electrons.', 'Explain radius, ionization energy and electronegativity trends across a period and down a group.', 'Use c = λν and E = hν, and link spectrum lines to electron jumps.'],
      flow: [['2 min', 'Predict', 'Where does the 19th electron go: 3d or 4s? Vote.'], ['6 min', 'Explore', 'Configuration: build O, K and Fe; show Cr and Cu.'], ['5 min', 'Explain', 'Trends: compare pairs and read the reason.'], ['4 min', 'Apply', 'Light: the Balmer lines, then the Exercise tab.']],
      mis: [['3d fills before 4s because 3 is smaller than 4.', '4s is lower in energy, so it fills first (K and Ca).'], ['Electrons pair up as soon as they can.', "Hund's rule: one per orbital first."], ['Atoms with more electrons are always bigger.', 'Across a period atoms get smaller: more protons pull the same level in.'], ['Red light has the most energy because it looks strong.', 'Shorter λ means more energy: violet beats red.']],
      qs: ['Why is the 4s sublevel filled before 3d?', 'Why is the first ionization energy of oxygen lower than that of nitrogen?', 'Which photon has more energy: 656 nm or 410 nm? Why?']
    },
    'charge-lab.html': {
      big: "Charge moves when electrons transfer.",
      tryThis: ["Rub the rod with wool.", "Ground the electroscope near the rod.", "Double the distance between charges.", "Hold an oil drop still."],
      words: [["Conductor", "Charge moves through this material."], ["Induction", "Charging without touching the charged object."]],
      goals: ["Explain electron transfer.", "Add forces as vectors."],
      flow: [["3 min", "Rub", "Follow the electrons."], ["4 min", "Induce", "Disconnect the ground first."], ["4 min", "Measure", "Find the net force."], ["3 min", "Balance", "Find the charge on each drop."]],
      mis: [["Protons move during rubbing.", "Electrons move between objects."]],
      qs: ["Which charges attract?", "What happens when distance doubles?", "What balances the drop’s weight?"]
    },
    'gas-laws-lab.html': {
      big: 'Gas particles are far apart and always moving. Pressure comes from their hits on the walls. Squeeze them (smaller V), heat them (higher T) or add more (bigger n) and the pressure changes in a way we can predict: PV = nRT.',
      tryThis: [
        'Boyle: halve the volume. What happens to the pressure? Record four points and look at P × V.',
        'Tick “Plot P against 1/V”. Why is it a straight line?',
        'Charles: heat the gas from 200 K to 400 K. What happens to the volume? Read the graph in °C: where does the line meet zero?',
        'Gay-Lussac: the pins hold the piston. Heat the gas and watch the hits per second and the gauge.',
        'Ideal gas: pump in more gas (n). Does PV ÷ nT change?',
        'Turn on the real gas. Make it small, cold and full: when does nitrogen stop behaving ideally?',
        'Graham: race NH₃ against HCl. Where does the white ring form? Try H₂ against CO₂.'
      ],
      words: [['Pressure', 'force of particle hits per area (kPa, atm, mmHg)'], ['Kelvin', 'T(K) = T(°C) + 273; 0 K is absolute zero'], ['Boyle’s law', 'P₁V₁ = P₂V₂ (T, n fixed)'], ['Charles’s law', 'V₁/T₁ = V₂/T₂ (P, n fixed)'], ['Gay-Lussac’s law', 'P₁/T₁ = P₂/T₂ (V, n fixed)'], ['Ideal gas constant R', '8.314 L·kPa/(mol·K) = 0.0821 L·atm/(mol·K)'], ['Effusion', 'gas escaping through a tiny hole'], ['Diffusion', 'gas spreading through another gas']],
      goals: ['State and use Boyle’s, Charles’s, Gay-Lussac’s and the combined gas laws.', 'Use the ideal gas law PV = nRT with the right value of R.', 'Explain each law with the kinetic-molecular theory.', 'Explain when real gases differ from ideal gases.', 'Use Graham’s law to compare rates of diffusion.'],
      flow: [['2 min', 'Predict', 'A sealed bag of crisps goes up a mountain. What happens and why?'], ['7 min', 'Explore', 'Gas laws: one law per pair, record 4 points each.'], ['4 min', 'Explain', 'Compare the last column of each table: what stays the same?'], ['4 min', 'Apply', 'Graham race, then the Exercise tab.']],
      mis: [['You can use °C in gas law problems.', 'Use kelvin: 20 °C to 40 °C does not double the volume.'], ['Hot gas particles get bigger.', 'They move faster; the particles themselves do not grow.'], ['Heavier gases spread faster because they push harder.', 'Lighter particles move faster at the same temperature.'], ['Gases always obey PV = nRT.', 'Real gases differ at high pressure and low temperature.']],
      qs: ['Why does the pressure of a gas double when its volume is halved?', 'Why must gas law temperatures be in kelvin?', 'Why does the white ring of NH₄Cl form closer to the HCl end?']
    },
    'organic-naming-lab.html': {
      big: 'An IUPAC name is built from the longest chain (or ring), the main functional group, and the positions of the branches, numbered to keep numbers low.',
      tryThis: [
        'Build hexane, then move one carbon to make a branch. How does the name change?',
        'Hide the name and guess first; then compare with the steps.',
        'Name challenge: get five in a row.',
        'Isomer hunt: find all isomers of C₅H₁₂.',
        'Mystery compounds: identify one bottle with as few tests as possible.',
        '3D model: build butane and turn it. Why is the chain a zig-zag and not a straight line?',
        'Load benzene. With resonance off, compare the 1.34 Å and 1.54 Å bonds, then press Flip.',
        'Turn resonance on. What happens to the bond lengths and to the π electrons?'
      ],
      words: [['Resonance hybrid', 'the real structure: an average of the Kekulé structures'], ['Delocalised', 'π electrons spread over the whole ring'], ['Parent chain', 'the longest carbon chain'], ['Substituent', 'a branch or group on the chain'], ['Functional group', 'the reactive part, e.g. –OH, –COOH'], ['Isomers', 'same formula, different structure']],
      goals: ['Name and draw alkanes, alkenes, alkynes, rings and compounds with functional groups.', 'Recognise structural and functional isomers.', 'Use lab tests to identify a family.'],
      flow: [['2 min', 'Predict', 'Show two structures with the same formula. Same compound?'], ['6 min', 'Explore', 'Build & name in pairs.'], ['4 min', 'Explain', 'Isomer hunt on the board.'], ['3 min', 'Apply', 'Mystery compounds.']],
      mis: [['The longest chain is the one drawn straight.', 'The builder counts bends too.'], ['Numbering always starts from the left.', 'Lowest locants decide the direction.'], ['Branches are listed in the order of their numbers.', 'They go in alphabetical order (ethyl before methyl); di-, tri- are not counted.']],
      qs: ['Why do butane and 2-methylpropane boil at different temperatures?', 'Which test separates an aldehyde from a ketone?']
    },
    'pulse-at-a-boundary.html': {
      big: 'When a pulse reaches a boundary, part reflects and part is transmitted. A heavier (slower) medium flips the reflected pulse; a lighter one does not.',
      tryThis: [
        'Spring 2: choose Lighter. Is the reflected pulse upright or inverted?',
        'Now choose Heavier. What changed?',
        'Wall: how much passes through?',
        'Same: why is there no reflection?',
        'Drag the knob on the pulse down to send an upside-down pulse. Does the rule still hold?'
      ],
      words: [['Incident', 'the pulse that arrives'], ['Reflected', 'the pulse that comes back'], ['Transmitted', 'the pulse that passes into the second medium'], ['Inverted', 'flipped upside down']],
      goals: ['Predict whether the reflected pulse is inverted.', 'Compare speeds and widths of transmitted pulses.', 'Explain energy sharing at a boundary.'],
      flow: [['2 min', 'Predict', 'Pulse into a heavier rope: upright or flipped?'], ['6 min', 'Explore', 'All four set-ups.'], ['4 min', 'Explain', 'Fill a table: reflected/transmitted, upright/inverted.'], ['3 min', 'Apply', 'Light → water: where does light reflect?']],
      mis: [['All of the pulse reflects.', 'Most boundaries share the energy.'], ['The transmitted pulse is inverted.', 'Only the reflected pulse can invert.'], ['The reflected pulse is always upside down.', 'Only at a fixed end or going into a heavier string; at a free end or a lighter string it stays upright.'], ['The pulse keeps its speed in the second string.', 'Its speed depends on the new string: slower in a heavier string, faster in a lighter one.']],
      qs: ['Why is the transmitted pulse narrower in a slower medium?', 'What would a perfectly matched boundary look like?']
    },
    'reaction-rates-lab.html': {
      big: 'Particles must collide with enough energy (≥ Ea) and the right orientation. Temperature, concentration, surface area and catalysts change how many collisions succeed each second.',
      tryThis: [
        'Run at 300 K and keep the run. Repeat at 500 K. Compare the curves.',
        'Watch the share that react: does it change with concentration? With temperature?',
        'Solid A: compare one lump with powder.',
        'Energy view: move Temperature 2 up by 10 K. How much bigger is the shaded area?',
        'Add a catalyst in the energy diagram. What happens to ΔH?',
        'Find the rate law for 2NO + O₂ from three trials.'
      ],
      words: [['Activation energy Ea', 'minimum energy for a successful collision'], ['Rate', '−Δ[A] ÷ Δt'], ['Catalyst', 'lowers Ea, not used up'], ['Rate law', 'rate = k[A]^m[B]^n']],
      goals: ['Explain rate using collision theory.', 'Explain why a small temperature rise has a big effect (energy distribution).', 'Describe the effect of surface area and catalysts.', 'Find orders and k by the method of initial rates.'],
      flow: [['2 min', 'Predict', 'Why do we keep milk in the fridge?'], ['6 min', 'Explore', 'Collision box: four kept runs.'], ['4 min', 'Explain', 'Energy view: shaded area beyond Ea.'], ['3 min', 'Apply', 'Rate law tab, one reaction.']],
      mis: [['Higher temperature only makes more collisions.', 'The share that react rises far more.'], ['A catalyst gives particles more energy.', 'It lowers Ea; the curve does not change.'], ['Doubling a concentration always doubles the rate.', 'Only if the reaction is first order in it: zero order, no change; second order, 4 times.']],
      qs: ['Why does powdered sugar burn faster than a sugar cube?', 'Why does the rate fall as the reaction goes on?']
    },
    'resonance-on-a-string.html': {
      big: 'A string resonates when the driving frequency matches one of its natural frequencies, fₙ = n v ÷ 2L, giving standing waves with nodes and antinodes.',
      tryThis: [
        'Sweep 1 → 60 Hz and watch the resonance curve. How many peaks?',
        'Stop at the first peak. Count nodes and antinodes.',
        'Change the length L. Do the peaks move left or right?',
        'Choose a heavier string. What happens to v and the resonant frequencies?',
        'Show the predicted curve: does it match your peaks?'
      ],
      words: [['Resonance', 'large amplitude at a natural frequency'], ['Node', 'a point that does not move'], ['Antinode', 'a point of maximum swing'], ['Harmonic', 'fₙ = n f₁']],
      goals: ['Identify resonant frequencies and harmonics.', 'Relate nodes and antinodes to wavelength.', 'Use fₙ = n v ÷ 2L.'],
      flow: [['2 min', 'Predict', 'Pushing a swing: when do small pushes make big swings?'], ['6 min', 'Explore', 'Sweep and find the peaks.'], ['4 min', 'Explain', 'Draw harmonics 1–3 and count λ/2.'], ['3 min', 'Apply', 'Guitar string: shorten L, what happens to the pitch?']],
      mis: [['Any frequency makes a standing wave.', 'Only the peaks of the curve do.'], ['Nodes are where the string is fixed only.', 'Higher harmonics have nodes in the middle too.'], ['A stronger driver changes the resonant frequencies.', 'They depend on the length, tension and mass of the string (fₙ = n v / 2L), not on the amplitude.']],
      qs: ['Why does pressing a guitar string raise the pitch?', 'Why can soldiers break a bridge by marching in step?']
    },
    'titration-lab.html': {
      big: 'During a dilution the moles of solute stay the same (C₀V₀ = CV). In a titration the reagents react in their stoichiometric ratio at the equivalence point, so a measured volume gives an unknown concentration.',
      tryThis: [
        'Dilution: choose an Erlenmeyer flask on purpose and press Check. Why is it refused?',
        'Find a pipette and flask that give the dilution factor, then do the protocol without a wrong step.',
        'Fill to the line drop by drop in the magnifier without going over.',
        'Prepare a solution from a solid: calculate m = C × V × M, weigh it, follow the steps.',
        'Titration: do a fast rough trial, then two accurate trials that agree within 0.10 mL.',
        'Try methyl orange with CH₃COOH. Why does it change colour too early?',
        'Redox: titrate Fe²⁺ with KMnO₄. What tells you the end point without an indicator?',
        'Real lab: after a real titration, type your burette readings. Is the true value inside your margin of error? If not, which mistake explains it?'
      ],
      words: [['Dilution factor f', 'C₀ / C = V / V₀'], ['Volumetric flask', 'holds exactly V at the line'], ['Equivalence point', 'reagents in stoichiometric ratio'], ['End point', 'where the indicator changes colour'], ['Concordant', 'trials within 0.10 mL'], ['Margin of error', 'the ± range your glassware allows: random error'], ['Systematic error', 'a mistake that pushes every result the same way']],
      goals: ['Choose suitable glassware for a dilution and justify the choice with f = V / V₀.', 'Describe the protocols for dilution, preparation from a solid, and titration in the right order.', 'Read a burette at the bottom of the meniscus and record concordant results.', 'Use ATSR at the equivalence point to find an unknown concentration (acid–base and redox).', 'Choose an indicator from the pH curve.'],
      flow: [['3 min', 'Predict', 'Show three glassware sets from the Challenge tab; students vote which one dilutes correctly.'], ['5 min', 'Explore', 'Tab 1 in pairs: dilution with the protocol.'], ['5 min', 'Explain', 'Tab 3 on the board: a rough trial, then an accurate one; point at the pH curve and the indicator range.'], ['2 min', 'Apply', 'Students calculate the unknown and press Check.']],
      mis: [['Any flask with a 250 mL mark is fine for a dilution.', 'The lab refuses Erlenmeyer flasks and beakers and explains why.'], ['The end point is always at pH 7.', 'The weak-acid curve shows equivalence near pH 8.7.'], ['Rinsing the pipette with water is cleaner.', 'Step feedback: rinse with the stock so it is not diluted.'], ['More indicator makes the result more accurate.', 'Indicator range vs. equivalence pH is what matters.']],
      qs: ['Why does the pink colour disappear when you swirl, until the very end?', 'Why must the flask be filled drop by drop at the end?', 'How would forgetting to rinse the burette with NaOH change your result?']
    },
    'torque-lab.html': {
      big: 'Torque is the turning effect of a force: τ = F r sin θ. Push far from the pivot and at 90° for the biggest torque. Balanced torques give rotational equilibrium.',
      tryThis: [
        'Push the door near the hinge, then at the knob with the same force. Compare τ.',
        'Change the angle to 45°, then to 0°. What happens to the lever arm?',
        'Seesaw: a heavy child and a light child. Where must each sit to balance?',
        'Lever lab: put bricks on the plank, predict which side goes down, then remove the supports.',
        'Lever lab: find the mass of mystery brick A by balancing it with known bricks.',
        'Challenge: solve one question before showing the solution.'
      ],
      words: [['Torque τ', 'turning effect, N·m'], ['Lever arm', 'perpendicular distance from pivot to the force line'], ['Pivot', 'the axis of rotation'], ['Equilibrium', 'clockwise τ = counter-clockwise τ']],
      goals: ['Calculate τ = F r sin θ.', 'Explain the lever arm.', 'Apply balanced torques to a seesaw.'],
      flow: [['2 min', 'Predict', 'Why are door handles far from the hinges?'], ['5 min', 'Explore', 'Door tab presets.'], ['5 min', 'Explain', 'Seesaw: m₁r₁ = m₂r₂.'], ['3 min', 'Apply', 'Challenge tab.']],
      mis: [['A bigger force always gives a bigger torque.', 'Not if r is tiny or θ = 0.'], ['Torque and force are the same.', 'Torque also depends on where and how you push.'], ['A seesaw balances when both sides have the same mass.', 'It balances when the torques are equal: m₁ r₁ = m₂ r₂, so a lighter child sits further out.']],
      qs: ['Why are spanners long?', 'Where would you push to open a door with the least force?']
    },
    'wave-speed-lab.html': {
      big: 'The speed of a wave depends on the medium (tension and mass of the string), not on how fast or how hard you shake it: v = f λ.',
      tryThis: [
        'Oscillate at 1 Hz. Measure λ with the ruler and calculate v = f λ.',
        'Double the frequency. What happens to λ? To v?',
        'Pulse race: a bigger pulse vs a smaller pulse on the same string. Which arrives first?',
        'Make string A tighter. Now which arrives first?',
        'Sound tab: does a higher note travel faster?'
      ],
      words: [['Wavelength λ', 'length of one full wave'], ['Frequency f', 'waves per second, Hz'], ['Wave speed v', 'v = f λ'], ['Tension', 'how tightly the string is pulled']],
      goals: ['Measure λ and T and calculate v = f λ.', 'Show that v depends on the medium, not on f or amplitude.', 'Explain why λ changes when f changes.'],
      flow: [['2 min', 'Predict', 'Does shaking faster make the wave travel faster? Vote.'], ['6 min', 'Explore', 'String lab measurements.'], ['4 min', 'Explain', 'Pulse race results table.'], ['3 min', 'Apply', 'Sound tab and Challenge.']],
      mis: [['Higher frequency means faster wave.', 'Same string, same speed; λ gets shorter.'], ['Bigger pulses travel faster.', 'The race shows a tie.'], ['The wave carries the string along with it.', 'Each bead only moves up and down; the energy moves along the string.']],
      qs: ['Why do all notes from a band reach you at the same time?', 'How could you make a wave travel faster on a rope?']
    }
  };

  var file = (location.pathname.split('/').pop() || 'index.html').split('?')[0];
  var G = GUIDES[file];
  if (!G) return;
  /* answers to the discussion questions, in the same order (for the answer key and "Reveal answers") */
  var ANSWERS = {
    'capacitors-lab.html': ['The slope gives capacitance. Here 30.1 µC / 12 V ≈ 2.5 µF.', 'Divide charge by voltage. (2.4 × 10⁻⁶ C) / 40 V = 6.0 × 10⁻⁸ F.', 'For fixed plates and dielectric, charge doubles. Capacitance stays the same.'],
    'chemical-change-lab.html': ['No. Steam is still water (H₂O), and cooling turns it back. You would need evidence of a NEW substance: a gas with new properties, a colour change, a precipitate, or heat or light given out.', 'The carbon dioxide gas made in the reaction escapes into the air and takes its mass with it. In the closed flask the gas stays in, so the mass does not change.', 'The number of atoms of each element, so the total mass. Only the way the atoms are joined changes.'],
    'chemical-equilibrium-lab.html': ['The system shifts towards N₂O₄ to use up some of the added NO₂, but only partly. K stays the same, so [NO₂] settles higher than before, but lower than just after you added it.', 'ΔH is not zero, so temperature changes the forward and reverse rates by different amounts and their ratio K changes. Pressure and concentration only move the amounts; at the new equilibrium the ratio is the same K.', 'The equilibrium keeps shifting forwards: more NO₂ turns into N₂O₄ until almost all of it is used up. The reaction goes almost to completion.'],
    'enthalpy-lab.html': ['Water has a very high specific heat (4.18 J/g·°C): it takes in a lot of heat for a small rise in temperature.', 'Enthalpy depends only on the start and the end, not on the path (Hess’s law). Adding the equations adds their ΔH.', 'Positive (ΔH > 0): the change is endothermic and takes heat from your hand.'],
    'entropy-lab.html': ['There are only a few ways to put every molecule in one corner, and astronomically more ways to spread them out. The chance is about (½)^N, with N ≈ 10²⁷.', 'The ions spread out through the water, so there are far more ways to arrange them than in the ordered crystal.', 'Freezing gives out heat (ΔH < 0). Below 0 °C the term −TΔS is smaller than |ΔH|, so ΔG = ΔH − TΔS < 0.'],
    'equilibrium-table-lab.html': ['As products form, the reverse reaction speeds up until it is as fast as the forward one. This happens at x_f < x_max, and then the amounts stop changing.', 'Only 67 % of the greatest possible amount of ester forms: the yield is 67 %.', 'Use an excess of the acid or the alcohol, or remove the water (or the ester) as it forms.'],
    'esterification-lab.html': ['Removing a product makes Q smaller than K, so the forward reaction carries on until the limiting reagent is used up.', 'The bulky groups around the C–OH get in the way (steric hindrance), so the equilibrium lies almost completely on the side of the reactants: a yield of about 5 %.', 'Hydrolysis (ester + water) is slow and limited: it stops at equilibrium. Saponification (ester + hydroxide, e.g. NaOH) is complete and gives an alcohol and a carboxylate ion (soap).'],
    'five-types-of-chemical-reactions.html': ['A more reactive metal gives up electrons more easily, so it can push the ions of a less reactive metal out of a compound, but not the other way round (the activity series).', 'Synthesis: iron + oxygen → iron oxide, slowly and without a flame. Combustion is the fast burning of a fuel.'],
    'galvanic-cell-lab.html': ['Without the bridge, ions cannot move to keep each beaker neutral. Charge builds up, the circuit is open, and the electrons stop flowing.', 'The blue Cu²⁺ ions are reduced to copper metal on the cathode, so there are fewer of them in the solution.', 'The two metals furthest apart on the E° scale, because E°cell = E°cathode − E°anode. For example Zn and Ag: 0.80 − (−0.76) = 1.56 V.'],
    'keplers-laws.html': ['Equal areas in equal times: near the Sun the line to the Sun is short, so the comet must move faster to sweep the same area.', 'T² ∝ a³, so T ∝ a^1.5: 2^1.5 ≈ 2.8 times longer.'],
    'charge-lab.html': ["Unlike charges attract.", "The force falls to one quarter.", "The upward electric force."],
    'gas-laws-lab.html': ['Halving the volume halves the space, so the particles hit the walls twice as often: the pressure doubles.', 'Volume and pressure are proportional to the kelvin temperature; at 0 K they would be zero. Celsius has the wrong zero.', 'HCl (36.46 g/mol) is heavier than NH₃ (17.03 g/mol), so it moves more slowly and the gases meet nearer the HCl end.'],
    'solutions-lab.html': ["The solution holds more solute than it can at that temperature; the seed gives the particles a surface to build a crystal on, so the extra solute comes out until the solution is just saturated.", "Each CaCl₂ unit splits into three ions (Ca²⁺ and 2 Cl⁻), and colligative properties depend only on the number of dissolved particles.", "Gases such as oxygen dissolve less in warm water, so there is less oxygen for the fish to breathe."],
    'acids-bases-ph-lab.html': ["HCl ionises completely, so [H⁺] = 0.10 M; acetic acid ionises only about 1 %, so [H⁺] is much smaller.", "[H⁺] = 1.0 × 10⁻³ M, so [OH⁻] = Kw ÷ [H⁺] = 1.0 × 10⁻¹¹ M (pOH = 11.00).", "NH₄⁺ is the conjugate acid of the weak base NH₃; it gives H⁺ to water: NH₄⁺ + H₂O ⇌ NH₃ + H₃O⁺."],
    'ionic-compounds-lab.html': ["Each Al loses 3 electrons (Al³⁺) and each S gains 2 (S²⁻). 2 × (+3) = +6 and 3 × (−2) = −6, so the charges cancel.", "Mg²⁺ and O²⁻ have twice the charges of Na⁺ and Cl⁻ and are smaller, so they attract much more strongly.", "In a metal the cations slide past each other in the sea of electrons; in an ionic crystal the shift brings like charges next to each other and they repel, so it splits."],
    'solid-state-lab.html': ["Free electrons.", "Forward bias.", "The base current."],
    'molecule-shapes-lab.html': ["CO₂ has 16 valence electrons. With single bonds the carbon would have only 4 electrons, so each oxygen shares a second pair: O=C=O gives every atom an octet.", "Water has two lone pairs on oxygen; lone pairs repel more than bonding pairs and squeeze the H–O–H angle to 104.5°.", "The four polar bonds point to the corners of a tetrahedron, so their dipoles cancel and there is no positive or negative end."],
    'mole-lab.html': ["Both have 6.02 × 10²³ atoms, but each gold atom is much heavier (197 g/mol against 12.01 g/mol).", "Change each reactant’s mass to moles, divide by its coefficient (or use the mole ratio): the reactant that can make less product is limiting.", "Only then has all the water been driven off; otherwise the anhydrous mass is too high and x comes out too small."],
    'density-lab.html': ["Density is an intensive property: every piece of the same metal has the same density, whatever its size; mass depends on the amount.", "The metal pushes aside (displaces) its own volume of water, so the water rises by exactly that volume.", "The zero after the decimal point shows the reading was made to the nearest 0.1 mL; it is a measured digit."],
    'mixtures-lab.html': ["Dissolved salt particles are far smaller than the holes in the filter paper, so they pass through with the water.", "Dry salt and sand would both stay on the paper; water dissolves the salt so only the sand is caught.", "The single black spot separates into several coloured spots that travel different distances (different Rf values)."],
    'atom-lab.html': ["They hit, or came very close to, a tiny, dense, positive nucleus that repelled them strongly; most of the atom is empty space, so most passed straight through.", "Both have 6 protons and 6 electrons, so they are carbon and react the same way; carbon-14 has 8 neutrons and carbon-12 has 6.", "It is the weighted average of chlorine-35 (about 76 %) and chlorine-37 (about 24 %), so it is closer to 35."],
    'redox-lab.html': ["Fe: it loses electrons (0 → +2), so it is oxidized and acts as the reducing agent.", "x + 4(−2) = −1, so x = +7.", "To balance the oxygen atoms with water and then the hydrogen atoms with H⁺, which are present in acid solution."],
    'electrolysis-lab.html': ["The cell itself pushes electrons the other way with 1.10 V; the supply must overcome that to force the non-spontaneous reaction.", "In water, H₂O is reduced (to H₂ and OH⁻) more easily than Na⁺; molten NaCl has no water, so Na⁺ must be reduced.", "At the cathode, where Ag⁺ ions gain electrons and form silver metal on it."],
    'organic-reactions-lab.html': ["H and OH add to the two carbons of the double bond and only one product forms; the double bond becomes single.", "Ethene has a C=C double bond that Br₂ adds across, using up the brown bromine; ethane has only single bonds.", "It is the monomer vinyl chloride (CH₂=CHCl) with the double bond opened up: –CH₂–CHCl–."],
    'nuclear-lab.html': ["It has too many neutrons for its protons (above the band); beta decay turns a neutron into a proton, making nitrogen-14.", "8.0 × (½)³ = 1.0 g.", "They absorb neutrons, so fewer neutrons cause new fissions and the chain reaction stays steady (critical) instead of growing."],
    'states-of-matter-lab.html': ["The energy goes into breaking the attractions between the molecules (into potential energy), not into making them move faster, so the temperature stays the same until all the water is vapor.", "Water molecules form hydrogen bonds with each other; methane molecules only have weak dispersion forces, so much less energy is needed to separate them.", "The triple point of CO₂ is at 5.11 atm. Below that pressure liquid CO₂ cannot exist, so the solid turns straight into gas."],
    'roller-coaster-lab.html': ["Without friction, mgh = ½mv². Mass cancels, so the speed depends only on the height lost.", "Starting from rest, the cart has only its initial gravitational potential energy. A taller hill requires more energy than it has.", "Friction turns part of the mechanical energy into thermal energy, so KE + GPE goes down while the total energy stays the same."],
    'motion-graphs-lab.html': ["The gaps between the dots get bigger each second.", "The acceleration is constant (−9.8 m/s²), so the slope never changes; v passes through zero at the top and becomes negative on the way down.", "During the reaction time the car still moves at full speed: 25 m/s × 0.45 s = 11 m before the brakes even start.", "Speed is 49 m/s. Distance is 122.5 m.", "With up positive, vf = −83.6 m/s and dy = −345.1 m.", "Height = 24 × 7 + 4.9 × 7² = 408.1 m.", "Time is 11.95 s. Impact velocity is −117.1 m/s.", "Displacement and average velocity are zero. Distance and average speed are positive.", "It passes twice. Speeds match and velocity signs differ."],
    'forces-lab.html': ["The pushes are equal and opposite: 100 N − 100 N = 0 N.", "The slope is acceleration. With the same Fnet, a = Fnet/m is smaller for a larger mass.", "The scale reads 0 N. The real weight is still Fg = mg.", "Upward drag equals downward weight. Fnet = 0, so a = 0.", "Earth pulls the ball down and the ball pulls Earth up. The table pushes the ball up and the ball pushes the table down."],
    'ramp-friction-lab.html': ["Static friction matches the push in the opposite direction.", "Friction stays 49 N. The net force is 98 − 49 = 49 N, so the box accelerates.", "Measure the angle φ at the start of sliding. Then μs = tan φ.", "It points opposite the resultant and has the same size."],
    'projectile-circular-lab.html': ["They start at the same height with vy = 0, and gravity gives both the same downward acceleration.", "Its direction changes all the time. The acceleration points to the centre.", "4.1 m/s at 11° north of east."],
    'momentum-lab.html': ["The same change in momentum spread over a longer time needs a smaller force.", "Momentum is conserved in both; kinetic energy only in the elastic one.", "12.3 m/s at 56° north of east."],
    'optics-lab.html': ["No. Real rays must converge at the screen. / لا. يجب أن تتلاقى الأشعة الحقيقية على الشاشة.", "A concave, diverging lens. / عدسة مقعّرة مفرّقة."],
    'fluids-lab.html': ["Water supplies 9.8 N upward. The scale supplies the rest. / يؤثر الماء بقوة 9.8 N إلى أعلى ويؤثر الميزان بباقي القوة.", "Faster flow at the throat has lower static pressure. / تزداد السرعة في المقطع الضيق فينخفض الضغط السكوني."],
    'waveoptics-lab.html': ["Air to oil, at the top. / من الهواء إلى الزيت عند السطح العلوي.", "It measures the distance between the first minima. / لقياس المسافة بين أول هدبين مظلمين."],
    'magnetism-lab.html': ["The external field aligns the iron's random magnetic domains so their fields add together.", "One-third of B₁ (B₁ ÷ 3), because the field around a long straight wire falls off as 1/r.", "Past the vertical position (90°), the forces on the two sides of the coil would pull it back the other way unless the commutator reverses the current every half turn."],
    'shm-lab.html': ["The slope ΔF/Δx equals the spring constant k (in N/m), and the triangular area under the line (½ × base × height = ½ x × kx) equals the elastic potential energy PE = ½kx² (in J).", "The period doubles, because T = 2π√(m/k) and √4 = 2.", "Human reaction-time error at start and stop is spread across 10 periods instead of 1, dividing the timing uncertainty in T by 10."],
    'sound-lab.html': ["Because the positive direction is from the source to the detector, moving away makes vs negative (vs < 0), so the denominator (v − vs) is larger than v and fd is lower than fs.", "Open at both ends: L = λ/2, so λ = 2 × 0.39 m = 0.78 m. Closed at one end: L = λ/4, so λ = 4 × 0.39 m = 1.56 m (one octave lower).", "The pressure node / displacement antinode forms slightly above the open rim of the tube. Subtracting L₂ − L₁ cancels that end offset and gives an exact half-wavelength λ/2."],
    'generators-lab.html': ["When the loop is perpendicular to the field.", "The continuous aluminium ring jumps.", "The winding with more turns."],
    'power-circuits-lab.html': ["Energy and cost increase. Power stays constant.", "The voltage across each branch.", "More current increases the series wire drop."],
    'quantum-lab.html': ["Toward shorter wavelengths.", "Planck’s constant in compatible units.", "Hydrogen levels three through six to level two."],
    'charged-waves-lab.html': ["The electric and magnetic forces cancel.", "The ion travels around a semicircle.", "Both fields are perpendicular to travel and each other."],
    'binding-energy-lab.html': ["Free nucleons outweigh the bound nucleus.", "It compares binding per nucleon across different nuclei.", "The weak interaction changes a down quark into an up quark."],
    'electrons-lab.html': ['4s is lower in energy than 3d, so the aufbau principle fills it first.', 'Oxygen’s fourth 2p electron has to pair up in an orbital that already has one electron. The two repel, so it is easier to remove.', '410 nm: a shorter wavelength means a higher frequency, and E = hν, so more energy (about 4.85 × 10⁻¹⁹ J against 3.03 × 10⁻¹⁹ J).'],
    'kinetics-lab.html': ['The reagents are used up, so collisions become rarer and the rate (the slope) falls to zero when the limiting reagent is gone.', 'If H₂O₂ is the limiting reagent, n(I₂)max doubles. If iodide is limiting, it stays the same.', 'Cold water slows the reaction almost to a stop, so the amount you measure is the amount at that moment.'],
    'organic-naming-lab.html': ['Same formula, C₄H₁₀, but a different shape. The straight chain has more surface contact and stronger London forces, so butane boils higher (about −1 °C, against about −12 °C).', 'Tollens’ reagent (silver mirror) or Fehling’s solution (red precipitate): positive with an aldehyde, negative with a ketone.'],
    'pulse-at-a-boundary.html': ['The pulse lasts the same time, but in a slower medium it travels a shorter distance in that time: width = speed × duration.', 'The same mass per metre on both sides (the same speed): nothing reflects, and the whole pulse passes through unchanged (R = 0, T = 1).'],
    'reaction-rates-lab.html': ['Powder has a much bigger surface area: more particles meet oxygen, so there are more collisions each second.', 'The reactants are used up, so their concentrations fall and there are fewer collisions each second.'],
    'resonance-on-a-string.html': ['Pressing shortens the vibrating length L. Since f₁ = v ÷ 2L, the frequency goes up.', 'If their steps match a natural frequency of the bridge, every step adds energy at the right moment: resonance builds a huge swing.'],
    'titration-lab.html': ['Until the end the acid in the flask is in excess and neutralises the base you add. The pink stays only when no acid is left, just past the equivalence point.', 'So that you do not go past the line: the bottom of the meniscus must sit exactly on the mark for the volume to be right.', 'Water left in the burette dilutes the NaOH, so you need a bigger volume, and the acid concentration you calculate comes out too high.'],
    'torque-lab.html': ['A longer lever arm r gives a bigger torque, τ = F r, for the same force, so you need less force.', 'At the edge furthest from the hinges, pushing at 90° to the door.'],
    'wave-speed-lab.html': ['All sounds travel at the same speed in the same air (about 340 m/s). The frequency changes the wavelength, not the speed.', 'Pull it tighter (more tension) or use a lighter rope (less mass per metre): v = √(T ÷ μ).']
  };
  var A = ANSWERS[file] || [];

  var css = '' +
    '.lg-btn{position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:max(14px,env(safe-area-inset-bottom,0px));z-index:60;display:flex;align-items:center;gap:8px;' +
    'font:700 15px/1 var(--body,system-ui,-apple-system,"Segoe UI",sans-serif);padding:12px 16px;border-radius:999px;border:0;cursor:pointer;background:#0A6A88;color:#fff;box-shadow:0 6px 18px rgba(0,0,0,.22)}' +
    '.lg-btn:focus-visible,.lg-x:focus-visible,.lg-tab:focus-visible,.lg-pres:focus-visible{outline:3px solid #F59E5B;outline-offset:2px}' +
    '.lg-btn .q{width:20px;height:20px;border-radius:50%;background:#fff;color:#0A6A88;display:inline-flex;align-items:center;justify-content:center;font-size:13px}' +
    '.lg-back{position:fixed;inset:0;background:rgba(0,0,0,.35);z-index:70}' +
    '.lg-panel{position:fixed;top:0;right:0;bottom:0;width:min(440px,100vw);z-index:71;background:Canvas;color:CanvasText;box-shadow:-10px 0 30px rgba(0,0,0,.25);display:flex;flex-direction:column;' +
    'font:16px/1.5 var(--body,system-ui,-apple-system,"Segoe UI",sans-serif);padding-top:env(safe-area-inset-top,0px)}' +
    '.lg-head{display:flex;justify-content:space-between;align-items:center;gap:8px;padding:14px 16px 8px}' +
    '.lg-head b{font-size:18px}' +
    '.lg-x{border:1.5px solid color-mix(in srgb,CanvasText 25%,transparent);background:none;color:inherit;border-radius:9px;padding:6px 12px;font:600 14px var(--body,system-ui);cursor:pointer}' +
    '.lg-tabs{display:flex;gap:4px;padding:0 16px;border-bottom:1.5px solid color-mix(in srgb,CanvasText 18%,transparent)}' +
    '.lg-tab{border:0;background:none;color:inherit;opacity:.65;padding:10px 12px;font:700 15px var(--body,system-ui);border-bottom:3px solid transparent;margin-bottom:-1.5px;cursor:pointer}' +
    '.lg-tab[aria-selected="true"]{opacity:1;border-bottom-color:#0A6A88}' +
    '.lg-body{overflow:auto;padding:14px 16px 28px;display:flex;flex-direction:column;gap:14px}' +
    '.lg-big{margin:0;padding:12px 14px;border-left:4px solid #0A6A88;background:color-mix(in srgb,#0A6A88 10%,transparent);border-radius:0 10px 10px 0;font-weight:600}' +
    '.lg-body h3{margin:4px 0 0;font-size:13px;letter-spacing:.08em;text-transform:uppercase;opacity:.7}' +
    '.lg-list{list-style:none;margin:0;padding:0;display:flex;flex-direction:column;gap:6px}' +
    '.lg-list label{display:flex;gap:10px;align-items:flex-start;padding:8px 10px;border-radius:10px;border:1.5px solid color-mix(in srgb,CanvasText 14%,transparent);cursor:pointer}' +
    '.lg-list input{width:18px;height:18px;margin:2px 0 0;flex:none;accent-color:#0A6A88}' +
    '.lg-list input:checked+span{text-decoration:line-through;opacity:.6}' +
    '.lg-words{display:flex;flex-wrap:wrap;gap:6px}' +
    '.lg-words span{border:1.5px solid color-mix(in srgb,CanvasText 18%,transparent);border-radius:9px;padding:5px 9px;font-size:14px}' +
    '.lg-prog{font:600 13px ui-monospace,monospace;opacity:.75}' +
    '.lg-flow{margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:8px}' +
    '.lg-flow li{display:grid;grid-template-columns:4.2em 1fr;gap:2px 10px;padding:8px 10px;border-radius:10px;background:color-mix(in srgb,CanvasText 5%,transparent)}' +
    '.lg-flow .t{font:600 13px ui-monospace,monospace;opacity:.75;grid-row:span 2}' +
    '.lg-mis{margin:0;padding-left:1.2em;display:flex;flex-direction:column;gap:8px}' +
    '.lg-mis small{display:block;opacity:.75}' +
    '.lg-watch{list-style:none;padding-left:0}.lg-watch li{border-left:4px solid #D98A00;padding:4px 0 4px 10px}.lg-watch li b{color:#B36B00;font-size:.82em;letter-spacing:.04em;text-transform:uppercase;display:block}' +
    '[data-theme="dark"] .lg-watch li b,.dark .lg-watch li b{color:#F2B84B}@media (prefers-color-scheme:dark){html:not([data-theme="light"]) .lg-watch li b{color:#F2B84B}}' +
    '.lg-ol{margin:0;padding-left:1.3em;display:flex;flex-direction:column;gap:5px}' +
    '.lg-pres{align-self:flex-start;border:1.5px solid #0A6A88;background:none;color:inherit;border-radius:9px;padding:8px 12px;font:700 14px var(--body,system-ui);cursor:pointer}' +
    'html.lg-present{font-size:125%}html.lg-present body{font-size:1.15em}html.lg-present .lede,html.lg-present footer{display:none!important}' +
    '.lg-btn,.lg-panel button{width:auto!important;min-width:0!important;margin:0!important;text-transform:none!important;letter-spacing:normal!important;flex:none}' +
    '.lg-btn{left:auto!important;top:auto!important}' +
    '.lg-panel label{width:auto!important;margin:0!important;text-transform:none!important;letter-spacing:normal!important;font-size:inherit!important;color:inherit!important}' +
    '.lg-qs{margin:0;padding-left:1.3em;display:flex;flex-direction:column;gap:10px}' +
    '.lg-qs .a{display:block;margin-top:5px;padding:7px 10px;border-radius:8px;background:color-mix(in srgb,#3898A8 12%,transparent);border-left:3px solid #3898A8;font-size:14.5px}' +
    '.lg-panel .lg-qs .a[hidden]{display:none!important}' +
    '.lg-row{display:flex;flex-wrap:wrap;gap:8px}' +
    '.lg-act{border:1.5px solid color-mix(in srgb,CanvasText 25%,transparent);background:none;color:inherit;border-radius:9px;padding:8px 12px;font:700 14px var(--body,system-ui);cursor:pointer}' +
    '.lg-act.pri{background:#0A6A88;border-color:#0A6A88;color:#fff}' +
    '.lg-print{display:none}' +
    '@media print{.lg-btn{display:none}' +
    'body>*:not(.lg-print){display:none!important}html,body{background:#fff!important;padding:0!important;margin:0!important;height:auto!important}' +
    '.lg-print{display:block!important;color:#111;font:11.5pt/1.45 "Atkinson Hyperlegible",system-ui,sans-serif}' +
    '.lg-print h1{font:800 20pt/1.1 "Bricolage Grotesque",system-ui,sans-serif;margin:0 0 2pt}' +
    '.lg-print .ey{margin:0;color:#444;font-size:10pt}' +
    '.lg-print .who{display:flex;gap:18pt;margin:10pt 0 12pt;font-size:10.5pt}.lg-print .who span{flex:1;border-bottom:1px solid #999;padding-bottom:2pt}' +
    '.lg-print h2{font:700 12.5pt/1.2 "Atkinson Hyperlegible",system-ui,sans-serif;margin:14pt 0 6pt;border-bottom:1.5px solid #111;padding-bottom:2pt}' +
    '.lg-print ol,.lg-print ul{margin:0;padding-left:16pt}.lg-print li{margin:0 0 8pt;break-inside:avoid}' +
    '.lg-print .ln{display:block;border-bottom:1px solid #bbb;height:19pt}' +
    '.lg-print .ans{display:block;margin-top:3pt;font-style:italic;color:#0A4F66}' +
    '.lg-print .tick{display:inline-block;width:10pt;height:10pt;border:1.2px solid #111;margin-right:6pt;vertical-align:-1pt}' +
    '.lg-print .big{margin:8pt 0 0;padding:6pt 9pt;border-left:3pt solid #0A6A88;background:#EEF5F7}' +
    '.lg-print .words{display:grid;grid-template-columns:1fr 1fr;gap:3pt 16pt;font-size:10.5pt}' +
    '.lg-print .foot{display:flex;align-items:center;gap:10pt;margin-top:14pt;font-size:9.5pt;color:#444}.lg-print .foot svg{width:62pt;height:62pt}' +
    '@page{size:A4;margin:14mm}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var KEY = 'lg:' + file;
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || '{}'); } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }
  var state = load();
  try { if (localStorage.getItem('lg:present') === '1') document.documentElement.classList.add('lg-present'); } catch (e) {}

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function studentHTML() {
    var done = state.done || {};
    var n = G.tryThis.filter(function (_, i) { return done[i]; }).length;
    return '<p class="lg-big">' + esc(G.big) + '</p>' +
      '<h3>Try this</h3><span class="lg-prog" id="lgProg">' + n + ' of ' + G.tryThis.length + ' done</span>' +
      '<ul class="lg-list">' + G.tryThis.map(function (t, i) { return '<li><label><input type="checkbox" data-i="' + i + '"' + (done[i] ? ' checked' : '') + '><span>' + esc(t) + '</span></label></li>'; }).join('') + '</ul>' +
      '<h3>Watch out: common mistakes</h3><ul class="lg-mis lg-watch">' + G.mis.map(function (m) { return '<li><b>Not true</b>“' + esc(m[0]) + '”<small>' + esc(m[1]) + '</small></li>'; }).join('') + '</ul>' +
      '<h3>Words to know</h3><div class="lg-words">' + G.words.map(function (w) { return '<span><b>' + esc(w[0]) + '</b>: ' + esc(w[1]) + '</span>'; }).join('') + '</div>' +
      '<h3>Questions to try</h3><ol class="lg-qs">' + G.qs.slice(0, 3).map(function (q, i) { return '<li>' + esc(q) + (A[i] ? '<span class="a" hidden>' + esc(A[i]) + '</span>' : '') + '</li>'; }).join('') + '</ol>' +
      '<div class="lg-row">' + (A.length ? '<button type="button" class="lg-act" data-reveal>Reveal answers</button>' : '') + '<button type="button" class="lg-act pri" data-print="0">Print worksheet</button></div>';
  }
  function teacherHTML() {
    return '<button type="button" class="lg-pres" id="lgPres"></button>' +
      '<h3>Learning goals: students will be able to</h3><ol class="lg-ol">' + G.goals.map(function (g) { return '<li>' + esc(g) + '</li>'; }).join('') + '</ol>' +
      '<h3>15-minute lesson</h3><ul class="lg-flow">' + G.flow.map(function (f) { return '<li><span class="t">' + esc(f[0]) + '</span><b>' + esc(f[1]) + '</b><span>' + esc(f[2]) + '</span></li>'; }).join('') + '</ul>' +
      '<h3>Common misconceptions</h3><ul class="lg-mis">' + G.mis.map(function (m) { return '<li>“' + esc(m[0]) + '”<small>How the lab shows it: ' + esc(m[1]) + '</small></li>'; }).join('') + '</ul>' +
      '<h3>Discussion questions</h3><ol class="lg-qs">' + G.qs.map(function (q, i) { return '<li>' + esc(q) + (A[i] ? '<span class="a">' + esc(A[i]) + '</span>' : '') + '</li>'; }).join('') + '</ol>' +
      '<div class="lg-row"><button type="button" class="lg-act pri" data-print="0">Print worksheet</button>' + (A.length ? '<button type="button" class="lg-act" data-print="1">Print answer key</button>' : '') + '</div>';
  }

  /* a printable worksheet: the checklist, the questions with space to write, the key words and a QR code to the lab */
  function printSheet(key) {
    var title = ((document.querySelector('.topbar h1') || document.querySelector('h1') || {}).textContent || document.title).trim();
    var ey = ((document.querySelector('.eyebrow') || document.querySelector('.tb-tag') || {}).textContent || '').trim();
    var url = location.href.split('#')[0].split('?')[0];
    function build() {
      var qr = window.QR ? QR.svg(url, { ecc: 'M', border: 1, dark: '#111' }) : '';
      var lines = function (n) { var s = ''; for (var i = 0; i < n; i++) s += '<span class="ln"></span>'; return s; };
      var html = '<h1>' + esc(title) + (key ? ' · answer key' : '') + '</h1>' + (ey ? '<p class="ey">' + esc(ey) + '</p>' : '') +
        (key ? '<p class="big"><b>Big idea:</b> ' + esc(G.big) + '</p>' : '<div class="who"><span>Name</span><span>Class</span><span>Date</span></div>') +
        '<h2>1 · Try this in the lab</h2><ul style="list-style:none;padding-left:0">' + G.tryThis.map(function (t) { return '<li><span class="tick"></span>' + esc(t) + (key ? '' : lines(1)) + '</li>'; }).join('') + '</ul>' +
        '<h2>2 · Questions</h2><ol>' + G.qs.map(function (q, i) { return '<li>' + esc(q) + (key ? (A[i] ? '<span class="ans">' + esc(A[i]) + '</span>' : '') : lines(3)) + '</li>'; }).join('') + '</ol>' +
        (G.mis && G.mis.length ? '<h2>3 · Spot the mistake</h2><p>Each sentence below is <b>wrong</b>. Explain why, using what you saw in the lab.</p><ol>' + G.mis.map(function (m) { return '<li>“' + esc(m[0]) + '”' + (key ? '<span class="ans">' + esc(m[1]) + '</span>' : lines(2)) + '</li>'; }).join('') + '</ol>' : '') +
        '<h2>' + (G.mis && G.mis.length ? '4' : '3') + ' · Words to know</h2><div class="words">' + G.words.map(function (w) { return '<div><b>' + esc(w[0]) + '</b>: ' + esc(w[1]) + '</div>'; }).join('') + '</div>' +
        '<div class="foot">' + qr + '<span>Open the lab: ' + esc(url) + '<br>Science Simulations · Mr Khaled</span></div>';
      var el = document.querySelector('.lg-print'); if (!el) { el = document.createElement('div'); el.className = 'lg-print'; document.body.appendChild(el); }
      el.innerHTML = html;
      try { window.print(); } catch (e) { }
    }
    if (window.QR) build();
    else { var sc = document.createElement('script'); sc.src = 'qr.js'; sc.onload = build; sc.onerror = build; document.head.appendChild(sc); }
  }

  var btn = document.createElement('button');
  btn.type = 'button'; btn.className = 'lg-btn'; btn.setAttribute('aria-haspopup', 'dialog');
  btn.innerHTML = '<span class="q" aria-hidden="true">?</span>Guide';
  document.body.appendChild(btn);

  var back, panel, side = state.side || 'student', lastFocus;
  function presLabel() { var on = document.documentElement.classList.contains('lg-present'); var b = document.getElementById('lgPres'); if (b) b.textContent = on ? 'Present mode: on (bigger text)' : 'Present mode: off: turn on for the classroom screen'; }
  function render() {
    panel.querySelector('.lg-body').innerHTML = side === 'student' ? studentHTML() : teacherHTML();
    panel.querySelectorAll('.lg-tab').forEach(function (t) { t.setAttribute('aria-selected', String(t.dataset.side === side)); });
    panel.querySelectorAll('.lg-list input').forEach(function (cb) {
      cb.onchange = function () { state.done = state.done || {}; state.done[cb.dataset.i] = cb.checked; save(state);
        var n = G.tryThis.filter(function (_, i) { return state.done[i]; }).length; document.getElementById('lgProg').textContent = n + ' of ' + G.tryThis.length + ' done' + (n === G.tryThis.length ? ' 🎉' : ''); };
    });
    var rv = panel.querySelector('[data-reveal]');
    if (rv) rv.onclick = function () { var as = panel.querySelectorAll('.lg-qs .a'), show = as.length && as[0].hidden; as.forEach(function (a) { a.hidden = !show; }); rv.textContent = show ? 'Hide answers' : 'Reveal answers'; };
    panel.querySelectorAll('[data-print]').forEach(function (b) { b.onclick = function () { printSheet(b.dataset.print === '1'); }; });
    var pb = document.getElementById('lgPres');
    if (pb) { presLabel(); pb.onclick = function () { var on = document.documentElement.classList.toggle('lg-present'); try { localStorage.setItem('lg:present', on ? '1' : '0'); } catch (e) {} presLabel(); window.dispatchEvent(new Event('resize')); }; }
  }
  function open() {
    lastFocus = document.activeElement;
    back = document.createElement('div'); back.className = 'lg-back'; back.onclick = close;
    panel = document.createElement('div'); panel.className = 'lg-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', 'Lab guide');
    panel.innerHTML = '<div class="lg-head"><b>Lab guide</b><button type="button" class="lg-x">Close</button></div>' +
      '<div class="lg-tabs" role="tablist"><button type="button" role="tab" class="lg-tab" data-side="student">For students</button><button type="button" role="tab" class="lg-tab" data-side="teacher">For teachers</button></div><div class="lg-body"></div>';
    document.body.appendChild(back); document.body.appendChild(panel);
    panel.querySelector('.lg-x').onclick = close;
    panel.querySelectorAll('.lg-tab').forEach(function (t) { t.onclick = function () { side = t.dataset.side; state.side = side; save(state); render(); }; });
    render(); panel.querySelector('.lg-x').focus();
    document.addEventListener('keydown', onKey, true);
  }
  function close() { if (!panel) return; panel.remove(); back.remove(); panel = null; document.removeEventListener('keydown', onKey, true); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function onKey(e) { if (e.key === 'Escape') { e.stopPropagation(); close(); } }
  btn.onclick = open;
})();

/* Simple / Full view — one switch for every lab (choice remembered on this device).
   Simple (default): only the controls needed for the main idea, no intro paragraph, short feedback
   that expands when tapped, and a pulsing "start here" on the first action. Full: everything. */
(function () {
  'use strict';
  var file = (location.pathname.split('/').pop() || 'index.html').split('?')[0];
  if (file === 'index.html' || file === '') return;
  var CFG = {
    'wave-speed-lab.html': { hide: ['[data-mode="manual"]', '.seg:has([data-end])', '#step1', '.seg:has([data-speed])', 'label:has(#tVRuler)', 'label:has(#tRef)', 'label:has(#tGraph)', 'label:has(#tVals)', '[data-n]', '.field:has(#damp1)'] },
    'charge-lab.html': {"hide": []},
    'gas-laws-lab.html': { hide: ['#clrBtn'], start: '#recBtn' },
    'solutions-lab.html': {"hide": ["#sReset"], "start": "#sAdd5"},
    'acids-bases-ph-lab.html': {"hide": [], "start": "#pC"},
    'ionic-compounds-lab.html': {"hide": [], "start": "#iGo"},
    'solid-state-lab.html': {"hide": []},
    'molecule-shapes-lab.html': {"hide": [], "start": "#lNext"},
    'mole-lab.html': {"hide": [], "start": "#mSub"},
    'density-lab.html': {"hide": [], "start": "#dNext"},
    'mixtures-lab.html': {"hide": [], "start": "[data-tech=\"mag\"]"},
    'atom-lab.html': {"hide": [], "start": "#rGo"},
    'redox-lab.html': {"hide": [], "start": "#oF"},
    'electrolysis-lab.html': {"hide": [], "start": "#cV"},
    'organic-reactions-lab.html': {"hide": [], "start": "#rR"},
    'nuclear-lab.html': {"hide": [], "start": "#bNuc"},
    'states-of-matter-lab.html': {"hide": ["#hReset"], "start": "#hGo"},
    'roller-coaster-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'motion-graphs-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'forces-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'ramp-friction-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'projectile-circular-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'momentum-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'optics-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'fluids-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'waveoptics-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'magnetism-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'shm-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'sound-lab.html': {"hide": [], "start": ".sk-wrap .transport .btn.primary"},
    'generators-lab.html': {"hide": [], "start": ".sk-nav .primary"},
    'power-circuits-lab.html': {"hide": []},
    'quantum-lab.html': {"hide": []},
    'charged-waves-lab.html': {"hide": []},
    'binding-energy-lab.html': {"hide": []},
    'electrons-lab.html': { hide: ['#undoE', '#specClr'], start: '#nextE' },
    'kinetics-lab.html': { hide: ['.seg:has([data-spd])', '.field:has([data-every])', '.seg:has([data-view])', 'label:has(#cMax)'], start: '#runBtn' },
    'galvanic-cell-lab.html': { hide: ['#p-cell > .checks', '.seg:has([data-rep])', 'label:has(#c3Lab)', '#t3Reset'], start: '#swBtn' },
    'organic-naming-lab.html': { hide: ['.row:has(> #o3dSF)', 'label:has(#o3dH)', '#o3dReset'] },
    'resonance-on-a-string.html': { hide: ['#fDown', '#fUp', '#pdf', '.field:has(#dampSeg)', '.field:has(#slowSeg)', 'label:has(#cEnv)', 'label:has(#cTheory)', 'section.block:has(#hWhy)', 'section.block:has(#hLesson)'], start: '#sweep' },
    'enthalpy-lab.html': { hide: ['.card:has(> .worked)'], start: '#heatGo' },
    'chemical-equilibrium-lab.html': { hide: ['.seg:has([data-spd])', '[data-stress="remD"]'] },
    'reaction-rates-lab.html': { hide: ['.seg:has([data-spd])', 'label:has(#cFlash)'] },
    'pulse-at-a-boundary.html': { hide: ['section.look', '.speed', '.field:has(#ratio)'] },
    'chemical-change-lab.html': { start: '#runBtn' },
    'titration-lab.html': { hide: ['[data-scoop="0.01"]', 'label:has(#cMeter)'], start: '#chkGlass' },
    'esterification-lab.html': { hide: ['label:has(#cHide)'] },
    'torque-lab.html': {},
    'keplers-laws.html': { hide: ['#step'] },
    'entropy-lab.html': { hide: ['#waysCard .seg'], start: '#wallBtn' },
    'equilibrium-table-lab.html': { hide: ['#stAll'], start: '#stNext' },
    'five-types-of-chemical-reactions.html': {}
  };
  var cfg = CFG[file] || {};
  var hide = (cfg.hide || []).concat(['.lede', 'header p.lede', '.head-text p:not(.eyebrow)', 'p.foot', 'p.fine']);
  var css = 'html.lg-simple ' + hide.join(',html.lg-simple ') + '{display:none!important}' +
    'html.lg-simple p.note,html.lg-simple p.caption{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:1;overflow:hidden;cursor:pointer;position:relative}' +
    'html.lg-simple p.note.lg-open,html.lg-simple p.caption.lg-open{display:block}' +
    'html.lg-simple .status,html.lg-simple .verdict{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden;cursor:pointer;position:relative}' +
    'html.lg-simple .status.lg-open,html.lg-simple .verdict.lg-open{display:block;-webkit-line-clamp:unset}' +
    'html.lg-simple .lg-more::after{content:"… Why? ▾";position:absolute;right:0;bottom:0;padding:0 10px 0 2.2em;font-weight:700;background:linear-gradient(90deg,transparent,var(--lg-bg,Canvas) 1.8em)}' +
    '.lg-mode{display:inline-flex;border:1.5px solid currentColor;border-radius:999px;overflow:hidden;font:700 13px/1 var(--body,system-ui,-apple-system,"Segoe UI",sans-serif);opacity:.9;vertical-align:middle}' +
    '.lg-mode button{border:0!important;background:none!important;color:inherit!important;padding:8px 12px!important;font:inherit!important;cursor:pointer;margin:0!important;width:auto!important;border-radius:0!important;text-transform:none!important;letter-spacing:normal!important}' +
    '.lg-mode button[aria-pressed="true"]{background:#0A6A88!important;color:#fff!important}' +
    '.lg-mode.float{position:fixed;left:max(14px,env(safe-area-inset-left,0px));bottom:max(14px,env(safe-area-inset-bottom,0px));z-index:60;background:Canvas;color:CanvasText;box-shadow:0 6px 18px rgba(0,0,0,.18)}' +
    '@keyframes lgPulse{0%{box-shadow:0 0 0 0 rgba(245,158,91,.9)}100%{box-shadow:0 0 0 14px rgba(245,158,91,0)}}' +
    'html.lg-simple .lg-start{animation:lgPulse 1.4s ease-out infinite;position:relative}' +
    'html.lg-simple .lg-start::after{content:"Start here";position:absolute;left:50%;top:calc(100% + 6px);transform:translateX(-50%);background:#F59E5B;color:#1C1203;font:700 12px var(--body,system-ui,sans-serif);padding:3px 8px;border-radius:6px;white-space:nowrap;pointer-events:none;z-index:5}' +
    '@media (prefers-reduced-motion: reduce){html.lg-simple .lg-start{animation:none;outline:3px solid #F59E5B;outline-offset:2px}}' +
    '@media print{.lg-mode{display:none}}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  /* ---------- PhET-style phases: home screen + bottom navigation bar ----------
     Intro: the first tab only, the essential controls (the "simple" hide list), a "Start here" hint.
     Lab: every tab and every control.  Challenge: the lab's quiz / game tab on its own. */
  var root = document.documentElement, mode = 'simple';
  if (root.classList.contains('stage-ui') && window.LAB && window.LAB.screens) { stageNav(); return; }

  /* ---------- STAGE LAYOUT (DESIGN.md): one level of screens with real thumbnails, Reset bottom right ---------- */
  function stageNav() {
    var LAB = window.LAB, S = LAB.screens, stem = file.replace(/\.html$/, ''), LASTK = 'lg:last:' + file;
    var title = (document.querySelector('.topbar h1') || document.querySelector('h1') || {}).textContent || document.title;
    var tag = ((document.querySelector('.tb-tag') || {}).textContent || '').trim();
    var e3 = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
    var ICO = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 58 36"><rect width="58" height="36" fill="#9AB0B8" opacity=".25"/><path d="M8 26 q7 -16 14 0 t14 0 t14 0" fill="none" stroke="#0A6A88" stroke-width="2.5"/></svg>');
    function thumb(id) { return 'url("thumbs/' + stem + '-' + id + '.jpg"),url("' + ICO + '")'; }
    var css =
      '.lg-nav{position:fixed;left:0;right:0;bottom:0;z-index:58;height:calc(var(--bar-h,64px) + env(safe-area-inset-bottom,0px));display:flex;align-items:center;gap:8px;' +
      'padding:0 max(12px,env(safe-area-inset-right,0px)) env(safe-area-inset-bottom,0px) max(8px,env(safe-area-inset-left,0px));background:var(--surface);border-top:1px solid var(--line);color:var(--ink);font:700 13px/1 var(--body)}' +
      '.lg-nav .scr{display:flex;align-items:center;gap:2px;overflow-x:auto;scrollbar-width:none;min-width:0;flex:0 1 auto}.lg-nav .scr::-webkit-scrollbar{display:none}' +
      '.lg-nav button.ph{display:flex;flex-direction:column;align-items:center;gap:4px;border:0;background:none;color:var(--muted);padding:5px 7px;border-radius:8px;cursor:pointer;font:700 12.5px/1 var(--body);flex:none;min-width:0!important}' +
      '.lg-nav button.ph:hover{color:var(--ink)}' +
      '.lg-nav .th{width:60px;height:36px;border-radius:6px;border:2px solid var(--line);background-color:var(--sunk);background-position:center;background-size:cover;background-repeat:no-repeat;display:block}' +
      '.lg-nav button.ph[aria-current="true"]{color:var(--accent)}.lg-nav button.ph[aria-current="true"] .th{border-color:var(--accent)}' +
      '.lg-nav .home .th{background:none;border:0;display:flex;align-items:center;justify-content:center}.lg-nav .home svg{width:26px;height:26px}' +
      '.lg-nav .sp{flex:1 1 auto}' +
      '.lg-nav .btn-reset{flex:none;width:46px;height:46px;border-radius:50%;border:0;background:var(--reset);color:#fff;display:inline-flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:0 2px 0 rgba(0,0,0,.2);padding:0}' +
      '.lg-nav .btn-reset svg{width:24px;height:24px}.lg-nav .btn-reset:active{transform:translateY(1px)}' +
      '.lg-nav .lg-btn{position:static!important;box-shadow:none!important;height:42px;padding:0 14px!important;border-radius:999px;background:var(--accent)!important;color:var(--on-accent)!important}' +
      '.lg-nav .lg-btn .q{background:var(--on-accent)!important;color:var(--accent)!important}' +
      '.lg-nav .lg-btn{flex:none!important}' +
      '@media (max-width:560px){.lg-nav .scr{-webkit-mask-image:linear-gradient(90deg,#000 85%,transparent);mask-image:linear-gradient(90deg,#000 85%,transparent);padding-right:18px}}' +
      '@media (max-width:560px){.lg-nav .lg-btn .gtxt{display:none}.lg-nav .lg-btn{width:42px!important;padding:0!important;justify-content:center}.lg-nav .th{width:44px;height:28px}.lg-nav button.ph{padding:4px 3px;font-size:13px}.lg-nav{gap:4px}.lg-nav .btn-reset{width:42px;height:42px}}' +
      '.lg-home{position:fixed;inset:0;z-index:80;background:var(--bg);color:var(--ink);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(16px,3.5vh,32px);padding:24px 16px calc(24px + env(safe-area-inset-bottom,0px));overflow:auto;font-family:var(--body)}' +
      '.lg-home .tg{margin:0;font:600 14px/1 var(--body);color:var(--muted);padding:7px 12px;border-radius:999px;background:var(--sunk)}' +
      '.lg-home h1{margin:0;font:800 clamp(30px,5vw,52px)/1.05 var(--display);text-align:center;letter-spacing:-.02em;text-wrap:balance}' +
      '.lg-home .cards{display:flex;flex-wrap:wrap;gap:16px;justify-content:center;max-width:1100px}' +
      '.lg-home .card{width:min(240px,42vw);background:var(--surface);border:2px solid var(--line);border-radius:14px;padding:8px 8px 12px;color:inherit;cursor:pointer;text-align:left;display:flex;flex-direction:column;gap:8px;font:inherit;margin:0;transition:transform .12s,border-color .12s,box-shadow .12s}' +
      '.lg-home .card:hover,.lg-home .card:focus-visible{border-color:var(--accent);transform:translateY(-2px);box-shadow:0 10px 24px rgba(19,35,43,.14);outline:none}' +
      '.lg-home .card .pic{display:block;aspect-ratio:16/10;border-radius:9px;background-color:var(--sunk);background-size:cover;background-position:center}' +
      '.lg-home .card b{font:800 20px/1.1 var(--display);padding:0 4px}' +
      '.lg-home .back{display:inline-flex;align-items:center;gap:6px;color:var(--muted);font-weight:700;font-size:14px;text-decoration:none;padding:9px 14px;border-radius:999px}.lg-home .back:hover{color:var(--ink);background:var(--sunk)}' +
      '.lg-nav .th{transition:border-color .2s,transform .25s cubic-bezier(.2,.7,.2,1)}.lg-nav button.ph[aria-current="true"] .th{transform:translateY(-2px)}.lg-nav button.ph:active .th{transform:scale(.95)}' +
      '.lg-nav .btn-reset{transition:filter .15s}.lg-nav .btn-reset:hover{filter:brightness(1.08)}.lg-nav .btn-reset.spin svg{animation:lgSpin .55s cubic-bezier(.3,.7,.3,1)}@keyframes lgSpin{to{transform:rotate(-360deg)}}' +
      '@keyframes lgRise{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}' +
      '.lg-home .tg,.lg-home h1{animation:lgRise .45s cubic-bezier(.2,.7,.2,1) both}.lg-home .card{animation:lgRise .45s cubic-bezier(.2,.7,.2,1) both}.lg-home .card:nth-child(2){animation-delay:.06s}.lg-home .card:nth-child(3){animation-delay:.12s}.lg-home .card:nth-child(4){animation-delay:.18s}.lg-home .card:nth-child(5){animation-delay:.24s}.lg-home .card:nth-child(n+6){animation-delay:.3s}' +
      '.lg-home .card .pic{transition:transform .5s cubic-bezier(.2,.7,.2,1)}.lg-home .card{overflow:hidden}.lg-home .card:hover .pic{transform:scale(1.04)}' +
      '@media (prefers-reduced-motion: reduce){.lg-home .card{transition:none}.lg-home *,.lg-nav *{animation:none!important;transition:none!important}}@media print{.lg-nav,.lg-home{display:none}}';
    var st2 = document.createElement('style'); st2.textContent = css; document.head.appendChild(st2);

    var nav = document.createElement('nav'); nav.className = 'lg-nav'; nav.setAttribute('aria-label', 'Screens');
    nav.innerHTML = '<div class="scr"><button type="button" class="ph home" data-ph="home" aria-label="Home screen"><span class="th"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 L12 3 L21 11 V21 H14 V14 H10 V21 H3 Z" fill="currentColor"/></svg></span>Home</button>' +
      S.map(function (q) { return '<button type="button" class="ph" data-ph="' + q.id + '"><span class="th" style=\'background-image:' + thumb(q.id) + '\'></span>' + e3(q.name) + '</button>'; }).join('') +
      '</div><span class="sp"></span><button type="button" class="btn-reset" aria-label="Reset" title="Reset"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M4 3.5v5h5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button>';
    document.body.appendChild(nav);
    function moveGuide() { var g = document.querySelector('.lg-btn'); if (g && g.parentNode !== nav) { nav.appendChild(g); if (!g.querySelector('.gtxt')) g.innerHTML = g.innerHTML.replace('Guide', '<span class="gtxt">Guide</span>'); } }
    moveGuide(); setTimeout(moveGuide, 0);
    var rb = nav.querySelector('.btn-reset');
    rb.onclick = function () { rb.classList.remove('spin'); void rb.offsetWidth; rb.classList.add('spin'); if (typeof LAB.reset === 'function') LAB.reset(); else location.reload(); };
    rb.addEventListener('animationend', function () { rb.classList.remove('spin'); });

    var ids = S.map(function (q) { return q.id; });
    function setScreen(id, push) {
      var q = S[ids.indexOf(id)]; if (!q) return;
      var h = document.querySelector('.lg-home'); if (h) h.remove();
      root.setAttribute('data-phase', q.simple || id === 'intro' ? 'intro' : id);
      root.setAttribute('data-screen', id);
      // the page's own tab logic runs first, so the screen list below always has the last word
      if (q.tab) { var t = document.querySelector('[data-tab="' + q.tab + '"]'); if (t && t.getAttribute('aria-selected') !== 'true') t.click(); }
      document.querySelectorAll('.screen[data-screens]').forEach(function (s) { s.hidden = s.getAttribute('data-screens').split(/\s+/).indexOf(id) < 0; });
      nav.querySelectorAll('[data-ph]').forEach(function (b) { b.setAttribute('aria-current', String(b.dataset.ph === id)); });
      try { localStorage.setItem(LASTK, id); } catch (e) { }
      if (push !== false) { try { history.replaceState(null, '', location.pathname + location.search + '#' + id); } catch (e) { } }
      root.classList.remove('st-anim'); void root.offsetWidth; root.classList.add('st-anim');
      if (typeof LAB.onScreen === 'function') LAB.onScreen(id);
      window.dispatchEvent(new Event('resize'));
    }
    function showHome() {
      var h = document.createElement('div'); h.className = 'lg-home'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-label', title + ': choose a screen');
      h.innerHTML = (tag ? '<p class="tg">' + e3(tag) + '</p>' : '') + '<h1>' + e3(title) + '</h1><div class="cards">' +
        S.map(function (q) { return '<button type="button" class="card" data-ph="' + q.id + '"><span class="pic" style=\'background-image:' + thumb(q.id) + '\'></span><b>' + e3(q.name) + '</b></button>'; }).join('') +
        '</div><a class="back" href="index.html">← All simulations</a>';
      document.body.appendChild(h);
      h.querySelectorAll('[data-ph]').forEach(function (b) { b.onclick = function () { setScreen(b.dataset.ph); }; });
      var first = h.querySelector('.card'); if (first) first.focus();
      nav.querySelectorAll('[data-ph]').forEach(function (b) { b.setAttribute('aria-current', String(b.dataset.ph === 'home')); });
    }
    nav.addEventListener('click', function (e) { var b = e.target.closest('[data-ph]'); if (!b) return; if (b.dataset.ph === 'home') showHome(); else setScreen(b.dataset.ph); });

    /* ---------- guided tour: lights up one part of the screen at a time (tour.js) ---------- */
    var tourBtn = null, tb = document.querySelector('.topbar'), fsB = tb && tb.querySelector('[data-tool="fs"]');
    if (tb) {
      tourBtn = document.createElement('button'); tourBtn.type = 'button'; tourBtn.className = 'tb-btn'; tourBtn.dataset.tool = 'tour';
      tourBtn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M15.5 8.5l-2 5-5 2 2-5z" fill="currentColor"/></svg><span>Tour</span>';
      tourBtn.setAttribute('aria-label', 'Take a tour of this lab');
      tb.insertBefore(tourBtn, fsB || null);
    }
    function tourSteps() {
      var vis = function (sel) { return Array.prototype.filter.call(document.querySelectorAll(sel), function (e) { var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !e.closest('[hidden]'); }); };
      var g = vis('.screen:not([hidden]) .panel > .group')[0], gh = g && g.querySelector('h2'), pb = vis('.screen:not([hidden]) .transport .btn.primary')[0];
      var st = [{ el: function () { return vis('.screen:not([hidden]) .scene')[0] || vis('.screen:not([hidden]) .solo-in')[0]; }, title: 'The experiment', text: 'Everything you change shows up here. Click or drag what you see.' }];
      (LAB.tour || []).forEach(function (q) { st.push(q); });
      if (g) st.push({ el: g, title: gh ? gh.textContent.trim() : 'Controls', text: 'Change one thing at a time, then look at the experiment again.' });
      if (pb) st.push({ el: pb, title: 'Run it', text: 'Press “' + pb.textContent.trim() + '” to run the experiment.' });
      st.push({ el: '.lg-nav .scr', title: 'Screens', text: 'Intro is the simplest. Each screen adds a little more. Home shows them all.' });
      st.push({ el: '.lg-nav .btn-reset', title: 'Reset', text: 'Puts this screen back to the start.' });
      st.push({ el: '.lg-nav .lg-btn', title: 'Guide', text: 'The big idea, things to try, key words and questions. Teachers can print a worksheet from here.' });
      st.push({ el: '[data-tool="theme"]', title: 'Light or dark', text: 'Dark is easier on the eyes in a dim room. Every lab remembers your choice.' });
      return st;
    }
    function runTour() { if (!window.Tour) return; if (document.querySelector('.lg-home')) setScreen(ids[0]); setTimeout(function () { Tour.start(tourSteps(), { key: 'lab:' + stem }); }, 60); }
    if (tourBtn) tourBtn.onclick = runTour;
    LAB.startTour = runTour;
    var tj = document.createElement('script'); tj.src = 'tour.js'; tj.onload = function () {
      // offer the tour once, after the first screen opens
      var tryOffer = function () { if (document.querySelector('.lg-home') || !tourBtn) return false; Tour.offer({ key: 'lab:' + stem, near: tourBtn, corner: true, title: 'New to this lab?', text: 'A 30-second tour shows what each part does.', start: runTour }); return true; };
      if (!tryOffer()) { var iv = setInterval(function () { if (tryOffer()) clearInterval(iv); }, 800); setTimeout(function () { clearInterval(iv); }, 120000); }
    }; document.head.appendChild(tj);
    window.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1); if (ids.indexOf(h) >= 0 && root.getAttribute('data-screen') !== h) setScreen(h, false); });

    // top-bar tools: Full screen and Dark mode, the same on every lab
    var KEYT = 'site-theme';   // one choice for the whole site (the homepage has the same button)
    try { var sv = localStorage.getItem(KEYT) || localStorage.getItem('lg-theme:' + file); if (sv === 'dark' || sv === 'light') root.setAttribute('data-theme', sv); } catch (e) { }
    function isDark() { var t = root.getAttribute('data-theme'); if (t) return t === 'dark'; return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches); }
    var thb = document.querySelector('[data-tool="theme"]');
    function thLabel() { if (!thb) return; var s = thb.querySelector('span'); if (s) s.textContent = isDark() ? 'Light' : 'Dark'; thb.setAttribute('aria-label', isDark() ? 'Light mode' : 'Dark mode'); }
    if (thb) { thLabel(); thb.onclick = function () { var n = isDark() ? 'light' : 'dark'; root.classList.add('theme-fade'); root.setAttribute('data-theme', n); thb.classList.toggle('turn'); try { localStorage.setItem(KEYT, n); localStorage.setItem('lg-theme:' + file, n); } catch (e) { } thLabel(); window.dispatchEvent(new Event('resize')); setTimeout(function () { root.classList.remove('theme-fade'); }, 350); }; }
    var fsb = document.querySelector('[data-tool="fs"]');
    var fsEl = function () { return document.fullscreenElement || document.webkitFullscreenElement; };
    if (fsb) {
      if (!(document.fullscreenEnabled || document.webkitFullscreenEnabled)) fsb.hidden = true;
      var fsLabel = function () { var s = fsb.querySelector('span'); if (s) s.textContent = fsEl() ? 'Exit' : 'Full screen'; setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 120); };
      fsb.onclick = function () { try { if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { var p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root); if (p && p.catch) p.catch(function () { }); } } catch (e) { } };
      document.addEventListener('fullscreenchange', fsLabel); document.addEventListener('webkitfullscreenchange', fsLabel);
    }

    var start = (location.hash || '').slice(1), saved = null;
    try { saved = localStorage.getItem(LASTK); } catch (e) { }
    if (ids.indexOf(start) < 0 && ids.indexOf(saved) >= 0) start = saved;
    if (ids.indexOf(start) >= 0) setScreen(start, false); else { setScreen(ids[0], false); showHome(); }
  }

  var PH = {  // intro tab, challenge tab (null = none), names
    'chemical-change-lab.html': { intro: '[data-tab="signs"]', game: '[data-tab="bal"]', gameName: 'Balance it' },
    'chemical-equilibrium-lab.html': { intro: '[data-tab="box"]', game: '[data-tab="chal"]', ex: '[data-tab="ex"]' },
    'enthalpy-lab.html': { intro: '#t-heat', game: null, ex: '#t-ex' },
    'esterification-lab.html': { intro: '[data-tab="build"]', game: '[data-tab="chal"]', ex: '[data-tab="my"]' },
    'galvanic-cell-lab.html': { intro: '[data-tab="cell"]', game: '[data-tab="chal"]' },
    'keplers-laws.html': { intro: '#t-retro', game: null, ex: '#t-ex' },
    'charge-lab.html': {"intro": "[data-tab=\"rub\"]", "game": "[data-tab=\"chal\"]"},
    'gas-laws-lab.html': { intro: '[data-tab="law"]', game: '[data-tab="chal"]', ex: '[data-tab="ex"]' },
    'solutions-lab.html': {"intro": "[data-tab=\"sol\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'acids-bases-ph-lab.html': {"intro": "[data-tab=\"beaker\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'ionic-compounds-lab.html': {"intro": "[data-tab=\"ion\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'solid-state-lab.html': {"intro": "[data-tab=\"bands\"]", "game": "[data-tab=\"chal\"]"},
    'molecule-shapes-lab.html': {"intro": "[data-tab=\"lewis\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'mole-lab.html': {"intro": "[data-tab=\"mole\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'density-lab.html': {"intro": "[data-tab=\"meas\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'mixtures-lab.html': {"intro": "[data-tab=\"sep\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'atom-lab.html': {"intro": "[data-tab=\"ruth\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'redox-lab.html': {"intro": "[data-tab=\"ox\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'electrolysis-lab.html': {"intro": "[data-tab=\"cell\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'organic-reactions-lab.html': {"intro": "[data-tab=\"rx\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'nuclear-lab.html': {"intro": "[data-tab=\"band\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'states-of-matter-lab.html': {"intro": "[data-tab=\"heat\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ex\"]"},
    'roller-coaster-lab.html': {"intro": "[data-tab=\"ride\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ride\"]"},
    'motion-graphs-lab.html': {"intro": "[data-tab=\"road\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"road\"]"},
    'forces-lab.html': {"intro": "[data-tab=\"push\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"push\"]"},
    'ramp-friction-lab.html': {"intro": "[data-tab=\"floor\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"ramp\"]"},
    'projectile-circular-lab.html': {"intro": "[data-tab=\"launch\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"circle\"]"},
    'momentum-lab.html': {"intro": "[data-tab=\"stop\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"track\"]"},
    'optics-lab.html': {"intro": "[data-tab=\"mirrors\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"lenses\"]"},
    'fluids-lab.html': {"intro": "[data-tab=\"pressure\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"buoyancy\"]"},
    'waveoptics-lab.html': {"intro": "[data-tab=\"double\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"single\"]"},
    'magnetism-lab.html': {"intro": "[data-tab=\"fields\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"force\"]"},
    'shm-lab.html': {"intro": "[data-tab=\"hooke\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"pend\"]"},
    'sound-lab.html': {"intro": "[data-tab=\"speed\"]", "game": "[data-tab=\"chal\"]", "ex": "[data-tab=\"tube\"]"},
    'generators-lab.html': {"intro": "[data-tab=\"wire\"]", "game": "[data-tab=\"chal\"]"},
    'power-circuits-lab.html': {"intro": "[data-tab=\"power\"]", "game": "[data-tab=\"chal\"]"},
    'quantum-lab.html': {"intro": "[data-tab=\"glow\"]", "game": "[data-tab=\"chal\"]"},
    'charged-waves-lab.html': {"intro": "[data-tab=\"thomson\"]", "game": "[data-tab=\"chal\"]"},
    'binding-energy-lab.html': {"intro": "[data-tab=\"defect\"]", "game": "[data-tab=\"chal\"]"},
    'electrons-lab.html': { intro: '[data-tab="cfg"]', game: '[data-tab="chal"]', ex: '[data-tab="ex"]' },
    'kinetics-lab.html': { intro: '[data-tab="lab"]', game: '[data-tab="chal"]' },
    'organic-naming-lab.html': { intro: '#t-build', game: '#t-quiz', gameName: 'Name challenge' },
    'reaction-rates-lab.html': { intro: '[data-tab="box"]', game: '[data-tab="chal"]', ex: '[data-tab="ex"]' },
    'titration-lab.html': { intro: '[data-tab="dil"]', game: '[data-tab="chal"]', ex: '[data-tab="ex"]' },
    'torque-lab.html': { intro: '[data-tab="door"]', game: '[data-tab="chal"]', ex: '[data-tab="ex"]' },
    'wave-speed-lab.html': { intro: '[data-tab="lab"]', game: '[data-tab="chal"]' },
    'five-types-of-chemical-reactions.html': { intro: '[data-tab="build"]', game: '[data-tab="game"]' },
    'entropy-lab.html': { intro: '[data-tab="spr"]', game: '[data-tab="chal"]', gameName: 'Spontaneous?', ex: '[data-tab="ex"]' },
    'equilibrium-table-lab.html': { intro: '[data-tab="step"]', game: '[data-tab="chal"]', gameName: 'You calculate', ex: '[data-tab="ex"]' }
  };
  var ph = PH[file] || {};
  var tabBar = document.querySelector('[role="tablist"], .tabs');
  var hasTabs = !!(tabBar && ph.intro);
  var title = (document.querySelector('h1') || {}).textContent || document.title;
  var esc2 = function (t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var eyebrow = ((document.querySelector('.eyebrow') || {}).textContent || '').trim();
  var LAST = 'lg:last:' + file;
  var PHASES = [
    { id: 'intro', name: 'Intro', desc: 'Start here: the main idea with only a few controls.' },
    { id: 'lab', name: 'Lab', desc: hasTabs ? 'Every tab, tool and option. Explore freely.' : 'Every tool and option, with explanations and teacher notes.' }
  ];
  if (ph.game) PHASES.push({ id: 'game', name: ph.gameName || 'Challenge', desc: 'Test yourself: questions with feedback and a score.' });
  if (ph.ex) PHASES.push({ id: 'ex', name: 'Exercise', desc: 'Type in your own exercise. The lab sets it up and solves it with you, step by step.' });
  var ICON = {
    ex: '<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="10" fill="#E2F2E6"/><rect x="34" y="12" width="44" height="56" rx="5" fill="#fff" stroke="#2E7D4F" stroke-width="2.5"/><path d="M42 26 h28 M42 36 h28 M42 46 h16" stroke="#2E7D4F" stroke-width="3" stroke-linecap="round"/><path d="M66 58 l20 -22 l6 6 l-20 22 l-8 2z" fill="#F2B640" stroke="#7A5A10" stroke-width="2" stroke-linejoin="round"/></svg>',
    intro: '<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="10" fill="#E3F1F5"/><circle cx="60" cy="40" r="18" fill="#0A6A88"/><path d="M54 30 L70 40 L54 50 Z" fill="#fff"/></svg>',
    lab: '<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="10" fill="#FCEFD9"/><path d="M48 14 h16 M52 14 v20 L36 64 q-2 4 3 4 h34 q5 0 3-4 L60 34 V14" fill="#fff" stroke="#8A5A12" stroke-width="3" stroke-linejoin="round"/><path d="M41 56 h30 l4 8 q1 4 -3 4 H40 q-4 0 -3-4z" fill="#F59E5B"/><circle cx="88" cy="26" r="9" fill="none" stroke="#8A5A12" stroke-width="3"/><path d="M88 13 v-4 M88 43 v-4 M75 26 h-4 M105 26 h-4" stroke="#8A5A12" stroke-width="3"/><path d="M84 52 h16 M84 60 h10" stroke="#8A5A12" stroke-width="3" stroke-linecap="round"/></svg>',
    game: '<svg viewBox="0 0 120 80" aria-hidden="true"><rect width="120" height="80" rx="10" fill="#EDE5FA"/><path d="M46 16 h28 v14 q0 16 -14 16 q-14 0 -14 -16z" fill="#F2B640" stroke="#7A5A10" stroke-width="2.5"/><path d="M46 20 h-8 q0 12 10 12 M74 20 h8 q0 12 -10 12" fill="none" stroke="#7A5A10" stroke-width="2.5"/><path d="M60 46 v10 M50 64 h20 v-8 h-20z" fill="#F2B640" stroke="#7A5A10" stroke-width="2.5"/><path d="M92 18 l3 6 6 1 -4.5 4 1 6 -5.5-3 -5.5 3 1-6 -4.5-4 6-1z" fill="#8E5BC8"/></svg>'
  };
  css = '.lg-nav{position:fixed;left:0;right:0;bottom:0;z-index:58;display:flex;align-items:center;gap:6px;padding:6px max(12px,env(safe-area-inset-right,0px)) max(6px,env(safe-area-inset-bottom,0px)) max(12px,env(safe-area-inset-left,0px));background:#13232B;color:#F5F6F2;box-shadow:0 -4px 16px rgba(0,0,0,.18);font:600 14px/1.1 var(--body,system-ui,-apple-system,"Segoe UI",sans-serif)}' +
    '.lg-nav .ttl{font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:28vw;margin-right:auto}' +
    '.lg-nav button.ph{display:flex;flex-direction:column;align-items:center;gap:3px;border:0;background:none;color:#C9D4D8;padding:4px 8px;border-radius:8px;cursor:pointer;font:600 13.5px var(--body,system-ui,sans-serif);width:auto;margin:0;text-transform:none;letter-spacing:normal}' +
    '.lg-nav button.ph svg{width:46px;height:30px;border-radius:5px;opacity:.75;border:2px solid transparent}' +
    '.lg-nav button.ph[aria-current="true"]{color:#F59E5B}.lg-nav button.ph[aria-current="true"] svg{opacity:1;border-color:#F59E5B}' +
    '.lg-nav button.ph:focus-visible{outline:3px solid #F59E5B;outline-offset:1px}' +
    '.lg-nav .lg-btn{position:static!important;box-shadow:none;margin-left:6px!important;padding:9px 13px}' +
    '.lg-nav .home svg{width:26px;height:26px;opacity:1;border:0}' +
    '@media (max-width:560px){.lg-nav .ttl{display:none}.lg-nav{justify-content:center}.lg-nav button.ph svg{width:38px;height:25px}.lg-nav .lg-btn .gtxt{display:none}}' +
    '@media (max-width:440px){.lg-nav{gap:2px;padding-left:6px;padding-right:6px}.lg-nav button.ph{padding:4px 3px;font-size:11.5px}.lg-nav button.ph svg{width:32px;height:21px}.lg-nav .lg-btn{margin-left:2px!important;padding:8px 10px}}' +
    'body{padding-bottom:78px!important}' +
    '.lg-home{position:fixed;inset:0;z-index:80;background-color:var(--bg,#F5F6F2);background-image:linear-gradient(var(--paper-line,rgba(19,35,43,.045)) 1px,transparent 1px),linear-gradient(90deg,var(--paper-line,rgba(19,35,43,.045)) 1px,transparent 1px);background-size:28px 28px;color:var(--ink,#13232B);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:clamp(14px,3vh,28px);padding:24px 16px calc(24px + env(safe-area-inset-bottom,0px));overflow:auto;font-family:var(--body,system-ui,sans-serif)}' +
    '.lg-home .ey{margin:0;font:500 13px/1.3 var(--data,ui-monospace,monospace);color:var(--muted,#52646C);text-align:center;max-width:60ch}' +
    '.lg-home h1{margin:-6px 0 0;font:800 clamp(30px,5.5vw,54px)/1.05 var(--display,system-ui,sans-serif);text-align:center;letter-spacing:-.02em;text-wrap:balance}' +
    '.lg-home .sub{margin:0;color:var(--muted,#52646C);font-size:16px;text-align:center}' +
    '.lg-home .cards{display:flex;flex-wrap:wrap;gap:16px;justify-content:center}' +
    '.lg-home .card{width:min(250px,80vw);background:var(--surface,#fff);border:2px solid var(--line,#D3DAD4);border-radius:16px;padding:12px 12px 14px;color:inherit;cursor:pointer;text-align:left;display:flex;flex-direction:column;gap:6px;font:inherit;margin:0;transition:transform .12s,border-color .12s,box-shadow .12s}' +
    '.lg-home .card:hover,.lg-home .card:focus-visible{border-color:var(--accent,#0A6A88);transform:translateY(-2px);box-shadow:0 8px 22px rgba(19,35,43,.12);outline:none}' +
    '.lg-home .card.last{border-color:var(--accent,#0A6A88)}' +
    '.lg-home .card svg{width:100%;height:auto;border-radius:10px}' +
    '.lg-home .card b{font:800 22px/1.15 var(--display,system-ui,sans-serif)}.lg-home .card span{color:var(--muted,#52646C);font-size:14.5px;line-height:1.4}' +
    '.lg-home .back{display:inline-flex;align-items:center;gap:6px;color:inherit;font-weight:700;font-size:14px;text-decoration:none;padding:8px 14px;border:1.5px solid currentColor;border-radius:999px;opacity:.85}.lg-home .back:hover,.lg-home .back:focus-visible{opacity:1}' +
    '@media (prefers-reduced-motion: reduce){.lg-home .card{transition:none}}' +
    '@media print{.lg-nav,.lg-home{display:none}}' +
    (hasTabs ? 'html[data-phase="intro"] ' + (tabBar.className ? '.' + tabBar.className.trim().split(/\s+/)[0] : '[role=tablist]') + ',html[data-phase="game"] ' + (tabBar.className ? '.' + tabBar.className.trim().split(/\s+/)[0] : '[role=tablist]') + ',html[data-phase="ex"] ' + (tabBar.className ? '.' + tabBar.className.trim().split(/\s+/)[0] : '[role=tablist]') + '{display:none!important}' : '') +
    (ph.ex ? 'html[data-phase="lab"] ' + ph.ex + ',html[data-phase="intro"] ' + ph.ex + '{display:none!important}' : '') +
    (ph.game ? 'html[data-phase="lab"] ' + ph.game + '{display:none!important}' : '');
  st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  var nav = document.createElement('nav'); nav.className = 'lg-nav'; nav.setAttribute('aria-label', 'Screens');
  nav.innerHTML = '<span class="ttl">' + esc2(title) + '</span><button type="button" class="ph home" data-ph="home" aria-label="Home screen"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 11 L12 3 L21 11 V21 H14 V14 H10 V21 H3 Z" fill="#F5F6F2"/></svg>Home</button>' +
    PHASES.map(function (q) { return '<button type="button" class="ph" data-ph="' + q.id + '">' + ICON[q.id] + q.name + '</button>'; }).join('');
  document.body.appendChild(nav);
  function moveGuide() { var g = document.querySelector('.lg-btn'); if (g && g.parentNode !== nav) { nav.appendChild(g); if (!g.querySelector('.gtxt')) g.innerHTML = g.innerHTML.replace('Guide', '<span class="gtxt">Guide</span>'); } }
  moveGuide(); setTimeout(moveGuide, 0);

  function clickTab(sel) { var b = sel && document.querySelector(sel); if (b) b.click(); }
  function setPhase(id, push) {
    var home = document.querySelector('.lg-home'); if (home) home.remove();
    root.setAttribute('data-phase', id);
    try { localStorage.setItem(LAST, id); } catch (e) { }
    mode = id === 'intro' ? 'simple' : 'full';
    root.classList.toggle('lg-simple', mode === 'simple');
    if (id === 'intro' && hasTabs) clickTab(ph.intro);
    if (id === 'lab' && hasTabs) { var cur = tabBar.querySelector('[aria-selected="true"]'); if (!cur || (ph.game && cur.matches(ph.game)) || (ph.ex && cur.matches(ph.ex))) clickTab(ph.intro); }
    if (id === 'ex') clickTab(ph.ex);
    if (id === 'game') clickTab(ph.game);
    nav.querySelectorAll('[data-ph]').forEach(function (b) { b.setAttribute('aria-current', String(b.dataset.ph === id)); });
    if (push !== false) { try { history.replaceState(null, '', location.pathname + location.search + '#' + id); } catch (e) {} }
    window.scrollTo(0, 0); mark(); window.dispatchEvent(new Event('resize'));
  }
  function showHome() {
    var h = document.createElement('div'); h.className = 'lg-home'; h.setAttribute('role', 'dialog'); h.setAttribute('aria-label', title + ': choose a screen');
    var last = null; try { last = localStorage.getItem(LAST); } catch (e) { }
    h.innerHTML = (eyebrow ? '<p class="ey">' + esc2(eyebrow) + '</p>' : '') + '<h1>' + esc2(title) + '</h1><p class="sub">Where do you want to start?</p><div class="cards">' +
      PHASES.map(function (q) { return '<button type="button" class="card' + (q.id === last ? ' last' : '') + '" data-ph="' + q.id + '">' + ICON[q.id] + '<b>' + q.name + '</b><span>' + q.desc + (q.id === last ? ' <i>(where you were last time)</i>' : '') + '</span></button>'; }).join('') +
      '</div><a class="back" href="index.html">← All simulations</a>';
    document.body.appendChild(h);
    h.querySelectorAll('[data-ph]').forEach(function (b) { b.onclick = function () { setPhase(b.dataset.ph); }; });
    var first = h.querySelector('.card.last') || h.querySelector('.card'); if (first) first.focus();
    nav.querySelectorAll('[data-ph]').forEach(function (b) { b.setAttribute('aria-current', String(b.dataset.ph === 'home')); });
  }
  nav.addEventListener('click', function (e) { var b = e.target.closest('[data-ph]'); if (!b) return; if (b.dataset.ph === 'home') showHome(); else setPhase(b.dataset.ph); });
  // a lab tab clicked inside the page while in Lab keeps you in Lab; the old Simple/Full switch is gone
  var start = (location.hash || '').slice(1);
  var saved = null; try { saved = localStorage.getItem(LAST); } catch (e) { }
  if (!PHASES.some(function (q) { return q.id === start; }) && PHASES.some(function (q) { return q.id === saved; })) start = saved;   // back to the screen used last time; Home is one tap away
  if (PHASES.some(function (q) { return q.id === start; })) setPhase(start, false); else { root.setAttribute('data-phase', 'intro'); root.classList.add('lg-simple'); showHome(); }
  window.addEventListener('hashchange', function () { var h = (location.hash || '').slice(1); if (PHASES.some(function (q) { return q.id === h; }) && root.getAttribute('data-phase') !== h) setPhase(h, false); });

  // short feedback: mark the ones that are cut off, open them on tap
  function mark() {
    if (mode !== 'simple') return;
    document.querySelectorAll('.status,.verdict,p.note,p.caption').forEach(function (el) {
      if (el.classList.contains('lg-open')) return;
      var more = el.scrollHeight > el.clientHeight + 2; el.classList.toggle('lg-more', more);
      if (more && !el.style.getPropertyValue('--lg-bg')) { var n = el, bg = 'rgba(0, 0, 0, 0)'; while (n && (bg === 'rgba(0, 0, 0, 0)' || bg === 'transparent')) { bg = getComputedStyle(n).backgroundColor; n = n.parentElement; } el.style.setProperty('--lg-bg', bg === 'rgba(0, 0, 0, 0)' ? 'Canvas' : bg); }
    });
  }
  document.addEventListener('click', function (e) {
    if (mode !== 'simple') return;
    var el = e.target.closest('.status,.verdict,p.note,p.caption'); if (!el || e.target.closest('button,a,input,select')) return;
    el.classList.toggle('lg-open'); el.classList.remove('lg-more'); if (!el.classList.contains('lg-open')) mark();
  });
  if ('MutationObserver' in window) {
    var t = null; new MutationObserver(function () { clearTimeout(t); t = setTimeout(function () {
      document.querySelectorAll('.status.lg-open,.verdict.lg-open').forEach(function (el) { if (el.dataset.lgText !== el.textContent) { el.classList.remove('lg-open'); } });
      document.querySelectorAll('.status,.verdict').forEach(function (el) { el.dataset.lgText = el.textContent; });
      mark(); }, 60); }).observe(document.body, { subtree: true, childList: true, characterData: true });
  }
  setTimeout(mark, 300);

  // one clear first action
  if (cfg.start) {
    var go = document.querySelector(cfg.start);
    if (go) { go.classList.add('lg-start'); var off = function () { go.classList.remove('lg-start'); go.removeEventListener('click', off, true); }; go.addEventListener('click', off, true); }
  }
})();

/* phones: the intro text under the title is cut to three lines (site.css); a tap opens or closes it */
(function () {
  function hook() { document.querySelectorAll('.wrap > header .lede').forEach(function (el) { if (el.dataset.tap) return; el.dataset.tap = '1'; el.addEventListener('click', function () { el.classList.toggle('open'); }); }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();

/* the same page tools on every lab: Full screen and Dark mode in the top right.
   A lab that already has its own button keeps it; this only adds what is missing. */
(function () {
  var file = (location.pathname.split('/').pop() || 'index.html');
  var KEY = 'lg-theme:' + file;
  var root = document.documentElement;
  function isDark() {
    var t = root.getAttribute('data-theme');
    if (t) return t === 'dark';
    return !!(window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  }
  function hook() {
    var header = document.querySelector('.wrap > header');
    if (!header || header.dataset.lgTools) return;
    header.dataset.lgTools = '1';
    var txt = function (re) { return Array.prototype.some.call(header.querySelectorAll('button'), function (b) { return re.test(b.textContent); }); };
    var needTheme = !document.getElementById('themeBtn') && !txt(/dark mode|light mode/i);
    var needFs = !document.getElementById('fsBtn') && !txt(/full screen/i) && !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
    if (!needTheme && !needFs) return;

    // where the buttons go: next to the page's own buttons, or in a new box on the right
    var box = (document.getElementById('themeBtn') || document.getElementById('fsBtn') || {}).parentElement || header.querySelector('.head-actions,.tools,.row');
    if (!box || !header.contains(box)) {
      var kids = Array.prototype.slice.call(header.children);
      if (kids.every(function (k) { return /^(P|H1|H2)$/.test(k.tagName); })) {
        var text = document.createElement('div');
        kids.forEach(function (k) { text.appendChild(k); });
        header.appendChild(text);
        header.classList.add('lg-hd');
      }
      box = document.createElement('div');
      box.className = 'lg-tools';
      header.appendChild(box);
      header.classList.add('lg-hd');
    }
    if (box.classList.contains('head-actions')) {   // a column with its own note: our buttons get a row at the top
      var row = document.createElement('div'); row.className = 'lg-tools'; box.insertBefore(row, box.firstChild); box = row;
    }
    var cls = box.querySelector('.btn') ? 'btn' + (box.querySelector('.btn.small') ? ' small' : '') : 'lg-tool';
    function make(label) { var b = document.createElement('button'); b.type = 'button'; b.className = cls; b.textContent = label; return b; }

    if (needFs) {
      var fs = make('Full screen');
      var fsEl = function () { return document.fullscreenElement || document.webkitFullscreenElement; };
      var sync = function () { fs.textContent = fsEl() ? 'Exit full screen' : 'Full screen'; setTimeout(function () { window.dispatchEvent(new Event('resize')); }, 120); };
      fs.addEventListener('click', function () {
        try {
          if (fsEl()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
          else { var p = (root.requestFullscreen || root.webkitRequestFullscreen).call(root); if (p && p.catch) p.catch(function () {}); }
        } catch (e) {}
      });
      document.addEventListener('fullscreenchange', sync); document.addEventListener('webkitfullscreenchange', sync);
      box.insertBefore(fs, box.firstChild);
    }
    if (needTheme) {
      var th = make('Dark mode');
      try { var saved = localStorage.getItem('site-theme') || localStorage.getItem(KEY); if (saved === 'dark' || saved === 'light') root.setAttribute('data-theme', saved); } catch (e) {}
      var label = function () { th.textContent = isDark() ? 'Light mode' : 'Dark mode'; };
      th.addEventListener('click', function () {
        var n = isDark() ? 'light' : 'dark';
        root.setAttribute('data-theme', n);
        try { localStorage.setItem(KEY, n); localStorage.setItem('site-theme', n); } catch (e) {}
        label();
        window.dispatchEvent(new Event('resize'));   // labs that draw on a canvas redraw with the new colours
      });
      if (window.matchMedia) { var mq = matchMedia('(prefers-color-scheme: dark)'); if (mq.addEventListener) mq.addEventListener('change', label); }
      label();
      box.appendChild(th);
    }
  }
  var css = document.createElement('style');
  css.textContent =
    '.wrap > header.lg-hd{display:flex;flex-wrap:wrap;justify-content:space-between;align-items:flex-start;gap:10px 16px}' +
    '.wrap > header.lg-hd > div:first-child{flex:1 1 320px;min-width:0}' +
    '.lg-tools{display:flex;flex-wrap:wrap;gap:8px;align-items:center}' +
    '.lg-tool{font:700 14px/1 var(--body,system-ui,sans-serif);min-height:40px;padding:0 16px;border-radius:999px;border:1.5px solid var(--line,#D3DAD4);background:var(--surface,#FBFBF8);color:var(--ink,#13232B);cursor:pointer;white-space:nowrap}' +
    '.lg-tool:hover{border-color:var(--accent,#0A6A88);color:var(--accent,#0A6A88)}' +
    '.lg-tool:focus-visible{outline:3px solid var(--accent,#0A6A88);outline-offset:2px}' +
    '@media (any-pointer:coarse){.lg-tool{min-height:44px}}';
  document.head.appendChild(css);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', hook); else hook();
})();

/* Number boxes for sliders (Dec 9 feedback: "let us type the value, not only drag").
   The value pill next to a slider becomes a box you can type in. Typing works like dragging:
   the slider moves, the page's own 'input' and 'change' events fire, the animation updates.
   - The slider's value is the number shown (most sliders): the typed number is used directly.
   - Otherwise (log scales, 10/20/40 N steps, % sliders): the box finds the slider position
     whose shown number is closest to the typed one, the same as a very quick drag.
   Skipped: sliders with data-no-num (on the slider or a parent), no value pill (time scrubbers, zoom),
   a pill that is itself a drag control (role="slider"), or a pill showing more than one value ("300 K = 27 °C"). */
(function () {
  'use strict';
  if (window.__numBoxes) return; window.__numBoxes = true;
  var SUP = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '' };
  function norm(t) {
    return String(t || '').replace(/[٠-٩]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'.indexOf(d); })
      .replace(/[۰-۹]/g, function (d) { return '۰۱۲۳۴۵۶۷۸۹'.indexOf(d); })
      .replace(/٫/g, '.').replace(/[−–]/g, '-').replace(/ /g, ' ');
  }
  // "1.0 × 10⁻⁶ M" → {v:1e-6, unit:'M'}; "1,000 g" → 1000; "−100 °C" → -100
  function parse(t) {
    t = norm(t).trim();
    var m = t.match(/^(-?\s?\d{1,3}(?:,\d{3})+(?:\.\d+)?|-?\s?\d*\.?\d+)(?:\s*[×x]\s*10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))?\s*(.*)$/);
    if (!m) return null;
    var v = parseFloat(m[1].replace(/[,\s]/g, ''));
    if (m[2]) v *= Math.pow(10, +m[2].replace(/./g, function (c) { return SUP[c]; }));
    return { v: v, unit: m[3].trim() };
  }
  function show(v) {
    if (!isFinite(v)) return '';
    var a = Math.abs(v);
    if (a !== 0 && (a < 0.001 || a >= 1e6)) return v.toExponential(2).replace('e', 'e');
    return String(+v.toPrecision(6));
  }
  var TAGS = '.lock,.tag,.badge,.chip';
  function textOf(o) {
    if (o.querySelector(TAGS)) { var c = o.cloneNode(true); [].forEach.call(c.querySelectorAll(TAGS), function (e) { e.remove(); }); return c.textContent || ''; }
    return (o.innerText != null && o.offsetParent !== null ? o.innerText : o.textContent) || '';
  }
  function tagOf(o) { var t = o.querySelector(TAGS); return t ? t.textContent.trim() : ''; }
  function pillFor(r) {
    var o = r.id && document.querySelector('output[for~="' + r.id + '"]');
    if (!o) { var f = r.closest('.field'); if (f) o = f.querySelector('.field-head output, .field-head .val, output'); }
    if (!o && r.labels && r.labels.length) o = r.labels[0].querySelector('output');
    if (!o && r.parentElement && !r.parentElement.querySelectorAll('input[type=range]')[1]) o = r.parentElement.querySelector('output');
    if (!o || o.getAttribute('role') === 'slider' || o.matches('input,button,select')) return null;
    return o;
  }
  function fire(r, ev) { r.dispatchEvent(new Event(ev, { bubbles: true })); }
  function grid(r) {
    var mn = +r.min || 0, mx = r.max === '' ? 100 : +r.max, st = r.step === 'any' ? 0 : (+r.step || 1);
    var n = st ? Math.round((mx - mn) / st) : 1000;
    return { mn: mn, mx: mx, n: Math.max(1, n), at: function (i) { return st ? mn + i * st : mn + (mx - mn) * i / 1000; } };
  }
  function setup(r) {
    if (r.closest('[data-no-num]')) { r.setAttribute('data-nb', 'off'); return; }
    var o = pillFor(r); if (!o || o.__nb) { r.setAttribute('data-nb', 'off'); return; }
    var f = r.closest('.field') || r.parentElement;
    if (f && f.querySelector('input[type=number], input.nb')) { r.setAttribute('data-nb', 'off'); return; }
    var p = parse(textOf(o));
    if (!p) return;                                       // pill still empty: try again when the page fills it
    r.setAttribute('data-nb', 'off');
    if (/\d|=|[←→↑↓↖↗↘↙]/.test(norm(p.unit))) return;   // more than one value, or a direction arrow
    r.setAttribute('data-nb', '1');
    var guess = Math.abs(p.v - (+r.value)) <= Math.max(1e-9, Math.abs(+r.value) * 0.006, (r.step === 'any' ? 0 : +r.step || 0) / 2);
    var direct = null;
    o.__nb = true;
    var wrap = document.createElement('span'); wrap.className = 'nb-wrap'; wrap.dir = 'ltr';
    var box = document.createElement('input');
    box.type = 'text'; box.className = 'nb'; box.setAttribute('inputmode', 'decimal'); box.autocomplete = 'off'; box.spellcheck = false; box.__r = r;
    var lab = (r.id && document.querySelector('label[for="' + r.id + '"]')) || (f && f.querySelector('label, .flabel, .field-label'));
    var ar = ((r.closest('[lang]') || document.documentElement).getAttribute('lang') || '').slice(0, 2) === 'ar';
    box.setAttribute('aria-label', ((lab && lab.textContent.trim()) || r.getAttribute('aria-label') || (ar ? 'القيمة' : 'Value')) + (ar ? ': اكتب رقمًا' : ': type a number'));
    var u = document.createElement('span'); u.className = 'nb-u';
    var tg = document.createElement('span'); tg.className = 'nb-tag';
    wrap.appendChild(box); wrap.appendChild(u); wrap.appendChild(tg);
    o.parentNode.insertBefore(wrap, o.nextSibling);
    o.classList.add('nb-hid'); o.setAttribute('aria-hidden', 'true');
    box.title = ar ? 'اكتب قيمة ثم اضغط Enter' : guess ? 'Type a value from ' + show(+r.min) + ' to ' + show(+r.max) + (p.unit ? ' ' + p.unit : '') + ', then press Enter' : 'Type a value, then press Enter';
    var shown = p.v;
    function sync() {
      var q = parse(textOf(o)); if (!q) return;
      shown = q.v; u.textContent = q.unit; u.hidden = !q.unit; tg.textContent = tagOf(o); tg.hidden = !tg.textContent;
      if (document.activeElement !== box) box.value = show(q.v);
      box.style.width = 'calc(' + Math.max(3, Math.min(9, box.value.length + 0.6)) + 'ch + 18px)';
    }
    sync();
    new MutationObserver(sync).observe(o, { childList: true, characterData: true, subtree: true });
    r.addEventListener('input', function () { setTimeout(sync, 0); });
    function flash() { wrap.classList.remove('nb-bad'); void wrap.offsetWidth; wrap.classList.add('nb-bad'); }
    function commit() {
      var t = norm(box.value).replace(/,/g, '.').trim();
      if (t === '') { sync(); return; }
      var x = parseFloat(t.replace(/[^\d.eE+-]/g, ''));
      if (!isFinite(x)) { flash(); sync(); return; }
      var g = grid(r), best = null, clamped = false;
      if (direct === null) {
        // first time: does the pill show the slider's own value? check at both ends (like a quick drag), then go back
        var keep = r.value, t0 = textOf(o), moved = false;
        var same = function (v) { r.value = v; fire(r, 'input'); var tx = textOf(o); if (tx !== t0) moved = true; var q = parse(tx); return q ? Math.abs(q.v - (+r.value)) <= Math.max(1e-9, Math.abs(+r.value) * 0.006) : null; };
        var a1 = same(g.mn), a2 = same(g.mx);
        r.value = keep; fire(r, 'input');
        direct = !moved ? guess : !(a1 === false || a2 === false);   // pill not updated at once: keep the first guess
      }
      if (direct && Math.abs(x - (+r.value)) < 1e-12) { sync(); return; }
      if (direct) {
        var v = Math.min(g.mx, Math.max(g.mn, x)); clamped = v !== x;
        if (r.step !== 'any' && +r.step) v = g.mn + Math.round((v - g.mn) / +r.step) * +r.step;
        best = v;
      } else {
        // search the slider positions (like a quick drag) for the closest shown number
        var memo = {};
        var val = function (i) { if (i in memo) return memo[i]; r.value = g.at(i); fire(r, 'input'); var q = parse(textOf(o)); return (memo[i] = q ? q.v : NaN); };
        var lo = 0, hi = g.n, a = val(lo), b = val(hi);
        if (!isFinite(a) || !isFinite(b) || a === b) { best = null; }
        else {
          var up = b > a, lowV = Math.min(a, b), highV = Math.max(a, b);
          if (x < lowV || x > highV) clamped = true;
          while (hi - lo > 1) { var mid = (lo + hi) >> 1, m = val(mid); if ((m < x) === up) lo = mid; else hi = mid; }
          var bi = Math.abs(val(lo) - x) <= Math.abs(val(hi) - x) ? lo : hi;
          best = g.at(bi);
        }
        if (best === null) { best = +r.value; flash(); }
      }
      r.value = best; fire(r, 'input'); fire(r, 'change');
      if (clamped) flash();
      setTimeout(sync, 0);
    }
    box.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); commit(); setTimeout(function () { sync(); box.value = show(shown); box.select(); }, 0); }
      else if (e.key === 'Escape') { sync(); box.value = show(shown); box.blur(); }
      else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
        e.preventDefault(); try { e.key === 'ArrowUp' ? r.stepUp() : r.stepDown(); } catch (er) { }
        fire(r, 'input'); fire(r, 'change'); setTimeout(function () { sync(); box.value = show(shown); box.select(); }, 0);
      }
    });
    box.addEventListener('change', commit);
    // select the old number on focus, so typing replaces it (the click's mouseup would otherwise drop the selection)
    var fresh = false;
    box.addEventListener('focus', function () { fresh = true; box.select(); setTimeout(function () { if (document.activeElement === box) box.select(); }, 0); });
    box.addEventListener('mouseup', function (e) { if (fresh) { e.preventDefault(); fresh = false; } });
    box.addEventListener('touchend', function () { if (fresh) setTimeout(function () { box.select(); fresh = false; }, 0); });
    box.addEventListener('keydown', function () { fresh = false; }, true);
    box.addEventListener('blur', function () { setTimeout(sync, 0); });
  }
  function scan() { [].forEach.call(document.querySelectorAll('input[type=range]:not([data-nb])'), setup); }
  var css = document.createElement('style');
  css.textContent =
    '.nb-hid{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap!important;padding:0!important;border:0!important;margin:-1px!important}' +
    '.nb-wrap{display:inline-flex;align-items:center;gap:5px;flex:none}' +
    '.nb{font:600 14px/1 var(--data,ui-monospace,monospace);font-variant-numeric:tabular-nums;color:var(--ink,#13232B);background:var(--surface,#fff);border:1.5px solid var(--line,#D3DAD4);border-radius:8px;padding:5px 7px;text-align:end;box-sizing:border-box;margin:0;transition:border-color .15s}' +
    '.nb:hover{border-color:var(--muted,#6b7b83)}.nb:focus{outline:none;border-color:var(--accent,#0A6A88);box-shadow:0 0 0 3px color-mix(in srgb,var(--accent,#0A6A88) 22%,transparent)}' +
    '.nb-tag{font:700 11px/1 var(--body,system-ui,sans-serif);color:var(--muted,#6b7b83);background:var(--sunk,#eef1f2);padding:3px 6px;border-radius:999px}' +
    '.nb-u{font:600 13px/1 var(--data,ui-monospace,monospace);color:var(--muted,#6b7b83);white-space:nowrap}' +
    '.nb-bad .nb{animation:nbShake .35s;border-color:var(--rose,#c0392b)}@keyframes nbShake{25%{transform:translateX(-3px)}75%{transform:translateX(3px)}}' +
    '@media (any-pointer:coarse){.nb{font-size:16px;padding:7px 8px;min-height:40px}}' +
    '@media (prefers-reduced-motion:reduce){.nb-bad .nb{animation:none}}@media print{.nb-wrap{display:none}.nb-hid{position:static!important;width:auto!important;height:auto!important;clip:auto!important;margin:0!important}}';
  document.head.appendChild(css);
  var pend = 0;
  function later() { if (pend) return; pend = setTimeout(function () { pend = 0; scan(); }, 250); }
  function start() { scan(); new MutationObserver(later).observe(document.body, { childList: true, subtree: true }); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Help button: "How to use this screen" in short English + Arabic (Dec 9 feedback).
   A "? Help · مساعدة" button sits at the top of the controls panel on every Intro/Lab-type screen.
   It opens a numbered list: what to change, what to watch.
   Text is written by hand for the labs in HELP below (add a lab: add an entry, 3–6 steps, English line + Arabic line).
   Labs without an entry get an automatic list built from what is really on the screen. */
(function () {
  'use strict';
  var file = (location.pathname.split('/').pop() || 'index.html').split('?')[0];
  if (file === 'index.html' || file === '') return;
  var WAVE_INTRO = [
    ['Press Oscillate to shake the string, or Pulse to send one bump along it.', 'اضغط Oscillate لهزّ الحبل، أو Pulse لإرسال نبضة واحدة عليه.'],
    ['Change Frequency. Watch the wavelength λ: a higher frequency puts the waves closer together.', 'غيّر التردد (Frequency) وراقب الطول الموجي λ: كلما زاد التردد صارت الموجات أقرب إلى بعضها.'],
    ['Change Tension or Rope. They change the wave speed, v = √(T ÷ μ). More tension is faster. A thicker rope is slower.', 'غيّر الشدّ (Tension) أو الحبل (Rope). هذان يغيّران سرعة الموجة v = √(T ÷ μ). شدّ أكبر يعني سرعة أكبر، وحبل أسمك يعني سرعة أقل.'],
    ['Frequency alone does not change the speed. Check it: v = f × λ stays the same when only f changes.', 'التردد وحده لا يغيّر السرعة. تحقّق: v = f × λ تبقى نفسها عندما يتغيّر f فقط.']
  ];
  var HELP = {
    'capacitors-lab.html': { lab: [
      ['Choose a tab. Adjust the sliders in Controls.', 'اختر علامة تبويب ثم حرّك أشرطة التحكم في قسم الإعدادات.'],
      ['Focus the 3D view. Rotate with arrows. Zoom with + or −. Press R to reset.', 'حدّد العرض ثلاثي الأبعاد. استخدم الأسهم للتدوير، و+ أو − للتكبير والتصغير، وR لإعادة ضبط العرض.'],
      ['Switch off 3D for a diagram.', 'أوقف العرض ثلاثي الأبعاد لرؤية الرسم التخطيطي.'],
      ['Try each guided scene. Then answer ten challenge questions.', 'جرّب كل مشهد موجّه ثم أجب عن أسئلة التحدّي العشرة.']
    ] },
    'wave-speed-lab.html': {
      intro: WAVE_INTRO,
      lab: WAVE_INTRO.concat([['Open Tools. Use the Ruler to measure λ and the Stopwatch to time a pulse. Type your answer in Measure and record.', 'افتح Tools. استخدم المسطرة (Ruler) لقياس λ والساعة (Stopwatch) لقياس زمن النبضة. اكتب إجابتك في Measure and record.']])
    },
    'generators-lab.html': {
      wire: [["Press Play or drag the wire. Use 0.11 V for current.","اضغط تشغيل أو اسحب السلك. استخدم القيمة المقرّبة 0.11 V لحساب التيار."]],
      ac: [["Move the angle slider. Follow the dot on the graph.","حرّك منزلق الزاوية وتتبّع النقطة على الرسم."]],
      lenz: [["Press Play to turn the crank. The bulb stays dark.","اضغط تشغيل لتدوير الذراع. يبقى المصباح مطفأً."]],
      transformer: [["Divide 3000 turns by 200. Multiply 90.0 V by that ratio.","اقسم 3000 لفة على 200 لفة. اضرب 90.0 V في النسبة الناتجة."]],
      chal: [["Choose one answer. Read the explanation before continuing.","اختر إجابة واحدة، ثم اقرأ التفسير قبل المتابعة."]]
    },
    'resonance-on-a-string.html': (function () {
      var a = [
        ['Move the Driver frequency slider. The driver shakes the string at that frequency.', 'حرّك منزلق التردد (Driver frequency). يهزّ المحرّك الحبل بهذا التردد.'],
        ['Watch the tag on the string. It says Resonance when the string swings big, with nodes N (no motion) and antinodes A (biggest motion).', 'راقب الملصق على الحبل. يظهر Resonance عندما يتأرجح الحبل بسعة كبيرة، مع عُقد N (بلا حركة) وبطون A (أكبر حركة).'],
        ['Tap a harmonic (1st, 2nd, 3rd…) to jump to a resonance frequency. The rule is fₙ = n × v ÷ 2L.', 'اضغط على توافقية (1st, 2nd, 3rd…) للانتقال إلى تردد رنين. القاعدة: fₙ = n × v ÷ 2L.']
      ];
      var b = [
        ['Change the String: the length L and the wave speed v. A longer string has lower resonance frequencies.', 'غيّر الحبل: الطول L وسرعة الموجة v. الحبل الأطول له ترددات رنين أقل.'],
        ['Press Sweep 1 → 60 Hz and watch the red dot climb each peak (f₁, f₂, …) on the graph. Still the string stops it.', 'اضغط Sweep 1 → 60 Hz وراقب النقطة الحمراء وهي تصعد كل قمة (f₁, f₂, …) في الرسم. زر Still the string يوقف الحبل.']
      ];
      return { intro: a, lab: a.concat(b) };
    })(),
    'charge-lab.html': {
      rub: [["Neutral atoms have equal opposite charges. Rub to move electrons onto rubber.","تتساوى الشحنات الموجبة والسالبة في الذرّة المتعادلة. ادلك المطاط لينتقل إليه بعض إلكترونات الصوف."]],
      scope: [["Touch the knob with a negative rod. Electrons enter. Both leaves spread apart.","المس القرص بقضيب سالب. تنتقل إلكترونات إلى الكشّاف، فتتباعد الورقتان."]],
      force: [["Unlike charges pull together. Arrows show equal and opposite forces.","تتجاذب الشحنتان المختلفتان. يبيّن السهمان قوتين متساويتين مقدارًا ومتعاكستين اتجاهًا."]],
      drop: [["Adjust voltage until the drop stays still. Match electric force to weight.","اضبط الجهد حتى تسكن القطرة وتتساوى القوة الكهربائية مع وزنها."]],
      chal: [["Choose one answer. Read the explanation before continuing.","اختر إجابة واحدة، ثم اقرأ التفسير قبل المتابعة."]]
    },
    'pulse-at-a-boundary.html': (function () {
      var a = [
        ['A pulse travels along spring 1 toward the join. Press Again to send it once more.', 'تنتقل نبضة على النابض 1 نحو نقطة الوصل. اضغط Again لإرسالها مرة أخرى.'],
        ['Choose Spring 2: Lighter, Same, Heavier or Wall. Watch the reflected pulse and the transmitted pulse.', 'اختر النابض 2: Lighter أو Same أو Heavier أو Wall. راقب النبضة المنعكسة والنبضة النافذة.'],
        ['Lighter: the reflected pulse comes back upright. Heavier or Wall: it comes back upside down (inverted).', 'Lighter: تعود النبضة المنعكسة معتدلة. Heavier أو Wall: تعود مقلوبة.']
      ];
      var b = [
        ['Open Results to read the heights of the reflected (R) and transmitted (T) pulses and how the energy splits.', 'افتح Results لقراءة ارتفاع النبضة المنعكسة (R) والنافذة (T) وكيف تنقسم الطاقة.'],
        ['Tick Hide result, make a prediction, then untick it to check.', 'فعّل Hide result، ثم توقّع النتيجة، ثم أزل التفعيل لتتحقق.']
      ];
      return { intro: a, lab: a.concat(b) };
    })(),
    'solid-state-lab.html': {
      bands: [["Atomic levels split into bands. Narrow the gap. Heat lifts electrons more easily.","تنقسم مستويات طاقة الذرات إلى نطاقات. ضيّق الفجوة ليسهل انتقال الإلكترونات بالتسخين."]],
      doping: [["Add arsenic to silicon. Each donor supplies an extra electron.","أضف الزرنيخ إلى السيليكون. تمنح كل ذرة مانحة إلكترونًا إضافيًا."]],
      diode: [["Reverse bias blocks current. Watch the depletion layer widen. Forward bias narrows it.","يمنع الانحياز العكسي مرور التيار ويوسّع منطقة الاستنزاف. يضيّق الانحياز الأمامي هذه المنطقة."]],
      transistor: [["Raise the base current. The lamp limits the collector current.","زِد تيار القاعدة. يحدّ المصباح من تيار المجمع."]],
      chal: [["Choose one answer. Read the explanation before continuing.","اختر إجابة واحدة، ثم اقرأ التفسير قبل المتابعة."]]
    },
    'galvanic-cell-lab.html': (function () {
      var a = [
        ['Choose the Left and Right half-cells (the two metals). Predict which one is the anode first.', 'اختر نصفَي الخلية Left وRight (الفلزّين). توقّع أولًا أيهما المصعد (الأنود).'],
        ['Press Close the switch. Electrons flow through the wire from the anode (−) to the cathode (+). The voltmeter shows the cell voltage.', 'اضغط Close the switch. تتدفق الإلكترونات في السلك من المصعد (−) إلى المهبط (+). يعرض الفولتميتر جهد الخلية.'],
        ['With two different metals, the anode is the one that loses electrons more easily: the lower E° value. Cell voltage = E° cathode − E° anode.', 'عند اختلاف الفلزّين يكون المصعد هو الذي يفقد الإلكترونات بسهولة أكبر: قيمة E° الأقل. جهد الخلية = E° للمهبط − E° للمصعد.']
      ];
      var b = [
        ['Change the Concentrations. A more concentrated cathode side raises the voltage. A more concentrated anode side lowers it (Nernst equation).', 'غيّر التراكيز (Concentrations). تركيز أكبر في جهة المهبط يرفع الجهد، وتركيز أكبر في جهة المصعد يخفضه (معادلة نيرنست).'],
        ['Press Remove the salt bridge. The current stops after a moment, because charge piles up and the circuit is not complete.', 'اضغط Remove the salt bridge. يتوقف التيار بعد لحظة لأن الشحنات تتراكم والدائرة غير مكتملة.']
      ];
      return { intro: a, lab: a.concat(b) };
    })()
  };
  var UI = {
    btn: 'Help', btnAr: 'مساعدة', title: 'How to use this screen', titleAr: 'كيف تستخدم هذه الشاشة', close: 'Close · إغلاق',
    foot: 'Still stuck? Press Tour for a spotlight walk-through, or Guide for the big idea and key words.',
    footAr: 'ما زلت تحتاج مساعدة؟ اضغط Tour لجولة مضيئة، أو Guide للفكرة الكبيرة والكلمات المهمة.'
  };
  function visible(e) { var r = e.getBoundingClientRect(); return r.width > 4 && r.height > 4 && !e.closest('[hidden]'); }
  function txt(e) { return ((e && e.textContent) || '').replace(/\s+/g, ' ').trim(); }
  // list built from the screen itself, for labs that have no hand-written text
  function auto() {
    var scr = [].filter.call(document.querySelectorAll('.screen:not([hidden])'), visible)[0] || document.body, out = [];
    out.push(['Look at the picture of the experiment. Click or drag what you see.', 'انظر إلى التجربة. اضغط أو اسحب ما تراه.']);
    var gs = [].filter.call(scr.querySelectorAll('.panel > .group'), visible).slice(0, 3);
    gs.forEach(function (g) {
      var h = g.querySelector('h2'), t = h && txt(h);
      if (t && t.length < 40 && !/^show$/i.test(t)) out.push(['Change what is in “' + t + '”, one thing at a time, then look at the experiment again.', 'غيّر ما هو في «\u2068' + t + '\u2069» شيئًا واحدًا في كل مرة، ثم انظر إلى التجربة من جديد.']);
    });
    if (!gs.length) {   // older single-page labs: one step per slider
      var seen = {};
      [].filter.call(scr.querySelectorAll('input[type=range]'), visible).slice(0, 3).forEach(function (r) {
        var lb = (r.id && document.querySelector('label[for="' + r.id + '"]')) || r.closest('label'), t = '';
        if (lb) { var c = lb.cloneNode(true); [].forEach.call(c.querySelectorAll('output,.val,input,.nb-wrap'), function (e) { e.remove(); }); t = txt(c); }
        if (t && t.length < 50 && !seen[t]) { seen[t] = 1; out.push(['Move the “' + t + '” slider, then look at the experiment again.', 'حرّك المنزلق «\u2068' + t + '\u2069» ثم انظر إلى التجربة من جديد.']); }
      });
    }
    var pb = [].filter.call(scr.querySelectorAll('.transport .btn.primary, .panel .btn.primary, button.primary, .btn.primary'), visible)[0];
    if (pb && txt(pb)) out.push(['The main button on this screen is “' + txt(pb) + '”.', 'الزر الرئيسي في هذه الشاشة هو «\u2068' + txt(pb) + '\u2069».']);
    if (document.querySelector('.lg-nav .ph')) out.push(['Use the screens at the bottom to go from the simple Intro to the full Lab and the Challenge.', 'استخدم الشاشات في الأسفل للانتقال من المقدمة البسيطة إلى المختبر الكامل ثم التحدي.']);
    else out.push(['Press Guide for the big idea, things to try and key words.', 'اضغط Guide للفكرة الكبيرة وأشياء لتجربتها والكلمات المهمة.']);
    return out;
  }
  function stepsFor(id) {
    var h = HELP[file];
    var s = h && (h[id] || (id === 'intro' ? h.lab : null));
    return s || auto();
  }
  var panel, back, lastFocus;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function open() {
    if (panel) return;
    lastFocus = document.activeElement;
    var id = document.documentElement.getAttribute('data-screen') || 'lab', st = stepsFor(id);
    back = document.createElement('div'); back.className = 'lh-back'; back.onclick = close;
    panel = document.createElement('div'); panel.className = 'lh-panel'; panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-modal', 'true'); panel.setAttribute('aria-label', UI.title);
    panel.innerHTML = '<div class="lh-head"><div><b>' + UI.title + '</b><span lang="ar" dir="rtl">' + UI.titleAr + '</span></div><button type="button" class="lh-x">' + UI.close + '</button></div>' +
      '<ol class="lh-list">' + st.map(function (s) { return '<li><span class="en">' + esc(s[0]) + '</span><span class="ar" lang="ar" dir="rtl">' + esc(s[1]) + '</span></li>'; }).join('') + '</ol>' +
      '<p class="lh-foot"><span>' + UI.foot + '</span><span lang="ar" dir="rtl">' + UI.footAr + '</span></p>';
    document.body.appendChild(back); document.body.appendChild(panel);
    panel.querySelector('.lh-x').onclick = close; panel.querySelector('.lh-x').focus();
    document.addEventListener('keydown', onKey, true);
  }
  function close() { if (!panel) return; panel.remove(); back.remove(); panel = back = null; document.removeEventListener('keydown', onKey, true); if (lastFocus && lastFocus.focus) lastFocus.focus(); }
  function onKey(e) {
    if (e.key === 'Escape') { e.stopPropagation(); close(); }
    else if (e.key === 'Tab' && panel) { var x = panel.querySelector('.lh-x'); e.preventDefault(); x.focus(); }
  }
  function make() {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'lg-help';
    b.innerHTML = '<span class="q" aria-hidden="true">?</span><span>' + UI.btn + '</span><span class="ar" lang="ar" dir="rtl">' + UI.btnAr + '</span>';
    b.setAttribute('aria-haspopup', 'dialog'); b.setAttribute('aria-label', 'Help: how to use this screen. ' + UI.btnAr);
    b.onclick = open; return b;
  }
  // one button at the top of the controls panel of each screen that has one (not the single-column screens)
  function place() {
    var panels = [].filter.call(document.querySelectorAll('.screen:not(.solo) > .panel'), function (p) { return !p.closest('.screen').hasAttribute('hidden'); });
    panels.forEach(function (p) {
      if (p.firstElementChild && p.firstElementChild.classList.contains('lg-help')) return;
      var old = p.querySelector(':scope > .lg-help'); if (old) old.remove();
      p.insertBefore(make(), p.firstChild);
    });
    // older single-page labs have no controls panel: the button floats just above the Guide button
    var fl = document.querySelector('.lg-help.lg-float'), oldPage = !document.querySelector('.screen:not(.solo) > .panel');
    if (!oldPage) { if (fl) fl.remove(); }
    else if (!fl) { fl = make(); fl.classList.add('lg-float'); document.body.appendChild(fl); }
  }
  var css = document.createElement('style');
  css.textContent =
    '.lg-help{display:inline-flex;align-items:center;gap:7px;align-self:flex-start;flex:none;min-height:40px;padding:0 14px 0 8px;border-radius:999px;border:1.5px solid var(--line,#D3DAD4);background:var(--surface,#fff);color:var(--ink,#13232B);font:700 14px/1 var(--body,system-ui,sans-serif);cursor:pointer;margin:0 0 2px}' +
    '.lg-help .q{width:24px;height:24px;border-radius:50%;background:var(--accent,#0A6A88);color:var(--on-accent,#fff);display:inline-flex;align-items:center;justify-content:center;font-size:14px}' +
    '.lg-help .ar{font-weight:700;color:var(--muted,#6b7b83)}' +
    '.lg-help.lg-float{position:fixed;right:max(14px,env(safe-area-inset-right,0px));bottom:calc(max(14px,env(safe-area-inset-bottom,0px)) + 52px);z-index:59;box-shadow:0 4px 14px rgba(0,0,0,.18);align-self:auto;margin:0}' +
    '.lg-help:hover{border-color:var(--accent,#0A6A88)}.lg-help:focus-visible,.lh-x:focus-visible{outline:3px solid #F59E5B;outline-offset:2px}' +
    '@media (any-pointer:coarse){.lg-help{min-height:44px}}' +
    '@media (max-width:860px),(max-height:560px){.stage-ui .screen>.panel>.lg-help,.stage-ui .screen>.lg-help{order:3}}' +
    '.lh-back{position:fixed;inset:0;z-index:90;background:rgba(10,20,26,.5)}' +
    '.lh-panel{position:fixed;z-index:91;left:50%;top:50%;transform:translate(-50%,-50%);width:min(560px,calc(100vw - 24px));max-height:calc(100dvh - 40px);overflow:auto;background:var(--surface,#fff);color:var(--ink,#13232B);border:1px solid var(--line,#D3DAD4);border-radius:16px;box-shadow:0 20px 50px rgba(0,0,0,.35);padding:16px 18px 18px;font-family:var(--body,system-ui,sans-serif)}' +
    '.lh-head{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px}.lh-head b{display:block;font:800 20px/1.2 var(--display,inherit)}.lh-head span{display:block;font-weight:700;color:var(--muted,#6b7b83);margin-top:2px}' +
    '.lh-x{flex:none;min-height:40px;padding:0 14px;border-radius:999px;border:1.5px solid var(--line,#D3DAD4);background:var(--surface,#fff);color:inherit;font:700 14px/1 inherit;cursor:pointer}' +
    '.lh-list{margin:0;padding:0;list-style:none;counter-reset:lh;display:flex;flex-direction:column;gap:10px}' +
    '.lh-list li{counter-increment:lh;position:relative;padding:10px 12px 10px 46px;background:var(--sunk,#eef1f2);border-radius:12px;display:flex;flex-direction:column;gap:4px;line-height:1.45}' +
    '.lh-list li::before{content:counter(lh);position:absolute;left:10px;top:10px;width:26px;height:26px;border-radius:50%;background:var(--accent,#0A6A88);color:var(--on-accent,#fff);display:flex;align-items:center;justify-content:center;font:800 14px/1 var(--body,system-ui,sans-serif)}' +
    '.lh-list .ar{color:var(--muted,#6b7b83);font-size:.97em}' +
    '.lh-foot{margin:12px 2px 0;font-size:13px;color:var(--muted,#6b7b83);display:flex;flex-direction:column;gap:3px}' +
    '@media print{.lg-help,.lh-back,.lh-panel{display:none!important}}';
  document.head.appendChild(css);
  var pend = 0;
  function later() { if (pend) return; pend = setTimeout(function () { pend = 0; place(); }, 120); }
  function start() {
    place();
    new MutationObserver(later).observe(document.body, { childList: true, subtree: true });
    new MutationObserver(later).observe(document.documentElement, { attributes: true, attributeFilter: ['data-screen'] });
    window.LABHelp = { open: open, close: close };
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
})();

/* Exercise bank: "Book: Inspire | Lebanese" switch + "Ready exercises" list (Dec 9).
   A lab calls ExBank.mount({ items:[…], apply:function(item){…} }) after its Exercise screen is built.
   item = { src:'inspire'|'leb'|'own', title:'…', note:'where the numbers come from', set:{…} }
   - inspire / leb: exercises that really come from that book (say which example/page in note).
   - own: practice problems written for the lab. They show under both books and are labelled as such.
   The chosen book is remembered on this device (localStorage lab:book) and shared by every lab. */
(function () {
  'use strict';
  var KEY = 'lab:book';
  function getBook() { try { return localStorage.getItem(KEY) === 'leb' ? 'leb' : 'inspire'; } catch (e) { return 'inspire'; } }
  function setBook(b) { try { localStorage.setItem(KEY, b); } catch (e) {} }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var uid = 0;
  window.ExBank = {
    getBook: getBook,
    mount: function (cfg) {
      var host = document.querySelector(cfg.host || '.exf'); if (!host || host.querySelector('.eb')) return;
      var id = 'eb' + (++uid), book = getBook(), items = cfg.items || [];
      var box = document.createElement('div'); box.className = 'eb';
      box.innerHTML =
        '<div class="eb-row"><span class="eb-l" id="' + id + 'L">Book <span lang="ar" dir="rtl">الكتاب</span></span>' +
        '<div class="seg eb-seg" role="group" aria-labelledby="' + id + 'L">' +
        '<button type="button" data-b="inspire">Inspire (Saudi)</button><button type="button" data-b="leb">Lebanese <span lang="ar" dir="rtl">اللبناني</span></button></div></div>' +
        '<label class="eb-row eb-pick"><span class="eb-l">Ready exercises <span lang="ar" dir="rtl">تمارين جاهزة</span></span><select id="' + id + 'S"></select></label>' +
        '<p class="eb-src" id="' + id + 'N" aria-live="polite"></p>';
      host.insertBefore(box, host.firstChild);
      var sel = box.querySelector('select'), note = box.querySelector('.eb-src');
      function fill() {
        var own = items.filter(function (i) { return i.src === 'own'; }), bk = items.filter(function (i) { return i.src === book; });
        var h = '<option value="">Choose one… / اختر تمرينًا</option>';
        if (bk.length) h += '<optgroup label="' + (book === 'leb' ? 'From the Lebanese book' : 'From Inspire') + '">' + bk.map(function (i) { return '<option value="' + items.indexOf(i) + '">' + esc(i.title) + '</option>'; }).join('') + '</optgroup>';
        if (own.length) h += '<optgroup label="Practice written for this lab">' + own.map(function (i) { return '<option value="' + items.indexOf(i) + '">' + esc(i.title) + '</option>'; }).join('') + '</optgroup>';
        sel.innerHTML = h;
        box.querySelectorAll('.eb-seg button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.b === book)); });
        note.textContent = bk.length ? 'Pick one: the boxes below fill in with its numbers.' :
          (book === 'leb' ? 'No exercises from the Lebanese book are saved in this lab yet. The practice problems below are written for the lab; send book pages to add the real ones. لا توجد تمارين من الكتاب اللبناني هنا بعد.' : 'No Inspire exercises are saved in this lab yet. The practice problems below are written for the lab.');
      }
      box.querySelectorAll('.eb-seg button').forEach(function (b) { b.onclick = function () { book = b.dataset.b; setBook(book); fill(); }; });
      sel.onchange = function () {
        var it = items[+sel.value]; if (!it) { return; }
        cfg.apply(it);
        note.textContent = (it.src === 'own' ? 'Practice written for this lab (not copied from a book). ' : '') + (it.note || '');
      };
      fill();
    }
  };
  var css = document.createElement('style');
  css.textContent =
    '.eb{display:flex;flex-direction:column;gap:8px;padding:0 0 12px;margin:0 0 12px;border-bottom:1px solid var(--line,#D3DAD4)}' +
    '.eb-row{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px}.eb-l{font-weight:700;font-size:14px;min-width:9.5em}' +
    '.eb select{flex:1 1 14em;min-width:0;min-height:40px;padding:6px 10px;border-radius:10px;border:1.5px solid var(--line,#D3DAD4);background:var(--surface,#fff);color:var(--ink,#13232B);font:inherit}' +
    '.eb-src{margin:0;font-size:13px;line-height:1.4;color:var(--muted,#6b7b83)}' +
    '@media (any-pointer:coarse){.eb select{min-height:44px;font-size:16px}}@media print{.eb{display:none}}';
  document.head.appendChild(css);
})();
