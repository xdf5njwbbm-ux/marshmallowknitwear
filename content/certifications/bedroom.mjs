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
      minutes: 6,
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
        ],
      },
    },

    {
      key: "bedroom.panel-sleigh",
      title: "Panel beds and sleigh beds",
      summary: "Two classic bed styles: how to recognize them, who they suit, and what to check before you sell one.",
      minutes: 5,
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
        ],
      },
    },

    {
      key: "bedroom.sizes",
      title: "Bed sizes: twin to California king",
      summary: "Standard mattress dimensions, the king vs. California king difference, and planning the room.",
      minutes: 5,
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
        ],
      },
    },

    {
      key: "bedroom.nightstands",
      title: "Nightstands",
      summary: "Choosing the right height and size, features worth pointing out, and selling them in pairs.",
      minutes: 4,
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
        ],
      },
    },

    {
      key: "bedroom.storage",
      title: "Dressers, chests and mirrors",
      summary: "The difference between a dresser and a chest, drawer quality, dresser mirrors and tip-over safety.",
      minutes: 6,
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
        ],
      },
    },

    {
      key: "bedroom.armoires",
      title: "Armoires",
      summary: "What an armoire is, who needs one, jewelry armoires, and what to measure.",
      minutes: 4,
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
        ],
      },
    },

    {
      key: "bedroom.materials",
      title: "Materials and construction",
      summary: "Solid wood, veneer and engineered wood, joinery, drawer glides, and caring for furniture in Florida's humidity.",
      minutes: 7,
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
- Keep indoor humidity steady
- Use coasters and wipe spills right away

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
        ],
      },
    },

    {
      key: "bedroom.brands",
      title: "Bedroom manufacturers and brands at Furniture Source FL",
      summary: "The bedroom brands and collections the store carries, and what makes each one different.",
      minutes: 6,
      topics: ["Bedroom furniture manufacturers and brands"],
      awaiting:
        "Needs Furniture Source FL's bedroom brands and collections: who makes them, price range, construction highlights and what sets each apart.",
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
        ],
      },
    },

    {
      key: "bedroom.objections",
      title: "Handling bedroom furniture objections",
      summary: "A simple, respectful way to handle concerns, with examples for the objections you'll hear most.",
      minutes: 7,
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
      minutes: 6,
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
      ],
    },

    {
      key: "bedroom.brand-exam",
      kind: "brand",
      title: "Brand knowledge exam",
      description: "The bedroom brands and collections Furniture Source FL carries.",
      pass: 85,
      count: 10,
      awaiting: "Needs the bedroom brands and collections Furniture Source FL carries, to write the exam questions.",
    },

    {
      key: "bedroom.scenarios",
      kind: "scenario",
      title: "Customer scenario exam",
      description: "Choose the best response in real bedroom sales situations.",
      pass: 85,
      count: 8,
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
