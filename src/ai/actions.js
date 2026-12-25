// What each "what if" question can change. The AI only picks one of these. Physics does the rest.
// `say` lines teach the matcher, and `mix` joins every part name with every change ("the rod" + "was longer").
// The test questions in scripts/ask-test.json are different sentences and are never used here.
export const actions = {
  clock: [
    { id: 'longer', control: 'length', set: 130, unit: 'cm', say: ['the pendulum was longer', 'make the pendulum longer', 'a long rod', 'stretch the pendulum', 'extend the length of the swinging arm'], mix: [['the pendulum', 'the rod', 'the swinging arm', 'the stick'], ['was longer', 'was really long', 'was stretched', 'was taller', 'was doubled in length']] },
    { id: 'shorter', control: 'length', set: 60, unit: 'cm', say: ['the pendulum was shorter', 'make the pendulum shorter', 'a short rod', 'cut the pendulum in half', 'shrink the swinging arm'], mix: [['the pendulum', 'the rod', 'the swinging arm', 'the stick'], ['was shorter', 'was really short', 'was tiny', 'was half its length', 'was cut down']] },
    { id: 'heavier', control: 'mass', set: 5, unit: 'kg', say: ['the bob was heavier', 'a heavier weight on the pendulum', 'more mass at the end', 'add weight to the pendulum', 'a big heavy ball'], mix: [['the bob', 'the weight at the end', 'the ball'], ['was heavier', 'was very heavy', 'was made of metal', 'weighed a lot more', 'had more mass']] },
    { id: 'lighter', control: 'mass', set: 0.5, unit: 'kg', say: ['the bob was lighter', 'a lighter weight on the pendulum', 'less mass at the end', 'remove weight from the pendulum'], mix: [['the bob', 'the weight at the end', 'the ball'], ['was lighter', 'was very light', 'was made of wood', 'weighed much less', 'had less mass']] },
    { id: 'moon', control: 'place', set: 'Moon', say: ['the clock was on the Moon', 'take it to the moon', 'gravity was weaker', 'low gravity', 'less gravity'] },
    { id: 'mars', control: 'place', set: 'Mars', say: ['the clock was on Mars', 'take it to Mars', 'on the red planet'] },
    { id: 'jupiter', control: 'place', set: 'Jupiter', say: ['the clock was on Jupiter', 'gravity was stronger', 'more gravity', 'on a giant planet'] },
  ],
  bike: [
    { id: 'rearless', control: 'rear', set: 11, unit: 'teeth', say: ['the back gear had fewer teeth', 'a smaller back gear', 'smaller rear sprocket', 'I want to go faster', 'the highest gear', 'fewer teeth'], mix: [['the back gear', 'the rear cog', 'the sprocket on the back wheel', 'the gear at the wheel'], ['was smaller', 'was tiny', 'had fewer teeth', 'lost some teeth']] },
    { id: 'rearmore', control: 'rear', set: 32, unit: 'teeth', say: ['the back gear had more teeth', 'a bigger back gear', 'larger rear sprocket', 'I want to climb a hill', 'make pedalling easier', 'the lowest gear', 'more teeth'], mix: [['the back gear', 'the rear cog', 'the sprocket on the back wheel', 'the gear at the wheel'], ['was bigger', 'was enormous', 'had more teeth', 'was the largest one']] },
    { id: 'frontmore', control: 'front', set: 52, unit: 'teeth', say: ['the front gear was bigger', 'a larger chainring', 'more teeth on the front gear', 'a big gear at the pedals'], mix: [['the front gear', 'the front cog', 'the gear at my feet', 'the gear on the pedals'], ['was bigger', 'was enormous', 'had more teeth', 'was the largest one']] },
    { id: 'frontless', control: 'front', set: 30, unit: 'teeth', say: ['the front gear was smaller', 'a smaller chainring', 'fewer teeth on the front gear', 'a small gear at the pedals'], mix: [['the front gear', 'the front cog', 'the gear at my feet', 'the gear on the pedals'], ['was smaller', 'was tiny', 'had fewer teeth', 'lost some teeth']] },
    { id: 'nochain', control: 'chain', set: false, say: ['the chain fell off', 'there was no chain', 'the chain broke', 'remove the chain', 'the chain snapped'], mix: [['the chain'], ['came off', 'went missing', 'slipped away', 'tore apart']] },
  ],
  lock: [
    { id: 'wrong', control: 'error', set: 0.5, unit: 'mm', say: ['the key was cut wrong', 'one notch was too deep', 'I used a different key', 'the wrong key', 'a badly copied key', 'the key was worn down'], mix: [['the key', 'one notch', 'one groove on the key'], ['was wrong', 'was a bit off', 'was too high', 'was too low', 'was worn away', 'was copied badly', 'belonged to another lock']] },
    { id: 'fewer', control: 'pins', set: 2, unit: 'pins', say: ['the lock had fewer pins', 'only one pin', 'only two pins', 'remove some pins', 'take pins out', 'a cheaper simple lock'], mix: [['the lock', 'the cylinder'], ['had fewer pins', 'had just a couple of pins', 'had hardly any pins', 'was simpler']] },
    { id: 'more', control: 'pins', set: 6, unit: 'pins', say: ['the lock had more pins', 'add another pin', 'extra pins', 'make the lock safer', 'a more secure lock'], mix: [['the lock', 'the cylinder'], ['had more pins', 'had lots of pins', 'had an extra pin', 'was harder to break into', 'was stronger against thieves']] },
  ],
  cooker: [
    { id: 'noseal', control: 'seal', set: false, say: ['the rubber ring was missing', 'no gasket', 'the seal was broken', 'steam leaks from the lid', 'the gasket was worn out', 'I forgot the rubber ring'], mix: [['the rubber ring', 'the gasket', 'the sealing ring', 'the seal'], ['was missing', 'was torn', 'was left out', 'did not close tight', 'leaked steam']] },
    { id: 'heavy', control: 'weight', set: 150, unit: '%', say: ['the whistle was heavier', 'a heavier weight on top', 'more pressure', 'increase the pressure', 'cook faster'], mix: [['the whistle', 'the weight on top'], ['was heavier', 'was very heavy', 'weighed twice as much', 'was made of thicker metal']] },
    { id: 'light', control: 'weight', set: 40, unit: '%', say: ['the whistle was lighter', 'a lighter weight on top', 'less pressure', 'reduce the pressure'], mix: [['the whistle', 'the weight on top'], ['was lighter', 'was very light', 'weighed half as much', 'was made of thin metal']] },
    { id: 'none', control: 'weight', set: 0, unit: '%', say: ['there was no whistle', 'take the weight off', 'I lost the whistle', 'remove the whistle weight'], mix: [['the whistle', 'the weight on top'], ['was missing', 'was taken off', 'was not there', 'fell off']] },
    { id: 'blocked', control: 'blocked', set: true, say: ['the vent got blocked', 'food clogs the hole', 'steam cannot escape', 'the whistle is jammed', 'the nozzle is stuck', 'could it explode'], mix: [['the vent', 'the steam hole', 'the opening on the lid'], ['was blocked', 'was plugged', 'was clogged with rice', 'was sealed shut', 'was full of food']] },
  ],
  pen: [
    { id: 'weak', control: 'spring', set: 50, unit: '%', say: ['the spring was weaker', 'a softer spring', 'a loose spring', 'a thinner spring'], mix: [['the spring', 'the coil'], ['was weaker', 'was softer', 'was old and tired', 'barely pushed', 'had half the strength']] },
    { id: 'strong', control: 'spring', set: 200, unit: '%', say: ['the spring was stronger', 'a stiffer spring', 'a harder spring', 'a thick strong spring'], mix: [['the spring', 'the coil'], ['was stronger', 'was stiffer', 'was very tough', 'pushed much harder', 'had twice the strength']] },
    { id: 'none', control: 'spring', set: 0, unit: '%', say: ['there was no spring', 'the spring was missing', 'take out the spring', 'I lost the spring', 'the spring broke'], mix: [['the spring', 'the coil'], ['was missing', 'was lost', 'was removed', 'was not there', 'fell out']] },
    { id: 'slots', control: 'notch', set: false, say: ['the shallow slots wore away', 'the slots were filed off', 'there were no notches', 'nothing held the tip out', 'the grooves were all the same depth'], mix: [['the slots', 'the ridges inside', 'the notches'], ['were worn away', 'were smooth', 'were gone', 'broke off', 'could not hold the tip']] },
  ],
  zip: [
    { id: 'wide', control: 'gap', set: 116, unit: '%', say: ['the slider got loose', 'the slider was too wide', 'the slider was worn out', 'an old stretched slider', 'the zip keeps splitting open'], mix: [['the slider', 'the zip pull'], ['was loose', 'was too wide', 'was worn', 'was bent open', 'did not squeeze the teeth together']] },
    { id: 'missing', control: 'missing', set: 3, unit: 'teeth', say: ['a few teeth fell out', 'teeth were missing', 'a tooth broke off', 'there was a gap in the teeth', 'some teeth are gone'], mix: [['one tooth', 'a few teeth', 'some teeth in the row'], ['fell out', 'broke', 'were missing', 'were pulled off']] },
    { id: 'wedge', control: 'wedge', set: false, say: ['the wedge was gone', 'there was no wedge inside', 'remove the wedge', 'nothing pushed the teeth apart', 'the piece in the middle of the slider was missing'], mix: [['the wedge', 'the divider in the slider', 'the piece that splits the rows'], ['was gone', 'was removed', 'broke off', 'was missing']] },
  ],
  scissors: [
    { id: 'near', control: 'cut', set: 1.5, unit: 'cm', say: ['I cut close to the screw', 'cut near the pivot', 'put the paper deep inside the blades', 'cut something thick', 'cut at the back of the blades'], mix: [['the paper', 'the card'], ['was close to the screw', 'was near the pivot', 'was deep in the blades', 'was thick and hard to cut']] },
    { id: 'far', control: 'cut', set: 11, unit: 'cm', say: ['I cut with the tips', 'cut far from the screw', 'cut at the end of the blades', 'use only the points'], mix: [['the paper', 'the card'], ['was at the tips', 'was far from the screw', 'was at the ends of the blades']] },
    { id: 'long', control: 'handle', set: 12, unit: 'cm', say: ['the handles were longer', 'long handles', 'extend the handles', 'bigger handles'], mix: [['the handles', 'the grips'], ['were longer', 'were very long', 'were doubled in length']] },
    { id: 'short', control: 'handle', set: 4, unit: 'cm', say: ['the handles were shorter', 'short handles', 'tiny handles'], mix: [['the handles', 'the grips'], ['were shorter', 'were very short', 'were half as long']] },
    { id: 'loose', control: 'loose', set: true, say: ['the screw was loose', 'the pivot was wobbly', 'the blades had a gap between them', 'the screw came undone', 'the blades do not touch'], mix: [['the screw', 'the pivot', 'the bolt'], ['was loose', 'was wobbly', 'came undone', 'was missing']] },
  ],
};

// Questions that no part can answer. Being closest to one of these also means "I do not know".
export const off = ['it was a different colour', 'it was painted green', 'it was very expensive', 'it was a gift', 'I took a photo of it', 'it was sold in a shop', 'I use it at night', 'it is my birthday', 'I sing a song', 'who made it', 'it was made in another country', 'the weather is cold', 'I drop it in water', 'my dog eats it', 'it had a picture on it', 'tell me a joke', 'it was very old', 'it smells bad', 'I use it with one hand', 'what is the capital of a country'];

/** Every example sentence for one action. */
export const examples = (a) => [...a.say, ...(a.mix ? a.mix[0].flatMap((part) => a.mix[1].map((change) => `${part} ${change}`)) : [])];

/** Pulls a number such as "12 teeth" or "50 cm" out of a question. Units decide which control it is for. */
export function numberIn(text) {
  const words = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6 };
  const m = text.toLowerCase().match(/(\d+(?:\.\d+)?|\bone\b|\btwo\b|\bthree\b|\bfour\b|\bfive\b|\bsix\b)\s*(teeth|tooth|cm|centimet\w*|mm|millimet\w*|kg|kilo\w*|pins?|%|percent)/);
  if (!m) return null; const u = m[2];
  const unit = /^t/.test(u) ? 'teeth' : /^c/.test(u) ? 'cm' : /^m/.test(u) ? 'mm' : /^k/.test(u) ? 'kg' : /^pin/.test(u) ? 'pins' : '%';
  return { value: words[m[1]] ?? Number(m[1]), unit };
}
