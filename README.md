# Take It Apart

Scan an everyday thing. Watch its mechanism work in 3D. Then ask **what if** and see what physics says.

![A pressure cooker with its vent blocked. What if you block the vent? Ask it. Physics answers.](docs/0-cover.jpg)

**Live app:** https://take-it-apart.vercel.app

**Demo video (2 min 24 s):** https://youtu.be/aCg9a9-hvGo

Made for [Slay Hacks](https://slayy-hacks.devpost.com/), December 2026.

## The problem

Children are taught the pendulum, gear ratios and boiling points as formulas on a page. The same ideas are sitting on the kitchen shelf and on the front door, but a pressure cooker is sealed, a lock is a black box, and nobody lets a student break one to find out how it works.

A chatbot can describe the inside of a lock. It cannot show it, it cannot let you break it, and it can be confidently wrong, which is the last thing a beginner can check.

**Who it is for:** students of about 9 to 15, their teachers, and anyone who has ever opened a pen to see the spring. It needs no account, no payment and no app install, so one shared phone is enough for a class.

## What it does

1. **Scan.** Point the camera at a lock, a pen, a pressure cooker, a bicycle, a clock, a zip or a pair of scissors. You can also upload a photo or use a sample.
2. **Look inside.** The machine opens as a moving 3D model. Take it apart and tap any part to read what it does.
3. **Ask what if.** Type a question in your own words, such as “what if food got stuck in the steam hole?”, or move a slider. The part changes, the machine runs by the new numbers, and the answer says what happens and why.

There are two small extras: a new machine on the bench each day, and a Simple or Deeper switch for the explanations.

![A typed question changes the back gear to 12 teeth, and the speed goes from 18.5 to 27.7 km/h](docs/3-what-if.jpg)

## How the AI works

> The AI looks and listens. Physics answers.

The AI never writes an answer, so it has nothing to make up. It does the two jobs that rules cannot do well, and it can say “I do not know”.

| Job | Model | What happens |
|---|---|---|
| **Looks** at the photo | [CLIP ViT B/32](https://github.com/openai/CLIP) vision encoder, 4 bit ONNX, 64 MB | The photo becomes a vector. It is compared with written descriptions of 7 machines and 93 other household things. At 60% or more it names the machine, from 35% it asks “Is this…?”, and below that it says it does not know. |
| **Listens** to the question | [all-MiniLM-L6-v2](https://huggingface.co/sentence-transformers/all-MiniLM-L6-v2), 8 bit ONNX, 23 MB | The question becomes a vector. It is matched to one of 32 part changes, each taught by example sentences. If a question that no part can answer is closer, it turns the question down. |
| **Answers** | No AI. Formulas in [`src/physics.js`](src/physics.js) | The change goes into a real formula. The number, the explanation and the 3D motion all come from the same result. |

Both models run **inside the browser** with [Transformers.js](https://github.com/huggingface/transformers.js) and ONNX Runtime Web. There is no server, no API key and no cost per question. Photos never leave the device.

```
photo ──► CLIP (on device) ──► which machine? ──┐
                                                ├──► physics.js ──► number, reason, 3D motion
question ──► MiniLM (on device) ──► which part? ┘
```

## How well it works

These are the results of one final run. The test photos and questions were kept apart while the wording and the limits were being chosen.

**Photos.** 97 photos from Wikimedia Commons: 61 of the seven machines and 36 of other things.

| | Result |
|---|---|
| Named the machine correctly | 40 of 61 |
| Asked “Is this…?” with the correct machine | 11 of 61 |
| Named the wrong machine | 2 of 61 |
| Called something else a machine | 3 of 36 |

It is strong on big shapes (bicycle 14 of 14, clock 9 of 9, lock 7 of 7) and weak on thin ones (pen 3 of 12, scissors 3 of 8, zip 1 of 5). Every photo, its source and what the app said are listed in [`scripts/photo-test-results.json`](scripts/photo-test-results.json).

**Questions.** 67 typed questions, written by hand and never used as examples. It found the right change for **51 of 53** and turned down **11 of 14** that no part can answer. Run it yourself with `npm run check:questions`.

**Physics.** 16 tests compare the formulas with known values, such as a 99.4 cm pendulum taking 2 seconds and water boiling at 100 °C at sea level. Run them with `npm test`.

## Limits

* It knows seven machines. For anything else it says so.
* Thin things such as pens and zips often need a second try or a “Yes, open it” tap.
* The models are teaching models. Clock timing, gear ratios and boiling points follow standard formulas. Spring stiffness, hand force and cooking time use typical values.
* The question reader handles one change at a time and reads English only.
* The first scan downloads 64 MB and the first typed question 23 MB. After that the browser keeps them.
* CLIP learned from photos on the internet, so things that look different from the common kind may be missed.
* Never change, block or remove any part of a real pressure cooker.

## Run it

You need Node 22 or newer.

```bash
git clone https://github.com/RachanaB5/take-it-apart.git
cd take-it-apart
npm install
npm run dev
```

Then open http://localhost:5199. The two models are in the repository, so there is nothing else to set up. To build the site for hosting, run `npm run build` and serve the `dist` folder with the headers in [`vercel.json`](vercel.json).

## Where things are

```
src/physics.js        every formula, with no drawing code
src/copy.js           every explanation, written by hand, in Simple and Deeper
src/machines/         one file per 3D machine, built from code
src/stage.js          the 3D workbench: camera, lights, taking apart, labels
src/ai/decide.js      the two AI decisions, small enough to read in a minute
src/ai/actions.js     the part changes and the sentences that teach them
src/ai/worker.js      runs both models away from the main thread
scripts/              builds the text vectors and checks the results
tests/                physics tests
```

## Credits

* CLIP by OpenAI (MIT) and all-MiniLM-L6-v2 by the Sentence Transformers team (Apache 2.0), in the ONNX versions by Xenova.
* Transformers.js, ONNX Runtime Web, three.js, Phosphor Icons and the Manrope typeface.
* Sample and test photos from Wikimedia Commons. Each one is credited in [`src/samples.json`](src/samples.json) and [`scripts/photo-test-results.json`](scripts/photo-test-results.json).
* Facts are linked to their sources on each machine page.
* The idea, the choices and the direction are the author's. The code was written with the help of an AI coding assistant.

## Licence

The code is [MIT](LICENSE). Models and photos keep their own licences.
