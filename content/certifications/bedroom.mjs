// Certification 1: Bedroom Furniture.
// General product and sales knowledge. The brand and protection plan sections wait on Furniture Source FL's
// own information (see `awaiting`). Format and rules: ./schema.mjs.

export default {
  category: "bedroom",

  lessons: [
    {
      key: "bedroom.frames",
      title: "Bed frame identification and platform beds",
      summary: "The parts of a bed, how to tell bed styles apart, and what makes a platform bed different.",
      minutes: 7,
      topics: ["Bed frame identification", "Platform beds"],
      body: `
Customers describe beds in their own words: "the low modern one," "the curvy one," "the one with the fabric." Your job is to turn that into the right style quickly, and to know what each style needs under the mattress.

## The parts of a bed

- **Headboard**: the panel at the head of the bed, against the wall.
- **Footboard**: the panel at the foot of the bed. Not every bed has one.
- **Side rails**: connect the headboard to the footboard and carry the mattress support.
- **Slats or deck**: the surface the mattress (or a foundation) rests on.
- **Center support**: a center rail with legs down the middle. Queen and larger beds need one so the middle of the mattress doesn't sag.

## Platform beds

A platform bed has its own mattress support built in: closely spaced slats or a solid deck. That means it **doesn't need a box spring**. Platform beds usually sit lower, with clean, simple lines, and many have storage drawers built into the base.

**Selling points:** no box spring to buy, a clean low profile, and storage options.

**Watch for:**

- **Slat spacing.** Many mattress warranties set a maximum gap between slats (often around 3 inches). A gap that's too wide can let the mattress sag and may void its warranty. Check the specific mattress's warranty.
- **Height.** A very low bed can be hard to get in and out of for someone who has trouble standing up from low seating.

## A quick identification checklist

1. **Look under the mattress.** Built-in slats or a solid deck means platform. Side rails with only a few wide slats usually need a foundation or box spring.
2. **Look at the headboard.** Curved and scrolled means sleigh. Framed flat or raised panels means panel. Covered in fabric or leather means upholstered.
3. **Look at the foot of the bed.** Is there a footboard, and how tall is it?

## Other bed styles customers ask for

| Style | How to spot it | Good to know |
|---|---|---|
| Storage bed | Drawers in the side rails or footboard, or a base that lifts up | Side drawers need open floor space beside the bed to pull out. A lift-up base doesn't. |
| Captain's bed | A platform-style bed with drawers built into the base | Popular in kids' rooms and small rooms because it replaces a dresser. |
| Poster bed | A tall post at each corner | Check the ceiling height and the delivery path for the posts. |
| Canopy bed | Corner posts joined by a frame across the top | The tallest bed style. Measure the ceiling before you show it. |
| Daybed | A twin-size frame with a back and arms, like a sofa | Often has a **trundle**, a second mattress on a frame that rolls out underneath for guests. |
| Bunk and loft beds | Beds stacked above each other, or one raised bed with space under it | Safety guidance says **children under 6 shouldn't sleep on the top bunk**. Use guardrails and the mattress thickness the maker specifies. |
| Metal bed | A steel or iron frame, plain or scrolled | Light and easy to move. Many need a foundation or a slat kit. |

## What goes under the mattress

- **Box spring:** a wood frame with springs inside, covered in fabric. Traditional innerspring mattresses were designed to sit on one.
- **Foundation:** looks like a box spring but is a **rigid base with no springs**. Most of today's foam and hybrid mattresses call for a firm, even foundation or a slatted base, not a springy box spring.
- **Low-profile foundation:** a shorter foundation, often about 5 inches tall instead of about 9. Use it when a thick mattress would make the bed too tall.
- **Bunkie board:** a thin, flat board that turns a frame with widely spaced slats into a solid surface.
- **Adjustable base:** raises the head and feet. Some bed frames are built so an adjustable base fits inside them, and some aren't. **Check before you pair them.**

The mattress maker's support requirements are part of the mattress warranty, so check them whenever you pair a mattress with a bed.

## How tall will the bed be?

Sleeping height is the **frame or base height + the foundation + the mattress** (and any topper). Many adults find it easiest to sit on and get out of a bed when the top of the mattress is around knee height, about 20 to 25 inches from the floor.

- **Too tall?** A low-profile foundation or a platform bed brings it down.
- **Too low?** A standard foundation or a taller frame raises it.

Ask how thick the customer's mattress is before you recommend a bed. Today's mattresses are often 12 to 16 inches thick, much thicker than older ones.

## Translating what customers say

| They say | They usually mean |
|---|---|
| "The low, modern one with no box spring" | Platform bed |
| "The curvy one" | Sleigh bed |
| "The one with fabric I can lean on" | Upholstered bed |
| "The one with drawers under it" | Storage or captain's bed |
| "The one with the tall posts" | Poster or canopy bed |
| "A couch for the guest room that's also a bed" | Daybed, maybe with a trundle |

## Assembly and delivery

Most beds arrive in parts: headboard, footboard, rails, slats and a center support. The rails hook or bolt to the headboard and footboard. Tell customers that the **center support legs must touch the floor**. On an uneven floor, adjust the legs. A center leg hanging in the air isn't supporting anything.

## Questions customers ask

**"Do I need a box spring?"**
Not with a platform bed. With other beds, check what the bed is designed for, and what the mattress maker requires. Many of today's mattresses want a firm foundation rather than a springy box spring.

**"Can I use my old bed frame with a new mattress?"**
Often, yes, if the frame is the right size, has a center support with legs that reach the floor (queen and larger), and meets the new mattress's support requirements.

**"Why is this bed so low?"**
Platform beds are designed to sit lower. If they'd like it higher, a different frame or a taller mattress can raise the sleeping height.

> Tip: When a customer points at a bed, name the style out loud ("This is a platform bed, so no box spring needed"). It builds trust and teaches them the words they'll see online.
`,
      check: {
        questions: [
          {
            q: "What makes a platform bed different from most other bed styles?",
            a: [
              "It has built-in slats or a solid deck, so it doesn't need a box spring",
              "It always has a tall footboard",
              "It has to be used with a box spring",
              "It only comes in king size",
            ],
            why: "A platform bed carries the mattress on its own slats or solid deck. That's why customers can skip the box spring.",
          },
          {
            q: "On a queen or larger bed, what keeps the middle of the mattress from sagging?",
            a: ["A center support rail with legs", "A taller headboard", "A footboard", "Felt pads under the side rails"],
            why: "Wide beds need a center support down the middle. Without it, the slats and mattress can bow in the center.",
          },
          {
            q: "Before you call a bed a platform bed, what should you check?",
            a: [
              "Whether it has its own slats or solid deck to hold the mattress",
              "Whether the headboard is curved",
              "The color of the finish",
              "Whether it comes with a mirror",
            ],
            why: "The defining feature of a platform bed is its built-in mattress support, not its color or headboard shape.",
          },
          {
            q: "Why should you pay attention to slat spacing on a platform bed?",
            a: [
              "Many mattress warranties set a maximum gap between slats, and too wide a gap can let the mattress sag",
              "Slats are only decorative",
              "Wider gaps always make a mattress feel firmer",
              "Slat spacing only matters on twin beds",
            ],
            why: "If slats are too far apart the mattress can sag between them, and many mattress warranties set a maximum gap. Check the mattress's warranty.",
          },
          {
            q: "Which customer might find a very low platform bed harder to use?",
            a: [
              "Someone who has trouble getting up from low seating",
              "Someone with a small bedroom",
              "Someone who wants storage drawers under the bed",
              "Someone who doesn't want to buy a box spring",
            ],
            why: "Low beds are harder to get in and out of for people with knee, hip or balance problems. Ask, and show a taller option if needed.",
          },
          {
            q: "A customer says, \"I want the bed where I don't need a box spring.\" Which style should you show first?",
            a: ["A platform bed", "A headboard by itself", "An armoire", "A bed with side rails and no slats"],
            why: "Platform beds are built to hold the mattress without a box spring. A frame with side rails and no slats needs a foundation.",
          },
          {
            q: "What's the difference between a box spring and a foundation?",
            a: [
              "A box spring has springs inside. A foundation is a rigid base with no springs",
              "They're two names for exactly the same thing",
              "A foundation has coils and a box spring is solid",
              "A box spring is only used on platform beds",
            ],
            why: "Both sit under the mattress, but only a box spring has springs. Most foam and hybrid mattresses want a firm foundation or slats instead.",
          },
          {
            q: "A customer's new mattress is 16 inches thick and the bed already looks too tall. What can help?",
            a: [
              "A low-profile foundation or a platform bed",
              "A taller standard foundation",
              "Adding a second box spring",
              "Longer legs on the bed frame",
            ],
            why: "A low-profile foundation (often about 5 inches) or a platform bed lowers the sleeping height.",
          },
          {
            q: "Which bed has corner posts joined by a frame across the top?",
            a: ["A canopy bed", "A daybed", "A sleigh bed", "A captain's bed"],
            why: "The frame across the top of the posts is what makes it a canopy bed, the tallest bed style. Measure the ceiling.",
          },
          {
            q: "A customer wants a storage bed with drawers in the side rails. What should you check?",
            a: [
              "That there's enough floor space beside the bed to pull the drawers out",
              "That the ceiling is at least 10 feet high",
              "That they already own a box spring",
              "That their mattress is memory foam",
            ],
            why: "Side drawers need open floor space to open. If the bed sits close to a wall or nightstand, a lift-up base or footboard drawers may work better.",
          },
          {
            q: "A customer needs a guest-room piece that's seating by day and can sleep two people separately at night. What fits?",
            a: ["A daybed with a trundle", "A canopy bed", "A California king bed", "A poster bed"],
            why: "A daybed works like a sofa, and the trundle rolls out as a second bed.",
          },
          {
            q: "What should you tell a customer about the center support legs on a queen bed?",
            a: [
              "They must touch the floor. Adjust them if the floor is uneven",
              "They're decorative and can be left off",
              "They should sit about an inch above the floor",
              "They're only needed on twin beds",
            ],
            why: "A center leg that doesn't reach the floor carries no weight, so the middle of the mattress can sag.",
          },
          {
            q: "What is a bunkie board?",
            a: [
              "A thin, flat board that turns widely spaced slats into a solid surface",
              "The ladder on a bunk bed",
              "A padded headboard panel",
              "A drawer under a captain's bed",
            ],
            why: "A bunkie board gives a mattress a solid, even surface on a frame whose slats are too far apart.",
          },
          {
            q: "A customer wants an adjustable base and loves a particular bed frame. What should you do?",
            a: [
              "Check whether that frame is built to hold an adjustable base",
              "Tell them every frame works with every adjustable base",
              "Tell them adjustable bases never work inside a frame",
              "Sell both and let them figure it out at home",
            ],
            why: "Some frames are designed for adjustable bases and some aren't. Checking first prevents a return.",
          },
          {
            q: "A family is buying bunk beds. What does safety guidance say about young children?",
            a: [
              "Children under 6 shouldn't sleep on the top bunk",
              "Any child can use the top bunk without a guardrail",
              "Only the bottom bunk needs a guardrail",
              "Bunk beds are only meant for adults",
            ],
            why: "Safety guidance says children under 6 shouldn't sleep on the top bunk, and guardrails should be used.",
          },
        ],
      },
    },

    {
      key: "bedroom.panel-sleigh",
      title: "Panel beds and sleigh beds",
      summary: "Two classic bed styles: how to recognize them, who they suit, and what to check before you sell one.",
      minutes: 6,
      topics: ["Panel beds", "Sleigh beds"],
      body: `
## Panel beds

A panel bed has a headboard (and usually a footboard) built from **flat or raised rectangular panels set into a frame**. It's one of the most common and versatile styles. Depending on the finish and hardware it can look traditional, transitional or even modern.

**What to check:** what the bed uses for mattress support. Many panel beds are designed for a mattress on a foundation or box spring. Others come with a slat system. Confirm which one the bed you're showing uses, and whether it works with the customer's mattress.

**Who it suits:** customers who want a classic, "goes with anything" look, and customers building a full bedroom set, since most collections include a panel bed.

## Sleigh beds

A sleigh bed has a **curved headboard and footboard that scroll outward**, like an old-fashioned sleigh. It's a statement piece, usually traditional or transitional.

**What to check:**

- **Length.** The curved footboard adds to the bed's overall length. In a small room, or where a door or dresser sits near the foot of the bed, measure the walkway first.
- **Footboard height.** Some customers love the look but don't want a tall footboard (tall sleepers, people who watch TV from bed). Many collections offer a low-footboard or headboard-only version.

## Telling them apart

| Style | Headboard | Footboard |
|---|---|---|
| Panel | Flat or raised panels in a frame | Usually low and paneled |
| Sleigh | Curves and scrolls outward | Curves outward, often tall |

## Inside the panel bed family

- **Flat panels:** smooth and simple. They read as transitional or modern.
- **Raised panels:** the center of each panel stands up with a beveled edge around it. They read as traditional.
- **Crown molding:** a decorative molding across the top of a tall headboard, common on traditional collections.
- **Tall, formal panel beds:** some collections call a very tall panel bed with a high footboard a "mansion bed." It's a showpiece for a large main bedroom.
- **Panel storage beds:** a panel headboard with drawers in the footboard or side rails.

## Sleigh bed variations

- **High footboard or low footboard.** The low version keeps the curved headboard with less length and an open view.
- **Upholstered sleigh:** the curved headboard is padded and covered in fabric. It combines the sleigh shape with the comfort of an upholstered bed.
- **Simple-curve sleigh:** some collections, sometimes labeled "Louis Philippe," use one smooth, gentle curve with little carving. It's less formal than a heavily scrolled sleigh.

## Fit and footprint

- **The frame is bigger than the mattress.** A queen mattress is 60" × 80", but a queen bed frame is wider and longer than that, and a sleigh bed adds even more length because of its curves. Always read the **overall width, length and height on the spec sheet**, not just the mattress size.
- **Headboard height above the mattress.** With a thick mattress on a standard foundation, a short headboard can disappear behind the pillows. Check how much headboard will still show.
- **Footboard height and thick mattresses.** On a low-footboard bed, a thick mattress may sit higher than the footboard. Some customers like that look and some don't, so mention it.
- **Delivery.** Sleigh headboards and footboards are often one large curved piece that can't be taken apart. Measure doorways, hallways and stair turns.

## Matching the style to the room

| If the customer's home is… | Show… |
|---|---|
| Traditional: warm woods, detailed trim | A raised-panel bed with crown molding, or a sleigh bed |
| Transitional: a mix of classic and clean | A flat-panel bed, or a simple-curve sleigh |
| Modern | A flat-panel bed in a solid color or light wood, with simple hardware |
| A small room | A panel bed with a low footboard, or headboard only |

## Show them side by side

Walk the customer to a panel bed and a sleigh bed in the same finish and let them stand at the foot of each. Then ask, "Which one feels right for your room?" Seeing the difference in length and presence decides it faster than any description.

## Questions customers ask

**"Can I put my box spring on this panel bed?"**
Many panel beds are designed for a foundation or box spring, and some come with slats. Check this bed's spec sheet, and check the mattress maker's requirements.

**"Will a sleigh bed fit my room?"**
Find the bed's overall length on the spec sheet. Have the customer measure from the headboard wall to whatever sits at the foot of the bed, and leave about 2 to 3 feet to walk.

**"Isn't a sleigh bed old-fashioned?"**
It can be traditional, but simple-curve and upholstered sleigh beds feel current. Show both so they can see the range.

**"Can I buy just the headboard?"**
Many collections sell the headboard alone. Check for this collection, and make sure it attaches to the customer's frame.

> Tip: Customers who like a sleigh bed but are short on space often love a panel bed from the same collection. It has the same finish and feel with a smaller footprint.
`,
      check: {
        questions: [
          {
            q: "Which bed has a curved headboard and footboard that scroll outward?",
            a: ["A sleigh bed", "A panel bed", "A platform bed", "A daybed"],
            why: "The outward scroll at the head and foot is what gives the sleigh bed its name and look.",
          },
          {
            q: "What's the most reliable way to identify a panel bed?",
            a: [
              "Its headboard is built from flat or raised panels set into a frame",
              "It has no headboard at all",
              "It's always covered in fabric",
              "It always has storage drawers",
            ],
            why: "Framed panels in the headboard (and usually the footboard) are the defining feature of a panel bed.",
          },
          {
            q: "Why should you measure before selling a sleigh bed for a small room?",
            a: [
              "The curved footboard adds to the bed's overall length",
              "Sleigh beds only come in king size",
              "Sleigh beds need a wider doorway than any other bed",
              "Sleigh beds can't be placed against a wall",
            ],
            why: "The outward curve of the footboard makes a sleigh bed longer than a bed with a flat footboard. Check the walkway at the foot of the bed.",
          },
          {
            q: "Before you sell a panel bed, what should you confirm about mattress support?",
            a: [
              "Whether it's designed for a foundation or box spring, or comes with a slat system",
              "Whether the panels are painted or stained",
              "Whether it has a center drawer",
              "Nothing. All panel beds support mattresses the same way",
            ],
            why: "Panel beds vary. Some need a foundation and some include slats. The customer needs to know what to buy with it.",
          },
          {
            q: "A customer loves the sleigh look but watches TV from bed. What could you suggest?",
            a: [
              "A version from the same collection with a low footboard, or headboard only",
              "A taller sleigh footboard",
              "A different mattress",
              "An armoire instead of a bed",
            ],
            why: "A tall sleigh footboard can block the view. Low-footboard and headboard-only versions keep the look without the obstruction.",
          },
          {
            q: "Which style is usually the most flexible fit for traditional, transitional or modern rooms?",
            a: ["A panel bed", "A sleigh bed", "A canopy bed", "A bunk bed"],
            why: "Panel beds are simple and framed, so the finish and hardware decide the style. That makes them very versatile.",
          },
          {
            q: "A headboard whose panels stand up in the center with a beveled edge usually reads as:",
            a: ["Traditional", "Industrial", "Ultra-modern", "Minimalist"],
            why: "Raised panels are a traditional detail. Flat panels read as more modern or transitional.",
          },
          {
            q: "Why read a bed's overall dimensions on the spec sheet instead of going by the mattress size?",
            a: [
              "The frame is bigger than the mattress, and a sleigh bed adds extra length",
              "The spec sheet lists which mattress brand to buy",
              "Mattress sizes change from year to year",
              "The spec sheet tells you the sheet size",
            ],
            why: "A queen mattress is 60\" × 80\", but the bed around it is larger, and sleigh curves add more. Planning the room needs the bed's real size.",
          },
          {
            q: "A customer has a 15-inch mattress on a standard foundation and likes a bed with a short headboard. What should you check?",
            a: [
              "How much of the headboard will still show above the mattress and pillows",
              "Whether the headboard is painted or stained",
              "Whether the bed has a center drawer",
              "Nothing. Headboard height never matters",
            ],
            why: "A thick mattress on a standard foundation can hide a short headboard. Check the height before the customer is disappointed at home.",
          },
          {
            q: "What is an upholstered sleigh bed?",
            a: [
              "A sleigh-shaped bed with a padded, fabric-covered headboard",
              "A sleigh bed with no headboard at all",
              "A metal panel bed with a curved footboard",
              "A platform bed with drawers in the rails",
            ],
            why: "It keeps the sleigh's curves and adds the comfort of an upholstered headboard.",
          },
          {
            q: "A customer's home has warm wood trim and detailed moldings. Which beds fit the style best?",
            a: [
              "A raised-panel bed with crown molding, or a sleigh bed",
              "A plain metal platform bed",
              "A loft bed",
              "A channel-tufted modern bed in white",
            ],
            why: "Raised panels, crown molding and sleigh curves are traditional details that match a traditional home.",
          },
          {
            q: "Why measure the delivery path carefully for a sleigh bed?",
            a: [
              "Its curved headboard and footboard are often large single pieces",
              "Sleigh beds are delivered with the mattress already attached",
              "Sleigh beds are the lightest beds to carry",
              "Sleigh beds can only be delivered through windows",
            ],
            why: "Big curved pieces can't be taken apart or bent, so tight doorways and stair turns can stop the delivery.",
          },
          {
            q: "What's the quickest way to help a customer choose between a panel bed and a sleigh bed in the same finish?",
            a: [
              "Have them stand at the foot of each and see the difference in length and presence",
              "Describe both of them from the sales desk",
              "Hand them the price list",
              "Tell them most people pick the sleigh bed",
            ],
            why: "Seeing both side by side makes the size and style difference obvious, and the customer decides for their own room.",
          },
          {
            q: "A customer wants a panel bed and needs more storage in a small room. What could you show?",
            a: [
              "A panel storage bed with drawers in the footboard or rails",
              "A canopy bed",
              "A larger sleigh bed",
              "A taller headboard",
            ],
            why: "A storage version of the panel bed adds drawers without adding another piece of furniture.",
          },
          {
            q: "Which customer is most likely to prefer a flat-panel bed over a sleigh bed?",
            a: [
              "Someone with a modern home and a smaller room",
              "Someone who wants the most dramatic curved look",
              "Someone who loves ornate, traditional carving",
              "Someone who wants the longest bed possible",
            ],
            why: "Flat panels are clean and compact. Sleigh beds are longer and more traditional.",
          },
        ],
      },
    },

    {
      key: "bedroom.upholstered",
      title: "Upholstered beds, headboards and footboards",
      summary: "Fabric and leather beds, tufting styles, cleaning codes, and selling headboards and footboards on their own.",
      minutes: 6,
      topics: ["Upholstered beds", "Headboards and footboards"],
      body: `
## Upholstered beds

An upholstered bed has a padded headboard (and often padded rails and a footboard) covered in **fabric, faux leather or leather**. Customers love them because they're **comfortable to lean against** for reading or watching TV, and they soften the look of a room.

Common details:

- **Button tufting:** buttons pull the fabric into a diamond or square pattern.
- **Channel tufting:** vertical channels, a cleaner and more modern look.
- **Nailhead trim:** decorative metal studs along the edges.
- **Wingback:** the headboard wraps forward at the sides.

## Fabric care and cleaning codes

Most upholstery has a cleaning code on its tag or spec sheet. Know them:

| Code | Means |
|---|---|
| W | Clean with water-based cleaners |
| S | Use solvent (water-free) cleaners only |
| W/S | Either water-based or solvent cleaners |
| X | Vacuum only. No water or solvent; call a professional |

For homes with **pets or kids**, show performance fabrics that resist stains and are easier to clean, and explain the cleaning code before the sale, not after.

## Headboards and footboards

- **Headboard only:** a lower-cost way to update a bedroom, or a fit for tight spaces. It attaches to a bed frame, so **confirm it will attach to the customer's existing frame** (or sell a compatible frame).
- **Footboard:** gives a finished look but adds length, and a tall one can block the view of a TV.
- **Tall headboards:** check for windows, outlets and light switches on the wall behind the bed.
- **Height adjustment:** many headboards have several sets of bolt holes or adjustable legs, so the height can be set to suit the mattress. Some headboards mount on the wall instead of the frame.

## Fabrics you'll see

| Material | What customers like | What to mention |
|---|---|---|
| Performance fabric (often polyester blends) | Resists stains and cleans up easily | Still check its cleaning code |
| Linen and linen blends | A relaxed, natural look | Wrinkles and stains more easily |
| Velvet | Rich color and a soft feel | Shows pressure marks and shading where it's pressed. That's part of its look |
| Bouclé | A looped, nubby texture that's very popular | The loops can snag on pet claws |
| Microfiber | Soft, tightly woven and durable | Can attract pet hair |
| Faux leather (polyurethane or vinyl) | Wipes clean, lower price | Can crack or peel over time, especially in direct sun |
| Top-grain leather | Durable, and it ages well | Higher price. Keep it out of direct sun |
| Bonded leather | A leather look at a low price | Made from leather scraps bonded to a backing. It can peel or flake over time |

## Durability: double rubs

Fabric durability is often measured in **double rubs**: a machine rubs the fabric back and forth until it shows wear. Higher numbers mean more durable fabric. For home furniture, 15,000 or more is often considered heavy-duty. A headboard gets far less wear than a sofa seat, so a delicate fabric can work on a bed. With kids or pets in the home, durability matters more.

## Florida sun and humidity

- **Sun fades fabric** and dries out leather and faux leather. If the bed will face a sunny window, suggest window treatments or a fade-resistant fabric.
- **Damp fabric can develop mildew.** Keep the bedroom air-conditioned and the upholstery dry.

## Showing color honestly

Store lighting isn't home lighting. When you can, show the fabric near a window or in daylight, and offer a swatch to take home if one is available. A customer who sees the real color before they buy won't be surprised at delivery.

## Everyday care to explain

- **Vacuum with a soft brush attachment.** Dust collects in tufts and channels.
- **Blot spills, don't rub,** then follow the cleaning code.
- **Test any cleaner on a hidden spot first.**

## Questions customers ask

**"Will this hold up to my dog?"**
Show tightly woven performance fabrics or faux leather, mention the double rub count if it's listed, and explain the cleaning code. Loose weaves and loops snag more easily.

**"Can I clean it myself?"**
It depends on the cleaning code: W means water-based cleaners, S means solvent only, W/S means either, and X means vacuum only. Always test on a hidden spot first.

**"Will it fade?"**
Strong sun fades most fabrics over time. If the bed faces a sunny window, suggest window treatments or a fabric made to resist fading.

**"Is faux leather real leather?"**
No. It's polyurethane or vinyl made to look like leather. It wipes clean and costs less, but it isn't as durable as top-grain leather, especially in direct sun.

> Tip: Have the customer sit and lean back against an upholstered headboard. Comfort sells it better than a description does.
`,
      check: {
        questions: [
          {
            q: "Buttons pulling fabric into a diamond pattern on a headboard is called:",
            a: ["Button tufting", "Channel tufting", "Nailhead trim", "A wingback"],
            why: "Button tufting uses buttons to pull fabric into a pattern. Channel tufting uses vertical channels instead.",
          },
          {
            q: "An upholstery tag shows the cleaning code \"S.\" What does it mean?",
            a: [
              "Use solvent (water-free) cleaners only",
              "Clean with soap and water",
              "Safe for any cleaner",
              "Steam clean only",
            ],
            why: "S means solvent-based, water-free cleaners only. Water can leave rings or damage S-coded fabric.",
          },
          {
            q: "What does the cleaning code \"X\" mean?",
            a: [
              "Vacuum only. No water or solvent, and professional cleaning for anything more",
              "Extra durable, so any cleaner is fine",
              "Water-based cleaners only",
              "The fabric is waterproof",
            ],
            why: "X-coded fabric should only be vacuumed or brushed. Anything more is a job for a professional.",
          },
          {
            q: "A customer with two dogs and a toddler wants an upholstered bed. What should you do?",
            a: [
              "Show performance fabrics and explain the cleaning code before the sale",
              "Tell them upholstered beds aren't for families",
              "Recommend the lightest-colored fabric available",
              "Skip the cleaning information so the sale isn't complicated",
            ],
            why: "Performance fabrics resist stains, and knowing the cleaning code up front prevents unhappy customers later.",
          },
          {
            q: "Why do many customers choose an upholstered headboard?",
            a: [
              "It's comfortable to lean against while reading or watching TV",
              "It never needs cleaning",
              "It doesn't need a bed frame",
              "It's always the least expensive option",
            ],
            why: "Comfort is the main reason. Padding makes sitting up in bed much more pleasant.",
          },
          {
            q: "A customer wants to buy just a headboard. What must you confirm?",
            a: [
              "That it will attach to their existing bed frame, or that they're buying a compatible frame",
              "That they have a footboard at home",
              "That their mattress is memory foam",
              "That their room has no windows",
            ],
            why: "A headboard has to mount to a frame. Make sure it fits what they have, or sell them a compatible frame.",
          },
          {
            q: "Which fabric shows pressure marks and shading where it's been pressed?",
            a: ["Velvet", "Faux leather", "Microfiber", "Performance polyester"],
            why: "Velvet's pile bends where it's pressed, creating shading. It's part of velvet's character, so set expectations.",
          },
          {
            q: "What should a customer know about bonded leather?",
            a: [
              "It's made from leather scraps bonded to a backing and can peel or flake over time",
              "It's the highest grade of leather you can buy",
              "It's another name for top-grain leather",
              "It never shows wear",
            ],
            why: "Bonded leather gives a leather look at a lower price, but it isn't as durable as top-grain leather.",
          },
          {
            q: "What does a fabric's double rub count tell you?",
            a: [
              "How well it resists wear. Higher numbers mean more durable",
              "How many colors it comes in",
              "Which cleaning code it has",
              "How thick the padding underneath is",
            ],
            why: "Double rubs measure abrasion resistance. For home furniture, 15,000 or more is often considered heavy-duty.",
          },
          {
            q: "A customer with cats loves a bouclé headboard. What should you mention?",
            a: [
              "The looped texture can snag on claws, so a tight-weave performance fabric may last longer",
              "Bouclé can't be scratched",
              "Cats never damage upholstery",
              "Bouclé has to be steam cleaned every week",
            ],
            why: "Loops catch on claws. Showing a tighter weave as an option lets the customer choose with the facts.",
          },
          {
            q: "Why show a fabric near a window or in daylight when you can?",
            a: [
              "Store lighting differs from home lighting, so colors can look different",
              "Fabric looks best in a dark room",
              "Daylight makes fabric stronger",
              "It's required before every sale",
            ],
            why: "Seeing the color in natural light helps prevent surprises when the bed arrives.",
          },
          {
            q: "What's the right way to handle a spill on upholstery?",
            a: [
              "Blot it (don't rub), follow the cleaning code, and test cleaners on a hidden spot first",
              "Scrub it hard with hot water",
              "Use whatever household cleaner is handy",
              "Leave it and let it dry on its own",
            ],
            why: "Rubbing spreads stains, and the wrong cleaner can damage fabric. The cleaning code tells you what's safe.",
          },
          {
            q: "A bed will face a big window with strong afternoon sun. What should you mention about a faux leather headboard?",
            a: [
              "Direct sun can fade it and dry it out until it cracks",
              "Sun makes faux leather last longer",
              "Faux leather isn't affected by sun at all",
              "Faux leather needs direct sun to stay soft",
            ],
            why: "UV light and heat break down faux leather over time. Window treatments or a different material can help.",
          },
          {
            q: "How do many upholstered headboards handle different mattress heights?",
            a: [
              "They have several sets of bolt holes or adjustable legs to set the height",
              "They only fit one mattress thickness",
              "They have to be cut down at home",
              "They don't attach to anything",
            ],
            why: "Adjustable mounting lets the headboard sit at the right height above the mattress.",
          },
          {
            q: "Where does dust build up on a tufted or channeled headboard, and what helps?",
            a: [
              "In the tufts and channels. Vacuum with a soft brush attachment",
              "On the legs. Wipe them with a wet cloth",
              "Nowhere. Tufting keeps dust off",
              "Behind the bed. Nothing helps",
            ],
            why: "Dust settles in the folds of tufting and channels, and a soft brush attachment lifts it out without damage.",
          },
        ],
      },
    },

    {
      key: "bedroom.sizes",
      title: "Bed sizes: twin to California king",
      summary: "Standard mattress dimensions, the king vs. California king difference, and planning the room.",
      minutes: 6,
      topics: ["Twin, full, queen, king, and California king sizes"],
      body: `
Every bed frame, mattress and set of sheets is built for one size. Getting the size right is the most important detail in a bedroom sale.

## Standard US mattress sizes

| Size | Width × length |
|---|---|
| Twin | 38" × 75" |
| Twin XL | 38" × 80" |
| Full (double) | 54" × 75" |
| Queen | 60" × 80" |
| King | 76" × 80" |
| California king | 72" × 84" |

## What to remember

- **King vs. California king:** a California king is **4 inches narrower and 4 inches longer** than a king. They are not interchangeable. A California king mattress won't fit a king frame, and king sheets won't fit a California king.
- **Two twin XLs side by side** are about the size of a king (76" × 80"). That's how a "split king" works, often with adjustable bases.
- **Full beds are only 75 inches long**, the same as a twin. Tall adults usually prefer a queen or longer.
- **Queen** is the most popular size for couples and guest rooms.

## Planning the room

- Ask for the **room's measurements** and where the doors, windows and closet are.
- Leave a comfortable **walkway of roughly 2 to 3 feet** around the bed and in front of dressers.
- Measure **doorways, hallways and stairways** on the delivery path for large pieces.

## Who each size suits

| Size | Usually best for |
|---|---|
| Twin | Kids, bunk beds, daybeds and small guest rooms |
| Twin XL | Tall teens, college dorms, and split king setups |
| Full | One adult, older kids, or guest rooms with limited space |
| Queen | Most couples, smaller main bedrooms and guest rooms |
| King | Couples who want the most width, or who share the bed with kids or pets |
| California king | Tall sleepers who want extra length, in rooms longer than they are wide |

## Space per person

- On a **queen**, each person in a couple gets **30 inches** of width.
- On a **king**, each person gets **38 inches**, the width of a twin bed.
- A **full** is 54 inches wide, which is only 27 inches each for two people. That's why most couples move up to a queen or king.

## Room size rules of thumb

A common guideline is that a **queen fits comfortably in a room of at least about 10 × 10 feet** and a **king in a room of at least about 12 × 12 feet**, once you leave walkways and room for a dresser. Treat these as starting points. Doors, windows, closets and the other furniture decide what really fits.

## Help them see it

Suggest that the customer mark the bed's outline on the floor at home with **painter's tape**, using the bed frame's overall size from the spec sheet (not the mattress size). It shows the walkways and how the room will feel before anything is delivered.

## Getting it into the room

- **Measure every opening on the path:** the front door, hallways, the bedroom door, and the width and ceiling height of stairways, including turns and landings.
- **Large headboards and dressers can't bend.** They have to fit through as they are.
- **King foundations usually come in two pieces.** Split queen foundations (two halves) are also made for tight stairways and halls.

## Sheets and bedding

- Thick mattresses, or a mattress with a topper, need **deep-pocket sheets**. Ask how thick the mattress is.
- **California king bedding is its own size.** King sheets won't fit a California king, and the other way around.
- A **split king** (two twin XLs) can use one king fitted sheet only if both sides stay flat. With an adjustable base that moves each side separately, it needs two twin XL fitted sheets.

## Kids' rooms that grow

A twin with a trundle handles sleepovers, and a full lasts a child well into the teen years. When parents are deciding, ask how old the child is and how long they expect the bed to last.

## Questions customers ask

**"Will my queen sheets fit a full?"**
No. A full is 6 inches narrower and 5 inches shorter than a queen. Every size needs its own sheets.

**"Do two twin XLs make a king?"**
Yes. Side by side they're about 76" × 80", the size of a king. That's a split king, popular with adjustable bases so each person can set their own side.

**"What size should I get for the guest room?"**
Ask who stays over and how big the room is. A queen suits couples if the room allows. A full or a daybed with a trundle saves space.

**"Can a king even get up my stairs?"**
A king foundation usually comes in two pieces. Measure the stairway and turns for the headboard and other large pieces, since they don't bend.

> Tip: When a customer isn't sure what size they have, ask them to measure the mattress at home rather than guessing. A wrong-size frame is one of the most avoidable returns.
`,
      check: {
        questions: [
          {
            q: "What are the dimensions of a standard queen mattress?",
            a: ["60\" × 80\"", "54\" × 75\"", "76\" × 80\"", "72\" × 84\""],
            why: "A queen is 60 inches wide and 80 inches long.",
          },
          {
            q: "How does a California king compare with a standard king?",
            a: [
              "It's 4 inches narrower and 4 inches longer",
              "It's 4 inches wider and 4 inches shorter",
              "It's exactly the same size",
              "It's wider and longer",
            ],
            why: "A California king is 72\" × 84\" and a king is 76\" × 80\". The two are not interchangeable.",
          },
          {
            q: "Two twin XL mattresses placed side by side are about the size of which bed?",
            a: ["A king", "A queen", "A full", "A California king"],
            why: "Two 38\" × 80\" twin XLs make 76\" × 80\", the size of a king. That's a \"split king.\"",
          },
          {
            q: "A 6'3\" customer is choosing between a full and a queen. What should you point out?",
            a: [
              "A full is only 75 inches long, the same length as a twin. A queen is 80 inches",
              "A full is longer than a queen",
              "Full and queen are the same length and width",
              "Height doesn't matter when choosing a bed size",
            ],
            why: "Full mattresses are 75 inches long, which is short for tall adults. A queen adds 5 inches of length.",
          },
          {
            q: "A customer has a California king mattress and is looking at a king bed frame. What do you tell them?",
            a: [
              "It won't fit. A California king mattress needs a California king frame",
              "It will fit, because kings and California kings are the same",
              "It will fit if they add a box spring",
              "It will fit if they skip the footboard",
            ],
            why: "The two sizes are different shapes, so the mattress won't sit correctly in a king frame.",
          },
          {
            q: "What should you ask about before selling a large bed for a customer's room?",
            a: [
              "The room's measurements and the delivery path (doorways, halls, stairs)",
              "Their favorite paint color",
              "What brand of sheets they use",
              "How many pillows they sleep with",
            ],
            why: "Measurements make sure the bed fits with a comfortable walkway and can actually be delivered into the room.",
          },
          {
            q: "How much longer is a twin XL than a regular twin?",
            a: ["5 inches", "4 inches", "10 inches", "They're the same length"],
            why: "A twin is 38\" × 75\" and a twin XL is 38\" × 80\", so the XL is 5 inches longer.",
          },
          {
            q: "How much width does each person get on a standard king?",
            a: ["38 inches, the width of a twin", "30 inches", "27 inches", "54 inches"],
            why: "A king is 76 inches wide, so each of two sleepers gets 38 inches.",
          },
          {
            q: "A customer's queen foundation won't make it around a tight stairway turn. What might solve it?",
            a: [
              "A split queen foundation that comes in two halves",
              "A taller foundation",
              "Bending the foundation to get it around the turn",
              "A California king foundation",
            ],
            why: "Split foundations come in two pieces that fit through tight spaces and sit side by side under the mattress.",
          },
          {
            q: "Which size usually suits a tall teenager in a dorm room?",
            a: ["Twin XL", "Twin", "Full", "California king"],
            why: "A twin XL keeps a narrow footprint but adds 5 inches of length over a twin. It's the standard dorm size.",
          },
          {
            q: "What's a simple way for a customer to see how a new bed will fit their room?",
            a: [
              "Mark the bed frame's overall size on the floor with painter's tape",
              "Guess from a photo of the room",
              "Measure only the mattress they have now",
              "Ask a neighbor with the same room",
            ],
            why: "A taped outline at the frame's real size shows the walkways before anything is delivered.",
          },
          {
            q: "A customer's mattress is very thick, and they're adding a topper. What bedding should you mention?",
            a: ["Deep-pocket sheets", "Twin XL sheets", "California king sheets", "A thinner pillow"],
            why: "Standard sheets may not stretch over a thick mattress and topper. Deep-pocket fitted sheets are made for that.",
          },
          {
            q: "A common rule of thumb says a king bed fits comfortably in a room of at least about:",
            a: ["12 × 12 feet", "8 × 8 feet", "9 × 10 feet", "7 × 10 feet"],
            why: "About 12 × 12 feet leaves walkways and space for other furniture. Doors and windows can change that, so measure.",
          },
          {
            q: "Why measure stairway turns and landings, not just doorways, before selling a large bed?",
            a: [
              "Big pieces like headboards don't bend, so a tight turn can stop the delivery",
              "Stairs change the size of the bed",
              "Delivery teams always use an elevator",
              "Turns only matter for mattresses",
            ],
            why: "A rigid headboard or dresser has to clear every turn on the way in, not just the door.",
          },
          {
            q: "A couple with a large room sometimes shares the bed with a toddler and a dog. Which size fits best?",
            a: ["King", "Full", "Twin XL", "Twin"],
            why: "A king gives the most width, 76 inches, which matters when extra sleepers join.",
          },
        ],
      },
    },

    {
      key: "bedroom.nightstands",
      title: "Nightstands",
      summary: "Choosing the right height and size, features worth pointing out, and selling them in pairs.",
      minutes: 5,
      topics: ["Nightstands"],
      body: `
A nightstand holds what a customer reaches for from bed: a lamp, phone, glasses, water, a book. Choosing the right one is mostly about **height, size and storage**.

## Height

The top of a nightstand should sit **roughly level with the top of the mattress**, within a couple of inches either way. That way things are easy to reach without stretching up or down. Today's mattresses are often thicker than they used to be, so **ask how tall the customer's bed is** with the mattress on it before recommending a nightstand.

## Size

- Match the scale to the bed. Larger beds usually look best with wider nightstands.
- In a tight room, **measure the space beside the bed** and suggest a narrower nightstand or one with an open shelf.
- Leave room to walk past and to open drawers.

## Features worth pointing out

- **Drawers vs. open shelves:** drawers hide clutter, and shelves keep books and baskets handy.
- **Felt-lined top drawer:** protects jewelry, glasses and small items.
- **Built-in charging (USB or outlets):** great for customers who charge their phone at the bedside.
- **Quality details:** smooth drawer glides and solid construction, the same things you check on a dresser.

## Pairs

Most bedrooms use **two matching nightstands**, one on each side, to keep the room balanced. When a customer picks one, ask whether they'd like one for each side.

## Common nightstand styles

| Style | Good for |
|---|---|
| Two- or three-drawer | Hidden storage. The right fit for most customers |
| Open shelf or open base | Books and baskets. Feels lighter in a small room |
| Door cabinet | Bulky items that don't fit in a drawer |
| Bachelor's chest | A wider, low chest (often three or four drawers) used as an extra-large nightstand |
| Wall-mounted (floating) | Very tight spaces and a modern look. Leaves the floor clear |
| Mirrored or glam | A dressy, reflective look |

## Getting the measurements right

Nightstands are commonly about 24 to 30 inches tall, but sleeping heights vary a lot. The reliable way:

1. Measure from the floor to the **top of the mattress** on the customer's bed (or the new bed and mattress they're buying).
2. Choose a nightstand whose top lands **within a couple of inches** of that height.
3. Check the **width** of the space beside the bed, and leave room to walk past and open the drawers.

If the customer is **keeping their old nightstands** but buying a new bed or a thicker mattress, check that the old height still works. A new mattress can easily raise the bed several inches.

## Adjustable bases

Adjustable bases can sit higher than a standard foundation, and the head of the bed rises when it's in use. Measure the sleeping height on the actual base, and leave a little space between the bed and the nightstand so the moving base doesn't bump it.

## Lamps and lighting

- A bedside lamp should light a book without shining in the sleeper's eyes. A common guide: when you sit up in bed, the **bottom of the lampshade is around chin or shoulder height**.
- The lamp's height adds to the nightstand's. A tall nightstand usually needs a shorter lamp.
- **Wall sconces** free up the nightstand top in small rooms.

## Mixing and matching

Matching pairs are classic, but some couples choose two different nightstands, such as drawers on one side and an open shelf on the other. It looks intentional when the **heights and finishes coordinate**.

## Selling nightstands

- Ask **what each person keeps by the bed**. The answer tells you whether they need drawers, shelves or charging.
- **Show nightstands with the bed**, as part of the room, not as an afterthought.
- Point out drawer quality the same way you would on a dresser: glides, joints and felt lining.

## Questions customers ask

**"Do my nightstands have to match my bed?"**
No. Many customers coordinate instead of matching exactly. The heights should work with the bed, and the finishes should look like they belong together.

**"Can I use a small chest as a nightstand?"**
Yes, if its height works with the mattress. A bachelor's chest is made for exactly that.

**"Why do some nightstands cost so much more?"**
Show the differences: drawer construction, glides, materials, finish and features like built-in charging.

> Tip: Put a phone on the nightstand you're showing and demonstrate the reach from the bed. Customers instantly see whether the height works.
`,
      check: {
        questions: [
          {
            q: "Ideally, how high should the top of a nightstand be?",
            a: [
              "Roughly level with the top of the mattress, within a couple of inches",
              "At least a foot higher than the mattress",
              "Level with the bottom of the bed frame",
              "Height doesn't matter for nightstands",
            ],
            why: "Near mattress height keeps the lamp, phone and water within easy reach.",
          },
          {
            q: "Why ask how tall the customer's bed is before recommending a nightstand?",
            a: [
              "Many of today's mattresses are thick, so a short nightstand could end up much lower than the bed",
              "Bed height decides the nightstand's color",
              "Nightstands only come in one height",
              "It decides how many drawers the nightstand needs",
            ],
            why: "Thicker mattresses raise the sleeping surface. The nightstand should match that height.",
          },
          {
            q: "What's a felt-lined top drawer for?",
            a: [
              "Protecting jewelry, glasses and small items",
              "Keeping the drawer from opening",
              "Cooling electronics",
              "Making the drawer lighter",
            ],
            why: "Felt lining cushions and protects small, delicate items.",
          },
          {
            q: "A customer charges their phone at the bedside every night. Which feature fits best?",
            a: ["Built-in charging (USB or outlets)", "A cedar-lined drawer", "A mirror", "Taller legs"],
            why: "Built-in charging keeps cords tidy and the phone within reach.",
          },
          {
            q: "A customer chooses one nightstand. What's a natural next question?",
            a: [
              "\"Would you like one for each side of the bed?\"",
              "\"Do you want to skip the bed?\"",
              "\"Is your room painted?\"",
              "\"Do you need a dining table too?\"",
            ],
            why: "Most bedrooms use a pair to keep the room balanced, and it helps the customer finish the room.",
          },
          {
            q: "A customer's room has very little space beside the bed. What should you do?",
            a: [
              "Measure the space and suggest a narrower nightstand or one with an open shelf",
              "Tell them they can't have a nightstand",
              "Recommend the widest nightstand in the collection",
              "Suggest an armoire instead",
            ],
            why: "Measuring first and choosing a narrower piece gives them bedside storage without blocking the walkway.",
          },
          {
            q: "What's a bachelor's chest often used for in a bedroom?",
            a: [
              "An extra-large nightstand with more drawer space",
              "Hanging long clothes",
              "Holding a TV",
              "Replacing a footboard",
            ],
            why: "A bachelor's chest is a wider, low chest. Beside the bed it works as a nightstand with much more storage.",
          },
          {
            q: "A customer's bedroom is so tight there's no floor space beside the bed. What could work?",
            a: ["A wall-mounted (floating) nightstand", "A bachelor's chest", "A triple dresser", "An armoire"],
            why: "A floating nightstand mounts to the wall, so it gives a surface by the bed without using floor space.",
          },
          {
            q: "How do you work out the right nightstand height for a customer?",
            a: [
              "Measure from the floor to the top of the mattress and match it within a couple of inches",
              "Always choose a 20-inch nightstand",
              "Match the height of the dresser",
              "Choose the tallest nightstand available",
            ],
            why: "Sleeping heights vary a lot. Measuring the actual bed is the only reliable way.",
          },
          {
            q: "A common guide for a bedside lamp: when you sit up in bed, the bottom of the shade is about:",
            a: ["Chin or shoulder height", "Knee height", "Up near the ceiling", "Level with the nightstand top"],
            why: "At that height the lamp lights a book without shining in the reader's eyes.",
          },
          {
            q: "A couple wants a different nightstand on each side of the bed. How can that look intentional?",
            a: [
              "Keep the heights and finishes coordinated",
              "Make one much taller than the other",
              "Use only one nightstand",
              "Pick finishes that clash on purpose",
            ],
            why: "Coordinated height and finish tie two different pieces together.",
          },
          {
            q: "Why ask what each person keeps by the bed?",
            a: [
              "It tells you whether they need drawers, shelves or charging",
              "It decides the bed size",
              "It decides how firm the mattress should be",
              "It isn't a useful question",
            ],
            why: "Bedside habits point straight to the right nightstand features.",
          },
          {
            q: "A customer is keeping their old nightstands but buying a new bed and a thicker mattress. What should you check?",
            a: [
              "Whether the old nightstands still sit near the new mattress height",
              "Whether the old nightstands are the same brand as the bed",
              "Nothing. Old nightstands always work",
              "Whether the nightstands have locks",
            ],
            why: "A new bed and a thicker mattress can raise the sleeping height several inches.",
          },
          {
            q: "Which nightstand style keeps books and baskets in view and feels lighter in a small room?",
            a: ["An open-shelf nightstand", "A door cabinet", "A bachelor's chest", "A three-drawer nightstand"],
            why: "Open shelves show what's on them and look less bulky than closed drawers.",
          },
          {
            q: "A customer is getting an adjustable base. What should you consider when choosing nightstands?",
            a: [
              "Measure the sleeping height on that base and leave space so the moving base doesn't bump the nightstand",
              "Adjustable bases don't affect nightstands at all",
              "Choose nightstands that attach to the base",
              "Skip nightstands with adjustable bases",
            ],
            why: "Adjustable bases can sit taller and move, so height and a little clearance both matter.",
          },
        ],
      },
    },

    {
      key: "bedroom.storage",
      title: "Dressers, chests and mirrors",
      summary: "The difference between a dresser and a chest, drawer quality, dresser mirrors and tip-over safety.",
      minutes: 5,
      topics: ["Dressers", "Chests", "Mirrors"],
      body: `
## Dressers

A dresser is **wide and low** (about waist height), with drawers side by side, usually 6 to 9 of them. Its top doubles as a display surface, and it's usually paired with a **mirror** mounted to the back.

## Chests

A chest (or "chest of drawers") is **tall and narrow**, with drawers **stacked vertically**, often 5. It gives lots of storage on a small footprint because it uses **vertical space**. Variations include:

- **Media chest:** a chest with an open space or shelf for a TV or devices.
- **Gentleman's chest:** drawers combined with a door-covered compartment.

A customer with a small room who still needs storage is often better served by a chest than a dresser.

## Mirrors

- A **dresser mirror** attaches to the back of the dresser with **brackets** (mirror supports). Mirrors are designed for their collection's dresser, so sell the mirror from the same collection to make sure the brackets fit and the finish matches.
- Other options: **floor (cheval) mirrors** and **wall mirrors**.

## Drawer quality: what to show customers

Open the drawers and point out:

- **Dovetail joints:** interlocking joints at the drawer corners, a sign of strong construction.
- **Full-extension glides:** the drawer opens all the way so you can reach the back.
- **Ball-bearing or soft-close glides:** smooth, quiet operation. Soft-close stops slamming.
- **Felt-lined top drawers** and **cedar-lined bottom drawers** on some pieces.

## Safety: anchor tall pieces

Dressers and chests can tip over if drawers are opened and climbed on or pulled out with weight on them. **Always recommend anchoring them to the wall** with the included anti-tip hardware, especially in homes with children.

Since 2023, US federal safety rules require dressers, chests and other clothing storage pieces **27 inches or taller** to pass stability testing. That makes them safer, but **anchoring is still recommended**. Never tell a customer they can skip the anti-tip kit because a piece "meets the standard."

## Names and sizes you'll hear

| Name | What it is |
|---|---|
| Single dresser | One column of drawers, compact |
| Double dresser | Two columns, often six drawers. The most common size |
| Triple dresser | Three columns, often nine drawers, for large rooms |
| Lingerie chest | Very tall and narrow, with six or seven small drawers |
| Door chest (gentleman's chest) | Drawers plus a compartment behind doors |
| Media chest | A chest with open space for a TV or devices |

Many bedrooms use **both**: a dresser for folded clothes and a display top, and a chest for extra storage. When a couple says they're out of drawer space, a chest is often the answer.

## Drawer construction in more depth

- **English dovetails:** interlocking joints at the front and back corners of the drawer box.
- **French dovetails:** a sliding dovetail where the drawer front meets the sides. It's also a quality joint.
- **Drawer bottoms:** a thicker bottom set into grooves holds weight better than a thin panel stapled underneath.
- **Drawer stops:** keep a drawer from being pulled all the way out by accident.
- **Guides and glides:** wood center guides are traditional. Metal side-mounted ball-bearing glides carry more weight and run more smoothly.
- **Interlock systems:** some chests let only **one drawer open at a time**, which lowers the chance of the piece tipping forward.

## Mirrors in more detail

- **Landscape mirrors** (wider than tall) suit long dressers. **Portrait mirrors** (taller than wide) suit single dressers and narrow spaces.
- A **beveled edge** (an angled border cut around the glass) is a finished, quality detail.
- A **floor (cheval) mirror** is full-length, freestanding and usually tilts. A tall mirror leaning on a wall should be secured so it can't slide or fall.
- Mirrors are heavy and fragile. Check your store's delivery process so you can tell the customer who attaches the dresser mirror.

## Showing storage well

- Ask **what they store**: folded clothes, sweaters, linens, a collection of shoes.
- Ask **how many people** share the storage. Two people often need a dresser and a chest.
- Open every type of drawer: shallow top drawers for small items, deep bottom drawers for sweaters and jeans.

## Questions customers ask

**"Do I need a dresser and a chest?"**
It depends on what they store and how many people share the room. Ask, then suggest one or both.

**"Why is this dresser more than that one?"**
Open the drawers of both and compare: materials, joints, drawer bottoms, glides, back panel and finish. The difference is usually easy to see and feel.

**"Do I really have to anchor it?"**
Yes, it's strongly recommended. Even pieces that meet the stability standard should be anchored, especially around children.

> Tip: Open a drawer fully and let the customer feel the glide. Quality is easier to feel than to explain.
`,
      check: {
        questions: [
          {
            q: "A wide, waist-high piece with drawers side by side is a:",
            a: ["Dresser", "Chest", "Armoire", "Nightstand"],
            why: "Dressers are wide and low with side-by-side drawers. Chests are tall and narrow.",
          },
          {
            q: "A tall, narrow piece with drawers stacked vertically is a:",
            a: ["Chest", "Dresser", "Server", "Bench"],
            why: "A chest uses vertical space with stacked drawers.",
          },
          {
            q: "A customer has a small bedroom but needs a lot of drawer space. What's usually the better fit?",
            a: [
              "A chest, because it uses vertical space on a small footprint",
              "The widest dresser available",
              "A second bed",
              "A floor mirror",
            ],
            why: "Chests stack storage upward, so they take up less floor space than a wide dresser.",
          },
          {
            q: "Why should a dresser mirror come from the same collection as the dresser?",
            a: [
              "Its brackets are designed to fit that dresser, and the finish matches",
              "Mirrors from other collections are illegal to sell",
              "Mirrors from other collections can't reflect light",
              "It doesn't matter which mirror is used",
            ],
            why: "Dresser mirrors mount with collection-specific brackets, and matching finishes keep the set looking right.",
          },
          {
            q: "What should you always recommend for tall dressers and chests?",
            a: [
              "Anchoring them to the wall with anti-tip hardware",
              "Removing the bottom drawers",
              "Placing them on carpet only",
              "Keeping the top drawers full and the bottom drawers empty",
            ],
            why: "Anchoring prevents tip-overs, which are especially dangerous for children.",
          },
          {
            q: "What does a full-extension drawer glide do?",
            a: [
              "Lets the drawer open all the way so you can reach the back",
              "Locks the drawer shut",
              "Makes the drawer deeper",
              "Lights up the inside of the drawer",
            ],
            why: "Full extension means the entire drawer box clears the cabinet, so nothing in the back is hard to reach.",
          },
          {
            q: "A dresser with three columns of drawers, often nine in total, is usually called a:",
            a: ["Triple dresser", "Single dresser", "Lingerie chest", "Bachelor's chest"],
            why: "Three columns make a triple dresser. Two columns make a double, the most common size.",
          },
          {
            q: "A very tall, narrow chest with six or seven small drawers is a:",
            a: ["Lingerie chest", "Media chest", "Double dresser", "Armoire"],
            why: "The lingerie chest's many small drawers suit small, folded items in a narrow space.",
          },
          {
            q: "What is a French dovetail?",
            a: [
              "A sliding dovetail joint where the drawer front meets the sides",
              "A carved decoration on a dresser mirror",
              "A style of drawer pull",
              "A plastic corner piece inside a drawer",
            ],
            why: "French dovetails and English dovetails are both strong, quality drawer joints.",
          },
          {
            q: "Why do some chests have an interlock that lets only one drawer open at a time?",
            a: [
              "To lower the risk of the piece tipping forward",
              "To keep the drawers from sticking",
              "To save money on drawer glides",
              "To lock up valuables",
            ],
            why: "Several open drawers shift the weight forward. Limiting it to one drawer makes a tip-over less likely.",
          },
          {
            q: "Since 2023, US safety rules require clothing storage pieces of what height or taller to pass stability testing?",
            a: ["27 inches", "48 inches", "72 inches", "12 inches"],
            why: "Dressers, chests and similar pieces 27 inches or taller must meet the federal stability standard.",
          },
          {
            q: "A customer says their new chest meets the safety standard, so they'll skip anchoring it. What do you say?",
            a: [
              "Anchoring is still recommended, so install the anti-tip kit",
              "That's fine. Anchoring is only for older furniture",
              "Only anchor it if it starts to wobble",
              "Anchoring will void the warranty",
            ],
            why: "The standard makes furniture more stable, but anchoring is still the recommended safety step.",
          },
          {
            q: "What does a drawer stop do?",
            a: [
              "Keeps the drawer from being pulled all the way out by accident",
              "Slows the drawer as it closes",
              "Locks the drawer",
              "Lines the drawer with felt",
            ],
            why: "Drawer stops keep a drawer, and everything in it, from coming out and falling.",
          },
          {
            q: "Which mirror shape usually suits a long, wide dresser?",
            a: [
              "A landscape mirror, wider than it is tall",
              "A tall, narrow portrait mirror",
              "A small round makeup mirror",
              "No mirror can go on a dresser",
            ],
            why: "A landscape mirror matches the proportions of a long dresser.",
          },
          {
            q: "A couple already has a dresser and says they're running out of drawer space. What could you suggest?",
            a: [
              "Adding a chest, which uses vertical space",
              "A bigger mirror",
              "A second headboard",
              "Removing the nightstands",
            ],
            why: "A chest adds a lot of drawer space on a small footprint, and it can come from the same collection.",
          },
        ],
      },
    },

    {
      key: "bedroom.armoires",
      title: "Armoires",
      summary: "What an armoire is, who needs one, jewelry armoires, and what to measure.",
      minutes: 5,
      topics: ["Armoires"],
      body: `
An armoire is a **tall, freestanding cabinet with doors**, originally a wardrobe for clothing. Inside you'll find a **hanging rod, shelves, or both**, and often drawers at the bottom.

## Who needs one

- Homes with a **small closet or no closet** in the bedroom (common in older homes)
- **Guest rooms** that need hanging space
- Couples who've **outgrown a shared closet**
- Customers who want hidden storage: everything behind closed doors

## Armoire vs. chest

| | Armoire | Chest |
|---|---|---|
| Front | Doors | Drawers |
| Inside | Hanging rod and shelves | Stacked drawers |
| Best for | Hanging clothes, bulky items | Folded clothes |

## Variations

- **Jewelry armoire:** a smaller, tall cabinet with compartments, hooks and drawers for jewelry, often with a mirror inside the lid or door.
- **Media armoire:** an older style with doors that hide a TV. Less common today, but some customers still want one.

## Before you sell one, measure

- **Ceiling height:** armoires are tall.
- **Door swing:** there needs to be room in front for the doors to open fully.
- **Delivery path:** doorways, hallways, stairs and turns.

Like dressers and chests, a tall armoire should be **anchored to the wall**.

## Inside the armoire

Interiors vary, so open the doors and show the customer what's there:

- **Full hanging:** a rod across the whole width, for dresses, suits and long coats.
- **Half hanging, half shelves:** a mix of hanging space and folded storage.
- **Shelves only (a linen armoire):** for towels, sweaters and bedding.
- **Drawers below the doors:** extra storage for folded clothes.
- **Extras on some pieces:** cedar lining, interior lights, tie and belt racks.

## Check the interior depth

An adult clothes hanger is roughly **17 to 18 inches wide**. If the inside of an armoire is shallow, hangers may not fit facing the doors. When the customer mainly wants hanging space, read the interior depth on the spec sheet.

## Doors

- **Hinged doors** need open floor space in front to swing fully. Measure the width of the open doors plus room to stand.
- **Sliding doors** (common on wardrobes) need no swing space, so they suit tight rooms.
- **Mirrored doors** add a full-length mirror without using wall space.

## Armoire or wardrobe?

Customers use both words. A wardrobe is a cabinet for hanging clothes, and an armoire is the same idea, often more decorative. Ask what they'll store instead of worrying about the name.

## Delivery and setup

- Many armoires come in **two parts** (a base and a top) so they fit through doorways and up stairs.
- A tall piece is often **tilted upright** during setup, which needs extra room above it. Leave a few inches to spare under the ceiling.
- Anchor it to the wall once it's in place.

## Humidity and closed cabinets

Florida's humidity can get trapped inside a closed cabinet. Advise customers to keep the room air-conditioned, open the doors now and then to air it out, and never put damp clothes inside. That keeps clothes fresh and prevents musty smells.

## Selling it

- Ask what they need to store and whether they prefer **hanging or folded**.
- **Open the doors and drawers.** The inside sells an armoire.
- Show the armoire with the rest of the collection so it looks like part of the room.

## Questions customers ask

**"Can I put a TV in an armoire?"**
A media armoire is made for it, but today's TVs are often too big for older-style cabinets. Measure the TV, including its stand, against the opening.

**"Will my hangers fit?"**
Check the interior depth on the spec sheet. Adult hangers are about 17 to 18 inches wide.

**"Can I use it somewhere other than the bedroom?"**
Yes. Armoires work as coat storage by an entryway, linen storage in a hallway, or closed storage in a home office.

> Tip: When a customer says "I don't have enough closet space," that's your cue to show an armoire.
`,
      check: {
        questions: [
          {
            q: "Which description best fits an armoire?",
            a: [
              "A tall, freestanding cabinet with doors, often with a hanging rod and shelves",
              "A low, wide piece with side-by-side drawers",
              "A small table beside the bed",
              "A bed with built-in storage",
            ],
            why: "An armoire is a freestanding wardrobe: tall, with doors, built for hanging clothes and storage.",
          },
          {
            q: "A customer says, \"My bedroom closet is tiny.\" Which piece solves that best?",
            a: ["An armoire", "A nightstand", "A dresser mirror", "A footboard"],
            why: "An armoire adds hanging space, which a small closet is missing.",
          },
          {
            q: "What three things should you measure before selling an armoire?",
            a: [
              "Ceiling height, room for the doors to swing open, and the delivery path",
              "Mattress thickness, pillow count and sheet size",
              "Window color, rug size and lamp height",
              "Nothing. Armoires fit anywhere",
            ],
            why: "Armoires are tall, have swinging doors and are bulky to deliver. All three can stop a sale from working.",
          },
          {
            q: "What's a jewelry armoire?",
            a: [
              "A smaller, tall cabinet with compartments for jewelry, often with a mirror",
              "A dresser with a jewelry box on top",
              "A safe built into a bed",
              "A nightstand with a lock",
            ],
            why: "Jewelry armoires are tall, compact cabinets with dedicated jewelry storage and usually a mirror.",
          },
          {
            q: "What's the main difference between an armoire and a chest?",
            a: [
              "An armoire has doors and hanging space. A chest has stacked drawers",
              "An armoire is always shorter",
              "A chest has a hanging rod",
              "There's no difference",
            ],
            why: "Doors and hanging space define the armoire. Stacked drawers define the chest.",
          },
          {
            q: "What safety step applies to tall armoires?",
            a: [
              "Anchor them to the wall",
              "Keep the doors locked at all times",
              "Only place them in corners",
              "Remove the shelves",
            ],
            why: "Tall, heavy pieces can tip. Anchoring to the wall prevents it.",
          },
          {
            q: "A customer mainly wants to hang long dresses. Which armoire interior should you look for?",
            a: [
              "A full-width hanging rod with enough height below it",
              "Shelves only",
              "Drawers only",
              "A jewelry armoire",
            ],
            why: "Long garments need a full hanging section with enough clearance under the rod.",
          },
          {
            q: "Why check an armoire's interior depth?",
            a: [
              "An adult hanger is about 17 to 18 inches wide, so a shallow interior may not fit hangers facing the doors",
              "The depth decides the finish color",
              "Deeper armoires always have fewer shelves",
              "It only matters for jewelry armoires",
            ],
            why: "If the cabinet is too shallow, hangers won't fit the usual way. Check when hanging space is the goal.",
          },
          {
            q: "There's no room in front of the armoire for hinged doors to swing open. What could work?",
            a: [
              "A wardrobe with sliding doors",
              "An armoire with wider hinged doors",
              "A media armoire",
              "A second dresser",
            ],
            why: "Sliding doors open without needing space in front of the cabinet.",
          },
          {
            q: "Why are many armoires delivered in two parts?",
            a: [
              "So they fit through doorways and up stairs",
              "Because they arrive unfinished",
              "So the customer only has to assemble half",
              "To make them permanently shorter",
            ],
            why: "A base and a top are each smaller than the whole piece, which makes delivery possible in more homes.",
          },
          {
            q: "Why leave a few inches between the top of a tall armoire and the ceiling?",
            a: [
              "It's often tilted upright during setup, which needs room above it",
              "Armoires get taller in humid weather",
              "To fit a ceiling light inside it",
              "There's no reason to leave space",
            ],
            why: "Standing a tall piece up from its side needs more height than the piece itself.",
          },
          {
            q: "What helps prevent musty smells in a closed armoire in a humid home?",
            a: [
              "Keeping the room air-conditioned, airing it out now and then, and never storing damp clothes",
              "Keeping the doors sealed shut all the time",
              "Putting a humidifier inside",
              "Storing towels inside while they're still damp",
            ],
            why: "Closed cabinets trap moisture. Steady air conditioning and dry clothes keep it fresh.",
          },
          {
            q: "A linen armoire is mostly set up for:",
            a: [
              "Folded towels, sweaters and bedding on shelves",
              "Long coats on a full-width rod",
              "A television",
              "Jewelry",
            ],
            why: "A linen armoire uses shelves for folded items instead of a hanging rod.",
          },
          {
            q: "What's one advantage of an armoire with mirrored doors?",
            a: [
              "It adds a full-length mirror without using wall space",
              "It's lighter to carry",
              "It doesn't need anchoring",
              "It needs less room for the doors to swing",
            ],
            why: "Mirrored doors give the customer a full-length mirror built into a piece they're already buying.",
          },
          {
            q: "What's the best way to show an armoire to a customer?",
            a: [
              "Open the doors and drawers so they can see the hanging space and shelves",
              "Keep it closed so the finish stays clean",
              "Describe it from across the room",
              "Only show them the price tag",
            ],
            why: "The interior is what the customer is buying, so let them see and use it.",
          },
        ],
      },
    },

    {
      key: "bedroom.sets",
      title: "Bedroom sets and matching collections",
      summary: "How collections and packaged sets work, and how to build the room with the customer.",
      minutes: 5,
      topics: ["Bedroom furniture sets", "Matching bedroom collections"],
      body: `
## Collections

A **collection** is a group of pieces designed together: the same finish, hardware and style across the bed, dresser, mirror, chest and nightstands. Buying from one collection guarantees the pieces match.

## Sets

A **set** is a bundle of pieces from a collection sold together, often at a package price. The tricky part is **what counts as a "piece."** Some retailers count the bed as one piece. Others count the headboard, footboard and rails separately. So a "5-piece set" isn't the same everywhere.

**Always confirm exactly which pieces are included** before quoting a set, and say it plainly to the customer: "This set includes the queen bed, dresser, mirror and one nightstand."

## Building the room

1. **Start with the bed.** It's the anchor of the room and sets the style.
2. **Add storage:** a dresser and mirror, a chest, or both, based on what they need to store.
3. **Finish with nightstands:** usually a pair.
4. **Show the whole collection together** so the customer can see the finished room, then let them choose what they need.

## Adding pieces later

Customers often buy the bed now and add pieces later. Let them know collections can be **discontinued**. Finishes can also vary slightly between production runs, so buying the pieces they want together is the safest way to get a perfect match.

## Mixing finishes

Mixing (for example, a white dresser with a wood bed) can look great when it's **on purpose**. Help the customer coordinate undertones and style rather than telling them everything has to match.

## Case goods

In the furniture business, **case goods** means non-upholstered storage furniture made from hard materials: dressers, chests, nightstands and armoires. You'll hear it from managers and see it on paperwork.

## Sizes within a collection

Most collections offer the **bed in several sizes** (often queen, king and California king, and some add twin or full). The case goods are the same whatever bed size the customer picks. Before you build a room around a collection, **confirm the bed comes in the size the customer needs**.

## Quoting a set clearly

Write out every item on the quote. For example: *queen panel bed (headboard, footboard and rails), six-drawer dresser, landscape mirror, two-drawer nightstand.*

If a customer wants to **swap a piece** (a second nightstand instead of the chest, for example), check how the swap changes the price before you answer. Don't guess.

## A typical room layout

1. The **bed** goes on the longest solid wall, often across from the door.
2. A **nightstand** on each side of the bed.
3. The **dresser and mirror** on another wall, with about **3 feet clear in front** so the drawers open comfortably.
4. The **chest** in a corner or beside the closet, where it uses vertical space.
5. A **bench** at the foot of the bed, if there's room.

Use the customer's room measurements to check that this works before they buy.

## Finishing the room

- **Bench:** a place to sit and put on shoes. A storage bench adds space for blankets.
- **Rug:** a common guide is an **8 × 10 foot rug under a queen** and a **9 × 12 under a king**, so the rug shows on both sides of the bed.
- **Lamps and decor:** if your store carries them, they complete the look the customer saw in the showroom.

## Youth and guest rooms

- **Youth collections** often include twin and full beds, bunk or loft options, desks and bookcases. Durability and safety (anchoring, bunk bed guidance) matter most.
- **Guest rooms** usually need fewer pieces: a bed, one nightstand and a chest is a sensible start.

## Talking about the set price

Show the full set and **exactly what the package includes**, then the pieces individually, and let the customer choose what they need. Never push pieces they don't need to reach a package price. A room they love and can afford brings them back.

## Questions customers ask

**"Do I have to buy the whole set?"**
No. Pieces can usually be bought individually. Explain what the package includes and how its price compares, and let them choose.

**"Can I add pieces later?"**
Usually, but collections can be discontinued and finishes can vary between production runs. If they're sure they want a piece, buying it now is the safest way to match.

**"Does the set come with a mattress?"**
Most bedroom sets are furniture only, but confirm exactly what this one includes before you answer.

## Before you promise anything

Confirm that **every piece is available** and when it can be **delivered together**.
`,
      check: {
        questions: [
          {
            q: "What is a furniture collection?",
            a: [
              "A group of pieces designed together with the same finish, hardware and style",
              "Any furniture that's on sale at the same time",
              "Pieces from different manufacturers grouped by price",
              "A single bed sold with a mattress",
            ],
            why: "A collection is designed as a matching family of pieces.",
          },
          {
            q: "A customer asks what's in a \"5-piece set.\" What should you do?",
            a: [
              "Confirm exactly which pieces are included and tell them plainly",
              "Assume it's a bed, dresser, mirror, chest and nightstand",
              "Tell them it's always five separate furniture items",
              "Tell them to read the online listing",
            ],
            why: "Retailers count pieces differently, and some count bed parts separately. Confirm and state exactly what's included.",
          },
          {
            q: "When building a bedroom with a customer, which piece should you usually start with?",
            a: ["The bed", "The nightstands", "The mirror", "The lamp"],
            why: "The bed anchors the room and sets the style for everything else.",
          },
          {
            q: "A customer wants to buy the bed now and the chest in a year. What should they know?",
            a: [
              "Collections can be discontinued and finishes can vary between runs, so buying together is the safest way to match",
              "Every collection is available forever",
              "Any chest will match any bed",
              "They can't buy pieces separately",
            ],
            why: "Telling them up front prevents disappointment if the collection changes later.",
          },
          {
            q: "A customer wants a white dresser with a wood bed. What's the best response?",
            a: [
              "It can look great on purpose. Help them coordinate undertones and style",
              "Tell them it's against the rules",
              "Refuse to sell mismatched pieces",
              "Tell them to repaint the bed",
            ],
            why: "Intentional mixing is a valid style choice. Your role is to help it look deliberate.",
          },
          {
            q: "Before promising a customer a full bedroom set, what should you confirm?",
            a: [
              "That every piece is available and when it can all be delivered",
              "Only that the bed is in stock",
              "The customer's paint colors",
              "That the mirror is the largest available",
            ],
            why: "A set isn't complete until every piece is confirmed available, with a delivery plan.",
          },
          {
            q: "In the furniture business, what are case goods?",
            a: [
              "Non-upholstered storage pieces like dressers, chests and nightstands",
              "Mattresses and foundations",
              "Upholstered beds and headboards",
              "The boxes furniture ships in",
            ],
            why: "Case goods are hard, non-upholstered furniture, mostly storage pieces.",
          },
          {
            q: "A customer loves a collection and needs a California king. What should you confirm first?",
            a: [
              "That the collection offers its bed in California king",
              "That the dresser comes in California king",
              "Nothing. Every collection comes in every size",
              "That the mirror matches the mattress",
            ],
            why: "Bed sizes vary by collection. The case goods are the same for every size, but the bed has to exist in theirs.",
          },
          {
            q: "When you write up a bedroom set, what should the quote show?",
            a: [
              "Every item included, such as the headboard, footboard, rails, dresser, mirror and nightstand",
              "Only the name of the set",
              "Only the total price",
              "The piece count with no other details",
            ],
            why: "Listing every item prevents confusion about what the customer is getting.",
          },
          {
            q: "A customer wants to swap the chest in a package for a second nightstand. What should you do?",
            a: [
              "Check how the swap changes the price before answering",
              "Tell them swaps are always free",
              "Tell them swaps are never allowed",
              "Estimate a new price in your head",
            ],
            why: "Package prices depend on the pieces. Confirm the real price before you quote it.",
          },
          {
            q: "How much clear space should you leave in front of a dresser so the drawers open comfortably?",
            a: ["About 3 feet", "About 6 inches", "About 8 feet", "None at all"],
            why: "About 3 feet lets the drawers open fully with room to stand in front of them.",
          },
          {
            q: "A common rug guide for under a queen bed is:",
            a: ["8 × 10 feet", "3 × 5 feet", "4 × 6 feet", "12 × 15 feet"],
            why: "An 8 × 10 rug shows on both sides of a queen. For a king, the guide is 9 × 12.",
          },
          {
            q: "What does a bench at the foot of the bed add to the room?",
            a: [
              "A place to sit, and with a storage bench, more storage",
              "Support for the mattress",
              "Extra length for the bed",
              "A place to hang clothes",
            ],
            why: "Benches are practical seating, and storage benches hold blankets and pillows.",
          },
          {
            q: "A customer is interested in a set. What should you show them?",
            a: [
              "The full set and exactly what's included, then the pieces individually so they can choose",
              "Only the most expensive pieces",
              "Only the bed",
              "A different collection",
            ],
            why: "Clear options let the customer buy what they actually need, which builds trust.",
          },
          {
            q: "A customer is furnishing a small guest room. What's a sensible starting point?",
            a: [
              "A bed, one nightstand and a chest",
              "A full set with a triple dresser and an armoire",
              "Two king beds",
              "A canopy bed and two bachelor's chests",
            ],
            why: "Guest rooms usually need less. A bed, a nightstand and a chest cover most needs in a small space.",
          },
        ],
      },
    },

    {
      key: "bedroom.materials",
      title: "Materials and construction",
      summary: "Solid wood, veneer and engineered wood, joinery, drawer glides, and caring for furniture in Florida's humidity.",
      minutes: 6,
      topics: ["Bedroom furniture materials and construction"],
      body: `
Customers often ask, "Is this real wood?" You need to answer accurately and explain why it matters.

## What furniture is made of

- **Solid wood:** the whole part is real wood. **Hardwoods** (oak, maple, cherry, walnut, ash) are dense and durable. **Softwoods** like pine are lighter and **dent more easily**, which some customers like for a rustic look.
- **Veneer:** a **thin layer of real wood** glued over a core (often MDF or plywood). It shows real grain, resists warping, and is used on fine furniture. Veneer isn't "fake." It's real wood on top.
- **Engineered wood:** **MDF** (wood fibers pressed with resin) and **particleboard** (wood particles pressed with resin). They're stable and smooth, which makes MDF great for painted finishes, and they cost less. They're **sensitive to water**, so spills should be wiped up quickly.
- **Plywood:** thin layers of wood glued in alternating directions. Strong and stable.
- **Laminate or printed finishes:** a printed wood look on top of a core. Not real wood on the surface.

When a tag says "wood solids and veneers," the frame and some parts are solid wood and the flat surfaces are veneer. Describe it that way and don't overstate it.

## Construction details to show

- **Dovetail joints:** interlocking "fingers" at drawer corners. Strong and a sign of quality.
- **Mortise-and-tenon joints:** one piece fits into a slot in another. Used in frames.
- **Corner blocks:** blocks glued and screwed into corners for extra strength.
- **Drawer glides:** full-extension ball-bearing glides open smoothly and all the way. **Soft-close** glides slow the drawer so it closes gently without slamming.
- **Dust panels** between drawers keep dust out and add rigidity.

## Florida climate care

Solid wood **expands and contracts** with humidity. Advise customers to:

- Keep furniture **out of direct sunlight** and away from **air-conditioning vents**
- Keep indoor humidity steady (around 40 to 50 percent is a common target)
- Use coasters and wipe spills right away

## Wood species you'll hear about

| Wood | Look and feel |
|---|---|
| Oak | Strong, visible grain. Very durable |
| Maple | Fine, even grain. Very hard |
| Cherry | Smooth grain. Naturally darkens and richens with light over time |
| Walnut | Rich dark brown. A premium hardwood |
| Acacia | Bold grain and lots of color variation. Hard and durable |
| Rubberwood | A hardwood from rubber trees after they stop producing latex. Widely used in furniture |
| Mango wood | Varied grain and color. Popular for casual and rustic styles |
| Poplar | A lighter hardwood that takes paint well. Often used for painted parts |
| Pine | A softwood. Dents easily and is often used for rustic looks |

**Knots, grain patterns and color differences are natural characteristics of real wood, not defects.** Point them out up front so the customer knows what to expect, especially with acacia, mango and rustic finishes.

## Finishes

- **Stain** colors the wood and lets the grain show. **Paint** covers the grain.
- **Clear topcoats** (lacquer or varnish) protect the surface.
- **Distressed or wire-brushed finishes** add texture and help hide everyday marks, which suits busy homes.
- **High-gloss finishes** look dramatic but show fingerprints and scratches more.

## Other materials

- **Metal:** bed frames, legs and hardware.
- **Tempered glass:** stronger than regular glass, and if it breaks it shatters into small pieces rather than large sharp shards.
- **Marble and stone tops:** real marble is **porous**, so it can stain, and acids like juice or wine can etch it. Coasters matter.

## The quality check you can show customers

1. **Pull a drawer all the way out.** Is the glide smooth? Does it stop?
2. **Look at the drawer corners.** Dovetails or other strong joints?
3. **Look at the drawer bottom.** Is it solid and set into grooves?
4. **Look at the back panel.** A thicker, securely attached back adds rigidity.
5. **Push gently on a top corner.** A well-built case doesn't wobble or rack.
6. **Run a hand over the finish.** Even color, smooth edges, no rough spots.

## Care basics to share

- Dust with a soft, dry or barely damp cloth, and dry the surface right away.
- Avoid harsh cleaners and **silicone polish sprays**, which can build up and make future refinishing harder.
- **Lift pieces, don't drag them,** when moving furniture.
- Use felt pads under lamps and decor.

## Questions customers ask

**"Is this real wood?"**
Read the tag and answer exactly: solid wood, wood solids and veneers, veneer over engineered wood, or a printed finish. Then explain what it means for them.

**"Why does solid wood cost more?"**
More real wood, more labor, and it can often be refinished. Veneered pieces show real wood grain at a lower price and resist warping.

**"Will it crack in Florida?"**
Solid wood moves with humidity. Steady air conditioning, keeping it away from vents and direct sun, and moderate humidity prevent most problems.

> Tip: Never call a piece "solid wood" unless you know it is. Accurate answers protect the customer and the store.
`,
      check: {
        questions: [
          {
            q: "What is wood veneer?",
            a: [
              "A thin layer of real wood glued over a core material",
              "Plastic printed to look like wood",
              "Solid wood all the way through",
              "A type of metal hardware",
            ],
            why: "Veneer is real wood, sliced thin and bonded to a stable core.",
          },
          {
            q: "Which statement about MDF is accurate?",
            a: [
              "It's engineered from wood fibers and resin: stable and smooth, but sensitive to water",
              "It's a solid hardwood",
              "It's waterproof",
              "It's a type of fabric",
            ],
            why: "MDF is stable and paints beautifully, but water can make it swell.",
          },
          {
            q: "What does a dovetail joint tell you about a drawer?",
            a: [
              "It uses strong interlocking joints, a sign of quality construction",
              "The drawer is made of plastic",
              "The drawer has no bottom",
              "The drawer has a lock",
            ],
            why: "Dovetails interlock mechanically, so drawers hold together under years of use.",
          },
          {
            q: "Compared with oak, pine is:",
            a: ["Softer and dents more easily", "Harder and more dent-resistant", "Not a real wood", "Always more expensive"],
            why: "Pine is a softwood. It's lighter and marks more easily than hardwoods like oak.",
          },
          {
            q: "What do soft-close drawer glides do?",
            a: [
              "Slow the drawer at the end so it closes gently without slamming",
              "Keep the drawer from opening",
              "Make the drawer deeper",
              "Automatically lock the drawer",
            ],
            why: "Soft-close mechanisms catch the drawer and ease it shut quietly.",
          },
          {
            q: "What care advice fits solid wood furniture in a humid Florida home?",
            a: [
              "Keep it out of direct sun and away from AC vents, and keep humidity steady",
              "Put it right next to an AC vent to keep it cool",
              "Wash it with water weekly",
              "Leave it in direct sunlight to dry it out",
            ],
            why: "Solid wood moves with humidity and heat changes. Steady conditions help prevent cracks and warping.",
          },
          {
            q: "Which wood naturally darkens and richens with exposure to light over time?",
            a: ["Cherry", "Maple", "Poplar", "Rubberwood"],
            why: "Cherry deepens in color with light. Let customers know so they expect it.",
          },
          {
            q: "What is rubberwood?",
            a: [
              "A hardwood from rubber trees, widely used in furniture",
              "A type of plastic made to look like wood",
              "A softwood similar to pine",
              "Recycled tires pressed into boards",
            ],
            why: "Rubberwood comes from rubber trees after they stop producing latex. It's a real hardwood.",
          },
          {
            q: "A customer points out knots and color differences in a solid wood dresser. What's accurate?",
            a: [
              "They're natural characteristics of real wood, not defects",
              "They mean the piece is damaged",
              "They mean it isn't real wood",
              "They'll disappear after a year",
            ],
            why: "Every piece of real wood is different. Variation is part of its character.",
          },
          {
            q: "Which finish tends to hide everyday marks best in a busy home?",
            a: ["A distressed or wire-brushed finish", "A high-gloss finish", "A mirrored finish", "Raw, unfinished wood"],
            why: "Texture in a distressed or wire-brushed finish disguises small dings and scratches.",
          },
          {
            q: "What should a customer know about a real marble top?",
            a: [
              "It's porous and can stain or etch from acids like juice and wine, so coasters matter",
              "It can't stain",
              "It should be cleaned with vinegar",
              "It never needs any care",
            ],
            why: "Marble absorbs liquids and reacts with acids. Coasters and quick cleanup protect it.",
          },
          {
            q: "During a quality check, what does pushing gently on a top corner of a dresser show?",
            a: [
              "Whether the case wobbles or racks, which tells you how solid it is",
              "The color of the finish",
              "Whether it's veneer",
              "How many drawers it has",
            ],
            why: "A well-built case stays rigid. Wobble points to weaker construction.",
          },
          {
            q: "Why advise customers to avoid silicone polish sprays on wood furniture?",
            a: [
              "They can build up and make future refinishing harder",
              "They're the best way to protect wood",
              "They make wood waterproof",
              "Warranties require them",
            ],
            why: "Silicone residue builds up and interferes with refinishing. A soft cloth is usually all that's needed.",
          },
          {
            q: "Which wood takes paint well and is often used for painted parts?",
            a: ["Poplar", "Walnut", "Cherry", "Acacia"],
            why: "Poplar is a lighter hardwood with a smooth surface for paint. Walnut, cherry and acacia are usually shown with their grain.",
          },
          {
            q: "What's the difference between a stain and a paint finish?",
            a: [
              "Stain colors the wood and lets the grain show. Paint covers the grain",
              "They're exactly the same thing",
              "Paint lets the grain show. Stain covers it",
              "Stain is only used on metal",
            ],
            why: "Stain soaks in and tints the wood, so the grain shows through. Paint sits on top and hides it.",
          },
        ],
      },
    },

    {
      key: "bedroom.brands",
      title: "Ashley bedroom furniture",
      summary:
        "Ashley's lines, how to read its item numbers and product tags, the features to point out, and how its warranty works.",
      minutes: 9,
      topics: ["Bedroom furniture manufacturers and brands"],
      body: `Ashley is one of the brands on Furniture Source's website, and it's the furniture name most customers already know. Ashley describes itself as the world's largest furniture manufacturer: a family-owned company with more than 80 years of history and over 35,000 team members. Many customers will have browsed an Ashley store or ashleyfurniture.com before they walk in, so knowing Ashley's products inside out makes you the expert in the conversation.

## Ashley's lines

| Line | What it is |
|---|---|
| Signature Design by Ashley | Ashley's main line, with bedroom collections across many styles and prices |
| Millennium by Ashley | Generally Ashley's upper tier. Bedroom pieces usually combine hardwood solids with real wood veneers such as oak or mango |
| Benchcraft | An Ashley line best known for upholstery, with some casual bedroom collections too |
| Ashley Sleep | Ashley's own mattresses and foundations |

Ashley also runs its own Ashley-branded stores and outlets, and a premium line called Ashley Luxe that's sold at select Ashley stores. Those stores set their own prices and promotions. See "Ashley stores and Furniture Source" below.

## Collections and series

Every Ashley collection has a made-up name, like **Cambeck**, **Realyn** or **Willowton**, and a **series number**. Customers search online by the name. You order by the number. Most collections include a bed (often in several sizes), a dresser, a mirror, a chest and a nightstand, and some add storage beds, benches or bunk beds.

## Reading an Ashley item number

Bedroom items start with **B** and the series number, then a dash and a code for the piece. Most series follow this pattern:

| Ending | Piece |
|---|---|
| -31 | Dresser |
| -36 | Mirror |
| -46 | Chest (often five drawers) |
| -92 | Two-drawer nightstand |
| -57 | Queen headboard |
| -54 | Queen footboard |
| -96 | Queen rails |
| -58 | King headboard |
| -56 | King footboard |
| -97 | King rails |
| -94 | California king rails |

**A queen bed is three item numbers:** headboard, footboard and rails. A dresser, mirror and queen panel bed from the Wellatown collection, for example, is **B142-31/36/54/57/96**. King and California king beds usually share the headboard, and often the footboard, but use different rails.

An **S** at the end usually marks a **storage version**, such as -54S for a footboard with under-bed drawers. Newer series sometimes use different codes (one uses -231 for a six-drawer dresser), so always confirm on the tag or spec sheet.

## Reading Ashley's materials line

Ashley describes materials with standard phrases. Know what each one means, and use the exact words from the tag when a customer asks.

| The tag says | What it means |
|---|---|
| Engineered wood (MDF/particleboard) and decorative laminate | An engineered core with a laminate surface. No real wood on the surface. The most affordable construction |
| A finish "over replicated oak grain" (or pine, or walnut) | The wood grain is printed or replicated, not real wood |
| Hardwood solids and MDF substrate, with an embossed grain or painted finish | Solid hardwood parts plus MDF, with texture pressed in or a painted surface |
| Hardwood solids, oak veneer and MDF substrate | Real oak veneer over MDF, plus solid hardwood parts. Real wood on the surface |
| Mango, acacia, birch, hickory or mindi wood veneer | Real wood veneer of that species |
| Engineered wood veneer | Veneer made from real wood that's been re-formed for a consistent grain |
| Rubberwood solids | Solid rubberwood, a hardwood |

This is where the materials lesson pays off: you can explain exactly what a customer is getting at each price.

## Bed notes to read before you sell

Ashley bed tags tell you what goes under the mattress:

- **"Foundation/box spring required, sold separately"** means the bed needs a foundation or box spring.
- **"Bed does not require additional foundation/box spring; accommodates most zero clearance adjustable bases"** means it supports the mattress on its own. A **zero clearance adjustable base** has no legs, so it can sit inside the bed. Some tags add that a bunkie board is needed for this.
- **What's included:** "Includes headboard, footboard and rails" means no slats are included. "Includes panel headboard, footboard, rails and slats" means they are. Some slats are sold as their own item.
- **"Mattress available, sold separately"** and **"Assembly required"** are common too. Check your store's delivery and setup process so you can tell the customer what to expect.

## Features worth pointing out

Ashley tags call out features you can show on the floor:

- **Drawers:** "smooth-gliding drawers with dovetail construction," French and English dovetails, ball-bearing side glides, metal center guides, soft-close drawers, felt-lined top drawers and fully finished interiors.
- **Safety:** many pieces include a **tip-over restraint device**. It still needs to be installed.
- **Nightstands:** some have built-in **110V power with USB-A and USB-C charging**.
- **Beds:** storage footboards and under-bed drawers, bookcase headboards, and LED lighting on some upholstered headboards.
- **Mirrors:** most attach to the back of the dresser, and some can also hang on the wall horizontally or vertically.

Features vary by collection, so always confirm on the specific piece's tag or spec sheet.

## Ashley's warranty

Ashley's furniture comes with a **manufacturer's limited warranty**:

- It covers the **original retail purchaser** only, for normal household use, and it can't be transferred.
- Coverage starts on the **delivery date**.
- **Beds, dressers, finishes, marble tops** and other bedroom furniture: **1 year**, parts and labor.
- **Fabric and leather:** 1 year.
- **Ashley Sleep mattresses and foundations:** 10 years.
- Ashley **repairs or replaces** the product at its option. Refunds aren't part of the warranty.

**Not covered** includes misuse, transport damage, **sun fading, humidity**, improper cleaning, normal wear such as velvet crushing, and **floor sample, "as is" or second-hand purchases**. In Florida, that makes the care advice from the materials lesson especially important.

**How a claim starts:** the customer contacts **the retailer where they bought it**, which is us. They'll need the **original bill of sale** and the **serial number** from the product's label. Ashley's warranty is separate from any protection plan the store offers.

## Ashley stores and Furniture Source

Customers often compare us with an Ashley store or ashleyfurniture.com. Keep these facts straight:

- **Ashley-branded stores** are run by Ashley or by independent licensees. They have their own prices, financing, rewards and promotions. **Never quote those as ours.**
- Items marked **"Ashley Exclusive"** on Ashley's website are sold through Ashley's own stores and site, and may not be available to us. Check before you promise one.
- When a customer brings an Ashley price, compare like for like, as in the objections lesson: the same series and item numbers, the same pieces (remember, a bed is three item numbers), and what's included. Then follow your store's pricing policy.

## Questions customers ask

**"Is Ashley good quality?"**
Ashley covers a wide range, from laminate pieces to hardwood solids with real wood veneers. Show the specific piece: open the drawers, point out the joints and glides, and read the materials line on the tag together.

**"Is this the same as the one at the Ashley store?"**
Compare the series and item number. The same number is the same product. A similar look with a different number is a different piece.

**"What's the warranty?"**
Ashley's warranty is 1 year on bedroom furniture from the delivery date, and 10 years on Ashley Sleep mattresses and foundations. Claims start with us, using the bill of sale and the serial number.

**"Do I need a box spring?"**
Read the bed's support line on the tag: "foundation/box spring required" or "does not require additional foundation/box spring."

## Other brands

Furniture Source's website also lists other brands, such as Michael Amini and Coaster. They'll be added to this lesson as the store shares details about the collections on our floor.

> Tip: Learn the item-number endings. When a customer says "I'll take the dresser, mirror and queen bed," you'll know that's five item numbers: -31, -36, -54, -57 and -96.`,
      check: {
        questions: [
          {
            q: "How does Ashley describe itself?",
            a: [
              "As the world's largest furniture manufacturer",
              "As a small regional furniture maker",
              "As an Italian luxury design house",
              "As a company that only makes mattresses",
            ],
            why: "Ashley calls itself the world's largest furniture manufacturer. It's family-owned, with more than 80 years of history.",
          },
          {
            q: "Which Ashley line is generally its upper tier, with bedroom pieces that often combine hardwood solids and real wood veneers?",
            a: ["Millennium by Ashley", "Benchcraft", "Ashley Sleep", "Signature Design by Ashley"],
            why: "Millennium is generally Ashley's upper tier. Signature Design is the main line, Benchcraft is best known for upholstery, and Ashley Sleep is mattresses.",
          },
          {
            q: "What is Ashley Sleep?",
            a: [
              "Ashley's own mattresses and foundations",
              "Ashley's line of bedroom dressers",
              "Ashley's delivery service",
              "Ashley's upholstered headboards",
            ],
            why: "Ashley Sleep is Ashley's mattress and foundation line.",
          },
          {
            q: "In most Ashley bedroom item numbers, what does the ending -31 mean?",
            a: ["Dresser", "Mirror", "Chest", "Nightstand"],
            why: "-31 is the dresser. The mirror is -36, the chest is -46 and the two-drawer nightstand is -92.",
          },
          {
            q: "In most Ashley bedroom item numbers, what does the ending -36 mean?",
            a: ["Mirror", "Dresser", "Queen headboard", "King rails"],
            why: "-36 is the mirror, which usually attaches to the -31 dresser.",
          },
          {
            q: "Which three endings usually make up an Ashley queen panel bed?",
            a: ["-54, -57 and -96", "-31, -36 and -46", "-56, -58 and -97", "-92, -46 and -36"],
            why: "-57 is the queen headboard, -54 the queen footboard and -96 the queen rails. -56, -58 and -97 are the king bed.",
          },
          {
            q: "In most Ashley series, what is -92?",
            a: ["A two-drawer nightstand", "A five-drawer chest", "King rails", "A bedroom bench"],
            why: "-92 is the two-drawer nightstand.",
          },
          {
            q: "What does an S at the end of an Ashley piece code, like -54S, usually mean?",
            a: [
              "A storage version, such as a footboard with under-bed drawers",
              "A smaller size",
              "A floor sample",
              "That the piece is sold separately from the set",
            ],
            why: "The S usually marks the storage version of a piece.",
          },
          {
            q: "A tag says \"engineered wood (MDF/particleboard) and decorative laminate\" with a finish \"over replicated oak grain.\" What's accurate?",
            a: [
              "The surface is laminate with a printed grain, not real wood",
              "It's solid oak throughout",
              "It's real oak veneer over MDF",
              "It's solid rubberwood",
            ],
            why: "Replicated grain on decorative laminate is a printed look. Say so accurately if a customer asks whether it's real wood.",
          },
          {
            q: "A tag says \"hardwood solids, oak veneer and MDF substrate.\" What does that mean?",
            a: [
              "Real oak veneer over MDF, plus solid hardwood parts",
              "A printed oak look on laminate",
              "Solid oak throughout, with no MDF",
              "Plastic made to look like oak",
            ],
            why: "Veneer is real wood. Here it covers an MDF core, and some parts are solid hardwood.",
          },
          {
            q: "An Ashley bed's tag says \"Foundation/box spring required, sold separately.\" What does the customer need?",
            a: [
              "A foundation or box spring under the mattress",
              "Nothing else. The bed has its own slats",
              "Two box springs stacked together",
              "Only an adjustable base",
            ],
            why: "That line means the bed doesn't support the mattress by itself.",
          },
          {
            q: "A bed \"accommodates most zero clearance adjustable bases.\" What does that mean?",
            a: [
              "An adjustable base without legs can sit inside the bed",
              "The bed can't be used with any adjustable base",
              "The bed needs a box spring and an adjustable base",
              "The bed sits directly on the floor with no frame",
            ],
            why: "Zero clearance bases have no legs, so they fit inside a bed that supports the mattress on its own.",
          },
          {
            q: "How long is Ashley's limited warranty on beds, dressers and finishes?",
            a: ["1 year from delivery", "10 years", "30 days", "A lifetime"],
            why: "Bedroom furniture and finishes are covered for 1 year, parts and labor, starting on the delivery date.",
          },
          {
            q: "A customer's Ashley dresser has a problem under warranty. Where does the claim start?",
            a: [
              "With the store where they bought it, using the bill of sale and the serial number",
              "With any Ashley store, with no paperwork",
              "With the delivery driver",
              "Online, with a photo only",
            ],
            why: "Ashley's warranty claims start with the retailer where the customer bought it, which is us.",
          },
          {
            q: "A customer quotes a promotion they saw at an Ashley store. What should you do?",
            a: [
              "Explain that Ashley stores run their own prices and promotions, compare the same item numbers and what's included, and follow your store's pricing policy",
              "Match the promotion right away",
              "Tell them Ashley stores always overcharge",
              "Tell them the promotion is fake",
            ],
            why: "Ashley-branded stores set their own pricing. Compare like for like, then follow your store's policy.",
          },
        ],
      },
    },

    {
      key: "bedroom.discovery",
      title: "Customer discovery and bedroom sales techniques",
      summary: "Opening the conversation, the questions that uncover what a customer needs, and turning features into benefits.",
      minutes: 7,
      topics: ["Bedroom furniture sales techniques", "Bedroom customer discovery questions"],
      body: `
Great bedroom sales start with questions, not products. The better you understand the room and the person, the easier it is to show exactly the right pieces.

## Opening

Welcome the customer warmly and ask an **open-ended question**, one that can't be answered with yes or no. "What brings you in for the bedroom today?" works far better than "Can I help you?", which almost always gets "Just looking."

## Discovery questions

- **Who is the room for?** The main bedroom, a guest room and a child's room each need different sizes, budgets and durability.
- **What size bed** do you have or want? Are you keeping your mattress?
- **How big is the room?** Where are the doors, windows and closet?
- **What pieces do you need?** What are you keeping?
- **What style and finishes** do you like? What's in the rest of the home?
- **When do you need it?** Is there a move-in date or an event?
- **Is anyone else helping you decide?**

Listen more than you talk. Take notes if it helps.

## Recap before you show

Summarize what you heard: "So you need a queen bed for the main bedroom, lots of drawer space, a lighter finish, and delivery before the 20th. Did I get that right?" A recap shows you listened and **confirms you understood before you start showing products**.

## Present: features into benefits

A **feature** is what something is. A **benefit** is what it does for this customer.

| Feature | Benefit |
|---|---|
| Full-extension glides | "You can reach everything at the back of the drawer." |
| Felt-lined top drawer | "Your jewelry and watches won't get scratched." |
| Platform base | "You won't need to buy a box spring." |

Tie every feature to something the customer told you.

## Build the room

Start with the bed, then show storage and nightstands. Open drawers, have them touch the finish, and use their measurements to confirm the fit.

## Greet at the right moment

Greet customers within their first minute or so: a smile, a simple welcome and your name. If they'd rather browse, respect it: "Take your time. I'm Jordan, and I'll be right over here if you have questions." Check back after they've had a few minutes, ideally when they stop at a piece.

## Go from wide to narrow

Start with **open questions** about the room and their life, then narrow to specifics:

1. **Wide:** "Tell me about the bedroom. What do you love about it, and what isn't working?"
2. **Middle:** "What are you replacing, and why?"
3. **Narrow:** "What size bed? What's the room's size? When do you need it?"

Starting wide shows you care about the room, not just the sale, and the answers point you to the right products.

## More questions that uncover needs

| Ask | What it tells you |
|---|---|
| "What do you store in the bedroom now that doesn't have a home?" | How much drawer and hanging space they need |
| "Do you read or watch TV in bed?" | Upholstered headboard comfort and footboard height |
| "Are there kids or pets using the room?" | Fabric choices, durable finishes and anchoring |
| "Are you keeping your mattress? How old is it?" | Bed size and support, and whether to talk about mattresses |
| "What's your timeline?" | Which pieces are available in time |

## Talking about budget comfortably

Ask about budget **after** you understand the need, and say why you're asking: "So I can show you the best options, is there a range you'd like to stay within?" Respect the answer. Show options in that range first. If something above it is a much better fit, explain why and let them decide. **Never guess a budget from how someone looks.**

## Listening skills

- Let the customer finish. Don't plan your next sentence while they're talking.
- Repeat key details back in their words.
- Ask "why" follow-ups: "You mentioned the old dresser was too small. What didn't fit?"
- Write down measurements, names and dates.

## When two people disagree

Find out what each person cares about, then look for a piece that satisfies both. If one wants lots of storage and the other wants a clean look, a simple platform bed with built-in drawers can make both happy.

## Feature, advantage, benefit

Build the full sentence: "This dresser has **full-extension glides** (feature), so the drawer opens all the way (advantage), which means **you can reach the sweaters in the back without digging** (benefit)." The benefit is the part the customer cares about.

## Example conversation

**You:** Welcome in! What brings you in for the bedroom today?

**Customer:** We just bought a house and our bedroom furniture is from college.

**You:** Congratulations! Tell me about the new bedroom. What do you want it to feel like?

**Customer:** Calm, lighter colors. And we never have enough drawer space.

**You:** What size bed are you working with, and are you keeping your mattress?

**Customer:** Queen. The mattress is new.

**You:** Great. Do you know the room's size, or where the windows and closet are?

**Customer:** About 12 by 13. Small closet.

**You:** So a queen bed in a lighter finish, plenty of drawer space, and maybe hanging space since the closet is small. When do you need it?

**Customer:** We move in on the 15th.

**You:** Then let me show you two collections that come in lighter finishes and fit a 12 by 13 room. I'll confirm delivery before the 15th.

Notice what happened: open questions first, specifics second, a recap, and only then products.

## Common discovery mistakes

- Showing products before asking any questions
- Talking more than listening
- Assuming a budget from appearance
- Ignoring the second decision-maker in the conversation
`,
      check: {
        questions: [
          {
            q: "Which opening question is most likely to start a real conversation?",
            a: [
              "\"What brings you in for the bedroom today?\"",
              "\"Can I help you?\"",
              "\"Are you just looking?\"",
              "\"Do you want to buy something today?\"",
            ],
            why: "Open-ended questions invite a real answer. Yes/no questions usually get \"just looking.\"",
          },
          {
            q: "Why ask who the bedroom is for?",
            a: [
              "A main bedroom, guest room or child's room each needs different sizes, budgets and durability",
              "To fill out a form",
              "It doesn't affect what you'd show",
              "To decide which brand you'd earn the most on",
            ],
            why: "The room's purpose changes which pieces make sense for the customer.",
          },
          {
            q: "What's the purpose of recapping the customer's needs before showing products?",
            a: [
              "It shows you listened and confirms you understood before you start showing products",
              "It makes the conversation longer",
              "It replaces the need to ask questions",
              "It's a closing technique",
            ],
            why: "A recap catches misunderstandings early and builds trust.",
          },
          {
            q: "Which is a benefit rather than a feature?",
            a: [
              "\"You can reach everything at the back of the drawer.\"",
              "\"It has full-extension glides.\"",
              "\"It's made of veneer.\"",
              "\"It has six drawers.\"",
            ],
            why: "A benefit explains what the feature does for the customer. The other answers describe the product.",
          },
          {
            q: "Why ask, \"Is anyone else helping you decide?\"",
            a: [
              "So you can include that person and avoid surprises later",
              "To find out if they're married",
              "To end the conversation sooner",
              "It's not a useful question",
            ],
            why: "Knowing who else decides lets you plan, such as sending photos or inviting them in.",
          },
          {
            q: "What's the best use of the room measurements a customer gives you?",
            a: [
              "Confirm that the pieces fit with a comfortable walkway and can be delivered",
              "Upsell the largest pieces available",
              "Nothing. Measurements are the customer's job",
              "Decide which finish to show",
            ],
            why: "Measurements prevent returns and help the customer picture the finished room.",
          },
          {
            q: "Why ask, \"What isn't working about your current bedroom?\"",
            a: [
              "It reveals the real problems the new furniture needs to solve",
              "It fills time while you think",
              "It gives you a chance to criticize their old furniture",
              "It isn't a useful question",
            ],
            why: "The problems they describe tell you which pieces and features to show.",
          },
          {
            q: "A customer says they read in bed every night. What does that suggest showing?",
            a: [
              "A comfortable upholstered headboard",
              "A bed with a tall footboard",
              "A bunk bed",
              "A glass-top nightstand",
            ],
            why: "A padded headboard is comfortable to lean against while reading.",
          },
          {
            q: "When is the best time to ask about budget?",
            a: [
              "After you understand their needs, explaining that it helps you show the best options",
              "Before you say hello",
              "Never",
              "After the order is written up",
            ],
            why: "Asking after discovery feels natural and helps you narrow the options.",
          },
          {
            q: "Why ask whether the customer is keeping their mattress?",
            a: [
              "It affects the bed size and support, and may open a mattress conversation",
              "It decides the dresser finish",
              "It doesn't affect anything",
              "To fill out a warranty form",
            ],
            why: "The mattress decides what the bed needs underneath it, and an old mattress may need replacing too.",
          },
          {
            q: "One partner wants lots of storage and the other wants a clean, simple look. What could satisfy both?",
            a: [
              "A clean-lined platform bed with built-in drawers",
              "Two separate beds",
              "An ornate canopy bed",
              "A bed with no storage",
            ],
            why: "A simple platform storage bed gives storage without visual clutter, which addresses both concerns.",
          },
          {
            q: "Which of these shows good listening?",
            a: [
              "Repeating key details back in the customer's own words",
              "Interrupting with product facts",
              "Planning your pitch while they talk",
              "Checking your phone while they talk",
            ],
            why: "Repeating details back proves you heard them and catches misunderstandings.",
          },
          {
            q: "In \"feature, advantage, benefit,\" what is the benefit?",
            a: [
              "What the feature means for this customer's life",
              "The product's measurements",
              "The price",
              "The brand name",
            ],
            why: "The benefit connects the product to what the customer told you they need.",
          },
          {
            q: "Which is a common discovery mistake?",
            a: [
              "Showing products before asking any questions",
              "Asking about the room's size",
              "Taking notes",
              "Recapping the customer's needs",
            ],
            why: "Without questions first, you're guessing what to show.",
          },
          {
            q: "From the way a customer is dressed, you guess they have a small budget. What should you do?",
            a: [
              "Ask respectfully, because you can never tell a budget from appearance",
              "Show them only the lowest-priced pieces",
              "Show them only the most expensive pieces",
              "Wait for them to bring up money",
            ],
            why: "Appearance says nothing reliable about budget. Asking respectfully treats every customer the same.",
          },
        ],
      },
    },

    {
      key: "bedroom.objections",
      title: "Handling bedroom furniture objections",
      summary: "A simple, respectful way to handle concerns, with examples for the objections you'll hear most.",
      minutes: 5,
      topics: ["Bedroom furniture objections"],
      body: `
An objection usually means the customer is interested but something is holding them back. Your job is to **find the real concern** and help with it honestly, not to argue.

## A simple framework

1. **Listen** all the way through without interrupting.
2. **Acknowledge** the concern: "That makes sense."
3. **Clarify** with a question to find what's really behind it.
4. **Respond** with information that addresses that concern.
5. **Confirm**: "Does that help with what you were worried about?"

## Common objections

**"It's too expensive."**
Clarify first: "What are you comparing it to?" or "What range were you hoping to stay in?" Then show the value (construction, materials, what's included), or show options in the same collection, such as fewer pieces now and more later.

**"I need to think about it."**
Ask what part they'd like to think over: "Of course. Is it the size, the finish or the price you're weighing?" Often there's one specific question you can answer now.

**"I need to measure first."**
Help them: write down the exact dimensions of each piece and what to measure at home (the space, the doorways, the stairs).

**"I want my spouse to see it."**
Great sign. Offer photos and the dimensions, and invite them both back. Write down the pieces they liked.

**"I'll check online."**
Respect it. Explain what they get here: seeing and feeling the quality in person, delivery and service. Make sure they have the exact collection name and pieces.

**"I'm worried it won't match."**
Show the full collection, compare finishes in the store's light, and explain how collections are designed to match.

## Isolate the objection

Before you answer, find out whether it's the only concern: "Other than the price, is there anything else holding you back?" If there's more, you'll hear it now instead of after you've answered the first one.

## Feel, felt, found

A respectful way to relate to a concern: "I understand how you **feel**. Other customers have **felt** the same way. What they **found** was…" Use it only when the "found" part is true. A made-up story destroys trust.

## More objections you'll hear

**"The delivery date is too far out."**
Confirm the real date first, then look for honest alternatives, such as the same collection in a finish that's available sooner, if that's true. Never promise a date you haven't confirmed.

**"I saw it cheaper somewhere else."**
Ask where and for exactly what. Compare like for like: the same collection, size and pieces, and what's included (delivery, setup, service). Follow your store's pricing policy. Don't guess or match a price on your own.

**"I don't like the color."**
Ask what they'd prefer, then show the other finishes in the collection or a similar collection in the finish they want.

**"My room is too small for this."**
Get the dimensions out. Suggest smaller-footprint pieces: a chest instead of a wide dresser, a low-footboard bed, or open-base nightstands.

**"Is this really good quality?"**
Show, don't tell. Open drawers, point out joints and glides, and describe the materials accurately.

**"I'm just starting to shop."**
Help them learn: sizes, styles and what to measure. Give them your name and the exact collection details so they can compare fairly.

**"I'll wait for a sale."**
Be honest about what you know. If there's a real promotion running now, share it accurately. Never invent a deadline.

## Price conversations

- Start with the essential pieces now and add the rest later.
- Show a similar look at a lower price point.
- If your store offers financing, explain the options **accurately, using terms from the official materials**. Never guess a rate or promise approval.

## When to let it go

Some objections are final: "We're moving to a smaller place next year." Help anyway, give them the information, and leave the door open. Customers remember who helped them without pushing.

## Example conversation

**Customer:** I like it, but it's more than I wanted to spend.

**You:** That makes sense. What range were you hoping to stay in?

**Customer:** Around $500 less.

**You:** Other than the price, is there anything else about the set you're unsure of?

**Customer:** No, we love it.

**You:** Then here are two options. We could start with the bed, dresser and one nightstand now, and add the chest later. Or I can show you a similar collection in the same finish that comes in closer to your range. Which would you like to look at?

The customer's real concern was price, and nothing else. Isolating it kept the conversation focused, and both options respect their budget.

## Never

- Argue, pressure or rush the customer
- Promise prices, delivery dates or features you haven't confirmed
- Criticize another store or brand

> Tip: "That's a great question" followed by a real answer beats a clever comeback every time.
`,
      check: {
        questions: [
          {
            q: "What's the first step when a customer raises an objection?",
            a: [
              "Listen all the way through and acknowledge the concern",
              "Lower the price right away",
              "Explain why they're wrong",
              "Change the subject",
            ],
            why: "Listening and acknowledging shows respect and helps you find the real issue.",
          },
          {
            q: "A customer says, \"I need to think about it.\" What's a good response?",
            a: [
              "\"Of course. Is it the size, the finish or the price you're weighing?\"",
              "\"This deal ends today, so you have to decide now.\"",
              "\"Okay, bye.\"",
              "\"Everyone buys this one, so you should too.\"",
            ],
            why: "A gentle clarifying question often uncovers one specific concern you can answer right away.",
          },
          {
            q: "When a customer says \"It's too expensive,\" what should you do first?",
            a: [
              "Clarify what they're comparing it to or what range they hoped for",
              "Offer a discount immediately",
              "Show the most expensive set",
              "Tell them quality costs money and stop there",
            ],
            why: "Clarifying shows you whether to explain value, adjust the pieces or show a different option.",
          },
          {
            q: "A customer worries the dresser won't fit. What's the most helpful response?",
            a: [
              "Give them the exact dimensions and walk through what to measure at home",
              "Tell them it will definitely fit",
              "Suggest they buy it and return it if it doesn't fit",
              "Recommend a bigger dresser",
            ],
            why: "Real dimensions and a measuring plan solve the actual concern without guessing.",
          },
          {
            q: "A customer wants their spouse to see the bedroom set first. What should you do?",
            a: [
              "Offer photos and dimensions, note what they liked, and invite them both back",
              "Pressure them to decide alone",
              "Tell them the set will sell out today",
              "Ignore them until they come back",
            ],
            why: "Making it easy to share and return keeps the sale alive and respects the decision-makers.",
          },
          {
            q: "Which of these should you never do when handling objections?",
            a: [
              "Promise a delivery date you haven't confirmed",
              "Ask a clarifying question",
              "Acknowledge the customer's concern",
              "Offer the exact dimensions",
            ],
            why: "Unconfirmed promises damage trust and cause problems for the customer and the store.",
          },
          {
            q: "What does it mean to isolate an objection?",
            a: [
              "Asking whether anything else is holding them back besides the concern they raised",
              "Ignoring the objection until they forget it",
              "Arguing until they agree with you",
              "Sending the customer to another salesperson",
            ],
            why: "Isolating tells you whether you've found the only concern or whether there's more to address.",
          },
          {
            q: "When is \"feel, felt, found\" appropriate?",
            a: [
              "Only when what other customers found is true",
              "Always, even if you make up the story",
              "Never. It's a pressure tactic",
              "Only for price objections",
            ],
            why: "It works because it's honest. A made-up \"found\" destroys trust.",
          },
          {
            q: "A customer says, \"I saw this cheaper online.\" What should you do first?",
            a: [
              "Ask where, and compare the same collection, size, pieces and what's included",
              "Say online prices are always fake",
              "Match the price without checking",
              "End the conversation",
            ],
            why: "Most price differences come from different pieces or services. Compare like for like, then follow store policy.",
          },
          {
            q: "A customer says the delivery date is too far out. What's an honest response?",
            a: [
              "Confirm the date, then check real alternatives like a finish that's available sooner",
              "Promise an earlier date to keep the sale",
              "Tell them delivery dates don't matter",
              "Tell them to call the warehouse themselves",
            ],
            why: "Real options solve the problem. A promise you can't keep creates a bigger one.",
          },
          {
            q: "A customer doubts the quality of a dresser. What's the most convincing response?",
            a: [
              "Show it: open drawers and point out joints, glides and materials accurately",
              "Tell them, \"Trust me, it's great\"",
              "Change the subject to price",
              "Hand them a brochure",
            ],
            why: "Customers believe what they can see and feel.",
          },
          {
            q: "A customer says, \"I'll wait for a sale.\" What should you avoid?",
            a: [
              "Inventing a deadline or promotion",
              "Sharing a real promotion that's running now",
              "Giving them your name",
              "Writing down the collection details for them",
            ],
            why: "Invented urgency is dishonest. Accurate information about real promotions is fine.",
          },
          {
            q: "How can you help a customer who says their room is too small for the set?",
            a: [
              "Use the dimensions to suggest smaller-footprint pieces, like a chest or a low-footboard bed",
              "Tell them to move to a bigger home",
              "Insist that every set fits every room",
              "Show them the largest set",
            ],
            why: "Measurements turn the concern into a plan that works for their room.",
          },
          {
            q: "If your store offers financing, how should you explain it?",
            a: [
              "Accurately, using terms from the official materials",
              "Guess the interest rate",
              "Promise they'll be approved",
              "Never mention it",
            ],
            why: "Financing terms have to be exact. Use the store's official information and never promise approval.",
          },
          {
            q: "A customer says, \"I'm just starting to shop.\" What's a helpful response?",
            a: [
              "Help them learn sizes, styles and what to measure, and give them your name and the details",
              "Walk away",
              "Pressure them to buy today",
              "Tell them to come back when they're ready",
            ],
            why: "Helping early shoppers builds trust, and they often come back to the person who helped them.",
          },
        ],
      },
    },

    {
      key: "bedroom.protection",
      title: "Presenting the protection plan for bedroom furniture",
      summary: "What the Furniture Source FL protection plan covers on bedroom pieces and how to present it.",
      minutes: 6,
      topics: ["Bedroom protection plan presentation"],
      awaiting:
        "Needs the Furniture Source FL protection plan details: what it covers and excludes on bedroom furniture, length of coverage, pricing, and how customers file a claim.",
    },

    {
      key: "bedroom.closing",
      title: "Closing the bedroom sale",
      summary: "Recognizing buying signals, closing techniques that respect the customer, and what to confirm after a yes.",
      minutes: 5,
      topics: ["Bedroom furniture closing techniques"],
      body: `
Closing isn't a trick at the end. It's the natural next step when you've found what the customer needs. Watch for signals, check in, then ask.

## Buying signals

- Asking about **delivery dates**, **financing** or **availability**
- Asking for **exact measurements** or about **other finishes**
- Touching and opening pieces again, or sitting on the bed
- Bringing a spouse or family member back to see it
- Talking as if they own it: "The dresser would go by the window."

## Trial close

A trial close **checks how the customer feels before you ask for the sale**: "How does this set feel for your room so far?" If they hesitate, you have an objection to work through. If they're positive, move toward the close.

## Closing techniques

- **Summary close:** recap their needs and how the pieces meet them. "You wanted a queen bed, lots of drawer space and a lighter finish before the 20th. This collection does all of that, and it can be delivered next week."
- **Choice close:** give two good options. "Would Tuesday or Thursday delivery work better?"
- **Direct ask:** simple and honest. "Would you like to go ahead with the bed, dresser and two nightstands?"

## After the yes

Confirm everything before you write it up:

- Every **piece**, **size** and **finish**
- **Delivery date**, address and anything about the **delivery path** (stairs, gates, doorways)
- What happens with their **old furniture**, if anything

## When the answer is no

Respect it. Give them the details (collection, pieces, dimensions, your name), and follow up later. A good experience brings customers back.

## More buying signals

- Asking about **warranty, assembly** or what happens with their **old furniture**
- **Measuring** with their phone, or **taking photos** to send to someone
- Going quiet while comparing **two final options**

## Narrow the choices

A customer torn between four sets often buys none. Help them narrow to **two**, then compare those two against what they told you: "You said storage was the priority. This one has two more drawers."

## Assumptive language, used respectfully

When the signals are clear, you can move forward naturally: "Let's look at delivery dates for your set." If they hesitate, step back to a trial close and find out why. Never use assumptive language to rush someone who hasn't decided.

## Honest urgency only

Share real deadlines: an advertised promotion's end date, or limited stock you've **actually checked**. Never invent urgency like "this price is only good today" or "this is the last one" without confirming it.

## Complete the room, then write it up

- Before you write the order, check the room plan: "You have the bed and the dresser. Would you like the nightstands now, or later?" Offer naturally and accept a no.
- **Make sure the bed has everything it needs to hold the mattress:** rails, slats or a foundation. If they're buying a platform bed, a box spring isn't needed. Check what the mattress maker requires.

## Writing the order correctly

- Read back every item, size and finish.
- Confirm the delivery address, a contact phone number and access details: **gate codes, stairs, elevators** and tight turns.
- Explain what happens next and when they'll hear from the store.

## Example conversation

**You:** How does this set feel for your room so far?

**Customer:** Really good. Can the dresser and nightstands come with the bed?

**You:** Yes, all four pieces are available and can be delivered together. You wanted a queen bed, a lighter finish and lots of drawer space before the 15th, and this collection does all three. Would you like to go ahead with the bed, dresser and two nightstands?

**Customer:** Yes, let's do it.

**You:** Great. Would Tuesday the 12th or Thursday the 14th work better for delivery?

**Customer:** Thursday.

**You:** Thursday it is. Let me read everything back to you: the queen panel bed with rails and slats, the six-drawer dresser with mirror, and two nightstands, all in the light oak finish, delivered Thursday the 14th. Is there anything about getting into the home we should know, like stairs or a gate code?

A trial close, a summary close, a direct ask, a choice close for delivery, then a full read-back. None of it rushed.

## Follow up

- **Thank them**, sincerely, before they leave.
- After delivery, check in that everything arrived right and they're happy.
- When they're happy, it's natural to ask whether they know anyone else furnishing a home.
`,
      check: {
        questions: [
          {
            q: "Which is a buying signal?",
            a: [
              "The customer asks when the set could be delivered",
              "The customer checks their watch and walks toward the door",
              "The customer says they're just browsing",
              "The customer asks where the restroom is",
            ],
            why: "Questions about delivery mean the customer is picturing the purchase.",
          },
          {
            q: "What is a trial close for?",
            a: [
              "Checking how the customer feels before you ask for the sale",
              "Ending the conversation",
              "Offering a discount",
              "Writing up the order",
            ],
            why: "A trial close surfaces hesitation early so you can address it.",
          },
          {
            q: "Which is a summary close?",
            a: [
              "Recapping the customer's needs and how the pieces meet each one",
              "\"Buy now or the price goes up.\"",
              "\"Would you like to see another store?\"",
              "Asking the customer to come back tomorrow",
            ],
            why: "A summary close ties everything you learned back to the solution you're recommending.",
          },
          {
            q: "Which is an example of a choice close?",
            a: [
              "\"Would Tuesday or Thursday delivery work better?\"",
              "\"Do you want it or not?\"",
              "\"This is the last one we'll ever have.\"",
              "\"Let me know if you need anything.\"",
            ],
            why: "A choice close offers two good options that both move the sale forward.",
          },
          {
            q: "After the customer says yes, what should you confirm?",
            a: [
              "Every piece, size and finish, plus the delivery date, address and delivery path",
              "Only the total price",
              "Nothing. Write it up as fast as possible",
              "Their favorite color",
            ],
            why: "Confirming details prevents wrong orders and delivery problems.",
          },
          {
            q: "A customer decides not to buy today. What should you do?",
            a: [
              "Respect it, give them the details and your name, and follow up later",
              "Keep pushing until they agree",
              "Tell them the price will go up tomorrow",
              "Walk away without saying anything",
            ],
            why: "A respectful experience and clear information are what bring customers back.",
          },
          {
            q: "A customer is torn among four bedroom sets. What helps most?",
            a: [
              "Help them narrow to two, then compare those against what they told you",
              "Show them four more sets",
              "Leave them alone to decide",
              "Pick one for them without asking",
            ],
            why: "Too many options stall a decision. Two options compared against their needs makes it clear.",
          },
          {
            q: "When is assumptive language like \"Let's look at delivery dates\" appropriate?",
            a: [
              "When buying signals are clear, stepping back if they hesitate",
              "As your opening line",
              "Always, whatever the customer says",
              "Never",
            ],
            why: "Used after clear signals it's natural. Used too early it feels like pressure.",
          },
          {
            q: "Which kind of urgency is acceptable to share with a customer?",
            a: [
              "A real, verified deadline, like an advertised promotion's end date",
              "An invented \"today only\" price",
              "Saying it's the last one without checking",
              "Telling them prices go up tomorrow",
            ],
            why: "Only share urgency you've confirmed. Invented urgency is dishonest and damages trust.",
          },
          {
            q: "Before writing up a bed, what should you double-check is included?",
            a: [
              "Rails, slats or a foundation: everything it needs to hold the mattress",
              "Only the headboard",
              "A lamp for each nightstand",
              "A rug for under the bed",
            ],
            why: "A bed missing its rails or support can't be used on delivery day.",
          },
          {
            q: "Which access details should you confirm for delivery?",
            a: [
              "Gate codes, stairs, elevators and a contact phone number",
              "Their favorite color",
              "How firm they like their mattress",
              "None. The delivery team will figure it out",
            ],
            why: "Access details prevent failed deliveries and return trips.",
          },
          {
            q: "A customer buying a platform bed plans to use their old box spring too. What should you mention?",
            a: [
              "A platform bed doesn't need a box spring. Check what the mattress maker requires",
              "Platform beds always need two box springs",
              "A box spring is required on every platform bed",
              "Nothing. It doesn't matter",
            ],
            why: "Platform beds support the mattress on their own. A box spring adds height they may not want.",
          },
          {
            q: "Which of these is a buying signal?",
            a: [
              "The customer measures with their phone and takes photos to send to someone",
              "The customer says they need to leave",
              "The customer asks how to get to another store",
              "The customer stops talking and walks away",
            ],
            why: "Measuring and sharing photos means they're picturing the furniture at home.",
          },
          {
            q: "What's a good follow-up after a bedroom set is delivered?",
            a: [
              "Check that everything arrived right and that they're happy",
              "Ask them to buy more right away",
              "No follow-up is needed",
              "Ask for a review before it's delivered",
            ],
            why: "Checking in after delivery catches problems early and builds a long-term customer.",
          },
          {
            q: "At the close, the customer hasn't picked nightstands. How should you bring them up?",
            a: [
              "Offer them naturally and accept it if they say no",
              "Add them to the order without asking",
              "Insist they need them",
              "Don't mention them",
            ],
            why: "Offering helps them finish the room. Respecting a no keeps their trust.",
          },
        ],
      },
    },
  ],

  assessments: [
    {
      key: "bedroom.identification",
      kind: "identification",
      title: "Furniture identification quiz",
      description: "Identify bedroom pieces, bed styles and sizes from descriptions.",
      pass: 85,
      count: 10,
      questions: [
        {
          q: "A tall, narrow piece with five drawers stacked on top of each other is a:",
          a: ["Chest", "Dresser", "Nightstand", "Armoire"],
          why: "Stacked drawers in a tall, narrow case make a chest.",
        },
        {
          q: "A wide, waist-high piece with two rows of side-by-side drawers and a mirror attached at the back is a:",
          a: ["Dresser with mirror", "Chest", "Armoire", "Media chest"],
          why: "Wide and low with side-by-side drawers is a dresser. The attached mirror is its dresser mirror.",
        },
        {
          q: "A bed whose headboard and footboard curve and scroll outward is a:",
          a: ["Sleigh bed", "Panel bed", "Platform bed", "Upholstered bed"],
          why: "The outward scroll is the sleigh bed's defining feature.",
        },
        {
          q: "A low bed with closely spaced built-in slats and no box spring needed is a:",
          a: ["Platform bed", "Sleigh bed", "Panel bed with side rails only", "Daybed"],
          why: "Built-in mattress support makes it a platform bed.",
        },
        {
          q: "A headboard covered in fabric, with buttons pulling the fabric into a diamond pattern, is a:",
          a: ["Button-tufted upholstered headboard", "Channel-tufted headboard", "Panel headboard", "Sleigh headboard"],
          why: "Buttons pulling fabric into a pattern is button tufting.",
        },
        {
          q: "A tall, freestanding cabinet with two doors that opens to a hanging rod and shelves is an:",
          a: ["Armoire", "Chest", "Dresser", "Nightstand"],
          why: "Doors and hanging space mean it's an armoire.",
        },
        {
          q: "A headboard made of framed rectangular panels belongs to which bed style?",
          a: ["Panel bed", "Sleigh bed", "Platform bed", "Canopy bed"],
          why: "Framed panels define the panel bed.",
        },
        {
          q: "A mattress measures 72\" × 84\". What size is it?",
          a: ["California king", "King", "Queen", "Full"],
          why: "72\" × 84\" is a California king: narrower and longer than a king.",
        },
        {
          q: "A mattress measures 60\" × 80\". What size is it?",
          a: ["Queen", "Full", "King", "Twin XL"],
          why: "60\" × 80\" is a queen.",
        },
        {
          q: "A mattress measures 38\" × 80\". What size is it?",
          a: ["Twin XL", "Twin", "Full", "Queen"],
          why: "A twin XL is 5 inches longer than a regular twin (38\" × 75\").",
        },
        {
          q: "A small, tall cabinet with compartments, hooks and a mirror inside for storing jewelry is a:",
          a: ["Jewelry armoire", "Nightstand", "Media chest", "Dresser"],
          why: "That's a jewelry armoire: compact, tall and built for jewelry.",
        },
        {
          q: "A chest of drawers with an open space at the top for a TV is a:",
          a: ["Media chest", "Armoire", "Dresser", "Nightstand"],
          why: "A media chest combines drawers with space for a TV or devices.",
        },
        {
          q: "A twin-size frame with a back and arms like a sofa, and a second mattress that rolls out underneath, is a:",
          a: ["Daybed with a trundle", "Captain's bed", "Bunk bed", "Platform bed"],
          why: "The sofa-like frame makes it a daybed. The roll-out mattress is the trundle.",
        },
        {
          q: "A bed with a tall post at each corner and a frame joining the posts across the top is a:",
          a: ["Canopy bed", "Sleigh bed", "Panel bed", "Daybed"],
          why: "The frame across the top of the posts makes it a canopy bed.",
        },
        {
          q: "A very tall, narrow chest with seven small drawers is a:",
          a: ["Lingerie chest", "Triple dresser", "Media chest", "Armoire"],
          why: "Many small drawers in a tall, narrow case make a lingerie chest.",
        },
        {
          q: "A low, wide piece with three columns of drawers, nine in all, is a:",
          a: ["Triple dresser", "Chest", "Nightstand", "Lingerie chest"],
          why: "Three columns of side-by-side drawers make a triple dresser.",
        },
        {
          q: "A padded headboard with smooth vertical stripes of stitched fabric is:",
          a: ["Channel-tufted", "Button-tufted", "Raised-panel", "Sleigh-style"],
          why: "Vertical channels are channel tufting. Buttons in a pattern are button tufting.",
        },
        {
          q: "A mattress measures 54\" × 75\". What size is it?",
          a: ["Full", "Twin XL", "Queen", "Twin"],
          why: "54\" × 75\" is a full, sometimes called a double.",
        },
      ],
    },

    {
      key: "bedroom.materials-exam",
      kind: "materials",
      title: "Materials and construction exam",
      description: "Wood types, engineered materials, joinery, hardware, fabric care and climate care.",
      pass: 85,
      count: 10,
      questions: [
        {
          q: "A tag says \"wood solids and veneers.\" How should you describe the piece?",
          a: [
            "Parts like the frame are solid wood, and the flat surfaces are real wood veneer",
            "It's 100% solid wood",
            "It contains no real wood",
            "It's made of metal with a wood-look print",
          ],
          why: "Describe it accurately: solid wood parts plus veneered surfaces. Both are real wood.",
        },
        {
          q: "Which material is most sensitive to water damage?",
          a: ["Particleboard", "Solid oak", "Solid maple", "Steel hardware"],
          why: "Particleboard and MDF can swell when they get wet.",
        },
        {
          q: "Why is MDF often used for painted furniture?",
          a: [
            "It has a smooth, stable surface that takes paint evenly",
            "It's the heaviest wood available",
            "It's waterproof",
            "It has a strong grain pattern",
          ],
          why: "MDF has no grain to show through and stays flat, so painted finishes look smooth.",
        },
        {
          q: "Which wood is a softwood that dents more easily?",
          a: ["Pine", "Oak", "Maple", "Walnut"],
          why: "Pine is a softwood. Oak, maple and walnut are hardwoods.",
        },
        {
          q: "Interlocking \"fingers\" at the corners of a drawer box are called:",
          a: ["Dovetail joints", "Corner blocks", "Dust panels", "Glides"],
          why: "Dovetail joints interlock at the drawer corners for strength.",
        },
        {
          q: "What's the purpose of dust panels between drawers?",
          a: [
            "They keep dust out of the drawers below and add rigidity",
            "They make the drawers lock",
            "They're only decorative",
            "They hold the mirror in place",
          ],
          why: "Dust panels separate drawers, keeping contents cleaner and stiffening the case.",
        },
        {
          q: "Plywood is made by:",
          a: [
            "Gluing thin layers of wood together in alternating directions",
            "Pressing sawdust into a sheet",
            "Printing a wood image on plastic",
            "Cutting a single solid board",
          ],
          why: "Alternating layers make plywood strong and stable.",
        },
        {
          q: "Which cleaning code means you can use either water-based or solvent cleaners?",
          a: ["W/S", "W", "S", "X"],
          why: "W/S (sometimes written SW) allows either type of cleaner.",
        },
        {
          q: "Which cleaning code means vacuum only?",
          a: ["X", "W", "S", "W/S"],
          why: "X means vacuum or brush only. Anything more needs a professional.",
        },
        {
          q: "Why might a solid wood dresser crack or warp in a Florida home?",
          a: [
            "Solid wood expands and contracts with humidity and temperature changes",
            "Solid wood never reacts to the climate",
            "Because it's veneered",
            "Because the drawers are dovetailed",
          ],
          why: "Wood moves with moisture. Big swings, like sitting near an AC vent or in direct sun, can crack or warp it.",
        },
        {
          q: "What does a ball-bearing drawer glide give the customer?",
          a: ["Smooth, easy drawer movement", "A locking drawer", "A cedar scent", "A deeper drawer"],
          why: "Ball bearings make drawers roll smoothly, even when full.",
        },
        {
          q: "A customer asks, \"Is veneer fake wood?\" What's the accurate answer?",
          a: [
            "No. Veneer is a thin layer of real wood over a stable core",
            "Yes. It's plastic made to look like wood",
            "Yes. It's paper",
            "No. It's solid wood all the way through",
          ],
          why: "Veneer is real wood. It's thin and bonded to a core like MDF or plywood.",
        },
        {
          q: "What is an English dovetail?",
          a: [
            "Interlocking joints at the corners of a drawer box",
            "A sliding joint where the drawer front meets the sides",
            "A type of metal drawer glide",
            "A bracket that holds a dresser mirror",
          ],
          why: "English dovetails interlock at the drawer corners. A French dovetail is a sliding joint at the drawer front.",
        },
        {
          q: "Why is a thick drawer bottom set into grooves a sign of quality?",
          a: [
            "It holds more weight without sagging or popping out",
            "It makes the drawer lighter",
            "It's only there for decoration",
            "It changes the color of the finish",
          ],
          why: "A bottom captured in grooves stays put under heavy loads. A thin bottom stapled on can sag or come loose.",
        },
        {
          q: "Which upholstery cleaning code means water-based cleaners only?",
          a: ["W", "S", "X", "W/S"],
          why: "W means water-based cleaners. S means solvent only, and X means vacuum only.",
        },
        {
          q: "Why is tempered glass used on furniture?",
          a: [
            "It's stronger, and if it breaks it shatters into small pieces rather than large sharp shards",
            "It can never break",
            "It's lighter than plastic",
            "It changes color in sunlight",
          ],
          why: "Tempered glass is heat-treated for strength and safety.",
        },
        {
          q: "What's a common target for steady indoor humidity to protect wood furniture?",
          a: ["Around 40 to 50 percent", "Around 90 percent", "Around 5 percent", "Humidity doesn't affect wood"],
          why: "Steady, moderate humidity keeps wood from swelling or drying out and cracking.",
        },
      ],
    },

    {
      key: "bedroom.brand-exam",
      kind: "brand",
      title: "Brand knowledge exam",
      description: "Ashley bedroom furniture: its lines, item numbers, product tags, features and warranty.",
      pass: 85,
      count: 10,
      questions: [
        {
          q: "An Ashley king bed and California king bed in the same series usually differ in which part?",
          a: ["The rails", "The headboard", "The dresser", "The mirror"],
          why: "King and California king usually share the headboard, and often the footboard. The rails differ: -97 for king and -94 for California king.",
        },
        {
          q: "In most Ashley series, what is -46?",
          a: ["A chest, often with five drawers", "A mirror", "A queen footboard", "A nightstand"],
          why: "-46 is the chest.",
        },
        {
          q: "In most Ashley series, what is -57?",
          a: ["The queen headboard", "The king rails", "The dresser", "The two-drawer nightstand"],
          why: "-57 is the queen headboard. It pairs with the -54 footboard and -96 rails.",
        },
        {
          q: "In most Ashley series, what is -97?",
          a: ["King rails", "Queen rails", "A mirror", "A chest"],
          why: "-97 is the king rails. Queen rails are -96 and California king rails are -94.",
        },
        {
          q: "An Ashley bed's tag says \"Includes headboard, footboard and rails\" and says nothing about slats. What should you check?",
          a: [
            "Whether it needs a foundation, since no slats are included",
            "Nothing. Every bed includes slats",
            "Whether it includes a mattress",
            "Whether the mirror is included",
          ],
          why: "When slats aren't listed, check the support line. The bed may need a foundation or box spring.",
        },
        {
          q: "An Ashley tag lists mango, acacia or birch veneer. What does that tell you?",
          a: [
            "The surface is real wood veneer of that species",
            "The grain is printed on laminate",
            "The piece is solid wood throughout",
            "The piece is made of metal",
          ],
          why: "Named veneers are real wood. Printed grain is described as \"replicated\" on decorative laminate.",
        },
        {
          q: "What does \"rubberwood solids\" on an Ashley tag mean?",
          a: [
            "Solid rubberwood, a hardwood",
            "Rubber-coated MDF",
            "A plastic made to look like wood",
            "Recycled tires",
          ],
          why: "Rubberwood is a hardwood from rubber trees, and \"solids\" means solid wood parts.",
        },
        {
          q: "How long is the warranty on an Ashley Sleep mattress?",
          a: ["10 years", "1 year", "90 days", "A lifetime"],
          why: "Ashley Sleep mattresses and foundations carry a 10-year warranty.",
        },
        {
          q: "Which of these is NOT covered by Ashley's furniture warranty?",
          a: [
            "Sun fading and humidity damage",
            "A drawer that's defective within the first year",
            "A finish defect within the first year",
            "A defect in a bed within the first year",
          ],
          why: "Sun fading and humidity are excluded, which is why Florida care advice matters.",
        },
        {
          q: "Which purchases does Ashley's warranty exclude?",
          a: [
            "Floor samples, \"as is\" and second-hand purchases",
            "Anything bought on a weekend",
            "Any piece with drawers",
            "Purchases made with cash",
          ],
          why: "Ashley's warranty excludes floor-sample, \"as is\" and second-hand purchases, among others. Check your store's own policy for floor models.",
        },
        {
          q: "Who does Ashley's limited warranty cover?",
          a: [
            "The original retail purchaser, and it can't be transferred",
            "Anyone who owns the furniture later",
            "Only the delivery company",
            "Only commercial buyers",
          ],
          why: "The warranty is for the original retail purchaser and normal household use.",
        },
        {
          q: "When a valid warranty claim is approved, what does Ashley do?",
          a: [
            "Repairs or replaces the product at its option",
            "Always gives a cash refund",
            "Sends a gift card",
            "Nothing until the second year",
          ],
          why: "Ashley repairs or replaces. Refunds aren't part of the warranty.",
        },
        {
          q: "A customer shows you an item marked \"Ashley Exclusive\" on ashleyfurniture.com. What should you do?",
          a: [
            "Explain it's sold through Ashley's own stores and site, and check whether we can get it before promising",
            "Promise you can order it today",
            "Tell them it doesn't exist",
            "Quote the website's price as ours",
          ],
          why: "\"Ashley Exclusive\" items may not be available to us. Check first, then offer similar pieces if needed.",
        },
        {
          q: "A customer asks whether a dresser here is the same as one at the Ashley store. What's the best check?",
          a: [
            "Compare the series and item numbers",
            "Compare the color in photos",
            "Ask another customer",
            "Assume they're the same",
          ],
          why: "The same item number means the same product. A similar look can be a different piece.",
        },
        {
          q: "Which feature can you find on some Ashley nightstands?",
          a: [
            "Built-in power with USB-A and USB-C charging",
            "A built-in refrigerator",
            "A fold-out bed",
            "Self-assembling drawers",
          ],
          why: "Some Ashley nightstands include a 110V power supply with USB charging. Confirm on the specific piece.",
        },
        {
          q: "An Ashley chest's tag says it includes a tip-over restraint device. What should you tell the customer?",
          a: [
            "Install it and anchor the chest to the wall",
            "It's optional if the chest feels steady",
            "It's only for commercial use",
            "Throw it away. It's packing material",
          ],
          why: "The device only helps once it's installed. Anchoring is always recommended.",
        },
        {
          q: "A customer asks, \"Is Ashley good quality?\" What's the best answer?",
          a: [
            "It varies by collection, so show them this piece's materials line, drawers and joints",
            "\"Everything Ashley makes is solid wood\"",
            "\"Ashley is low quality\"",
            "\"Quality doesn't matter at this price\"",
          ],
          why: "Ashley ranges from laminate to hardwood solids with real veneers. Show the specific piece accurately.",
        },
        {
          q: "What is Benchcraft?",
          a: [
            "An Ashley line best known for upholstery, with some casual bedroom collections",
            "A mattress brand that competes with Ashley",
            "Ashley's warranty program",
            "A type of drawer glide",
          ],
          why: "Benchcraft is one of Ashley's own lines.",
        },
      ],
    },

    {
      key: "bedroom.scenarios",
      kind: "scenario",
      title: "Customer scenario exam",
      description: "Choose the best response in real bedroom sales situations.",
      pass: 85,
      count: 10,
      questions: [
        {
          q: "A couple says they're \"just looking\" at bedroom sets. What's the best next step?",
          a: [
            "Welcome them, give them space, and ask an open-ended question about the room they're furnishing",
            "Follow them closely and list every sale",
            "Ignore them until they ask for help",
            "Ask for their budget right away",
          ],
          why: "Respect their space, but open a real conversation with an open-ended question about their needs.",
        },
        {
          q: "A customer wants a king bed but their room is 10' × 11' with the door near the foot of the bed. What should you do?",
          a: [
            "Check the measurements together. A queen or a low-footboard style may fit the walkway better",
            "Sell the largest king sleigh bed",
            "Tell them room size doesn't matter",
            "Refuse to sell them a bed",
          ],
          why: "Working through the measurements solves their real problem and prevents a return.",
        },
        {
          q: "A customer asks, \"Is this dresser solid wood?\" The tag says it's veneer over engineered wood. What do you say?",
          a: [
            "Explain honestly that it has a real wood veneer over an engineered core, and what that means for them",
            "Say yes, it's solid wood",
            "Change the subject",
            "Say veneer is plastic",
          ],
          why: "Accurate answers build trust. Veneer over engineered wood is a legitimate construction, so explain it.",
        },
        {
          q: "A customer with three young kids is choosing a tall chest. What safety point should you raise?",
          a: [
            "Recommend anchoring it to the wall with the anti-tip hardware",
            "Suggest storing heavy items in the top drawers",
            "Say tip-overs only happen with cheap furniture",
            "Nothing. Safety isn't the salesperson's job",
          ],
          why: "Anchoring tall pieces prevents tip-overs, a serious danger for young children.",
        },
        {
          q: "A customer loves a bedroom set but says, \"I need to talk to my wife.\" What's best?",
          a: [
            "Give them photos, the collection name, the pieces and dimensions, and invite them both back",
            "Tell them the price only lasts today",
            "Ask them to sign now and cancel later if she says no",
            "Let them leave without any information",
          ],
          why: "Making the conversation easy to share keeps the sale alive and respects the decision.",
        },
        {
          q: "A customer asks when the set can be delivered and whether it comes in a lighter finish. What does that tell you?",
          a: [
            "They're showing buying signals, so it's a good time for a trial close",
            "They're about to leave",
            "They aren't interested",
            "They want a different store",
          ],
          why: "Questions about delivery and options mean they're picturing the purchase.",
        },
        {
          q: "A customer wants an upholstered bed but has cats that scratch furniture. What's the best guidance?",
          a: [
            "Show tightly woven performance fabrics or faux leather, and explain the cleaning code",
            "Recommend a loose-weave fabric",
            "Tell them cats don't affect upholstery",
            "Refuse to sell upholstered beds to pet owners",
          ],
          why: "Tight weaves and performance materials stand up better to pets, and the cleaning code sets expectations.",
        },
        {
          q: "A customer asks if a \"5-piece set\" includes two nightstands. You aren't sure. What do you do?",
          a: [
            "Check exactly which pieces are included before answering",
            "Say yes to keep the sale moving",
            "Say all sets include two nightstands",
            "Tell them to read the website",
          ],
          why: "What counts as a piece varies, so confirm before you answer.",
        },
        {
          q: "A customer is comparing your price with a similar-looking set online. What's the best approach?",
          a: [
            "Ask what they're comparing, then show construction, materials, what's included, delivery and service",
            "Criticize the other store",
            "Say online furniture is always fake",
            "Ignore the comparison",
          ],
          why: "Understand the comparison first, then explain the real differences honestly.",
        },
        {
          q: "After the customer says yes to a bedroom set, which step comes first?",
          a: [
            "Confirm every piece, size, finish and the delivery details",
            "Ask them to leave a review",
            "Start showing living room furniture",
            "Give them a rough estimate of the delivery date without checking",
          ],
          why: "Confirming details before writing the order prevents mistakes and disappointed customers.",
        },
        {
          q: "A customer's new 14-inch mattress sits on a 9-inch foundation, and their new bed feels too tall. What's the best suggestion?",
          a: [
            "A low-profile foundation, or a platform bed, if the mattress maker allows it",
            "Stack a second foundation under the mattress",
            "Put taller legs on the bed frame",
            "Take off the headboard",
          ],
          why: "Swapping to a low-profile foundation or a platform bed lowers the sleeping height while keeping the mattress properly supported.",
        },
        {
          q: "A family wants bunk beds for a 5-year-old and an 8-year-old. What should you point out?",
          a: [
            "Safety guidance says children under 6 shouldn't sleep on the top bunk, so the 8-year-old should take the top",
            "Either child can sleep on top",
            "Bunk beds don't need guardrails",
            "The 5-year-old should take the top bunk",
          ],
          why: "Children under 6 shouldn't sleep on the top bunk. Sharing that guidance is part of selling bunk beds responsibly.",
        },
        {
          q: "A customer loves a velvet bed, but their big dog jumps on the furniture. What's best?",
          a: [
            "Explain how velvet wears and shows marks, and also show durable performance fabrics so they can choose",
            "Tell them velvet can't be damaged",
            "Refuse to sell them velvet",
            "Don't bring it up",
          ],
          why: "Give them the facts and good options. The choice is theirs.",
        },
        {
          q: "A customer asks whether a dresser can be delivered this Saturday. You don't know. What do you say?",
          a: [
            "\"Let me check the delivery schedule so I can give you a real date.\"",
            "\"Yes, definitely.\"",
            "\"We never deliver on Saturdays.\"",
            "\"The driver will decide when they get there.\"",
          ],
          why: "Checking before you promise keeps the customer's trust and prevents a broken promise.",
        },
        {
          q: "One partner loves a large sleigh bed, but the other says the room is small. What's best?",
          a: [
            "Measure together, then show a low-footboard sleigh or a panel bed from the same collection",
            "Sell the large sleigh bed anyway",
            "Side with whichever partner is paying",
            "Tell them to settle it at home",
          ],
          why: "Measurements settle the question, and a related option can satisfy both partners.",
        },
        {
          q: "A customer wants just a headboard to use with their existing metal bed frame. What should you do?",
          a: [
            "Confirm the headboard will attach to their frame, or offer a compatible frame",
            "Assume every headboard fits every frame",
            "Tell them headboards can't be sold on their own",
            "Sell them a footboard instead",
          ],
          why: "Headboards need to mount to the frame. Checking compatibility prevents a return.",
        },
      ],
    },

    {
      key: "bedroom.final",
      kind: "final",
      title: "Final bedroom furniture certification exam",
      description: "Questions drawn from every part of the bedroom training. Pass with 90% or higher to be certified.",
      pass: 90,
      count: 25,
      drawsFromCategory: true,
      questions: [],
    },
  ],
};
