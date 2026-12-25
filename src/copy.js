// Every word about the machines. Written and checked by hand, never generated while the app runs.
// `simple` is for a young reader. `deeper` is for someone who wants the reason.
const f = (n, d = 0) => n.toLocaleString('en', { minimumFractionDigits: d, maximumFractionDigits: d });

export const copy = {
  clock: {
    name: 'Pendulum clock', it: 'a pendulum clock',
    how: {
      simple: 'The swinging weight takes the same time for every swing. Each swing lets one tooth of the gold wheel slip past, so the hand moves one step.',
      deeper: 'A falling weight tries to spin the gold wheel. The anchor catches it, and each half swing frees half a tooth. The wheel gives the pendulum a tiny push in return, which keeps it going. Timing depends only on the pendulum length and on gravity.',
    },
    parts: {
      pendulum: ['Pendulum', 'Swings back and forth. Longer means slower.', 'Swings once out and back in 2π√(L/g) seconds. For 99.4 cm on Earth that is 2 seconds.'],
      bob: ['Bob', 'The heavy bit at the end. Its weight does not change the timing.', 'Gravity pulls harder on a heavy bob, but a heavy bob is also harder to move. The two cancel out.'],
      anchor: ['Anchor', 'Rocks side to side and catches the wheel. This is the tick and the tock.', 'Its two arms take turns to stop a tooth, so the wheel can only move in equal steps.'],
      wheel: ['Escape wheel', 'Moves one small step for every swing.', 'It has 30 teeth and moves half a tooth each half swing, so it turns once in 60 seconds.'],
      hand: ['Second hand', 'Sits on the wheel and shows the seconds.', 'It is fixed to the escape wheel, so it needs no other gears.'],
      weight: ['Drive weight', 'Slowly falls and pushes the wheel. Winding the clock lifts it back up.', 'It stores the energy that friction and air take away from the pendulum.'],
      face: ['Dial', 'Has the marks you read.', 'Sixty marks, one for each second.'],
    },
    result(p, n, s) {
      const min = p.shownPerHour, off = min - 60, same = Math.abs(p.driftPerDay) < 0.6;
      const drift = Math.abs(p.driftPerDay), lost = drift >= 90 ? `${f(drift / 60, 1)} hours` : drift >= 1 ? `${f(drift)} minutes` : `${f(drift * 60)} seconds`;
      return {
        label: 'After one real hour the clock shows', value: f(min, same ? 0 : 1), unit: 'minutes', normal: '60 minutes', tone: same ? 'same' : 'off',
        say: same && s.mass !== 1 ? 'Nothing changes' : same ? 'Keeps good time' : off > 0 ? `Runs fast by ${lost} a day` : `Runs slow by ${lost} a day`,
        why: {
          simple: same && s.mass !== 1 ? 'Surprise. A heavy bob and a light bob swing in the same time.' : same ? 'One full swing takes 2 seconds, just what the gears expect.' : s.place !== 'Earth' ? `Gravity on ${s.place === 'Moon' ? 'the Moon' : s.place} is ${off > 0 ? 'stronger, so the swing is quicker' : 'weaker, so the swing is lazier'}.` : off > 0 ? 'A shorter pendulum swings faster, so the hand races ahead.' : 'A longer pendulum swings slower, so the hand falls behind.',
          deeper: `One swing out and back now takes ${f(p.period, 2)} seconds. The gears count each one as 2 seconds, so the clock runs at ${f(p.rate * 100)}% of true speed.`,
        },
      };
    },
    fact: { text: 'Christiaan Huygens made the first pendulum clock on 25 December 1656. Clocks went from losing about 15 minutes a day to about 15 seconds.', source: 'Wikipedia, Pendulum clock', url: 'https://en.wikipedia.org/wiki/Pendulum_clock' },
    ask: ['What if the pendulum was longer?', 'What if this clock was on the Moon?', 'What if the bob was heavier?'],
  },
  bike: {
    name: 'Bicycle gears', it: 'a bicycle',
    how: {
      simple: 'Your feet turn the big gear. The chain makes the small gear turn too. The small gear is on the wheel, so the wheel spins faster than your feet.',
      deeper: 'The chain moves the same number of teeth on both gears. With 44 in front and 18 at the back, one pedal turn makes 44 divided by 18, or 2.4, wheel turns. You gain speed and pay for it with force.',
    },
    parts: {
      front: ['Front gear', 'Turns with your feet.', 'Each pedal turn pulls as many chain links as this gear has teeth.'],
      rear: ['Back gear', 'Turns the wheel. Fewer teeth means faster.', 'It is fixed to the wheel hub while you pedal, so one turn of this gear is one turn of the wheel.'],
      chain: ['Chain', 'Carries the push from your feet to the wheel.', 'Its links are half an inch apart, the same as the gap between teeth on both gears.'],
      pedals: ['Pedals and cranks', 'Where you push.', 'A 170 mm lever. A longer crank would need less force and a bigger circle.'],
      wheel: ['Back wheel', 'Rolls about 2.1 metres every turn. Watch the yellow marker.', 'A 700C wheel with a road tyre. Its rolling distance turns wheel turns into road speed.'],
      frame: ['Frame', 'Holds the two gears apart.', 'Keeps the chain tight by fixing the distance between the two axles.'],
    },
    result(p, n, s) {
      const none = !s.chain, d = p.kmh - n.kmh, same = Math.abs(d) < 0.05;
      return {
        label: 'Speed at 60 pedal turns a minute', value: f(p.kmh, none ? 0 : 1), unit: 'km/h', normal: `${f(n.kmh, 1)} km/h`, tone: none ? 'fail' : same ? 'same' : 'off',
        say: none ? 'Your feet spin and nothing happens' : same ? 'Normal riding gear' : d > 0 ? 'Faster, but harder to push' : 'Slower, but easier on hills',
        why: {
          simple: none ? 'With no chain, the push from your feet never reaches the wheel.' : same ? 'Every pedal turn gives the wheel about two and a half turns.' : d > 0 ? 'The wheel now turns more times for each push of your feet, so each push has to be stronger.' : 'The wheel now turns fewer times for each push of your feet, so each push is easier.',
          deeper: none ? 'The gear ratio has nothing to act through, so wheel speed and force are both zero.' : `The ratio is ${s.front} ÷ ${s.rear} = ${f(p.ratio, 2)}. On a gentle 3% hill you would push the pedal with about ${f(p.pushN)} newtons, against ${f(n.pushN)} normally.`,
        },
      };
    },
    fact: { text: 'Cycling is worked out to be the most energy efficient way for a person to travel under their own power.', source: 'Wikipedia, Bicycle performance', url: 'https://en.wikipedia.org/wiki/Bicycle_performance' },
    ask: ['What if the back gear had fewer teeth?', 'What if I want to climb a hill?', 'What if the chain fell off?'],
  },
  lock: {
    name: 'Door lock', it: 'a lock',
    how: {
      simple: 'Little pins block the lock. The right key lifts every pin to just the right height, and then the middle can turn.',
      deeper: 'Each hole holds two pins and a spring. The bumps on the key lift each pair until the split between them sits on the yellow line, the edge of the part that turns. If even one split is off the line, that pin jams the lock.',
    },
    parts: {
      key: ['Key', 'Its bumps lift the pins.', 'Each notch is cut to one of a few set depths. The order of depths is the secret.'],
      keypins: ['Key pins', 'Touch the key. Each one is a different length.', 'Their lengths mirror the key, so the right key makes all their tops line up.'],
      drivers: ['Driver pins', 'Sit on top and do the blocking.', 'With no key they sit across the yellow line, half in the plug and half in the body.'],
      springs: ['Springs', 'Push the pins down again when the key comes out.', 'They keep every pin pressed on the key, so the pins follow its shape.'],
      plug: ['Plug', 'The middle part that turns.', 'It can rotate only when no pin crosses its edge. The red tab moves the bolt.'],
      housing: ['Body', 'Stays still and holds the springs.', 'Shown see through here. In a real lock it is solid metal.'],
    },
    result(p, n, s) {
      const same = p.turns && s.pins === 5;
      return {
        label: 'Different keys possible', value: f(p.keys), unit: 'keys', normal: `${f(n.keys)} keys`, tone: !p.turns ? 'fail' : same ? 'same' : 'off',
        say: !p.turns ? 'Stuck. The key will not turn' : s.error > 0 ? 'Still turns, a tiny error is forgiven' : same ? 'The right key turns it' : s.pins < 5 ? 'Turns, but it is easier to guess' : 'Turns, and it is harder to guess',
        why: {
          simple: !p.turns ? 'One pin is too low, so it blocks the middle like a tiny door bolt.' : s.pins !== 5 ? `With ${s.pins} ${s.pins === 1 ? 'pin' : 'pins'} there are ${f(p.keys)} keys to try.` : 'Every pin pair splits right on the yellow line.',
          deeper: !p.turns ? `The notch is ${f(s.error, 2)} mm too deep. A real lock forgives about 0.1 mm, so the driver pin still crosses the edge of the plug.` : `Six cut depths for each of ${s.pins} pins gives 6 to the power of ${s.pins}, or ${f(p.keys)} keys.`,
        },
      };
    },
    fact: { text: 'Linus Yale Jr. patented the flat key with a bumpy edge in 1861. It is still the shape of most house keys.', source: 'Wikipedia, Pin tumbler lock', url: 'https://en.wikipedia.org/wiki/Pin_tumbler_lock' },
    ask: ['What if the key was cut a little wrong?', 'What if the lock had only two pins?', 'What if it had more pins?'],
  },
  cooker: {
    name: 'Pressure cooker', it: 'a pressure cooker',
    how: {
      simple: 'The lid traps steam. Trapped steam pushes on the water, and squeezed water can get hotter than normal boiling water. Hotter water cooks food faster.',
      deeper: 'Water boils at 100 °C only at normal air pressure. The weight holds steam in until the pressure is about 1 bar higher, and at that pressure water boils near 121 °C. When the steam can lift the weight, the extra escapes. That is the whistle.',
    },
    parts: {
      weight: ['Whistle weight', 'Sits on the hole. Steam has to lift it to get out.', 'Its weight divided by the size of the hole sets the pressure inside.'],
      vent: ['Vent', 'The hole that lets steam out.', 'If food blocks it, the weight can no longer control the pressure.'],
      gasket: ['Rubber ring', 'Stops steam leaking around the lid.', 'Pressure pushes it tighter against the rim, so the seal improves as the pot heats.'],
      safety: ['Safety plug', 'Pops open if the pressure gets too high.', 'A weak point made on purpose. It fails long before the metal would.'],
      lid: ['Lid', 'Locks onto the pot.', 'The locking edge carries the force of the steam pushing up.'],
      pot: ['Pot', 'Holds the food and water. Cut open here so you can see in.', 'Thick walls resist the outward push of the steam.'],
      water: ['Water and dal', 'Bubbles at a higher heat than in an open pan.', 'Once steam is venting, the water stays at one temperature however high the flame is.'],
      flame: ['Flame', 'Gives the heat.', 'After the whistle starts, a bigger flame only wastes water as steam.'],
    },
    result(p, n, s) {
      const same = Math.abs(p.temp - n.temp) < 0.3 && !p.safety, d = p.temp - n.temp;
      return {
        label: 'Water boils inside at', value: f(p.temp), unit: '°C', normal: `${f(n.temp)} °C`, tone: p.safety ? 'fail' : same ? 'same' : 'off',
        say: p.safety ? 'The safety plug blows open' : same ? 'Dal is ready in about 10 minutes' : `Dal now takes about ${f(p.minutes)} minutes`,
        why: {
          simple: p.safety ? 'Steam has no way out, so the pressure climbs until the red plug pops. That plug is there to protect you.' : !s.seal ? 'Steam leaks out all around the lid, so this is now just an ordinary pot.' : same ? 'Trapped steam lets the water get hotter than usual.' : d < 0 ? 'Steam lifts a light weight easily, so less pressure builds and the water stays cooler.' : 'Steam has to push harder to lift it, so more pressure builds and the water gets hotter.',
          deeper: `Pressure is ${f(p.gauge, 1)} bar above the air outside. Cooking time is an estimate from a rule of thumb: speed about doubles for every 10 °C.${p.safety ? ' Never use a cooker with a blocked vent.' : ''}`,
        },
      };
    },
    fact: { text: 'Denis Papin built the first one in 1679. He is also credited with the weighted safety valve that keeps steam under control.', source: 'Wikipedia, Steam digester', url: 'https://en.wikipedia.org/wiki/Steam_digester' },
    ask: ['What if the rubber ring was missing?', 'What if the whistle was heavier?', 'What if the vent got blocked?'],
  },
  pen: {
    name: 'Click pen', it: 'a click pen',
    how: {
      simple: 'Every click turns a little red star. One time it lands in a shallow slot and the tip stays out. Next time it lands in a deep slot and the tip slides back in.',
      deeper: 'The button pushes the cam past the slots, and slanted edges turn it an eighth of a turn. The spring then pushes it back into the next slot. Slots alternate between shallow and deep, so the same push gives two different results.',
    },
    parts: {
      button: ['Button', 'Where your thumb pushes.', 'Its slanted teeth start the cam turning.'],
      cam: ['Cam', 'The red star that turns a little with every click.', 'A mechanical memory with two states, in and out.'],
      notches: ['Slots', 'Hold the star in one of two places.', 'Shallow slots stop the cam early, which leaves the tip out.'],
      spring: ['Spring', 'Pushes everything back after a click.', 'Follows Hooke’s law. Its push grows in step with how far you squeeze it.'],
      refill: ['Ink tube', 'Carries the ink and the tiny rolling ball.', 'The ball rolls in its socket and carries thick ink from the tube to the paper.'],
      barrel: ['Barrel', 'The outside of the pen. Cut open here.', 'Gives the spring a fixed wall to push against.'],
    },
    result(p, n, s) {
      const same = s.spring === 100 && s.notch;
      return {
        label: 'Push your thumb needs', value: f(p.thumbN, 1), unit: 'newtons', normal: `${f(n.thumbN, 1)} newtons`, tone: !p.returns || !p.stays ? 'fail' : same ? 'same' : 'off',
        say: !p.returns ? 'The tip never goes back in' : !p.stays ? 'The tip will not stay out' : same ? 'Clicks in, clicks out' : s.spring > 100 ? 'Works, but your thumb gets tired' : 'Works, with a softer click',
        why: {
          simple: !p.returns ? 'Nothing pushes the ink tube back, so it just stays out and inks your pocket.' : !p.stays ? 'With only deep slots, the spring always wins and pulls the tip back in.' : same ? 'The spring pushes and the slots decide where it stops.' : s.spring > 100 ? 'A strong spring fights your thumb on every click.' : 'A weak spring pushes back less.',
          deeper: !p.returns ? 'The spring has less push than the friction on the ink tube, so there is no return stroke.' : !p.stays ? 'The cam now has one state instead of two. The pen has lost its memory.' : `Force is stiffness times squeeze. At ${s.spring}% stiffness and 9 mm of squeeze that is ${f(p.thumbN, 1)} newtons. Stiffness here is a typical value.`,
        },
      };
    },
    fact: { text: 'John J. Loud patented the first ballpoint in 1888, to write on leather. László Bíró filed the patent that made it work on paper in 1938.', source: 'Wikipedia, Ballpoint pen', url: 'https://en.wikipedia.org/wiki/Ballpoint_pen' },
    ask: ['What if the spring was weaker?', 'What if there was no spring?', 'What if the shallow slots wore away?'],
  },
  zip: {
    name: 'Zip', it: 'a zip',
    how: {
      simple: 'The slider squeezes two rows of teeth together so they hook. Going back, a wedge inside the slider pushes them apart again.',
      deeper: 'Each tooth has a hook in front and a hollow behind. Inside the Y shaped slider the rows bend, which opens gaps just wide enough for the hooks to slip in. Once straight, the hooks cannot get out.',
    },
    parts: {
      slider: ['Slider', 'Squeezes the teeth together.', 'Its two channels meet at the angle that lets the hooks pass.'],
      wedge: ['Wedge', 'Splits the teeth apart when you unzip.', 'Without it nothing can pry the hooks open.'],
      teeth: ['Teeth', 'Hook onto each other.', 'Hook and hollow sit half a tooth apart on the two sides.'],
      tape: ['Cloth tape', 'Holds each tooth in place.', 'Keeps the spacing even. If it stretches, hooks miss their hollows.'],
    },
    result(p, n, s) {
      const same = s.gap === 100 && s.wedge && !s.missing;
      const fail = !p.locks || !p.opens || p.splitsAtGap;
      return {
        label: 'How deep the teeth hook', value: f(p.grip * 100), unit: '%', normal: '100%', tone: fail ? 'fail' : same ? 'same' : 'off',
        say: !p.locks ? 'It splits open behind the slider' : !p.opens ? 'It closes, but it will not open' : p.splitsAtGap ? 'It bursts open at the gap' : s.missing ? 'Holds, with a weak spot' : same ? 'Closes and holds' : 'Still holds, but only just',
        why: {
          simple: !p.locks ? 'A stretched slider does not squeeze hard enough, so the teeth never hook.' : !p.opens ? 'The wedge is what pushes the teeth apart. Without it the slider just slides.' : p.splitsAtGap ? 'The neighbours have nothing to hold on to, so the gap spreads.' : s.missing ? 'The teeth on each side can still share the load.' : same ? 'Each tooth is held by the two next to it.' : 'The hooks only go in part of the way.',
          deeper: !p.locks ? `A slider stretched by ${s.gap - 100}% leaves the hooks only ${f(p.grip * 100)}% in. This is why a gentle squeeze with pliers often fixes an old zip.` : !p.opens ? 'Pulling on closed teeth presses each hook deeper into its hollow. Only a push from between the rows frees them.' : 'Every tooth is trapped by its neighbours. Pulling sideways only presses the hooks tighter.',
        },
      };
    },
    fact: { text: 'The word zipper came from B. F. Goodrich in 1923. The company used the fastener on rubber boots.', source: 'Wikipedia, Zipper', url: 'https://en.wikipedia.org/wiki/Zipper' },
    ask: ['What if the slider got loose?', 'What if a few teeth fell out?', 'What if the wedge was gone?'],
  },
  scissors: {
    name: 'Scissors', it: 'a pair of scissors',
    how: {
      simple: 'Scissors are two seesaws joined by a screw. Your hand pushes one end and the blades push the paper from two sides at once.',
      deeper: 'Each half is a lever. The force at the cut is your hand’s push times the handle length, divided by the distance from the screw to the cut. The blades pass very close together, so the paper shears instead of folding.',
    },
    parts: {
      bladeA: ['Top half', 'One lever with a blade and a handle.', 'The edge is ground at an angle so that only a thin line touches the paper.'],
      bladeB: ['Bottom half', 'The other lever, facing the other way.', 'It pushes from the opposite side, slightly offset. That offset is what makes shear.'],
      screw: ['Screw', 'The point both halves turn around.', 'It also presses the blades together. When it loosens, the paper folds between them.'],
      card: ['Paper', 'Gets pushed two ways at the same spot.', 'Paper resists pulling well and shearing badly, so this is the easy way to break it.'],
    },
    result(p, n, s) {
      const same = s.cut === 4 && s.handle === 8 && !s.loose, d = p.bladeN - n.bladeN;
      return {
        label: 'Push at the cut from a 20 newton squeeze', value: f(p.bladeN), unit: 'newtons', normal: `${f(n.bladeN)} newtons`, tone: s.loose ? 'fail' : same ? 'same' : 'off',
        say: s.loose ? 'The paper folds instead of cutting' : same ? 'Doubles the push of your hand' : p.gain < 1 ? 'Weaker than your bare hand' : d > 0 ? 'Cuts tough things more easily' : 'Cuts with less force',
        why: {
          simple: s.loose ? 'The blades are too far apart, so the paper slips in between and bends.' : p.gain < 1 ? 'You are cutting far from the screw, so the seesaw works against you.' : same ? 'The handle is twice as long as the distance to the cut.' : 'Cutting close to the screw, or using long handles, makes your push bigger.',
          deeper: s.loose ? 'Shear needs the two edges to pass within a hair of each other. With a gap, the force bends the paper instead.' : `${s.handle} cm of handle divided by ${s.cut} cm to the cut multiplies your push by ${f(p.gain, 1)}.`,
        },
      };
    },
    fact: { text: 'Older shears were one bent strip of springy metal. The kind with a screw became common in north west Europe in the 1200s and 1300s.', source: 'Wikipedia, Scissors', url: 'https://en.wikipedia.org/wiki/Scissors' },
    ask: ['What if I cut close to the screw?', 'What if the handles were longer?', 'What if the screw was loose?'],
  },
};
