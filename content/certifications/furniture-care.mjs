// Certification: Furniture Care Protection (its own section, separate from the furniture categories).
// Built only from the Furniture Care Protection brochure on the sales floor. The brochure doesn't give plan
// length, pricing, claim steps or the full exclusion list, so the lessons send employees to the complete plan
// for those instead of inventing them. Situations a list doesn't name are taught as "check the plan".
// Format and rules: ./schema.mjs.

export default {
  category: "furniture_care",

  lessons: [
    {
      key: "fcp.basics",
      title: "Why Furniture Care Protection matters",
      summary: "What the plan is, why customers want it, and the limits you mention every time.",
      minutes: 6,
      topics: ["What Furniture Care Protection is", "Why customers want protection", "Plan-specific coverage", "Single incidents", "Additional exclusions"],
      body: `
*With Denise Carter, sales manager for fourteen years, and Jordan Ellis, a new sales associate. Customer: Rachel Owens, shopping for her first new sofa in a decade.*

It's Jordan's third day on the floor when Rachel Owens sinks into a slate-blue fabric sofa and doesn't want to get up.

“This is the one,” she says. “My only worry is that it's going home to a two-year-old and a Labrador.”

Jordan freezes. Denise steps in with an easy smile. “Then let's talk about how to protect it.” Twenty minutes later Rachel is scheduling delivery, and Denise pulls Jordan into the break room.

## What Furniture Care Protection is

“Furniture Care Protection is a protection plan a customer can add to a furniture purchase,” Denise says. “It lists specific kinds of accidental damage, and it organizes them by what the furniture is made of. One list is for fabric, microfiber, A&P leather and vinyl. One is for wood. One is for outdoor furniture.”

“So a stain is a stain?” Jordan asks.

“No, and that's the first trap. Each list stands on its own. Something named for wood might not be named for fabric, and the outdoor list has items the others don't. You always read the list that matches the piece in front of you.”

> **In one sentence:** Furniture Care Protection is a plan that lists specific accidental-damage situations for three groups: fabric, microfiber, A&P leather and vinyl; wood; and outdoor furniture.

## Which list applies?

Upholstered pieces covered in fabric, microfiber, leather or vinyl, like sofas, recliners and upholstered beds, use the fabric group list. Wood pieces, like dressers, nightstands, dining tables and wood beds, use the wood list. Patio sets use the outdoor list. If you aren't sure what a piece is made of, check the product details before you answer.

## Why customers want it

“Why do you think Rachel said yes?” Denise asks.

“The toddler and the dog?”

“Because furniture lives in the middle of real life. The brochure's headline says *When life happens*, and that's the honest pitch. Juice gets spilled. Dogs climb up when nobody's looking. Somebody sets a hot curling iron down for one second. Most damage doesn't come from abuse. It comes from ordinary days, and a new sofa is a real investment. Protection gives the customer a plan for those days.”

“So I just tell people it covers accidents?”

Denise shakes her head. “Never that loosely. Come with me.”

## The first line on the brochure

She walks Jordan to the display on the counter and taps the top paragraph. The very first sentence says these coverages are not offered on all plans.

“This card is a menu of what a plan can include. It is not a promise about what Rachel's plan includes. Before you tell anyone a situation is protected, you check the coverage on the specific plan for their purchase. The brochure tells customers to ask their sales associate for details about their coverage. That's you. So you need to know where to look.”

> **Floor rule:** Coverage is not the same on every plan. Verify the specific coverage included with the customer's purchase before you say anything is protected.

## One incident at a time

“Second thing,” Denise says. “The brochure says coverage includes the listed items from a single incident. Think of each claim as tied to one event: the juice spill on Tuesday night, the box cutter that slipped. One moment, one kind of damage, one list to check.”

“What about stuff that builds up slowly?”

“Good question. You'll see the wood list says outright that it excludes accumulation. Gradual buildup isn't the same as an incident. When you're not sure, the complete plan decides, not you and not me.”

## The small print matters

Denise points to the bottom of the card. “Additional exclusions apply. The brochure says to see the protection plan for the complete terms and conditions, and a copy of the plan is available for review right here in the store. If a customer wants to read it before buying, go get it. That builds more trust than any pitch.”

“So what did you actually tell Rachel?”

“That for a fabric sofa, the plan can list things like food and beverage stains, pet accidents and accidental tears. That I'd show her exactly what her plan includes. And that the full terms are here if she wants to read them. No promises past the paper.”

## Takeaways

- The plan lists accidental-damage situations by material group: fabric, microfiber, A&P leather and vinyl; wood; outdoor.
- Each group has its own list. Don't borrow an item from another group.
- Not every plan offers every coverage shown in the brochure.
- Verify the specific coverage on the customer's purchase before saying anything is protected.
- Coverage applies to the listed items from a single incident.
- Additional exclusions apply. The complete plan has the terms, and a copy is available at the store.
`,
      check: {
        questions: [
          {
            q: "A customer asks what Furniture Care Protection is. Which description is accurate?",
            a: [
              "A protection plan that lists specific accidental damage by material",
              "A manufacturer's warranty that covers every defect for the life of the piece",
              "A cleaning service that comes to the home to clean furniture every season",
              "A store credit account that pays for any repair the customer ever needs",
            ],
            why: "Furniture Care Protection is a protection plan. Its brochure lists specific accidental-damage situations for three groups: fabric, microfiber, A&P leather and vinyl; wood; and outdoor furniture.",
          },
          {
            q: "How many separate coverage lists does the brochure have?",
            a: [
              "Three: fabric group, wood and outdoor",
              "One list that applies to every piece",
              "Two: one indoor and one outdoor",
              "Five, one for each furniture category",
            ],
            why: "There are three lists: fabric, microfiber, A&P leather and vinyl; wood; and outdoor furniture. Always read the list that matches the piece.",
          },
          {
            q: "A customer says, “My friend's plan covered a water ring, so mine will too.” What's the right response?",
            a: [
              "Coverage varies by plan, so check what their purchase includes",
              "Agree, because every plan includes exactly the same coverage",
              "Tell them water rings are never part of any protection plan",
              "Say their friend must have bought a different kind of warranty",
            ],
            why: "These coverages are not offered on all plans. Verify the specific coverage for this customer's purchase before answering.",
          },
          {
            q: "According to the brochure, who should a customer ask about the specific coverage for their purchase?",
            a: ["Their sales associate", "The furniture manufacturer", "The delivery driver", "The store's cashier"],
            why: "The brochure tells customers to ask their sales associate for details about the specific coverage for their purchase. That's you, so you need to know where to look.",
          },
          {
            q: "Rachel buys a fabric sofa with protection and asks, “So anything that happens is covered?” What should you say?",
            a: [
              "The plan lists specific situations; let's check what yours includes",
              "Yes, anything that happens to the sofa is covered by the plan",
              "Yes, as long as it happens in the first ninety days after delivery",
              "No, protection only applies to wood and outdoor furniture",
            ],
            why: "The plan lists specific situations by material, and not every plan offers every coverage. Never tell a customer that anything is covered.",
          },
          {
            q: "The brochure says coverage includes the listed items from a single incident. What does that mean in practice?",
            a: [
              "Each claim ties to one event, like a specific spill or tear",
              "Customers can only buy protection for one single piece of furniture",
              "The plan ends after the customer's first year of owning the piece",
              "Only one employee can sell the plan to each customer",
            ],
            why: "Coverage includes the listed items from a single incident, so think of a claim as tied to one event. The complete plan has the details.",
          },
          {
            q: "A customer wants to read the full terms and exclusions before buying. What do you do?",
            a: [
              "Get the copy of the plan kept in the store",
              "Tell them the terms are only sent after purchase",
              "Say the brochure is the complete set of terms",
              "Ask them to call the manufacturer for the terms",
            ],
            why: "A copy of the plan is available for review at your furniture retail location. Show it to them.",
          },
          {
            q: "Does the brochure list every exclusion that applies?",
            a: [
              "No, it says additional exclusions apply",
              "Yes, the brochure is the full list of exclusions",
              "Yes, there are no exclusions at all",
              "No, exclusions only apply to wood furniture",
            ],
            why: "The brochure's footnote says additional exclusions apply and sends readers to the complete protection plan for its terms and conditions.",
          },
          {
            q: "Which list do you read for a customer's microfiber recliner?",
            a: [
              "Fabric, microfiber, A&P leather and vinyl",
              "The wood furniture list",
              "The outdoor furniture list",
              "None, because recliners aren't in the brochure",
            ],
            why: "Microfiber is named in the heading of the fabric group list, so that's the list you read.",
          },
          {
            q: "Which pitch matches what the brochure supports?",
            a: [
              "Life happens, and this plan lists accidents it can include",
              "This plan means you never have to worry about anything again",
              "Buy this so you can skip the manufacturer's warranty process",
              "Every accident is covered, no matter what the furniture is",
            ],
            why: "The honest pitch is that life happens and the plan lists specific accidents. Never promise everything is covered, and never position it as a replacement for the manufacturer's warranty.",
          },
        ],
      },
    },

    {
      key: "fcp.fabric",
      title: "Fabric, microfiber, A&P leather and vinyl",
      summary: "Every item on the upholstery list, told through one family's first years with a new sofa.",
      minutes: 10,
      topics: ["Fabric group coverage", "Leather and vinyl cracking", "Manufacturer's warranty rule", "Household pet damage"],
      body: `
*The Alvarez family: Maria, Luis, Sofia (7), Mateo (4) and Biscuit, a beagle with no sense of boundaries. They buy a gray microfiber power-reclining sofa and a top-grain leather recliner.*

The Alvarez family spends a full hour in the living room gallery. Maria tests every cushion. Luis tests every recliner. Sofia tests how high she can bounce until her dad catches her. They leave with a gray microfiber power-reclining sofa and a top-grain leather recliner for Luis, and they add Furniture Care Protection after Jordan confirms which coverages their plan includes.

The next morning Denise uses the sale as a lesson. “Let's imagine their first couple of years with that furniture. For each moment, tell me which line of the fabric list it matches, or whether the list doesn't name it at all.”

“A leather recliner goes on the fabric list?”

“The heading names fabric, microfiber, A&P leather and vinyl, so upholstered pieces share this list, and it has two lines just for leather and vinyl. If you're ever unsure which group a material falls into, the product details and the complete plan settle it.”

## Spills and body fluids

### Grape juice on movie night

Friday movie night. Sofia squeezes her juice box a little too hard, and a purple stripe runs across the middle cushion.

**On the list:** household food and beverage stains.

### Biscuit's rough night

Biscuit gets into the trash, and at 2 a.m. he's sick on the sofa. Over the next few months there's also drool on the arm where he naps, one accident while the family is at work, and a nosebleed when Mateo bumps his nose during a pillow fight.

**On the list:** stains from human and pet saliva, urine, stomach fluid or blood.

“Notice it says human and pet,” Denise says. “Mateo's nosebleed and Biscuit's accident land on the same line.”

## Cuts, tears and burns

### The box cutter slip

Luis opens a delivery box while sitting on the sofa. The blade slips and slices a two-inch line through the seat fabric.

**On the list:** accidental puncture, cut, tear or rip.

### The curling iron

Maria is getting ready for a wedding and rests her hot curling iron on the sofa arm for a second while she answers the door. It leaves a small singe mark.

**On the list:** accidental burn or singe marks caused by brief contact with flame or heat.

> **Underline the word brief.** A curling iron set down for a second is brief contact. A space heater pushed against the sofa all winter isn't what this line describes. When a situation stretches a listed item, check the complete plan instead of guessing.

## Ink, crayon, cosmetics and color transfer

### The leaky pen

A ballpoint pen in Luis's back pocket leaks onto the seat cushion during the game.

**On the list:** accidental ballpoint pen ink.

### Mateo's masterpiece

Mateo decides the back cushion needs a sunset and draws one in wax crayon.

**On the list:** accidental wax crayon.

Jordan asks what would happen if it had been a permanent marker. “Read the line again,” Denise says. “It names ballpoint pen ink and wax crayon. Markers aren't named on the fabric list. They appear on the outdoor list. So the honest answer is that you check the complete plan.”

**Not named on the fabric list:** markers. Verify before you answer.

### Nail night

Maria paints her nails on the sofa. The bottle of polish tips over, and when she grabs the remover to clean it up, that spills too.

**On the list:** accidental nail polish or nail polish remover.

### The Sunday nap

Maria dozes off on the sofa after a long shift, still wearing makeup. Her foundation transfers onto the back cushion.

**On the list:** accidental facial cosmetics.

### The new jeans

Luis buys dark, unwashed denim. After a few evenings on the light gray cushions, there's a blue tint where he sits. Later, a damp newspaper left on the seat leaves gray smudges.

**On the list:** color transfer from denim jeans or newspaper.

## Leather and vinyl

### Luis's recliner seat

A few years in, the top-grain leather on the seat of Luis's recliner, right where he sits every night, begins to crack and peel.

**On the list:** cracking or peeling of top-grain leather in seating areas.

### The outside back and the bar stool

On the same recliner, the leather on the outside back, where nobody sits, also cracks. And on a vinyl bar stool the family bought later, the vinyl wrapped around the back of the stool starts peeling.

**On the list:** cracking or peeling of all leather and vinyl in non-seating areas.

“So there are two lines,” Denise says. “Seating areas: top-grain leather. Non-seating areas: all leather and vinyl. Now, what if vinyl cracks right on a seat cushion?”

Jordan thinks. “Neither line says that.”

“Exactly. As written, it isn't named. You check the complete plan.”

**Not named as written:** vinyl cracking or peeling in seating areas.

## Breakage and the manufacturer's warranty

### The snapped spring

Maria hears a pop. A seat spring has broken, and soon after, a frame rail under the cushion cracks.

**On the list, with a condition:** breakage of frames, panels or springs, only once the manufacturer's warranty has expired.

### The recliner that won't recline

The power-recline motor on the sofa stops responding. If the Alvarezes had bought a sleeper sofa, a heated seat or a massage feature, the same question would apply to the sleeper mechanism, the heating mechanism or the vibrating mechanism.

**On the list, with a condition:** breakage of sleeper, reclining, heating, power and vibrating mechanisms, only once the manufacturer's warranty has expired.

> **The warranty rule:** The brochure says breakage of frames, panels, springs and mechanisms is covered only upon expiration of the manufacturer's warranty, and may not be used in lieu of the manufacturer's warranty. While the manufacturer's warranty is active, the warranty comes first. Never tell a customer to skip the warranty and use the plan instead.

## Household pets

### Biscuit and the corner

Biscuit discovers that the corner of the sofa is very satisfying to scratch and chew.

**On the list:** household pet damage.

“Pet damage is a listed coverage category,” Denise says, “but it's still subject to the plan's terms and exclusions. And look at the double asterisk beside it. The footnote says only one incident per furniture piece is covered under the Agreement. Don't promise a customer that every scratch, every time, is taken care of.”

## The fabric group list in plain English

- Food and beverage stains
- Human or pet saliva, urine, stomach fluid or blood
- Burns or singe marks from brief contact with flame or heat
- Ballpoint pen ink, wax crayon, facial cosmetics, nail polish or polish remover
- Color transfer from denim jeans or newspaper
- Accidental punctures, cuts, tears or rips
- Top-grain leather cracking or peeling in seating areas
- Any leather or vinyl cracking or peeling in non-seating areas
- Frames, panels, springs and mechanisms, only after the manufacturer's warranty expires and never in place of it
- Household pet damage (the footnote: one incident per furniture piece)

**Not named on this list:** markers, sun fading, bleach, vinyl cracking on seats. Verify the plan before answering.
`,
      check: {
        questions: [
          {
            q: "Movie night: a child squeezes a juice box and stains a microfiber cushion. Which fabric-list line fits?",
            a: [
              "Household food and beverage stains",
              "Color transfer from denim or newspaper",
              "Accidental puncture, cut, tear or rip",
              "Household pet damage",
            ],
            why: "Juice is a household beverage, so the food and beverage stain line fits, as long as the customer's plan includes it.",
          },
          {
            q: "A family's dog is sick on their fabric sofa overnight. Which line fits?",
            a: [
              "Human and pet saliva, urine, stomach fluid or blood",
              "Household food and beverage stains on fabric",
              "Bleach and caustic solutions on the cushions",
              "None, because pet fluids aren't listed for fabric",
            ],
            why: "The fabric list names stains from human and pet saliva, urine, stomach fluid or blood.",
          },
          {
            q: "Someone briefly rests a hot curling iron on a sofa arm, leaving a small singe mark. Is it listed?",
            a: [
              "Yes, burns or singe marks from brief contact with heat",
              "No, heat damage is only listed for wood furniture",
              "Only if the sofa happens to be upholstered in vinyl or leather",
              "No, burns are excluded from every list in the brochure",
            ],
            why: "The fabric list names accidental burn or singe marks caused by brief contact with flame or heat.",
          },
          {
            q: "A space heater sits pressed against a fabric sofa all winter and discolors it. What should you tell the customer?",
            a: [
              "It's not brief contact as written, so check the complete plan",
              "It's listed, because all heat damage counts on fabric",
              "It's listed as color transfer, since the heat changed the color",
              "It's listed as an accidental tear or rip in the sofa's fabric",
            ],
            why: "The line says brief contact with flame or heat. Months of contact isn't what it describes, so verify the plan instead of guessing either way.",
          },
          {
            q: "A ballpoint pen leaks from a back pocket onto a fabric seat. Is it listed?",
            a: [
              "Yes, accidental ballpoint pen ink is on the fabric list",
              "No, ink is only listed for outdoor furniture",
              "Only if the leaking ink also tears or punctures the fabric",
              "No, ink stains on a seat cushion count as normal wear",
            ],
            why: "Ballpoint pen ink is named on the fabric list, along with wax crayon, facial cosmetics, nail polish and nail polish remover.",
          },
          {
            q: "Dark new jeans leave a blue tint on light sofa cushions. Which line fits?",
            a: [
              "Color transfer from denim jeans or newspaper",
              "Ink, markers and dye bleeding into the cushions",
              "Fading of the fabric color from sun exposure",
              "Household food and beverage stains",
            ],
            why: "Color transfer from denim jeans or newspaper is a fabric-list item. “Ink, markers and dye” is the outdoor list's wording.",
          },
          {
            q: "A customer's foundation rubs off onto a back cushion during a nap. Is it listed?",
            a: [
              "Yes, accidental facial cosmetics are on the fabric list",
              "No, cosmetics are only listed for outdoor furniture",
              "Only if the cushion is upholstered in top-grain leather",
              "No, makeup counts as body oil, which is excluded",
            ],
            why: "Facial cosmetics is named on the fabric list.",
          },
          {
            q: "The leather on the outside back of a recliner, where nobody sits, cracks. Is it listed?",
            a: [
              "Yes, leather and vinyl cracking in non-seating areas",
              "No, only seating areas are listed for leather cracking",
              "Only if the outside back is top-grain leather",
              "No, leather is never part of the fabric list",
            ],
            why: "The fabric list includes cracking or peeling of all leather and vinyl in non-seating areas.",
          },
          {
            q: "A sofa's sleeper mechanism breaks while the manufacturer's warranty is still active. What applies?",
            a: [
              "The warranty comes first; plan coverage starts after it expires",
              "The plan covers it right away, in place of the manufacturer's warranty",
              "Sleeper mechanisms aren't listed anywhere in the brochure",
              "The customer picks whichever one will pay out faster",
            ],
            why: "Breakage of mechanisms, including sleeper mechanisms, is covered only upon expiration of the manufacturer's warranty and may not be used in lieu of it.",
          },
          {
            q: "A beagle scratches and chews the corner of a fabric sofa. What does the brochure say?",
            a: [
              "Household pet damage is listed; one incident per piece",
              "Pet damage is listed only for outdoor furniture",
              "Pet damage is covered every single time it happens",
              "Pet damage is only listed for wood furniture",
            ],
            why: "Household pet damage is on the fabric and wood lists. Its footnote says only one incident per furniture piece is covered under the Agreement.",
          },
        ],
      },
    },

    {
      key: "fcp.wood",
      title: "Wood furniture",
      summary: "The wood list, the topcoat test, and the difference between ordinary marks and listed damage.",
      minutes: 9,
      topics: ["Wood coverage", "The topcoat test", "Accumulation and brief contact", "Failure of assembled joints"],
      body: `
*Michael Brooks, a first-time homeowner who hosts Sunday dinner, his teenage daughter Kayla, and Scout, a teething puppy. He buys a solid wood dining table with six chairs and a bedroom set with veneer-topped nightstands.*

Michael Brooks just bought his first house, and he's furnishing it the way he's always wanted. He picks a solid wood dining table with six chairs, because Sunday dinner at his place has become a family tradition. He adds a bedroom set: a dresser, a mirror and two nightstands with veneer tops.

“Wood's pretty tough,” he says while Jordan writes up the order. “What could even happen to it?”

Once Michael leaves, Denise answers that for Jordan. “More than people think. And wood has its own list, with a few conditions you need to know cold.”

## Food, drink and water

### The morning coffee

Michael's mug tips over while he's reading the news. By the time he finds a towel, the coffee has left a dark stain in the finish.

**On the list:** household food and beverage stains. The brochure words it as a product stain, excluding accumulation.

“This line has a catch,” Denise says. “It excludes accumulation. A stain from one spill is an incident. A grimy film that builds up over the years where people rest their hands is not the same thing.”

### The Sunday merlot

At Sunday dinner, Michael's brother-in-law knocks over a glass of red wine. It leaves a pinkish stain near the table's edge.

**On the list:** household beverage marks or stains.

### The sweating glass

Kayla leaves a glass of iced tea on the table without a coaster. The next morning there's a cloudy white ring.

**On the list:** water or household beverage marks, stains or rings.

## Heat, sun and nail polish

### The casserole dish

Michael pulls a casserole from the oven and sets it on the table for a moment while he hunts for a trivet. It leaves a pale heat mark.

**On the list:** accidental singe or heat marks caused by brief contact with flame or heat.

Brief matters here too. A lamp or space heater left pressed against a dresser for weeks is not brief contact.

### The sunny window

The dresser sits beside a big west-facing window. By the end of summer, the top has faded unevenly where the afternoon sun hits it.

**On the list:** fading from sun exposure.

“Remember this one,” Denise says. “Sun fading is on the wood list. It isn't on the fabric list or the outdoor list.”

### Kayla's manicure

Kayla paints her nails at the nightstand. Polish drips onto the top, and the remover she uses to clean it eats into the finish.

**On the list:** accidental damage from fingernail polish or fingernail polish remover.

## Scratches, dents and chips: the topcoat test

Denise holds up a finish sample board. “Wood furniture has a clear protective layer on top called the topcoat finish. The brochure's scratch line and its dent line both say the damage has to penetrate through that topcoat.”

### Keys across the table

Michael tosses his keys on the table. They skid and carve a scratch that cuts through the clear finish into the wood below.

**On the list:** accidental scratches penetrating through the topcoat finish.

### The dropped skillet

A cast-iron skillet slips from Michael's hands and leaves a dent in the tabletop. Later, a chair bangs the table edge hard enough to chip off finish and wood.

**On the list:** accidental dents, gouges or chipping penetrating through the topcoat finish.

## Ordinary mark or listed damage?

| The brochure lists | Not what the brochure describes |
|---|---|
| A scratch that cuts through the topcoat finish | A faint scuff that stays in the surface of the finish |
| A dent, gouge or chip through the topcoat | Gradual wear on edges and corners from everyday use |
| A stain from a food or beverage spill | Grime or film that builds up over time (accumulation) |
| A mark from brief contact with flame or heat | Heat from something left against the wood for days or weeks |

> When damage falls in the right-hand column, don't say “covered” and don't say “not covered.” Say you'll check the complete plan, then check it.

## Structure, finish and pets

### The wobbly chair

A few months in, one dining chair starts to wobble. Michael flips it over and sees that the joint where the leg meets the seat has separated.

**On the list:** failure of assembled joints.

“The brochure prints its warranty wording with the upholstery frames and mechanisms,” Denise adds. “For wood joints, check the complete plan for how a claim works alongside any manufacturer's warranty. Don't guess in either direction.”

### The peeling nightstand

The finish on one veneer nightstand top starts lifting and peeling at a corner.

**On the list:** peeling of the finish of solid wood or veneer surfaces.

### Scout the puppy

Scout is teething, and a dining chair leg looks a lot like a chew toy.

**On the list:** household pet damage.

Same footnote as the fabric list: the brochure says only one incident per furniture piece is covered under the Agreement.

## The wood list in plain English

- Food and beverage stains from a spill, not accumulation
- Water or beverage marks, stains or rings
- Singe or heat marks from brief contact with flame or heat
- Fading from sun exposure
- Damage from fingernail polish or polish remover
- Scratches that go through the topcoat finish
- Dents, gouges or chips that go through the topcoat finish
- Failure of assembled joints
- Peeling finish on solid wood or veneer
- Household pet damage (the footnote: one incident per furniture piece)

**Not named on this list:** body fluids, ink, cosmetics, cuts or tears. Verify the plan before answering.
`,
      check: {
        questions: [
          {
            q: "Coffee spills on a customer's wood table and leaves a stain in the finish. Which line fits?",
            a: [
              "Household food and beverage product stain",
              "Failure of the table's assembled joints",
              "Peeling of the finish on the tabletop",
              "Fading of the finish from sun exposure",
            ],
            why: "The wood list includes household food and beverage stains from a spill, excluding accumulation.",
          },
          {
            q: "A dining table has a grimy film where people rest their hands, built up over years. What does the brochure say?",
            a: [
              "The food and beverage line excludes accumulation; check the plan",
              "It's listed as a household beverage stain on the dining table",
              "It's listed as peeling of the finish on a solid wood surface",
              "It's listed as fading of the finish from sun exposure",
            ],
            why: "The wood food and beverage line says excluding accumulation. Gradual buildup isn't the single-spill stain it describes, so check the complete plan.",
          },
          {
            q: "A sweating glass leaves a white ring on a wood dining table. Is it listed?",
            a: [
              "Yes, water or beverage marks, stains or rings",
              "No, water rings are only listed for outdoor furniture",
              "Only if a hot dish caused the ring instead",
              "No, rings count as everyday wear on tables",
            ],
            why: "The wood list names water or household beverage marks, stains or rings.",
          },
          {
            q: "A hot casserole dish sits on a wood table for a moment and leaves a pale mark. Is it listed?",
            a: [
              "Yes, singe or heat marks from brief contact",
              "No, heat damage is only listed for fabric",
              "Only if the mark goes through the topcoat",
              "No, heat marks are excluded on wood",
            ],
            why: "The wood list includes accidental singe or heat marks caused by brief contact with flame or heat. The topcoat test applies to scratches and dents, not heat marks.",
          },
          {
            q: "A dresser beside a sunny window fades over the summer. Is it listed?",
            a: [
              "Yes, fading from sun exposure is on the wood list",
              "No, sun fading isn't listed anywhere in the brochure",
              "Only for outdoor furniture left out in the sun",
              "Only if the dresser has a veneer top",
            ],
            why: "Fading from sun exposure is a wood-list item. It isn't on the fabric or outdoor lists.",
          },
          {
            q: "Nail polish remover eats into a nightstand's finish. Is it listed?",
            a: [
              "Yes, nail polish remover damage is on the wood list",
              "No, nail polish is only listed for fabric furniture",
              "Only if the remover also leaves a white ring",
              "No, chemical damage is never listed for wood",
            ],
            why: "The wood list includes accidental damage from fingernail polish or fingernail polish remover.",
          },
          {
            q: "Keys skid across a table and cut through the clear finish into the wood. Is it listed?",
            a: [
              "Yes, scratches penetrating through the topcoat finish",
              "No, scratches are never listed for wood furniture",
              "Only if the table is veneer instead of solid wood",
              "No, it counts as peeling of the table's finish",
            ],
            why: "Accidental scratches penetrating through the topcoat finish are listed. This one went through the finish into the wood.",
          },
          {
            q: "A dropped skillet leaves a dent that goes through the topcoat finish. Which line fits?",
            a: [
              "Dents, gouges or chips through the topcoat",
              "Failure of assembled joints in the table",
              "Water or beverage marks, stains or rings",
              "Fading of the finish from sun exposure",
            ],
            why: "Accidental dents, gouges or chipping penetrating through the topcoat finish are listed for wood.",
          },
          {
            q: "The joint where a dining chair's leg meets the seat separates. Which line fits?",
            a: [
              "Failure of assembled joints",
              "Peeling of the chair's finish",
              "Dents, gouges or chips in the leg",
              "Household beverage stains",
            ],
            why: "Failure of assembled joints is on the wood list. Check the complete plan for how a joint claim works alongside any manufacturer's warranty.",
          },
          {
            q: "The finish on a veneer nightstand top starts lifting at a corner. Is it listed?",
            a: [
              "Yes, peeling finish on solid wood or veneer is listed",
              "No, veneer surfaces are excluded from wood coverage",
              "Only if a household pet caused the peeling",
              "No, peeling is only listed for leather and vinyl",
            ],
            why: "The wood list names peeling of the finish of solid wood or veneer surfaces.",
          },
        ],
      },
    },

    {
      key: "fcp.outdoor",
      title: "Outdoor furniture",
      summary: "The outdoor list, its body-oil exclusion, and how the three lists compare.",
      minutes: 9,
      topics: ["Outdoor coverage", "Perspiration and body oil exclusion", "Comparing the three lists"],
      body: `
*Pam and Gary Whitfield, newly retired, whose pool deck is the family gathering spot. Grandkids most weekends, plus Rosie the golden retriever. They buy an aluminum dining set with a glass top, a deep-seating sectional and a market umbrella.*

Pam and Gary Whitfield buy a full outdoor set: an aluminum dining table with a glass top, six cushioned chairs, a deep-seating sectional and a big market umbrella with a crank.

Before Jordan starts explaining protection, Denise stops him. “For a patio set, you start with the outdoor list. It's its own list. It has items the other two don't, it leaves out items they have, and it has an exclusion you have to say out loud. If you're ever unsure which list applies to a piece, check the complete plan.”

## Stains and fluids

### Burgers and bubble gum

Gary's burgers drip ketchup onto a seat cushion, and their grandson Eli leaves a wad of bubble gum pressed into the sectional.

**On the list:** food and beverage stains, including gum.

### Rosie and the grandkids

Rosie has an accident on a lounge cushion, and one of the grandkids, carsick from the drive, doesn't make it inside.

**On the list:** human body and pet fluids.

### After mowing the lawn

Gary mows the yard on a hot afternoon, then stretches out on the sectional. Over the summer, sweat and hair oil leave a dark patch on the headrest cushion.

**Excluded from that line:** perspiration, body oil and hair oil.

> **The outdoor exception everyone forgets:** the line reads human body and pet fluids, *except* perspiration, body oil and hair oil.

## Punctures and burns

### The grill fork

Gary sets the long grill fork on a chair, and a guest sits on it. The tines punch two holes through the cushion.

**On the list:** accidental puncture, cut, tear or rip.

### The fire pit ember

On a cool evening an ember pops out of the fire pit and lands on the sectional for a second before Pam brushes it away. It leaves a small singe mark.

**On the list:** accidental burn or singe marks caused by brief contact with flame or heat.

## Lotions, cosmetics, chemicals and dye

### Makeup on the cushion

Their granddaughter's makeup bag falls open on a chair cushion: lipstick, blush and foundation.

**On the list:** cosmetics.

### Sunscreen season

Pam lies out by the pool with suntan oil on, and the oil soaks into the lounge cushion.

**On the list:** suntan oil and lotion.

“Don't mix this up with the body-oil exclusion,” Denise says. “Suntan oil and lotion have their own line on the outdoor list.”

### Cleaning day

Gary scrubs the pool deck with a bleach solution, and some of it splashes onto a dining chair cushion.

**On the list:** bleach and caustic solutions.

### Markers and a beach towel

The grandkids make birthday signs at the patio table, and a marker bleeds onto a cushion. Later, a wet red beach towel left on a white cushion bleeds its dye into the fabric.

**On the list:** ink, markers and dye.

## Breakage

### The glass top

Pam drops a heavy ceramic planter on the dining table, and the glass tabletop cracks.

**On the list:** breakage of glass tabletops.

### The weld

On one aluminum chair, the weld where the leg joins the frame snaps.

**On the list:** breakage of welds.

### The umbrella crank

The crank that opens the market umbrella breaks, and the umbrella won't open.

**On the list:** breakage of the umbrella mechanism.

“Same as always,” Denise says. “Confirm the plan includes this coverage, and check the complete terms before you tell the Whitfields what happens next.”

## Same mess, different list

The same kind of accident can be named on one list and missing from another. “Not named” means the brochure doesn't list it for that group, so you check the complete plan before answering.

| Situation | Fabric group | Wood | Outdoor |
|---|---|---|---|
| Food and beverage stains | Listed | Listed, not accumulation | Listed, gum included |
| Human and pet fluids | Saliva, urine, stomach fluid, blood | Not named | Listed, except sweat, body and hair oil |
| Burns or singe marks, brief contact | Listed | Listed | Listed |
| Punctures, cuts, tears, rips | Listed | Not named | Listed |
| Ink | Ballpoint pen ink | Not named | Listed |
| Markers | Not named | Not named | Listed |
| Dye or color transfer | Denim or newspaper transfer | Not named | Dye listed |
| Wax crayon | Listed | Not named | Not named |
| Cosmetics | Facial cosmetics | Not named | Listed |
| Nail polish or remover | Listed | Listed | Not named separately |
| Suntan oil or lotion | Not named | Not named | Listed |
| Bleach and caustic solutions | Not named | Not named | Listed |
| Sun fading | Not named | Listed | Not named |
| Water or beverage rings | Not named | Listed | Not named |
| Scratches, dents, gouges, chips | Not named | Through the topcoat | Not named |
| Finish peeling | Not named | Solid wood or veneer | Not named |
| Leather or vinyl cracking, peeling | Top-grain in seats; all leather and vinyl elsewhere | Not named | Not named |
| Household pet damage | Listed | Listed | Not named |
| Breakage | Frames, panels, springs, mechanisms, after the warranty expires | Assembled joints | Glass tops, welds, umbrella mechanism |

## The outdoor list in plain English

- Food and beverage stains, including gum
- Human body and pet fluids, except perspiration, body oil and hair oil
- Accidental punctures, cuts, tears or rips
- Burns or singe marks from brief contact with flame or heat
- Cosmetics
- Suntan oil and lotion
- Bleach and caustic solutions
- Ink, markers and dye
- Breakage of glass tabletops, welds or the umbrella mechanism

**Not named on this list:** sun fading, water rings, household pet damage (pet fluids are listed). Verify the plan before answering.
`,
      check: {
        questions: [
          {
            q: "A grandchild presses bubble gum into a patio cushion. Is it listed?",
            a: [
              "Yes, food and beverage stains including gum",
              "No, gum is excluded from outdoor coverage",
              "Only if the gum also tears the cushion",
              "No, gum is only listed for fabric sofas",
            ],
            why: "The outdoor list names food and beverage stains, including gum.",
          },
          {
            q: "A dog has an accident on an outdoor lounge cushion. Is it listed?",
            a: [
              "Yes, human body and pet fluids are listed",
              "No, pet fluids are excluded for outdoor pieces",
              "Only household pet damage is listed outdoors",
              "No, fluids are only listed for wood furniture",
            ],
            why: "The outdoor list includes human body and pet fluids, with an exception for perspiration, body oil and hair oil.",
          },
          {
            q: "Which stains does the outdoor list specifically exclude from its body-fluid line?",
            a: [
              "Perspiration, body oil and hair oil",
              "Suntan oil and lotion on cushions",
              "Food and beverage stains with gum",
              "Pet urine and saliva on cushions",
            ],
            why: "The outdoor line reads human body and pet fluids, except perspiration, body oil and hair oil. Suntan oil and lotion are listed separately as covered items.",
          },
          {
            q: "A grill fork punctures a patio cushion. Is it listed?",
            a: [
              "Yes, accidental puncture, cut, tear or rip",
              "No, punctures are only listed for fabric sofas",
              "Only if the cushion is also stained",
              "No, tears are excluded for outdoor pieces",
            ],
            why: "The outdoor list includes accidental puncture, cut, tear or rip.",
          },
          {
            q: "An ember from a fire pit lands on a cushion for a second and leaves a singe mark. Is it listed?",
            a: [
              "Yes, burns or singe marks from brief contact",
              "No, fire damage is excluded for outdoor pieces",
              "Only for glass tabletops that sit near the fire",
              "No, burns are only listed for wood furniture",
            ],
            why: "The outdoor list includes accidental burn or singe marks caused by brief contact with flame or heat.",
          },
          {
            q: "Suntan oil from a pool day soaks into a lounge cushion. Is it listed?",
            a: [
              "Yes, suntan oil and lotion are on the outdoor list",
              "No, it's excluded as body oil on outdoor cushions",
              "Only if it's mixed with cosmetics on the cushion",
              "No, lotions are only listed for fabric furniture",
            ],
            why: "Suntan oil and lotion have their own line on the outdoor list. The body-oil exclusion is a different thing.",
          },
          {
            q: "A bleach solution splashes onto a patio chair cushion during cleaning. Is it listed?",
            a: [
              "Yes, bleach and caustic solutions are listed",
              "No, cleaning products are always excluded",
              "Only if the bleach landed on the glass top",
              "No, bleach is only listed for fabric sofas",
            ],
            why: "Bleach and caustic solutions are on the outdoor list. They aren't on the fabric or wood lists.",
          },
          {
            q: "A child's marker bleeds onto a patio cushion. Is it listed?",
            a: [
              "Yes, ink, markers and dye are on the outdoor list",
              "No, markers are only listed for fabric sofas",
              "Only if it's ballpoint pen ink, not a marker",
              "No, markers are excluded for outdoor pieces",
            ],
            why: "The outdoor list names ink, markers and dye. Markers aren't named on the fabric list.",
          },
          {
            q: "The crank on a customer's market umbrella breaks. Is it listed?",
            a: [
              "Yes, breakage of the umbrella mechanism",
              "No, umbrellas don't count as furniture",
              "Only if the glass tabletop also breaks",
              "No, outdoor breakage isn't listed at all",
            ],
            why: "The outdoor list includes breakage of glass tabletops, welds or the umbrella mechanism.",
          },
          {
            q: "A patio set sits in full sun all summer and the cushions fade. What does the outdoor list say?",
            a: [
              "Sun fading isn't named; check the complete plan",
              "It's listed, since all outdoor pieces get sun",
              "It's listed under bleach and caustic solutions",
              "It's listed under ink, markers and dye",
            ],
            why: "Fading from sun exposure appears only on the wood list. For outdoor furniture it isn't named, so verify the plan before answering.",
          },
        ],
      },
    },

    {
      key: "fcp.rules",
      title: "Rules every employee must understand",
      summary: "The eight plan rules, what the brochure doesn't tell you, and what to say instead of a promise.",
      minutes: 7,
      topics: ["Plan rules", "Manufacturer's warranty first", "One incident per piece", "Talking about coverage"],
      body: `
*Monday morning huddle. Denise, Jordan and the sales team, plus three customers who all happen to call or walk in before the doors open.*

Denise has written eight rules on the whiteboard, and before she reaches the first one, the phone rings. Then it rings again. Then a customer knocks on the glass. She caps the marker. “Fine. The customers can teach this one.”

## Three conversations

### The frame that broke too soon

Dwayne Hughes bought a sectional eight months ago, and a frame rail just cracked. “I bought the protection plan,” he says. “Can you send someone out this week?”

Denise keeps it calm and exact. “Frame breakage is on the list, but only after the manufacturer's warranty expires, and the plan can't be used in place of that warranty. Your sectional is still under the manufacturer's warranty, so that's where we start. Let me pull up your paperwork and walk you through the warranty process.”

**Lesson:** the manufacturer's warranty comes first. Never promise an immediate plan repair on frames, panels, springs or mechanisms.

### The same chair, twice

Angela Patel had a claim on a dining chair last spring after her dog chewed the leg. Now her grandson has gouged the same chair.

“I can't promise that one,” Denise tells her. “Our brochure says only one incident per furniture piece is covered under the Agreement. Let's look at your complete plan together so you get a straight answer.”

**Lesson:** the brochure states one incident per furniture piece. Don't promise a second claim on the same piece.

### Everything on the sign

A shopper named Tom points at the counter card. “So if I buy protection, everything on that sign is covered?”

“Not necessarily,” Denise says. “These coverages aren't offered on every plan. Tell me which pieces you're buying and I'll show you exactly what the plan for your purchase includes. Additional exclusions apply too, and I can get you the complete plan to read right now.”

**Lesson:** verify the specific plan, mention that exclusions apply, and offer the copy of the plan kept in the store.

## The eight rules

1. Not every protection plan offers every coverage listed in the brochure.
2. Verify the coverage for the specific plan the customer is purchasing.
3. Additional exclusions apply.
4. Refer to the complete protection plan for its terms and conditions.
5. A copy of the plan is available for review at the furniture retail location.
6. Coverage includes the listed items from a single incident.
7. The brochure states that only one incident per furniture piece is covered under the Agreement.
8. For frames, springs, panels and mechanisms, the manufacturer's warranty comes first. That breakage coverage begins only after the warranty expires.

> **The rule behind all eight:** never promise a customer that something is covered until you've verified their specific plan.

One detail on rule 7: on the brochure, that footnote is marked beside household pet damage on the fabric and wood lists. Treat it as a firm limit, never promise a second claim on the same piece, and check the complete agreement for how it applies to a particular claim.

## What the brochure doesn't tell you

The brochure is a summary. It doesn't say how long a plan lasts, what it costs, how a customer starts a claim, whether a problem gets cleaned, repaired or replaced, or what all the additional exclusions are. Those answers live in the complete plan. If you don't know, say “Let me check the plan,” and then check it.

## Say this, not that

| Instead of | Say |
|---|---|
| “Don't worry, that's covered.” | “That's on the list for this material. Let me confirm it's included in your plan.” |
| “The plan covers everything on the sign.” | “Coverage varies by plan. Here's what yours includes.” |
| “Skip the warranty and use your protection plan.” | “While the manufacturer's warranty is active, that comes first. The plan's breakage coverage starts after it expires.” |
| “You can file as many times as you need.” | “The agreement says only one incident per furniture piece is covered. Let's read the full terms together.” |
| “There's nothing excluded.” | “Additional exclusions apply. A copy of the full plan is here if you'd like to read it.” |

## Before you answer any coverage question

1. Which group is the piece in: fabric group, wood or outdoor?
2. Is the situation named on that group's list?
3. Does the line carry a condition: brief contact, through the topcoat, not accumulation, an exclusion, or the manufacturer's warranty?
4. Does the customer's specific plan include that coverage?
5. Has this piece already had an incident?
6. Anything unclear goes to the complete plan or your manager. No guesses, no promises.

“Last thing,” Denise says. “Customers don't remember the pitch. They remember whether what you told them turned out to be true. Read the list, verify the plan, and you'll never have to take a promise back.”
`,
      check: {
        questions: [
          {
            q: "A customer's sofa spring breaks six months after delivery, and the manufacturer's warranty is active. What do you say?",
            a: [
              "The warranty comes first; plan breakage coverage starts after it",
              "The plan covers it now, so skip the manufacturer's warranty",
              "Springs aren't part of any coverage in the brochure at all",
              "Tell them to wait a year and then file it with the plan",
            ],
            why: "Breakage of frames, panels, springs and mechanisms is covered only upon expiration of the manufacturer's warranty and can't be used in its place.",
          },
          {
            q: "A customer already had a claim on her dining chair. Now there's new damage to the same chair. What does the brochure say?",
            a: [
              "Only one incident per furniture piece is covered",
              "Two incidents per piece are covered each year",
              "Every incident is covered while the plan is active",
              "One incident per household is covered in total",
            ],
            why: "The brochure's footnote says only one incident per furniture piece is covered under the Agreement. Don't promise a second claim; check the complete agreement.",
          },
          {
            q: "Where can a customer review a copy of the complete plan?",
            a: [
              "At the furniture retail location",
              "Only from the furniture manufacturer",
              "Only after they've filed a claim",
              "Only in their delivery paperwork",
            ],
            why: "The brochure says a copy of the plan is available for review at your furniture retail location.",
          },
          {
            q: "Which of these should you never say to a customer?",
            a: [
              "“Don't worry, that's covered.”",
              "“Let me confirm it's in your plan.”",
              "“Additional exclusions apply.”",
              "“Here's what your plan includes.”",
            ],
            why: "Saying something is covered before you've checked the customer's specific plan is a promise you can't make. The other three are exactly what to say.",
          },
          {
            q: "A customer asks how long the plan lasts and what it costs. The brochure doesn't say. What do you do?",
            a: [
              "Check the complete plan or ask your manager",
              "Estimate based on other stores' protection plans",
              "Say it lasts as long as they own the furniture",
              "Tell them the brochure covers all the details",
            ],
            why: "The brochure doesn't give plan length, pricing or claim steps. Those answers are in the complete plan. Never guess.",
          },
          {
            q: "Which statement about coverage across plans is true?",
            a: [
              "Not every plan offers every coverage in the brochure",
              "Every plan includes every coverage in the brochure",
              "Coverage depends only on the furniture's price",
              "Only outdoor furniture plans vary in coverage",
            ],
            why: "The brochure's first line says these coverages are not offered on all plans.",
          },
          {
            q: "A customer wants to use the protection plan instead of the manufacturer's warranty for a broken recliner mechanism. What does the brochure say?",
            a: [
              "It may not be used in lieu of the manufacturer's warranty",
              "Customers can choose either one for any kind of repair",
              "The protection plan must always be used before the warranty",
              "Recliner mechanisms aren't listed anywhere in the brochure",
            ],
            why: "Mechanism breakage is covered only upon expiration of the manufacturer's warranty and may not be used in lieu of that warranty.",
          },
          {
            q: "When a customer asks a coverage question, what do you identify first?",
            a: [
              "Which material list applies to the piece",
              "How much the customer paid for the piece",
              "Which delivery team brought the piece",
              "Whether the customer owns other furniture",
            ],
            why: "Each material group has its own list. Find the right list first, then whether the situation is named and whether a condition applies.",
          },
          {
            q: "A customer's vinyl recliner cracks on the seat. The brochure doesn't name vinyl in seating areas. What's the right answer?",
            a: [
              "“Let me check your complete plan for that.”",
              "“That's definitely covered by your plan.”",
              "“That's definitely not covered, sorry.”",
              "“Just file a claim and see what happens.”",
            ],
            why: "When a situation isn't named, don't promise either way. Check the complete plan and give the customer a straight answer.",
          },
          {
            q: "What is the rule behind all eight plan rules?",
            a: [
              "Never promise coverage until you verify the plan",
              "Always promise coverage to help close the sale",
              "Only discuss coverage after the delivery date",
              "Let the customer read the sign and decide",
            ],
            why: "Verify the customer's specific plan before you say anything is covered.",
          },
        ],
      },
    },
  ],

  assessments: [
    {
      key: "fcp.final",
      kind: "final",
      title: "Furniture Care Protection certification exam",
      description:
        "Twenty customer scenarios drawn from all five lessons. Decide whether the damage is on a listed coverage line, whether a condition applies, or whether you need to check the complete plan. Pass with 85% or higher to be certified.",
      pass: 85,
      count: 20,
      drawsFromCategory: true,
      questions: [
        {
          q: "Jane buys a new fabric sofa. A few months later her cat scratches the upholstery and tears it open. Does this fall under a listed coverage category?",
          a: [
            "Yes, household pet damage and accidental tears are on the fabric list",
            "No, pet damage is never included in Furniture Care Protection plans",
            "No, the fabric list only includes household food and beverage stains",
            "Only if the sofa is upholstered in top-grain leather, not fabric",
          ],
          why: "The fabric list names household pet damage and accidental punctures, cuts, tears or rips. Its footnote says only one incident per furniture piece is covered, and you still confirm the customer's plan includes the coverage.",
        },
        {
          q: "Michael buys a wood dining table. He knocks over his coffee, and it leaves a visible stain in the finish. Which wood-list category fits?",
          a: [
            "A household food and beverage stain from a single spill",
            "Fading of the finish from sun exposure on the tabletop",
            "Failure of the assembled joints that hold the table together",
            "None, since beverage stains are only listed for fabric",
          ],
          why: "The wood list includes household food and beverage product stains, excluding accumulation. One spill is an incident; buildup over time isn't.",
        },
        {
          q: "Sarah buys a power reclining sofa. After the manufacturer's warranty has expired, the reclining mechanism stops working. What does the brochure say?",
          a: [
            "Reclining and power mechanism breakage is listed after the warranty ends",
            "Mechanisms aren't listed at all; only stains and tears are included",
            "It is listed only while the manufacturer's warranty is still active",
            "Only sleeper mechanisms are listed, not reclining mechanisms",
          ],
          why: "Breakage of reclining and power mechanisms is listed for the fabric group, covered only once the manufacturer's warranty has expired, and never in place of it. Sarah's warranty is over, so it fits the listed category if her plan includes it.",
        },
        {
          q: "A customer sets a hot pan against a wood sideboard for a moment, and it leaves a pale heat mark. Is this listed under wood coverage?",
          a: [
            "No, heat damage is only listed for fabric and outdoor pieces",
            "Yes, heat marks from brief contact with heat are listed for wood",
            "Only if the heat mark also goes through the topcoat finish",
            "No, wood coverage is limited to scratches and dents",
          ],
          why: "The wood list includes accidental singe or heat marks caused by brief contact with flame or heat. The topcoat test applies to scratches, dents, gouges and chips, not heat marks.",
        },
        {
          q: "A customer touching up her nails on the couch spills nail polish remover on her new microfiber sofa. Is this in the listed fabric coverage?",
          a: [
            "No, nail polish products are only listed under wood coverage",
            "Only if the remover also causes a cut or tear in the fabric",
            "Yes, nail polish remover is on the fabric and microfiber list",
            "No, microfiber is not part of the fabric coverage group",
          ],
          why: "The fabric group, which includes microfiber, lists accidental ballpoint pen ink, wax crayon, facial cosmetics, nail polish and nail polish remover.",
        },
        {
          q: "A customer buys outdoor furniture for her pool deck. Suntan lotion from a beach bag soaks into a cushion. Is this in the outdoor coverage?",
          a: [
            "No, lotion counts as body oil, which the outdoor list excludes",
            "Yes, suntan oil and lotion are named on the outdoor list",
            "Only if the lotion spills on the glass tabletop instead",
            "No, outdoor coverage is limited to breakage of welds and glass",
          ],
          why: "Suntan oil and lotion have their own line on the outdoor list. The exclusion is for perspiration, body oil and hair oil, which is a different thing.",
        },
        {
          q: "After a party, a customer finds a white ring on his wood dining table where someone left a sweating glass of ice water. Does the brochure list this?",
          a: [
            "Yes, water marks, stains or rings are on the wood list",
            "No, water rings count as normal wear on any wood dining table",
            "Only if the ring was caused by a hot dish, not a cold glass",
            "No, water damage is listed only for outdoor patio furniture",
          ],
          why: "The wood list names water or household beverage marks, stains or rings. As always, confirm the customer's plan includes it.",
        },
        {
          q: "A customer's top-grain leather sofa starts cracking and peeling on the seat cushions. Is this a listed category?",
          a: [
            "No, cracking is listed only for leather in non-seating areas",
            "Yes, top-grain leather cracking or peeling in seating areas is listed",
            "Only if the leather is also torn or punctured at the same spot",
            "No, leather problems go only to the manufacturer's warranty",
          ],
          why: "There are two leather lines: top-grain leather cracking or peeling in seating areas, and any leather or vinyl cracking or peeling in non-seating areas. Seat cushions are seating areas.",
        },
        {
          q: "Eight months after delivery, a customer's sofa frame breaks while the manufacturer's warranty is still active. Can you promise the plan will cover the repair right away?",
          a: [
            "Yes, frame breakage is listed, so the plan takes care of it at once",
            "Yes, as long as the customer reports the break within the first year",
            "No, frame coverage begins only after the manufacturer's warranty ends",
            "No, frames are never included in Furniture Care Protection coverage",
          ],
          why: "Frame breakage is covered only upon expiration of the manufacturer's warranty and can't replace it. The warranty comes first, so never promise an immediate plan repair.",
        },
        {
          q: "A customer already had a claim on her dining chair last spring. This month something new happens to the same chair. What does the brochure say about incidents per piece?",
          a: [
            "Unlimited incidents are covered as long as the plan is active",
            "Two incidents per piece, and then the plan has to be renewed",
            "Only one incident per furniture piece is covered under the Agreement",
            "One incident per household, no matter how many pieces it has",
          ],
          why: "The brochure's footnote says only one incident per furniture piece is covered under the Agreement. It's marked beside household pet damage, so check the complete agreement for how it applies, and never promise a second claim.",
        },
        {
          q: "A family's four-year-old draws on their microfiber sofa with a permanent marker. Does the fabric list name this?",
          a: [
            "Yes, the fabric list names ink, markers and dye together",
            "Not named. Fabric lists pen ink and wax crayon, so check the plan",
            "Yes, any writing tool counts as wax crayon damage on fabric",
            "Only if the marker is on a top-grain leather seating area",
          ],
          why: "The fabric list names ballpoint pen ink and wax crayon. Markers appear only on the outdoor list, so verify the complete plan before answering.",
        },
        {
          q: "A customer's vinyl recliner starts cracking right on the seat cushion, where he sits every night. Does the brochure list this?",
          a: [
            "Yes, all leather and vinyl cracking is listed in every area",
            "Only if the recliner mechanism breaks at the same time",
            "Not named. Vinyl is listed for non-seating areas, so check the plan",
            "Yes, but only after the manufacturer's warranty has expired",
          ],
          why: "Seating areas are named only for top-grain leather. All leather and vinyl is named for non-seating areas. Vinyl on a seat falls outside both lines as written, so verify the plan.",
        },
        {
          q: "Gary mows the lawn, then naps on his outdoor sectional. Sweat and hair oil leave a dark mark on the headrest cushion. Does the outdoor body-fluid coverage include this?",
          a: [
            "Yes, all human body fluids are listed for outdoor furniture",
            "No, perspiration, body oil and hair oil are excluded from that item",
            "Yes, because it counts as a cosmetics stain on outdoor fabric",
            "Only if the same cushion also has suntan lotion on it",
          ],
          why: "The outdoor list covers human body and pet fluids, except perspiration, body oil and hair oil. Gary's mark comes from exactly those.",
        },
        {
          q: "Pam drops a heavy planter on her outdoor dining table, and the glass tabletop cracks. Is this on the outdoor list?",
          a: [
            "No, glass is handled only through the manufacturer's warranty",
            "Only if the glass is part of an indoor wood dining table",
            "No, the outdoor list only includes stains, not breakage",
            "Yes, breakage of glass tabletops is listed for outdoor furniture",
          ],
          why: "The outdoor list includes breakage of glass tabletops, welds or the umbrella mechanism. Confirm the plan includes it and check the complete terms.",
        },
        {
          q: "A customer's new fabric sofa sits in a bay window. After one summer, the side facing the glass has faded. Does the fabric list include this?",
          a: [
            "Yes, sun fading is listed for every type of furniture",
            "Not named. Sun fading is on the wood list only, so verify the plan",
            "Yes, as long as the fading appears within the first year",
            "Only for A&P leather, not for fabric or microfiber pieces",
          ],
          why: "Each material group has its own list. Fading from sun exposure is listed for wood only, so check the complete plan before answering.",
        },
        {
          q: "Michael notices a faint scuff on his dining table. It sits in the surface of the finish, and the clear topcoat isn't broken through. Does this match the scratch coverage the brochure describes?",
          a: [
            "Yes, every scratch on wood furniture is a listed item",
            "Yes, because a scuff counts as peeling of the finish",
            "Not as described. Scratches must go through the topcoat finish",
            "Only if the table has veneer rather than solid wood",
          ],
          why: "The wood list names accidental scratches penetrating through the topcoat finish. A mark that stays in the surface doesn't meet that description, so check the complete plan.",
        },
        {
          q: "Before buying a plan, a careful customer asks what exclusions apply and where she can read the exact terms. What's the right response?",
          a: [
            "Tell her there are no exclusions beyond what the sign shows",
            "Additional exclusions apply, and a copy of the plan is here to read",
            "Tell her exclusions are explained only after a claim is filed",
            "Refer her to the manufacturer for the protection plan's terms",
          ],
          why: "The brochure says additional exclusions apply and that a copy of the plan is available for review at the store. Go get it for her.",
        },
        {
          q: "A customer points at the brochure on the counter: “So if I buy protection, all of this is covered, right?” What should you say?",
          a: [
            "Yes, every plan includes everything shown on the brochure",
            "Yes, as long as the item is fabric, wood or outdoor furniture",
            "Coverage varies by plan, so let's check what your purchase includes",
            "No, that brochure only applies to outdoor furniture sets",
          ],
          why: "These coverages are not offered on all plans. Always verify the specific coverage on the customer's purchase before saying something is protected.",
        },
        {
          q: "One of Michael's dining chairs starts wobbling, and he finds the assembled joint where the leg meets the seat has failed. Which wood-list item does this match?",
          a: [
            "Failure of assembled joints",
            "Peeling of the finish on veneer",
            "Accidental dents, gouges or chips",
            "None; structure isn't listed for wood",
          ],
          why: "Failure of assembled joints is on the wood list. The brochure prints its warranty wording with the upholstery frames and mechanisms, so check the complete plan for how a joint claim works alongside a manufacturer's warranty.",
        },
        {
          q: "After a swim, a grandchild drops a wet red beach towel on a white patio cushion, and the dye bleeds into the fabric. Is this on the outdoor list?",
          a: [
            "No, color transfer is listed only for denim on indoor fabric",
            "Yes, ink, markers and dye are named on the outdoor list",
            "Only if the dye came from suntan lotion or cosmetics",
            "No, outdoor coverage doesn't list any kind of color stain",
          ],
          why: "Dye is named on the outdoor list, so dye bleeding onto a cushion fits. Use the outdoor list for outdoor furniture rather than borrowing from the fabric list.",
        },
      ],
    },
  ],
};
