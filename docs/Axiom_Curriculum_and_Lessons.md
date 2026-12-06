# Axiom — Curriculum and Lesson Authoring Handoff

**Companion:** `Axiom_Product_Specification.md` (v2.1)  
**Version:** 1.0 — initial curriculum content  
**Audience:** Codex / application implementer, curriculum reviewer  
**Status:** Proposed educational content; review and test before release.

This file is the educational source of truth for Axiom. The product specification remains the source of truth for app behavior, architecture and interface requirements. The learner starts at the absolute basics, trains for 15 minutes by default, and progresses to calculator-free quantitative reasoning. All worlds are designed for Android and iOS, offline. No calculator or paper is required in the default training mode. Diagrams, manipulatives, and on-screen guided intermediate prompts are permitted during teaching; independent assessments should not rely on them unless the skill explicitly calls for interpreting a diagram.

## 1. Ownership and implementation boundaries

- **Curriculum author:** defines the prerequisite graph, concept explanations, worked examples, guided exercises, independent checks, mental strategies, misconception feedback, generation constraints, assessment and review policy.
- **Codex:** converts these specifications into structured versioned content and reusable renderer components, implements generators and validators, builds the app and persistence, and writes automated tests. It must not silently change educational meaning, invent missing lessons, or substitute arbitrary arithmetic for an explicitly constrained question family.
- **Both:** review mathematical correctness, verify that explanations align with generators, and improve sequencing based on learner performance.
- Lesson IDs below are stable proposed skill/lesson identifiers (one skill per initial lesson). Use an explicit alias migration if the product specification's illustrative identifiers differ. IDs are not UI labels. Keep old attempt history after content revisions.
- This handoff is a compact first-pass curriculum, not an assertion that every conceivable mathematics topic is covered. Later releases may split lessons into smaller skills. The earlier 470-lesson estimate is aspirational, not a quota. Only entries with teaching text, worked example, guided prompt, independent check and generator specification count as drafted lessons. All content requires human/automated review before publication.

## 2. Universal lesson standard

Every new skill follows this flow: **prerequisite check → explanation → worked example → guided practice → independent practice → fluency → mastery → spaced review**. An optional placement test can bypass instruction if the user demonstrates competence; a failed placement test should lead to instruction, not repeated blind testing.

### 2.1 Teaching and presentation

1. Explain the concept in plain language; define unfamiliar notation and terms. Introduce one substantive idea at a time. Use concrete representations before abstraction when appropriate.
2. Explain why the method works. Show a fully resolved worked example, revealing each step separately. The examples in this document are canonical; Codex may render arrows or intermediate values as sequential screens without changing the math.
3. Guided practice gives a learner a prompt and an initial hint. Reveal the next step on request, accept correct alternative methods, and offer feedback specific to the error where evidence supports it. Guided answers never count as independent mastery.
4. Independent practice gives unfamiliar problems without assistance or a visible countdown. Feedback follows submission. Offer an explanation and retry after a wrong answer; record first-attempt correctness separately.
5. Fluency introduces appropriate timing only when a learner can already solve the problem accurately. Do not time conceptual understanding or impose arbitrary speed goals on complex reasoning.
6. Include transfer problems, mixing the new skill with relevant earlier skills so that learners choose a technique rather than merely following a cue.
7. Use friendly, matter-of-fact feedback. Do not label learners as unintelligent or claim to infer a mental process from a wrong final answer alone.

### 2.2 Lesson content contract

```ts
interface CurriculumLesson {
  id: string;
  version: number;
  worldId: string;
  title: string;
  prerequisites: string[];
  objective: string;
  explanation: string;
  workedExample: { prompt: string; steps: string[]; answer: string };
  guidedExample: { prompt: string; hint: string; steps: string[]; answer: string };
  independentCheck: { prompt: string; answer: string };
  generator: { id: string; constraints: string; validation: string };
  misconception: { pattern: string; feedback: string }[];
  masteryPolicyId: string;
  reviewPolicyId: string;
}
```

The per-lesson worked and guided examples below use compact prose. Convert them into explicit step arrays and structured prompt/answer data. Do not parse Markdown as executable code. For diagrams, use declarative shapes, labels and quantities. Every lesson inherits the policies below unless explicitly marked as a conceptual, estimation, memory or benchmark task. All generated prompts must provide their own explicit answer format and correct explanation; do not expose the answer before submission.

### 2.3 Mastery policy (proposed defaults)

| Stage | Initial promotion rule |
|---|---|
| Introduced | Complete explanation and worked example |
| Understood | Complete guided exercises, with retry permitted |
| Independent | At least 8/10 unassisted first-attempt successes |
| Fluent | At least 27/30 unassisted first-attempt successes, varied examples |
| Mastered | At least 19/20 recent unassisted first-attempt successes across at least two sessions, plus a suitable speed target where applicable |
| Retained | Pass a later mixed review at the same difficulty |

Use rolling windows per skill and difficulty. Do not promote based on fewer attempts or solely because of XP. For skills where 20 repetitions are educationally unreasonable (conceptual puzzles, Fermi tasks), use a small diverse rubric-based assessment; do not automatically mark an open-ended self-scored response as mastered. No speed threshold for conceptual understanding. For calculation fluency, initialize approximate median correct-response targets at 3–5 seconds for basic facts, 6–12 seconds for basic multidigit work, and 15–30 seconds for more involved tasks; calibrate using actual performance, never require these for first learning, and offer a timing-free accessibility setting. These thresholds are design hypotheses, not validated norms.

### 2.4 Review and daily scheduling

Review after approximately 1, 3, 7, 14, 30 and 90 days of successful retention; schedule a short review sooner after repeated errors. Overdue reviews compete for a capped daily time budget, not an unbounded queue. A 15-minute workout starts with 2 minutes of warm-up, 5 minutes of instruction, 4 minutes of independent practice, 3 minutes of weak-skill/retention practice, and 1 minute of optional speed or memory practice. Allow flexible durations and finishing a lesson later. Prefer due, weak, prerequisite-critical skills. A novice should not be pushed into timed tests before understanding. Store accuracy, median correct-response time, skip rate and hint dependence independently. Pause timing in the background; do not include app transitions or instruction time in calculation speed.

### 2.5 Generator and grading contract

- Generate from bounded templates, not unrestricted random expressions. Each skill's generator ID is initially its lesson ID + `.gen.v1`; use the lesson-specific constraints. Choose inputs that admit the taught mental method. Seed deterministic sessions and store generator version and seed or full prompt.
- Exact integer and rational evaluation; use normalized fractions with nonzero denominator and exact decimal conversion, not floating-point equality. Treat equivalent exact answers as equal unless the prompt requires a particular form. For symbolic answers, restrict grammar and validate by supported exact transformations or explicit canonical alternatives. No `eval` or execution of content.
- Estimation questions specify tolerance or interval before solving. Do not grade a Fermi question against a single exact number when assumptions are unspecified. For multi-step or paired answers, explicitly label the expected fields. For multiple choice, include exactly one correct choice unless clearly marked multi-select.
- Every generator supplies a method-specific explanation and a fallback valid standard method where practical. Hints should be progressive, not immediately reveal the answer. Never ask for exact nonterminating decimals unless a repeating representation is supported.
- Validate zero, negative values, denominator constraints, carries, borrows, rounding ties, sign conventions, overflow and impossible inputs. Randomized distractors must be distinct and plausible. Define the convention for remainder (`0 ≤ r < positive divisor`), nearest rounding ties (nonnegative ties round upward), roots (principal square root), and probability (fair/independent only when stated).
- Test every canonical example and answer as a fixture; independently evaluate generated answers, test boundary cases and run seeded property tests. Check prerequisite graph references and cycles. Mathematical correctness and reasonable mental workload are separate checks; manually sample each difficulty band. A passing arithmetic evaluator does not prove a question is pedagogically appropriate.

### 2.6 Content notation

Each lesson below contains prerequisites, objective (the title is the skill), explanation, worked example, guided practice (including hint/solution), independent check and generator/feedback requirements. `—` means no prerequisite. All generated lessons inherit the universal mastery/review policies. Lessons marked **conceptual**, **estimate**, **memory**, or **benchmark** use the corresponding no-speed/rubric/special scoring rules. Fixed examples are instructional fixtures, not the entire question bank. Use ASCII IDs exactly as written. World numbers are not a strict order: unlock by prerequisites, with number sense and memory available early.

## 3. Curriculum map and recommended progression

| World | Focus | Entry point / branching |
|---|---|---|
| F | Foundations | Start here; placement optional |
| A | Arithmetic | Basic counting, place value and equality |
| R | Fractions, decimals, percentages and ratios | Start after basic multiplication/division; can run alongside advanced arithmetic |
| P | Powers, roots, number theory | After basic arithmetic; logarithms follow exponent rules |
| N | Number sense and estimation | Parallel from foundations |
| L | Algebra and functions | Basic signed arithmetic, fractions |
| G | Geometry and trigonometry | Number sense, ratios, powers and roots |
| S | Probability, statistics, combinatorics | Fractions, ratios, arithmetic |
| X | Advanced mathematical reasoning | Relevant algebra, probability, geometry and logic prerequisites |
| Q | Competitive and quantitative mathematics | Parallel benchmark path after prerequisite skills |
| M | Working memory | Independent entry, then arithmetic-dependent tasks |

Within each world use the lesson rows below as the initial skill registry. The dependency graph, not world numbering, determines eligibility. For everyday use, prioritize F → A → R plus N. For quant preparation, add P, S, L and Q when eligible. For general mathematics, traverse the remaining G and X branches. Do not block an unrelated skill because a learner has not completed a previous world in its entirety.


## 4. Complete first-pass lesson registry

**236 authored micro-lessons.** Each entry below is a first-pass teaching specification, not a fully polished interactive course. The canonical worked example, guided exercise, independent check and generator constraints are supplied for every entry. Expand a guided example into intermediate screens where needed; provide at least one additional guided exercise and a pool of distinct independent items from the corresponding generator. Some explanations combine closely related micro-skills; split them into separate screens or child lessons before shipping if needed.

| World | Lessons | Jump to section |
|---|---:|---|
| F — Mathematical foundations | 25 | [World F](#world-f) |
| A — Arithmetic | 62 | [World A](#world-a) |
| R — Fractions, decimals, percentages and ratios | 29 | [World R](#world-r) |
| P — Powers, roots and number theory | 20 | [World P](#world-p) |
| N — Number sense and estimation | 10 | [World N](#world-n) |
| L — Algebra and functions | 18 | [World L](#world-l) |
| G — Geometry and trigonometry | 16 | [World G](#world-g) |
| S — Probability, statistics and combinatorics | 18 | [World S](#world-s) |
| X — Advanced mathematical reasoning | 18 | [World X](#world-x) |
| Q — Competitive and quantitative mathematics | 12 | [World Q](#world-q) |
| M — Working memory (parallel program) | 8 | [World M](#world-m) |
| **Total** | **236** | |


---

<a id="world-f"></a>

### World F — Mathematical foundations

#### F01 — Counting objects

**Prerequisites:** —.  
**Objective:** Counting objects — demonstrate the concept or technique independently.

**Teach:** Count each object exactly once. The last number spoken is the total, regardless of arrangement.

**Worked example:** Three dots plus two dots shown together: count 1,2,3,4,5 → 5.

**Guided practice:** Count four dots in a row and two below; point to each once → 6.

**Independent check:** Count seven displayed dots → 7.

**Generator and feedback:** Draw 0–12 distinct objects, shuffle positions; grade count. If off by one, suggest marking each object once.

#### F02 — Zero and natural numbers

**Prerequisites:** F01.  
**Objective:** Zero and natural numbers — demonstrate the concept or technique independently.

**Teach:** Zero represents none. Counting numbers extend by one each time; in this curriculum natural numbers include zero.

**Worked example:** An empty basket contains 0 apples; adding one makes 1.

**Guided practice:** A group has no members; how many? None means 0.

**Independent check:** Number immediately after 9 → 10.

**Generator and feedback:** Generate empty/nonempty groups and successors 0–30. Do not treat zero as absence of an answer.

#### F03 — Counting forward and backward

**Prerequisites:** F02.  
**Objective:** Counting forward and backward — demonstrate the concept or technique independently.

**Teach:** Moving one position forward increases a whole number by one; backward decreases it by one until zero.

**Worked example:** 7,8,9,10 forward; 10,9,8,7 backward.

**Guided practice:** Fill 14,13,__,11; one less than 13 is 12.

**Independent check:** 8,9,__,11 → 10.

**Generator and feedback:** Use 0–100, one blank, no negative values yet. Show number-line direction after errors.

#### F04 — Comparing quantities

**Prerequisites:** F03.  
**Objective:** Comparing quantities — demonstrate the concept or technique independently.

**Teach:** More objects means a greater count; fewer means smaller. Equal counts need not have identical arrangements.

**Worked example:** Compare 5 and 8: 5 < 8.

**Guided practice:** Which is larger, 12 or 9? Count onward from 9 → 12.

**Independent check:** Choose <, =, or > for 6 and 6 → =.

**Generator and feedback:** Compare 0–100; render relation signs. If reversed, explain open side faces larger number.

#### F05 — Number line

**Prerequisites:** F03.  
**Objective:** Number line — demonstrate the concept or technique independently.

**Teach:** A number line represents numbers in order with equal spacing. Moving right increases value.

**Worked example:** A point two ticks right of 4 is 6.

**Guided practice:** Start at 8, move three left: 7,6,5 → 5.

**Independent check:** Start 3, move four right → 7.

**Generator and feedback:** Integer ticks 0–30, labeled scale, stay in bounds. Never infer value from pixel positions alone.

#### F06 — Ordering numbers

**Prerequisites:** F04,F05.  
**Objective:** Ordering numbers — demonstrate the concept or technique independently.

**Teach:** Compare values and place them from least to greatest or greatest to least.

**Worked example:** 7,2,9 ascending: 2,7,9.

**Guided practice:** Order 13,8,11; find smallest first → 8,11,13.

**Independent check:** Order 20,4,12 descending → 20,12,4.

**Generator and feedback:** Three to five unique nonnegative integers; grade ordered sequence; specify direction.

#### F07 — Grouping into tens

**Prerequisites:** F01.  
**Objective:** Grouping into tens — demonstrate the concept or technique independently.

**Teach:** Ten ones form one group of ten. A group can be counted as ten instead of counting each object.

**Worked example:** Two bundles of ten and three loose ones make 23.

**Guided practice:** Three bundles and four loose ones: 30 + 4 → 34.

**Independent check:** Five tens and two ones → 52.

**Generator and feedback:** Visual bundles 0–9 and loose 0–9; distinguish number of bundles from total.

#### F08 — Ones and tens

**Prerequisites:** F07.  
**Objective:** Ones and tens — demonstrate the concept or technique independently.

**Teach:** The rightmost digit represents ones, the next represents tens. A digit's value depends on its position.

**Worked example:** In 47, 4 means 40 and 7 means 7.

**Guided practice:** What is the value of 6 in 63? Six tens → 60.

**Independent check:** Value of 2 in 82 → 2.

**Generator and feedback:** Generate 10–99; ask digit, place or value explicitly. Distinguish 6 from 60.

#### F09 — Hundreds and thousands

**Prerequisites:** F08.  
**Objective:** Hundreds and thousands — demonstrate the concept or technique independently.

**Teach:** Ten tens form one hundred; ten hundreds form one thousand. Each position to the left is worth ten times as much.

**Worked example:** 3,752 = 3,000 + 700 + 50 + 2.

**Guided practice:** Value of 8 in 1,842: eight hundreds → 800.

**Independent check:** Value of 4 in 4,019 → 4,000.

**Generator and feedback:** Integers 100–9,999; include interior zeroes; use plain language for position.

#### F10 — Expanded form

**Prerequisites:** F09.  
**Objective:** Expanded form — demonstrate the concept or technique independently.

**Teach:** A number equals the sum of the values of its digits. Zero positions contribute zero.

**Worked example:** 506 = 500 + 0 + 6.

**Guided practice:** Build 2,000 + 300 + 9 → 2,309.

**Independent check:** 700 + 40 + 2 → 742.

**Generator and feedback:** Build/decompose up to 9,999. Accept omitted zero terms when not requested; distinguish 2,039 from 2,309.

#### F11 — Comparing multidigit numbers

**Prerequisites:** F09,F04.  
**Objective:** Comparing multidigit numbers — demonstrate the concept or technique independently.

**Teach:** Compare digit counts first for nonnegative integers; when equal, compare digits left to right.

**Worked example:** 731 > 729 because hundreds match and tens differ.

**Guided practice:** Compare 1,005 and 999; four digits versus three → 1,005.

**Independent check:** Larger of 4,098 and 4,089 → 4,098.

**Generator and feedback:** Pairs up to 99,999, emphasize shared prefixes; ignore leading zeroes.

#### F12 — Regrouping

**Prerequisites:** F07,F10.  
**Objective:** Regrouping — demonstrate the concept or technique independently.

**Teach:** Trade ten of one place for one of the next place without changing total value.

**Worked example:** 13 ones = 1 ten and 3 ones.

**Guided practice:** Two tens and 14 ones → 3 tens and 4 ones → 34.

**Independent check:** 4 hundreds and 12 tens → 520.

**Generator and feedback:** Generate 10–19 units at a place, regroup exactly. Do not concatenate counts as digits.

#### F13 — Odd and even

**Prerequisites:** F01,F03.  
**Objective:** Odd and even — demonstrate the concept or technique independently.

**Teach:** An even number can be grouped into pairs with none left over. An odd number leaves one.

**Worked example:** 8 makes four pairs; 9 makes four pairs plus one.

**Guided practice:** Pair 11 objects → one left → odd.

**Independent check:** Is 24 odd or even? → even.

**Generator and feedback:** Integers 0–100, then use final digit; zero is even. Pairing diagram remediation.

#### F14 — Skip counting

**Prerequisites:** F07.  
**Objective:** Skip counting — demonstrate the concept or technique independently.

**Teach:** Repeatedly adding an equal amount creates a counting pattern.

**Worked example:** Counting by 5: 5,10,15,20.

**Guided practice:** Complete 12,15,18,__ by adding 3 → 21.

**Independent check:** 4,8,12,__ → 16.

**Generator and feedback:** Steps 2–10, starts 0–20; fixed-step sequences with direction stated.

#### F15 — Equality and the equals sign

**Prerequisites:** F01.  
**Objective:** Equality and the equals sign — demonstrate the concept or technique independently.

**Teach:** The equals sign means both sides represent the same value. It does not mean 'write an answer next'.

**Worked example:** 3 + 2 = 4 + 1 because both are 5.

**Guided practice:** Is 6 = 2 + 4? Count both sides → yes.

**Independent check:** True or false: 2 + 3 = 6 → false.

**Generator and feedback:** Small visual counts and sums, two sides. Use balance metaphor and correct operation-only misconceptions.

#### F16 — Addition and subtraction notation

**Prerequisites:** F05,F15.  
**Objective:** Addition and subtraction notation — demonstrate the concept or technique independently.

**Teach:** Plus combines quantities or increases a number. Minus removes quantities or moves left; the expression describes an operation.

**Worked example:** 4 + 2 means start at 4 and move right twice → 6; 6 − 2 returns 4.

**Guided practice:** Show 7 − 3 on the number line → 4.

**Independent check:** 5 + 3 → 8.

**Generator and feedback:** Operands 0–10 with nonnegative differences. Distinguish plus from minus.

#### F17 — Missing number sentences

**Prerequisites:** F16.  
**Objective:** Missing number sentences — demonstrate the concept or technique independently.

**Teach:** A blank can stand for an unknown value. Find the value that makes the equality true.

**Worked example:** 3 + □ = 7; count four steps from 3 to 7 → 4.

**Guided practice:** □ + 2 = 8; remove 2 from 8 → 6.

**Independent check:** 5 + □ = 9 → 4.

**Generator and feedback:** Single missing term in small addition; grade missing term not total.

#### F18 — Doubles

**Prerequisites:** F16.  
**Objective:** Doubles — demonstrate the concept or technique independently.

**Teach:** Doubling means adding a quantity to itself. Equal groups can be combined.

**Worked example:** 6 + 6 = 12.

**Guided practice:** Double 8: count 8 more from 8 → 16.

**Independent check:** Double 7 → 14.

**Generator and feedback:** Values 0–12; mix visual pairs and symbols. Do not add two instead of doubling.

#### F19 — Halves of even numbers

**Prerequisites:** F18,F13.  
**Objective:** Halves of even numbers — demonstrate the concept or technique independently.

**Teach:** Halving splits an even whole into two equal whole-number groups. It reverses doubling.

**Worked example:** Half of 14 is 7, since 7 + 7 = 14.

**Guided practice:** Half of 18: what doubles to 18? → 9.

**Independent check:** Half of 24 → 12.

**Generator and feedback:** Even integers 0–40; no odd inputs until fractions. Explain equal sharing.

#### F20 — Complements to ten

**Prerequisites:** F16,F07.  
**Objective:** Complements to ten — demonstrate the concept or technique independently.

**Teach:** A complement is the amount needed to reach a target. Pairs making ten are useful anchors.

**Worked example:** 8 needs 2 to make 10.

**Guided practice:** What goes with 6 to make 10? Count 7,8,9,10 → 4.

**Independent check:** 10 − 3 → 7.

**Generator and feedback:** 0–10; switch missing addend and difference forms. Review ten-frame representation.

#### F21 — Complements to 100

**Prerequisites:** F20,F10.  
**Objective:** Complements to 100 — demonstrate the concept or technique independently.

**Teach:** Find the remaining amount to the next hundred by completing tens, then hundreds.

**Worked example:** 63 needs 7 to reach 70 and 30 more to reach 100 → 37.

**Guided practice:** From 78 to 80 is 2, then 20 to 100 → 22.

**Independent check:** 100 − 46 → 54.

**Generator and feedback:** 0–100 inclusive; use counting-up method; include exact tens.

#### F22 — Rounding to nearest ten

**Prerequisites:** F11,F05.  
**Objective:** Rounding to nearest ten — demonstrate the concept or technique independently.

**Teach:** Choose the closest multiple of ten. For nonnegative midpoint ties, round upward.

**Worked example:** 47 is 3 from 50 and 7 from 40 → 50.

**Guided practice:** Round 65: equally far from 60 and 70, tie goes up → 70.

**Independent check:** Round 83 to nearest ten → 80.

**Generator and feedback:** 0–999, include ties and boundaries. Clarify nearest versus always rounding upward.

#### F23 — Rounding hundreds and thousands

**Prerequisites:** F22,F09.  
**Objective:** Rounding hundreds and thousands — demonstrate the concept or technique independently.

**Teach:** Choose the closest multiple of the stated place, not the closest ten.

**Worked example:** 1,249 to nearest hundred is 1,200; to nearest thousand is 1,000.

**Guided practice:** Round 1,650 to nearest hundred; midpoint → 1,700.

**Independent check:** Round 2,560 to nearest thousand → 3,000.

**Generator and feedback:** Up to 99,999; ask place explicitly; handle carrying across digits.

#### F24 — Simple patterns

**Prerequisites:** F14,F17.  
**Objective:** Simple patterns — demonstrate the concept or technique independently.

**Teach:** A pattern follows a stated rule. Use the rule, not just a guess based on the last number.

**Worked example:** 2,4,6,8 follows +2 → 10.

**Guided practice:** 3,6,9,__ follows +3 → 12.

**Independent check:** Pattern repeats red,blue,blue; red,blue,__ → blue.

**Generator and feedback:** State or constrain rule family (arithmetic/repeated visual); avoid ambiguous arbitrary sequences.

#### F25 — Parentheses and grouped quantities

**Prerequisites:** F15,F16.  
**Objective:** Parentheses and grouped quantities — demonstrate the concept or technique independently.

**Teach:** Parentheses identify a group to evaluate as a unit. They may change the meaning of a calculation.

**Worked example:** 8 − (3 + 2) = 8 − 5 = 3.

**Guided practice:** Evaluate 9 − (4 + 1): inside is 5 → 4.

**Independent check:** 7 − (2 + 1) → 4.

**Generator and feedback:** Small addition/subtraction groups; nonnegative results; explain which group comes first.


---

<a id="world-a"></a>

### World A — Arithmetic

#### A01 — Single-digit addition

**Prerequisites:** F16,F20.  
**Objective:** Single-digit addition — demonstrate the concept or technique independently.

**Teach:** Combine two groups or count forward from the larger addend. Addition can be reordered.

**Worked example:** 3 + 5 = 5 + 3 = 8.

**Guided practice:** 4 + 6: start at 6, count four → 10.

**Independent check:** 7 + 2 → 9.

**Generator and feedback:** 0–9 operands; mix order; use dots or number line in feedback.

#### A02 — Make ten to add

**Prerequisites:** A01,F20.  
**Objective:** Make ten to add — demonstrate the concept or technique independently.

**Teach:** Break one addend into the amount needed to reach ten and the leftover.

**Worked example:** 8 + 7 = 8 + 2 + 5 = 15.

**Guided practice:** 9 + 6: 9 + 1 + 5 → 15.

**Independent check:** 7 + 8 → 15.

**Generator and feedback:** Operands 5–9 with sum >10; require distinct prompt pairs; hint complement first.

#### A03 — Near doubles

**Prerequisites:** A01,F18.  
**Objective:** Near doubles — demonstrate the concept or technique independently.

**Teach:** Use a known double, adjusting for the difference between neighboring numbers.

**Worked example:** 6 + 7 = 6 + 6 + 1 = 13.

**Guided practice:** 8 + 9: double 8 then add 1 → 17.

**Independent check:** 5 + 6 → 11.

**Generator and feedback:** Pairs differing by 1–2, small digits; do not double both and add difference twice.

#### A04 — Adding tens and hundreds

**Prerequisites:** A01,F10.  
**Objective:** Adding tens and hundreds — demonstrate the concept or technique independently.

**Teach:** Add like place values by adding their counts, then restoring the place.

**Worked example:** 30 + 40 = 7 tens = 70.

**Guided practice:** 200 + 500 = 7 hundreds → 700.

**Independent check:** 60 + 20 → 80.

**Generator and feedback:** Multiples of 10 or 100, totals may cross next place; explain unit count.

#### A05 — Two-digit plus one digit without carrying

**Prerequisites:** A04,F10.  
**Objective:** Two-digit plus one digit without carrying — demonstrate the concept or technique independently.

**Teach:** Separate the tens and ones and add to the ones when they stay below ten.

**Worked example:** 43 + 5 = 40 + 8 = 48.

**Guided practice:** 62 + 7: 2 + 7 = 9 → 69.

**Independent check:** 31 + 6 → 37.

**Generator and feedback:** Two-digit n and digit d, ones+d≤9. Do not add digit to tens.

#### A06 — Two-digit plus one digit with carrying

**Prerequisites:** A05,A02,F12.  
**Objective:** Two-digit plus one digit with carrying — demonstrate the concept or technique independently.

**Teach:** Make the next ten, then add remaining units.

**Worked example:** 47 + 8 = 47 + 3 + 5 = 55.

**Guided practice:** 68 + 7: +2 then +5 → 75.

**Independent check:** 56 + 9 → 65.

**Generator and feedback:** ones+d≥10, n up to 99, include 99+1. Feedback on split and carried ten.

#### A07 — Two-digit addition without carrying

**Prerequisites:** A04,A05.  
**Objective:** Two-digit addition without carrying — demonstrate the concept or technique independently.

**Teach:** Add the tens and ones separately or add the second number in chunks.

**Worked example:** 34 + 25 = 34 + 20 + 5 = 59.

**Guided practice:** 42 + 36: +30 then +6 → 78.

**Independent check:** 51 + 28 → 79.

**Generator and feedback:** Both two-digit; no ones carry; allow hundred carry if explicitly banded.

#### A08 — Two-digit addition with carrying

**Prerequisites:** A06,A07.  
**Objective:** Two-digit addition with carrying — demonstrate the concept or technique independently.

**Teach:** Add the tens first, then complete the next ten with remaining ones.

**Worked example:** 47 + 86 = 47 + 80 + 6 = 127 + 6 = 133.

**Guided practice:** 58 + 27: 58 + 20 = 78; +2+5 → 85.

**Independent check:** 76 + 59 → 135.

**Generator and feedback:** Two-digit operands with ones sum≥10; include total above 100. Correct missed carried ten.

#### A09 — Three-digit addition

**Prerequisites:** A08,F09.  
**Objective:** Three-digit addition — demonstrate the concept or technique independently.

**Teach:** Add hundreds, tens and ones successively, holding one running total.

**Worked example:** 387 + 596 = 387 + 500 + 90 + 6 = 983.

**Guided practice:** 246 + 375: 546,616,621 → 621.

**Independent check:** 583 + 249 → 832.

**Generator and feedback:** 100–999; start with no carry, then multiple carries; constrain running steps.

#### A10 — Addition by compensation

**Prerequisites:** A08,F22.  
**Objective:** Addition by compensation — demonstrate the concept or technique independently.

**Teach:** Round one addend upward or downward to an easy value, then undo the adjustment.

**Worked example:** 98 + 47 = 100 + 47 − 2 = 145.

**Guided practice:** 67 + 29: +30−1 → 96.

**Independent check:** 198 + 76 → 274.

**Generator and feedback:** One addend near multiple of 10/100 (1–5 away); reverse correction sign if rounded down.

#### A11 — Multiple addends

**Prerequisites:** A09,A10.  
**Objective:** Multiple addends — demonstrate the concept or technique independently.

**Teach:** Group compatible numbers or maintain a running total. Addition order does not change the total.

**Worked example:** 27 + 48 + 73 = (27+73)+48 = 148.

**Guided practice:** 16 + 39 + 24: pair 16+24=40 then +39 → 79.

**Independent check:** 35 + 19 + 65 → 119.

**Generator and feedback:** 3–4 small operands; ensure a useful complement in introductory band; avoid treating subtraction as reorderable.

#### A12 — Subtraction facts

**Prerequisites:** A01,F16.  
**Objective:** Subtraction facts — demonstrate the concept or technique independently.

**Teach:** Subtraction finds what remains or the difference between two quantities; addition checks it.

**Worked example:** 9 − 4 = 5 because 4 + 5 = 9.

**Guided practice:** 8 − 3: count up from 3 to 8 → 5.

**Independent check:** 7 − 6 → 1.

**Generator and feedback:** 0≤b≤a≤12; include equal and zero. Explain minuend/subtrahend using groups.

#### A13 — Subtracting tens and hundreds

**Prerequisites:** A12,F10.  
**Objective:** Subtracting tens and hundreds — demonstrate the concept or technique independently.

**Teach:** Subtract the number of equal place-value groups.

**Worked example:** 70 − 30 = 4 tens = 40.

**Guided practice:** 800 − 300 = 5 hundreds → 500.

**Independent check:** 90 − 60 → 30.

**Generator and feedback:** Multiples of 10/100; nonnegative differences. Avoid subtracting 3 ones from 70.

#### A14 — Two-digit minus digit without borrowing

**Prerequisites:** A12,F10.  
**Objective:** Two-digit minus digit without borrowing — demonstrate the concept or technique independently.

**Teach:** Subtract from ones while the tens stay unchanged.

**Worked example:** 58 − 3 = 50 + 5 = 55.

**Guided practice:** 76 − 4: 6−4=2 → 72.

**Independent check:** 49 − 7 → 42.

**Generator and feedback:** Ones digit ≥ subtracted digit; explain fixed tens.

#### A15 — Subtract across a ten

**Prerequisites:** A14,F12,F20.  
**Objective:** Subtract across a ten — demonstrate the concept or technique independently.

**Teach:** Subtract enough to reach the lower ten, then subtract what remains.

**Worked example:** 52 − 7 = 52 − 2 − 5 = 45.

**Guided practice:** 63 − 8: −3 then −5 → 55.

**Independent check:** 41 − 6 → 35.

**Generator and feedback:** Ones digit < subtracted digit; include exact tens. Explain borrowing as a trade, not a change in value.

#### A16 — Two-digit subtraction without borrowing

**Prerequisites:** A13,A14.  
**Objective:** Two-digit subtraction without borrowing — demonstrate the concept or technique independently.

**Teach:** Remove the tens and then the ones of the subtrahend.

**Worked example:** 78 − 34 = 78 − 30 − 4 = 44.

**Guided practice:** 96 − 42: 96−40=56, then −2 → 54.

**Independent check:** 67 − 25 → 42.

**Generator and feedback:** a≥b and no ones borrowing. Correct reversed subtraction of individual digits.

#### A17 — Two-digit subtraction with borrowing

**Prerequisites:** A15,A16.  
**Objective:** Two-digit subtraction with borrowing — demonstrate the concept or technique independently.

**Teach:** Subtract tens first, then use the bridge across a ten.

**Worked example:** 73 − 48 = 73 − 40 − 8 = 33 − 3 − 5 = 25.

**Guided practice:** 84 − 56: 34 − 6 → 28.

**Independent check:** 92 − 67 → 25.

**Generator and feedback:** a≥b, ones of a < ones of b; show running total; include multiples of ten.

#### A18 — Counting up to find a difference

**Prerequisites:** A17,F21.  
**Objective:** Counting up to find a difference — demonstrate the concept or technique independently.

**Teach:** The distance from the smaller number to the larger equals their difference.

**Worked example:** 73 − 48: 48→50 (+2), 50→70 (+20), 70→73 (+3) → 25.

**Guided practice:** 91 − 78: +2 to 80, +11 to 91 → 13.

**Independent check:** 102 − 97 → 5.

**Generator and feedback:** Pairs with convenient bridges, up to 999. Add distances, not endpoints.

#### A19 — Three-digit subtraction

**Prerequisites:** A17,F09.  
**Objective:** Three-digit subtraction — demonstrate the concept or technique independently.

**Teach:** Remove hundreds, tens and ones in chunks; use counting up when close.

**Worked example:** 731 − 286 = 731−200−80−6 = 445.

**Guided practice:** 602 − 179: 502−70−9 = 423.

**Independent check:** 800 − 347 → 453.

**Generator and feedback:** 100–999, a≥b; include zeroes and repeated borrowing; keep intermediate positive.

#### A20 — Subtraction by compensation

**Prerequisites:** A17,F22.  
**Objective:** Subtraction by compensation — demonstrate the concept or technique independently.

**Teach:** Subtract a rounded easy value, then return any excess that was removed.

**Worked example:** 73 − 29 = 73 − 30 + 1 = 44.

**Guided practice:** 156 − 98: −100+2 → 58.

**Independent check:** 82 − 39 → 43.

**Generator and feedback:** Subtrahend near tens/hundreds; when rounding up, add difference back. Common error subtracting again.

#### A21 — Complements to 1,000

**Prerequisites:** A19,F21.  
**Objective:** Complements to 1,000 — demonstrate the concept or technique independently.

**Teach:** Count up to the next ten, hundred, then thousand; sum the increments.

**Worked example:** 1,000 − 637: +3+60+300 = 363.

**Guided practice:** From 782 to 790 +8, to 800 +10, to 1000 +200 → 218.

**Independent check:** 1,000 − 459 → 541.

**Generator and feedback:** 0–1000; include round numbers; skip zero jumps.

#### A22 — Meaning of multiplication

**Prerequisites:** A01,F01.  
**Objective:** Meaning of multiplication — demonstrate the concept or technique independently.

**Teach:** Multiplication counts equal-sized groups. The product is the total of repeated addition.

**Worked example:** 3 groups of 4 = 4+4+4 = 12.

**Guided practice:** Four groups of 3: 3+3+3+3 → 12.

**Independent check:** Five groups of 2 → 10.

**Generator and feedback:** Group count and size 0–5; arrays; distinguish 3+4 from 3×4.

#### A23 — Commutativity, zero and one

**Prerequisites:** A22,F15.  
**Objective:** Commutativity, zero and one — demonstrate the concept or technique independently.

**Teach:** Swapping factor order preserves a product; multiplying by zero gives zero; multiplying by one preserves the number.

**Worked example:** 4×3=3×4=12; 9×0=0; 9×1=9.

**Guided practice:** 7×1: one group of seven → 7.

**Independent check:** 12×0 → 0.

**Generator and feedback:** Factors 0–12 with 0/1 or swapped pairs. Do not generalize commutativity to division.

#### A24 — Multiplication by two

**Prerequisites:** A22,F18.  
**Objective:** Multiplication by two — demonstrate the concept or technique independently.

**Teach:** Two equal groups make a double.

**Worked example:** 8×2 = 8+8 = 16.

**Guided practice:** 9×2: double 9 → 18.

**Independent check:** 12×2 → 24.

**Generator and feedback:** Factor 0–12; use doubles, no time before recall.

#### A25 — Multiplication by five

**Prerequisites:** A22,F14.  
**Objective:** Multiplication by five — demonstrate the concept or technique independently.

**Teach:** Count by fives. For even factors, half the factor and multiply by ten.

**Worked example:** 8×5 = 4×10 = 40.

**Guided practice:** 7×5: 6×5+5 = 35.

**Independent check:** 9×5 → 45.

**Generator and feedback:** Factor 0–12; introduce even then odd. No decimal prerequisite.

#### A26 — Multiplication by ten and powers of ten

**Prerequisites:** A22,F09.  
**Objective:** Multiplication by ten and powers of ten — demonstrate the concept or technique independently.

**Teach:** Multiplying a whole number by ten shifts each digit one place left, adding a zero placeholder.

**Worked example:** 47×10 = 470; 47×100 = 4,700.

**Guided practice:** 36×100: shift two places → 3,600.

**Independent check:** 8×1,000 → 8,000.

**Generator and feedback:** Whole numbers up to 999, multiplier 10/100/1000. Do not teach append-zero for decimals.

#### A27 — Multiplication by three

**Prerequisites:** A24,A01.  
**Objective:** Multiplication by three — demonstrate the concept or technique independently.

**Teach:** Double a number and add one more copy.

**Worked example:** 7×3 = 14+7 = 21.

**Guided practice:** 8×3: 16+8 → 24.

**Independent check:** 6×3 → 18.

**Generator and feedback:** Factors 0–12; use repeated addition/double.

#### A28 — Multiplication by four

**Prerequisites:** A24.  
**Objective:** Multiplication by four — demonstrate the concept or technique independently.

**Teach:** Double twice, because four is two times two.

**Worked example:** 9×4 = 18×2 = 36.

**Guided practice:** 7×4: 14 then 28 → 28.

**Independent check:** 12×4 → 48.

**Generator and feedback:** Factors 0–12; check both doubles.

#### A29 — Multiplication by six

**Prerequisites:** A27,A24.  
**Objective:** Multiplication by six — demonstrate the concept or technique independently.

**Teach:** Multiply by three, then double, or add one group to a five-times fact.

**Worked example:** 7×6 = 21×2 = 42.

**Guided practice:** 8×6: 8×3=24, double → 48.

**Independent check:** 9×6 → 54.

**Generator and feedback:** Factors 0–12; distinguish ×3 from ×6.

#### A30 — Multiplication by seven

**Prerequisites:** A28,A27,A08.  
**Objective:** Multiplication by seven — demonstrate the concept or technique independently.

**Teach:** Split seven into four and three, or five and two; recall after understanding.

**Worked example:** 8×7 = 32+24 = 56.

**Guided practice:** 6×7: 24+18 → 42.

**Independent check:** 9×7 → 63.

**Generator and feedback:** Factors 0–12; allow recalled correct answer; remediation decomposes.

#### A31 — Multiplication by eight

**Prerequisites:** A28,A24.  
**Objective:** Multiplication by eight — demonstrate the concept or technique independently.

**Teach:** Double three times, or double a four-times fact.

**Worked example:** 7×8 = 14→28→56.

**Guided practice:** 9×8: 9×4=36, double → 72.

**Independent check:** 6×8 → 48.

**Generator and feedback:** Factors 0–12; require final result not intermediates.

#### A32 — Multiplication by nine

**Prerequisites:** A26,A12,A17.  
**Objective:** Multiplication by nine — demonstrate the concept or technique independently.

**Teach:** Ten groups minus one group equals nine groups.

**Worked example:** 7×9 = 70−7 = 63.

**Guided practice:** 8×9: 80−8 → 72.

**Independent check:** 12×9 → 108.

**Generator and feedback:** Factors 0–12; subtract original factor not nine.

#### A33 — Multiplication by eleven

**Prerequisites:** A26,A08.  
**Objective:** Multiplication by eleven — demonstrate the concept or technique independently.

**Teach:** Eleven groups are ten groups plus one group.

**Worked example:** 8×11 = 80+8 = 88.

**Guided practice:** 12×11: 120+12 → 132.

**Independent check:** 9×11 → 99.

**Generator and feedback:** Factors 0–12, then separate advanced ×11 skill. Do not simply repeat digits for n≥10.

#### A34 — Multiplication by twelve

**Prerequisites:** A26,A24,A08.  
**Objective:** Multiplication by twelve — demonstrate the concept or technique independently.

**Teach:** Twelve groups are ten groups plus two groups.

**Worked example:** 7×12 = 70+14 = 84.

**Guided practice:** 8×12: 80+16 → 96.

**Independent check:** 11×12 → 132.

**Generator and feedback:** Factors 0–12; feedback decomposes into ×10 and ×2.

#### A35 — Multiplication fact fluency

**Prerequisites:** A23,A24,A25,A26,A27,A28,A29,A30,A31,A32,A33,A34.  
**Objective:** Multiplication fact fluency — demonstrate the concept or technique independently.

**Teach:** Recall familiar products or use a known decomposition when recall fails. Check by reversing factor order.

**Worked example:** 6×8 = 8×6 = 48.

**Guided practice:** 7×9: use 70−7 if recall fails → 63.

**Independent check:** 12×7 → 84.

**Generator and feedback:** Sample ordered and unordered pairs 0–12; balance facts so easy 0/1 do not dominate; benchmark only after fluency.

#### A36 — Distributive multiplication

**Prerequisites:** A35,F10,A09.  
**Objective:** Distributive multiplication — demonstrate the concept or technique independently.

**Teach:** A product of a sum equals the sum of the partial products; equal groups can be split by place value.

**Worked example:** 47×8 = 40×8 + 7×8 = 320+56 = 376.

**Guided practice:** 53×6: 300+18 → 318.

**Independent check:** 24×7 → 168.

**Generator and feedback:** Two-digit×digit, start tens and ones with easy facts. Teach why both parts are multiplied.

#### A37 — Two-digit by one-digit compensation

**Prerequisites:** A36,A10.  
**Objective:** Two-digit by one-digit compensation — demonstrate the concept or technique independently.

**Teach:** When a number is close to a round number, multiply the round value and correct by the offset times the factor.

**Worked example:** 49×7 = 50×7−7 = 343.

**Guided practice:** 98×6: 600−12 → 588.

**Independent check:** 39×8 → 312.

**Generator and feedback:** Factor 2–9, other factor 1–3 away from a multiple of ten/hundred; correct offset scaling.

#### A38 — Multiply two-digit multiples of ten

**Prerequisites:** A36,A26.  
**Objective:** Multiply two-digit multiples of ten — demonstrate the concept or technique independently.

**Teach:** Factor out ten from each round factor; multiply remaining numbers and restore scale.

**Worked example:** 30×40 = 3×4×100 = 1,200.

**Guided practice:** 60×20: 6×2×100 → 1,200.

**Independent check:** 70×50 → 3,500.

**Generator and feedback:** 10–90 multiples of ten, then one round factor; count both tens factors.

#### A39 — Two-digit by two-digit multiplication

**Prerequisites:** A36,A38,A09.  
**Objective:** Two-digit by two-digit multiplication — demonstrate the concept or technique independently.

**Teach:** Break one factor into tens and ones, find two partial products, then add.

**Worked example:** 34×27 = 34×20 + 34×7 = 680+238 = 918.

**Guided practice:** 23×14: 230+92 → 322.

**Independent check:** 32×21 → 672.

**Generator and feedback:** Start second factor 11–15 and small first factor, progress to 10–99; cap mental burden; do not omit cross terms.

#### A40 — Three-digit by one-digit multiplication

**Prerequisites:** A36,A09,F09.  
**Objective:** Three-digit by one-digit multiplication — demonstrate the concept or technique independently.

**Teach:** Split the three-digit factor into hundreds, tens and ones, add partial products from left to right.

**Worked example:** 837×6 = 4,800+180+42 = 5,022.

**Guided practice:** 213×4: 800+40+12 → 852.

**Independent check:** 314×3 → 942.

**Generator and feedback:** 100–999 × 2–9; stage by zeros/carry complexity. Store one running total.

#### A41 — Three-digit by two-digit multiplication

**Prerequisites:** A39,A40.  
**Objective:** Three-digit by two-digit multiplication — demonstrate the concept or technique independently.

**Teach:** Break the two-digit factor into convenient chunks, and use already mastered three-digit products.

**Worked example:** 372×12 = 3,720+744 = 4,464.

**Guided practice:** 126×21: 2,520+126 → 2,646.

**Independent check:** 213×11 → 2,343.

**Generator and feedback:** Initially second factor 11,12,20,21; later 13–29 and round-friendly products. Untimed before speed; avoid arbitrary high-load ranges.

#### A42 — Multiply by eleven with carrying

**Prerequisites:** A36,A33.  
**Objective:** Multiply by eleven with carrying — demonstrate the concept or technique independently.

**Teach:** Multiply by ten and add the original. For two digits, the middle digit is their sum if below ten; carry if needed.

**Worked example:** 78×11 = 780+78 = 858; digit sum 15 carries one.

**Guided practice:** 56×11: 560+56 → 616.

**Independent check:** 43×11 → 473.

**Generator and feedback:** 10–99, both digit-sum bands; use distributive explanation as canonical.

#### A43 — Multiply by 99

**Prerequisites:** A38,A32.  
**Objective:** Multiply by 99 — demonstrate the concept or technique independently.

**Teach:** A factor of 99 is 100−1. Multiply by 100 and subtract one copy.

**Worked example:** 47×99 = 4,700−47 = 4,653.

**Guided practice:** 36×99: 3,600−36 → 3,564.

**Independent check:** 82×99 → 8,118.

**Generator and feedback:** n 1–99 initially; use subtraction compensation; do not subtract 99.

#### A44 — Meaning of division

**Prerequisites:** A22,A35.  
**Objective:** Meaning of division — demonstrate the concept or technique independently.

**Teach:** Division asks either how many equal groups fit or how many items are in each group.

**Worked example:** 12 ÷ 3 = 4 because 3×4=12.

**Guided practice:** Share 20 equally among 5 groups → 4 each.

**Independent check:** 18 ÷ 6 → 3.

**Generator and feedback:** Construct dividend from divisor×quotient; show both interpretations. Divisor never zero.

#### A45 — Division by one and zero rules

**Prerequisites:** A44,A23.  
**Objective:** Division by one and zero rules — demonstrate the concept or technique independently.

**Teach:** Dividing by one preserves the number. Zero divided by a nonzero number is zero; division by zero is undefined.

**Worked example:** 9÷1=9, 0÷5=0; no unique quotient for 0÷0.

**Guided practice:** 0÷7: 7×0=0 → 0.

**Independent check:** Is 12÷0 defined? → no.

**Generator and feedback:** Conceptual mixed prompts; allow undefined choice; never silently compute zero division.

#### A46 — Exact division facts

**Prerequisites:** A44,A35.  
**Objective:** Exact division facts — demonstrate the concept or technique independently.

**Teach:** Recall multiplication facts backwards: find the missing factor.

**Worked example:** 56÷7 = 8 because 7×8=56.

**Guided practice:** 72÷9: 9×8=72 → 8.

**Independent check:** 132÷11 → 12.

**Generator and feedback:** Divisor 1–12, quotient 0–12; avoid concentrating only easy facts.

#### A47 — Division by tens and hundreds

**Prerequisites:** A46,A13.  
**Objective:** Division by tens and hundreds — demonstrate the concept or technique independently.

**Teach:** For exact whole-number division, remove matching scale factors.

**Worked example:** 840÷10=84; 1,200÷100=12.

**Guided practice:** 3,600÷100: 36 hundreds → 36.

**Independent check:** 750÷10 → 75.

**Generator and feedback:** Construct n=10^k×q; k=1–3, q≤999. Nonexact cases taught later.

#### A48 — Divide by decomposition

**Prerequisites:** A46,A36.  
**Objective:** Divide by decomposition — demonstrate the concept or technique independently.

**Teach:** Split a dividend into convenient multiples of the divisor; divide each and add.

**Worked example:** 96÷6 = 60÷6 + 36÷6 = 10+6=16.

**Guided practice:** 84÷4: 80÷4+4÷4 → 21.

**Independent check:** 156÷12 → 13.

**Generator and feedback:** Construct quotient as sum of tens/ones, multiply by divisor 2–12. Do not divide only one part.

#### A49 — Quotient and remainder

**Prerequisites:** A48,A17.  
**Objective:** Quotient and remainder — demonstrate the concept or technique independently.

**Teach:** A whole-number quotient counts complete groups; the remainder is what is left, smaller than the positive divisor.

**Worked example:** 29÷6: 6×4=24, remainder 5.

**Guided practice:** 37÷8: 8×4=32, remainder 5 → (4,5).

**Independent check:** 47÷9 → quotient 5, remainder 2.

**Generator and feedback:** n=dq+r, d 2–12, q 1–20, 0≤r<d. Use labeled two-field answers.

#### A50 — Division by two, four and eight

**Prerequisites:** A48,A24,A28,A31.  
**Objective:** Division by two, four and eight — demonstrate the concept or technique independently.

**Teach:** Halve repeatedly: twice for four, three times for eight.

**Worked example:** 144÷8 = 72÷4 = 36÷2 = 18.

**Guided practice:** 92÷4: halve to 46, then 23 → 23.

**Independent check:** 168÷8 → 21.

**Generator and feedback:** Construct multiples of 2/4/8; quotient ≤100; explicitly count halving steps.

#### A51 — Multiply by 50 and 25

**Prerequisites:** A47,A50,A26.  
**Objective:** Multiply by 50 and 25 — demonstrate the concept or technique independently.

**Teach:** 50=100÷2 and 25=100÷4. Multiply by 100 then halve once/twice, or divide first when exact.

**Worked example:** 48×25 = (48÷4)×100 = 1,200.

**Guided practice:** 68×50: 34×100 → 3,400.

**Independent check:** 64×25 → 1,600.

**Generator and feedback:** Begin multiples of 4 for ×25 and even n for ×50; then odd/nonmultiple n via exact integer intermediate 100n. Explain two halves for ×25.

#### A52 — Division by five and twenty-five

**Prerequisites:** A47,A48.  
**Objective:** Division by five and twenty-five — demonstrate the concept or technique independently.

**Teach:** Since 5×2=10 and 25×4=100, scale dividend and divisor together.

**Worked example:** 85÷5 = 170÷10 = 17.

**Guided practice:** 175÷25: 700÷100 → 7.

**Independent check:** 225÷25 → 9.

**Generator and feedback:** Exact integer dividends, q≤100; scale numerator and denominator both.

#### A53 — Doubling and halving in products

**Prerequisites:** A51,A50,A39.  
**Objective:** Doubling and halving in products — demonstrate the concept or technique independently.

**Teach:** Doubling one factor and halving the other preserves the product. Use this when one factor is even and the other becomes easier.

**Worked example:** 16×35 = 8×70 = 560.

**Guided practice:** 24×15: 12×30 → 360.

**Independent check:** 32×25 → 800.

**Generator and feedback:** Even factor 2–100 and suitable other factor; require a complexity reduction. Do not halve both factors.

#### A54 — Exact two-digit divisor

**Prerequisites:** A49,A39.  
**Objective:** Exact two-digit divisor — demonstrate the concept or technique independently.

**Teach:** Build the quotient from manageable multiples of the divisor; use inverse multiplication to check.

**Worked example:** 936÷24 = (720+216)÷24 = 30+9 = 39.

**Guided practice:** 168÷14: 140+28 → 12.

**Independent check:** 264÷22 → 12.

**Generator and feedback:** Generate d 11–30, q 2–40; start friendly decompositions. Avoid random nonexact quotients.

#### A55 — Negative numbers

**Prerequisites:** F05,A12.  
**Objective:** Negative numbers — demonstrate the concept or technique independently.

**Teach:** Numbers below zero are negative; the minus sign on a number denotes its opposite. A number line extends left of zero.

**Worked example:** −3 is three units left of zero; −3 < −1.

**Guided practice:** Which is larger, −2 or −5? Closer to zero → −2.

**Independent check:** Opposite of −7 → 7.

**Generator and feedback:** Use −20…20 and comparison/opposites; explain magnitude differs from value.

#### A56 — Adding signed numbers

**Prerequisites:** A55,A01,A12.  
**Objective:** Adding signed numbers — demonstrate the concept or technique independently.

**Teach:** Same signs: add magnitudes and keep sign. Opposite signs: find magnitude difference and use sign of larger magnitude.

**Worked example:** −8+3=−5; −8+(−3)=−11.

**Guided practice:** 7+(−12): 12−7=5, negative → −5.

**Independent check:** −9+14 → 5.

**Generator and feedback:** Integers −50…50, include cancellation; number line remediation.

#### A57 — Subtracting signed numbers

**Prerequisites:** A56.  
**Objective:** Subtracting signed numbers — demonstrate the concept or technique independently.

**Teach:** Subtracting a number is adding its opposite.

**Worked example:** −4−(−7)=−4+7=3.

**Guided practice:** 5−(−8): add 8 → 13.

**Independent check:** −3−9 → −12.

**Generator and feedback:** Mixed signs −30…30, use parentheses for negative subtrahend. Distinguish unary minus and subtraction.

#### A58 — Multiplying signed numbers

**Prerequisites:** A55,A35.  
**Objective:** Multiplying signed numbers — demonstrate the concept or technique independently.

**Teach:** A negative times a positive is negative; two negatives give a positive to preserve the distributive pattern.

**Worked example:** −4×3=−12; −4×(−3)=12.

**Guided practice:** −7×(−5): 7×5=35 and two negative signs → 35.

**Independent check:** −8×6 → −48.

**Generator and feedback:** Magnitude 0–12, all sign combinations; show pattern −4×2, −4×1, −4×0, −4×(−1).

#### A59 — Dividing signed numbers

**Prerequisites:** A58,A46.  
**Objective:** Dividing signed numbers — demonstrate the concept or technique independently.

**Teach:** Division reverses multiplication, so equal signs give positive and opposite signs negative (except zero quotient).

**Worked example:** −48÷6=−8 because 6×(−8)=−48.

**Guided practice:** −63÷(−9): magnitudes 63÷9=7 → 7.

**Independent check:** 45÷(−5) → −9.

**Generator and feedback:** Construct nonzero divisor and signed quotient; no negative-zero distinction.

#### A60 — Order of operations

**Prerequisites:** F25,A35,A46,A17.  
**Objective:** Order of operations — demonstrate the concept or technique independently.

**Teach:** Evaluate parentheses, then multiplication/division left to right, then addition/subtraction left to right.

**Worked example:** 17×6−48÷4 = 102−12=90.

**Guided practice:** 12+18÷3×2: 6×2=12, then +12 → 24.

**Independent check:** 20−8+3 → 15.

**Generator and feedback:** 3–4 operands, exact divisions; include same-precedence traps; no exponent until P01.

#### A61 — Nested mixed arithmetic

**Prerequisites:** A60,A57,A59.  
**Objective:** Nested mixed arithmetic — demonstrate the concept or technique independently.

**Teach:** Evaluate the innermost group first; substitute its value and apply precedence.

**Worked example:** 6×(9−(2+3)) = 6×4 = 24.

**Guided practice:** (12−18)÷3+5: −6÷3+5 → 3.

**Independent check:** 8−(3×(5−2)) → −1.

**Generator and feedback:** Depth ≤2, small integer intermediates, exact division; grade full expression, never ambiguous typography.

#### A62 — Arithmetic transfer assessment

**Prerequisites:** A11,A39,A54,A60.  
**Objective:** Arithmetic transfer assessment — demonstrate the concept or technique independently.

**Teach:** Choose a method based on structure: complements for sums, near-base or factor changes for products, inverse for division. Check reasonableness.

**Worked example:** 19×21 = 19×20+19=399; close to 400.

**Guided practice:** Choose an efficient method for 49×12: 50×12−12 → 588.

**Independent check:** 144÷12+19 → 31.

**Generator and feedback:** Mix only learned generators with fixed distribution and difficulty; no method hints during assessment, record accuracy by source skill. Benchmark score separate from mastery.


---

<a id="world-r"></a>

### World R — Fractions, decimals, percentages and ratios

#### R01 — Meaning of fractions

**Prerequisites:** A44,F15.  
**Objective:** Meaning of fractions — demonstrate the concept or technique independently.

**Teach:** A fraction a/b counts a equal parts when a whole is split into b equal parts; b cannot be zero.

**Worked example:** 3/4 means three of four equal pieces.

**Guided practice:** Show two shaded slices of a six-slice whole → 2/6.

**Independent check:** Four of five equal parts → 4/5.

**Generator and feedback:** Draw equal partitions with 2–12 parts; ask representation, not simplification unless requested.

#### R02 — Fractions on a number line

**Prerequisites:** R01,F05.  
**Objective:** Fractions on a number line — demonstrate the concept or technique independently.

**Teach:** Divide the interval from zero to one into equal steps. Fractions can exceed one.

**Worked example:** Three of four steps from zero is 3/4.

**Guided practice:** Five half-steps from zero → 5/2.

**Independent check:** Two thirds lies between which integers? → 0 and 1.

**Generator and feedback:** Use labeled rational ticks, denominator 2–8; grade exact rational positions.

#### R03 — Equivalent fractions

**Prerequisites:** R01,A46.  
**Objective:** Equivalent fractions — demonstrate the concept or technique independently.

**Teach:** Multiplying or dividing numerator and denominator by the same nonzero factor preserves the value.

**Worked example:** 1/2 = 3/6 by multiplying both by 3.

**Guided practice:** Complete 2/3 = ?/12: ×4 → 8.

**Independent check:** 3/5 = ?/20 → 12.

**Generator and feedback:** Construct equivalent pairs from small factors; reject changing only numerator.

#### R04 — Simplifying fractions

**Prerequisites:** R03,A46.  
**Objective:** Simplifying fractions — demonstrate the concept or technique independently.

**Teach:** Divide numerator and denominator by a common factor until they share none greater than one.

**Worked example:** 18/24 → 9/12 → 3/4.

**Guided practice:** Simplify 12/20: divide both by 4 → 3/5.

**Independent check:** 15/25 in simplest form → 3/5.

**Generator and feedback:** Generate reduced fraction then scale by 2–12; require reduced form explicitly; normalize signs.

#### R05 — Mixed and improper fractions

**Prerequisites:** R02,A49.  
**Objective:** Mixed and improper fractions — demonstrate the concept or technique independently.

**Teach:** A numerator at least as large as its denominator contains whole groups plus a remainder.

**Worked example:** 11/4 = 2 3/4.

**Guided practice:** 17/5: 3 groups of 5 and 2 left → 3 2/5.

**Independent check:** 2 1/3 as an improper fraction → 7/3.

**Generator and feedback:** Denominators 2–12, quotient 1–9; specify output form; explain whole × denominator + remainder.

#### R06 — Comparing fractions

**Prerequisites:** R03,R02.  
**Objective:** Comparing fractions — demonstrate the concept or technique independently.

**Teach:** For equal denominators compare numerators; for equal positive numerators the smaller denominator gives larger parts. Otherwise use equivalent fractions or benchmarks.

**Worked example:** 3/4 > 5/8 because 3/4=6/8.

**Guided practice:** Compare 5/6 and 2/3: 2/3=4/6 → 5/6 larger.

**Independent check:** Larger of 4/7 and 4/9 → 4/7.

**Generator and feedback:** Positive fractions, shared or related denominators first; require comparison only.

#### R07 — Adding and subtracting like fractions

**Prerequisites:** R01,A01.  
**Objective:** Adding and subtracting like fractions — demonstrate the concept or technique independently.

**Teach:** When pieces have the same size, add or subtract their counts; the denominator stays the same.

**Worked example:** 2/7+3/7=5/7.

**Guided practice:** 5/8−2/8 → 3/8.

**Independent check:** 1/9+4/9 → 5/9.

**Generator and feedback:** Same denominators 2–12; nonnegative differences initially. Do not add denominators.

#### R08 — Adding unlike fractions

**Prerequisites:** R03,R07.  
**Objective:** Adding unlike fractions — demonstrate the concept or technique independently.

**Teach:** Rename both fractions using a common denominator so pieces match.

**Worked example:** 1/3+1/4=4/12+3/12=7/12.

**Guided practice:** 1/2+1/6: 3/6+1/6 → 2/3.

**Independent check:** 3/7+2/5 → 29/35.

**Generator and feedback:** Related/small coprime denominators; common denominator ≤60 initially; grade exact equivalents.

#### R09 — Subtracting unlike fractions

**Prerequisites:** R08,A56.  
**Objective:** Subtracting unlike fractions — demonstrate the concept or technique independently.

**Teach:** Use equivalent fractions with a shared denominator, then subtract the numerators.

**Worked example:** 3/4−1/6=9/12−2/12=7/12.

**Guided practice:** 5/6−1/3: 5/6−2/6 → 1/2.

**Independent check:** 7/8−1/4 → 5/8.

**Generator and feedback:** Common denominator ≤60; later include negative results; do not subtract denominators.

#### R10 — Multiplying fractions

**Prerequisites:** R01,A35,R04.  
**Objective:** Multiplying fractions — demonstrate the concept or technique independently.

**Teach:** A fraction of a fraction is found by multiplying numerators and denominators; cancel shared factors first.

**Worked example:** 2/3×3/5=6/15=2/5.

**Guided practice:** 3/4×8/9: cancel 3 with 9 and 8 with 4 → 2/3.

**Independent check:** 5/6×3/10 → 1/4.

**Generator and feedback:** Small factors, include cancelable cases; show area model; grade rational.

#### R11 — Dividing fractions

**Prerequisites:** R10,A44.  
**Objective:** Dividing fractions — demonstrate the concept or technique independently.

**Teach:** Dividing asks how many divisor-sized portions fit. Multiply by the divisor's reciprocal to undo its scaling.

**Worked example:** 3/4÷1/2=3/4×2=3/2.

**Guided practice:** 2/3÷4/5: ×5/4 → 5/6.

**Independent check:** 5/8÷5/4 → 1/2.

**Generator and feedback:** Nonzero divisors, small denominators; flip only divisor; teach why product with reciprocal is one.

#### R12 — Mixed-number arithmetic

**Prerequisites:** R05,R08,R10,R11.  
**Objective:** Mixed-number arithmetic — demonstrate the concept or technique independently.

**Teach:** Convert mixed numbers into improper fractions before applying fraction rules, or separate whole and fraction parts for easy sums.

**Worked example:** 1 1/2+2 1/4=3+3/4=3 3/4.

**Guided practice:** 1 1/2×2/3: 3/2×2/3 → 1.

**Independent check:** 2 1/3−1 2/3 → 2/3.

**Generator and feedback:** Small mixed values, no lengthy arithmetic; output form explicit.

#### R13 — Decimal place value

**Prerequisites:** F09,R01.  
**Objective:** Decimal place value — demonstrate the concept or technique independently.

**Teach:** Digits after the decimal represent tenths, hundredths and thousandths, each a tenth of the place to its left.

**Worked example:** 3.75=3+7/10+5/100.

**Guided practice:** What is the value of 4 in 2.046? → 4/100=0.04.

**Independent check:** 0.6 as a fraction → 3/5.

**Generator and feedback:** Up to three decimal places, include zeros; accept exact values unless form specified.

#### R14 — Comparing and rounding decimals

**Prerequisites:** R13,R06.  
**Objective:** Comparing and rounding decimals — demonstrate the concept or technique independently.

**Teach:** Pad decimals with trailing zeroes to compare equal places. For rounding, use the next digit and the stated place.

**Worked example:** 0.7=0.70>0.65.

**Guided practice:** Round 3.746 to hundredths: next digit 6 → 3.75.

**Independent check:** Larger of 0.09 and 0.1 → 0.1.

**Generator and feedback:** Nonnegative terminating decimals, stated rounding place; do not compare number of digits.

#### R15 — Adding and subtracting decimals

**Prerequisites:** R13,A08,A17.  
**Objective:** Adding and subtracting decimals — demonstrate the concept or technique independently.

**Teach:** Combine matching place values; express in a common unit such as hundredths.

**Worked example:** 3.75+1.6=375 hundredths+160 hundredths=5.35.

**Guided practice:** 6.2−1.45: 620−145=475 hundredths → 4.75.

**Independent check:** 2.05+0.8 → 2.85.

**Generator and feedback:** ≤2 decimal places initially; bound scaled integers; avoid floating point grading.

#### R16 — Scaling decimals by powers of ten

**Prerequisites:** R13,A26,A47.  
**Objective:** Scaling decimals by powers of ten — demonstrate the concept or technique independently.

**Teach:** Multiplication by ten increases each digit's place value tenfold; division reverses it.

**Worked example:** 3.75×100=375.

**Guided practice:** 42.5÷10 → 4.25.

**Independent check:** 0.036×1,000 → 36.

**Generator and feedback:** Exact decimals up to 3 places, powers 10^±1…3; no append-zero shortcut.

#### R17 — Multiplying decimals

**Prerequisites:** R16,A39.  
**Objective:** Multiplying decimals — demonstrate the concept or technique independently.

**Teach:** Treat factors as integers temporarily and restore the total decimal scale.

**Worked example:** 3.75×1.6 = 375×16/1000 = 6.

**Guided practice:** 1.2×0.4: 12×4/100 → 0.48.

**Independent check:** 0.35×0.2 → 0.07.

**Generator and feedback:** Scaled integer products with friendly values; check magnitude; count decimal places in both factors.

#### R18 — Dividing decimals

**Prerequisites:** R16,A48,R11.  
**Objective:** Dividing decimals — demonstrate the concept or technique independently.

**Teach:** Scale numerator and divisor by the same power of ten; then divide.

**Worked example:** 4.8÷0.6 = 48÷6 = 8.

**Guided practice:** 1.5÷0.25: 150÷25 → 6.

**Independent check:** 3.6÷0.4 → 9.

**Generator and feedback:** Construct terminating exact quotients with bounded scaled values; never divisor zero.

#### R19 — Fraction-decimal conversion

**Prerequisites:** R03,R13,R18.  
**Objective:** Fraction-decimal conversion — demonstrate the concept or technique independently.

**Teach:** Divide numerator by denominator or rewrite denominator as a power of ten. Only reduced denominators with factors 2 and/or 5 terminate.

**Worked example:** 3/8 = 375/1000 = 0.375.

**Guided practice:** 7/16 = 0.4375 using half of 7/8=0.875.

**Independent check:** 5/8 as decimal → 0.625.

**Generator and feedback:** Teach halves, quarters, eighths, fifths, tenths, sixteenths; recurring fractions stay rational or explicitly approximate.

#### R20 — Meaning of percentage

**Prerequisites:** R13,R03.  
**Objective:** Meaning of percentage — demonstrate the concept or technique independently.

**Teach:** Percent means per hundred. 1% equals 1/100 or 0.01.

**Worked example:** 25% = 25/100 = 1/4.

**Guided practice:** Convert 0.4 to percent by ×100 → 40%.

**Independent check:** 75% as simplified fraction → 3/4.

**Generator and feedback:** Choose exact terminating values, clearly specify form; distinguish 0.4% and 40%.

#### R21 — Common percentages

**Prerequisites:** R20,A50,R16.  
**Objective:** Common percentages — demonstrate the concept or technique independently.

**Teach:** Use fractions and powers of ten: 50%=1/2, 25%=1/4, 10%=1/10, 5%=1/20, 12.5%=1/8.

**Worked example:** 12.5% of 640 = 640÷8=80.

**Guided practice:** 5% of 360: 10%=36, half → 18.

**Independent check:** 25% of 84 → 21.

**Generator and feedback:** Choose base divisible by denominator initially, later exact decimals; never apply percent as a whole multiplier.

#### R22 — Percentage decomposition

**Prerequisites:** R21,R15.  
**Objective:** Percentage decomposition — demonstrate the concept or technique independently.

**Teach:** Split an awkward percentage into easy pieces, compute each portion and add.

**Worked example:** 17% of 240 = 24+12+4.8=40.8.

**Guided practice:** 15% of 80: 8+4 → 12.

**Independent check:** 35% of 60 → 21.

**Generator and feedback:** Percentages 1–99, convenient base and exact decimals; hint useful splits.

#### R23 — Reverse percentages

**Prerequisites:** R20,R18.  
**Objective:** Reverse percentages — demonstrate the concept or technique independently.

**Teach:** If part = rate × whole, recover whole by dividing by rate.

**Worked example:** 42 is 15% of 280: 42÷0.15=280.

**Guided practice:** 18 is 25% of what? ×4 → 72.

**Independent check:** 30 is 12.5% of what? → 240.

**Generator and feedback:** Generate whole then rate and exact part; rate positive; clarify base.

#### R24 — Percentage change

**Prerequisites:** R22,R23.  
**Objective:** Percentage change — demonstrate the concept or technique independently.

**Teach:** Change relative to original value is change/original. New value after a rate change is original×(1±rate).

**Worked example:** 80 to 100 is +20/80=25%.

**Guided practice:** Reduce 120 by 15%: 120−18 → 102.

**Independent check:** 50 to 40: percent decrease → 20%.

**Generator and feedback:** Positive original, friendly changes, state increase/decrease; denominator original not final.

#### R25 — Successive changes and percentage points

**Prerequisites:** R24,R17.  
**Objective:** Successive changes and percentage points — demonstrate the concept or technique independently.

**Teach:** Apply rates to the current base each time. Percentage points are absolute differences between rates.

**Worked example:** 100 rises 20% then falls 20%: 120−24=96.

**Guided practice:** Rate moves 10%→15%: +5 percentage points, +50% relative.

**Independent check:** 200 falls 10% then rises 10% → 198.

**Generator and feedback:** Two simple changes; distinguish percentage points versus relative change in prompt.

#### R26 — Ratios and scaling

**Prerequisites:** R04,R10.  
**Objective:** Ratios and scaling — demonstrate the concept or technique independently.

**Teach:** A ratio compares quantities in a fixed order. Multiply or divide both by the same positive factor to preserve the ratio.

**Worked example:** 12:18=2:3.

**Guided practice:** Scale 3:5 so first is 12: ×4 → 12:20.

**Independent check:** Simplify 15:25 → 3:5.

**Generator and feedback:** Positive integer ratios; define order; require simplest form only when specified.

#### R27 — Proportional allocation

**Prerequisites:** R26,A48.  
**Objective:** Proportional allocation — demonstrate the concept or technique independently.

**Teach:** Add ratio parts, divide the total by that sum, then multiply each part by the unit share.

**Worked example:** Split 240 in 3:5: 8 parts, 30 each → 90 and 150.

**Guided practice:** Split 84 in 2:5: 12 per part → 24,60.

**Independent check:** Split 60 in 1:4 → 12,48.

**Generator and feedback:** Construct total as multiple of sum; labeled multi-field answers; do not divide by a single ratio number.

#### R28 — Unit rates and direct proportion

**Prerequisites:** R26,R18.  
**Objective:** Unit rates and direct proportion — demonstrate the concept or technique independently.

**Teach:** Find the amount per one unit, then multiply by the desired quantity when the rate stays constant.

**Worked example:** 6 items cost $18 → $3 each; 10 cost $30.

**Guided practice:** 4 kg cost $10; 6 kg cost 6×2.5 → $15.

**Independent check:** 8 tickets cost $32; 3 cost → $12.

**Generator and feedback:** Friendly unit prices and quantities, explicit constant rate; label units.

#### R29 — Inverse proportion

**Prerequisites:** R28,A39.  
**Objective:** Inverse proportion — demonstrate the concept or technique independently.

**Teach:** For fixed total work and equal constant rates, more workers means less time; workers×time stays constant.

**Worked example:** 4 workers take 6 hours; 8 take 3.

**Guided practice:** 3 identical taps fill in 12 min; 6 take → 6 min.

**Independent check:** 5 workers take 12 hours; 10 take → 6 hours.

**Generator and feedback:** State ideal equal rates/no interference; construct exact quotients; avoid assuming all real-world relationships are inverse.


---

<a id="world-p"></a>

### World P — Powers, roots and number theory

#### P01 — Powers and exponent notation

**Prerequisites:** A35,A60.  
**Objective:** Powers and exponent notation — demonstrate the concept or technique independently.

**Teach:** An integer positive exponent counts repeated factors, not repeated addition. Powers precede multiplication in an expression.

**Worked example:** 3⁴=3×3×3×3=81.

**Guided practice:** 2⁵: double five times from 1 → 32.

**Independent check:** 4² → 16.

**Generator and feedback:** Small bases and positive exponents with bounded results; distinguish 3⁴ from 3×4.

#### P02 — Squares and cubes

**Prerequisites:** P01,A39.  
**Objective:** Squares and cubes — demonstrate the concept or technique independently.

**Teach:** A square multiplies a number by itself; a cube multiplies three copies.

**Worked example:** 12²=144; 4³=64.

**Guided practice:** 15²=15×15=225.

**Independent check:** 7³ → 343.

**Generator and feedback:** Squares 0–25, cubes 0–10 initially; recall then methods; no arbitrary huge powers.

#### P03 — Powers of two and ten

**Prerequisites:** P01,A26,P04.  
**Objective:** Powers of two and ten — demonstrate the concept or technique independently.

**Teach:** Doubling increases a power of two by one exponent; powers of ten scale place value.

**Worked example:** 2⁸=256, 10⁴=10,000.

**Guided practice:** 2¹⁰=2×512 → 1,024.

**Independent check:** 2¹² → 4,096.

**Generator and feedback:** 2^0…16 and 10^0…6; zero exponent taught in P04.

#### P04 — Exponent laws

**Prerequisites:** P01,A46,R01.  
**Objective:** Exponent laws — demonstrate the concept or technique independently.

**Teach:** For the same nonzero base, multiplying powers adds exponents, dividing subtracts; a zero exponent gives one and negative exponents give reciprocals.

**Worked example:** 2⁵÷2³=2²=4; 2⁻²=1/4.

**Guided practice:** 3²×3³=3⁵ → 243.

**Independent check:** 5⁰ → 1.

**Generator and feedback:** Use same nonzero base, small integer exponents; do not add exponents across sums.

#### P05 — Squaring near a base

**Prerequisites:** P02,A39,A09.  
**Objective:** Squaring near a base — demonstrate the concept or technique independently.

**Teach:** Expand (b+d)²=b²+2bd+d², using an easy base.

**Worked example:** 103²=10,000+600+9=10,609.

**Guided practice:** 48²=2,500−200+4 → 2,304.

**Independent check:** 99² → 9,801.

**Generator and feedback:** Base 10/20/50/100, offset ±1…5, bounded; explain positive d² even below base.

#### P06 — Difference of squares

**Prerequisites:** P02,A39,A17.  
**Objective:** Difference of squares — demonstrate the concept or technique independently.

**Teach:** Symmetric factors (b−d)(b+d) equal b²−d² because the cross terms cancel.

**Worked example:** 48×52=50²−2²=2,496.

**Guided practice:** 97×103=100²−3² → 9,991.

**Independent check:** 39×41 → 1,599.

**Generator and feedback:** Construct symmetric factors about an easy midpoint; limit d; do not subtract twice the offset.

#### P07 — Perfect square and cube roots

**Prerequisites:** P02,A46,P05.  
**Objective:** Perfect square and cube roots — demonstrate the concept or technique independently.

**Teach:** A principal square root is the nonnegative number whose square is the input; a cube root reverses cubing.

**Worked example:** √144=12; ∛125=5.

**Guided practice:** √1849: 43²=(40+3)²=1849 → 43 (use P05 for larger roots).

**Independent check:** √225 → 15.

**Generator and feedback:** Generate from known integer roots; start ≤25, larger after P05; negative cube roots only after signed powers.

#### P08 — Simplifying radicals

**Prerequisites:** P07,R10.  
**Objective:** Simplifying radicals — demonstrate the concept or technique independently.

**Teach:** Separate a perfect-square factor from a nonnegative radicand: √(a²b)=a√b for a≥0.

**Worked example:** √72=√(36×2)=6√2.

**Guided practice:** √48=√(16×3) → 4√3.

**Independent check:** √50 → 5√2.

**Generator and feedback:** Construct a²b with squarefree b≤15; exact restricted symbolic parser; no forced decimal.

#### P09 — Estimating roots

**Prerequisites:** P07,P02.  
**Objective:** Estimating roots — demonstrate the concept or technique independently.

**Teach:** Locate the input between adjacent perfect squares and infer a bound; refine only when requested.

**Worked example:** √50 lies between 7 and 8 since 49<50<64.

**Guided practice:** √80 lies between 8²=64 and 9²=81 → 8 and 9.

**Independent check:** Between consecutive integers for √30 → 5 and 6.

**Generator and feedback:** Generate nonsquare n from neighboring squares; labeled bounds; no arbitrary decimal tolerance.

#### P10 — Exact logarithms

**Prerequisites:** P04,P03.  
**Objective:** Exact logarithms — demonstrate the concept or technique independently.

**Teach:** A logarithm asks for the exponent: log_b(x)=y means b^y=x, where b>0, b≠1 and x>0.

**Worked example:** log₂(128)=7 because 2⁷=128.

**Guided practice:** log₁₀(1000) → 3.

**Independent check:** log₃(81) → 4.

**Generator and feedback:** Construct x=b^k for b=2,3,5,10 and small k; include reciprocals after P04. Avoid arbitrary exact logs.

#### P11 — Logarithm laws

**Prerequisites:** P10,P04.  
**Objective:** Logarithm laws — demonstrate the concept or technique independently.

**Teach:** Products inside a log become sums, quotients become differences, and positive arguments raised to powers multiply the log.

**Worked example:** log₂(8×4)=3+2=5.

**Guided practice:** log₃(81/3)=4−1 → 3.

**Independent check:** log₂(4³) → 6.

**Generator and feedback:** Positive exact power arguments; no log(a+b) shortcut; support symbolic simplification only with restricted grammar.

#### P12 — Factors and multiples

**Prerequisites:** A49,A35.  
**Objective:** Factors and multiples — demonstrate the concept or technique independently.

**Teach:** A factor divides a number exactly; a multiple is a product of the number and an integer.

**Worked example:** 6 is a factor of 24; 24 is a multiple of 6.

**Guided practice:** Is 7 a factor of 35? 7×5=35 → yes.

**Independent check:** Smallest positive multiple of 9 greater than 20 → 27.

**Generator and feedback:** Positive numbers ≤120; zero convention explicit when relevant; don't swap factor and multiple.

#### P13 — Divisibility by 2, 5 and 10

**Prerequisites:** P12,F13.  
**Objective:** Divisibility by 2, 5 and 10 — demonstrate the concept or technique independently.

**Teach:** The last digit determines divisibility by these divisors because ten is a multiple of each.

**Worked example:** 135 ends in 5: divisible by 5, not 2 or 10.

**Guided practice:** Is 248 divisible by 2? Last digit 8 → yes.

**Independent check:** Is 470 divisible by 10? → yes.

**Generator and feedback:** Integers ≤9999; one rule per question, then mixed; don't rely on first digit.

#### P14 — Divisibility by 3 and 9

**Prerequisites:** P12,A11.  
**Objective:** Divisibility by 3 and 9 — demonstrate the concept or technique independently.

**Teach:** Each power of ten leaves remainder 1 modulo 3 and 9, so the digit sum has the same divisibility.

**Worked example:** 729: 7+2+9=18, divisible by both 3 and 9.

**Guided practice:** 123: digit sum 6 → divisible by 3, not 9.

**Independent check:** Is 342 divisible by 9? → yes.

**Generator and feedback:** 2–4 digits; include near misses; divisibility by 3 does not imply by 9.

#### P15 — Divisibility by 4, 8 and 6

**Prerequisites:** P12,A50,P14.  
**Objective:** Divisibility by 4, 8 and 6 — demonstrate the concept or technique independently.

**Teach:** For 4 use last two digits, for 8 last three, since 100 or 1000 is divisible by the respective divisor; 6 requires both 2 and 3.

**Worked example:** 1,236 ends in 36, divisible by 4.

**Guided practice:** 312 divisible by 6? Even, sum 6 → yes (requires P14).

**Independent check:** Is 1,024 divisible by 8? → yes.

**Generator and feedback:** Numbers with tractable last digits; 6 only after P14; test both conditions.

#### P16 — Divisibility by 11

**Prerequisites:** P12,A17.  
**Objective:** Divisibility by 11 — demonstrate the concept or technique independently.

**Teach:** Alternating digit sums differ by a multiple of 11 exactly when the number is divisible by 11, since 10≡−1 modulo 11.

**Worked example:** 121: 1−2+1=0 → divisible.

**Guided practice:** Is 352 divisible? 3−5+2=0 → yes.

**Independent check:** Is 143 divisible by 11? → yes.

**Generator and feedback:** 2–4 digits; include signed alternating sums and multiples of 11; zero counts.

#### P17 — Primes and factorization

**Prerequisites:** P12,P13,P14.  
**Objective:** Primes and factorization — demonstrate the concept or technique independently.

**Teach:** A prime has exactly two positive divisors, one and itself. Composite numbers factor into primes. One is neither.

**Worked example:** 36=2×2×3×3.

**Guided practice:** Factor 30: 2×15=2×3×5.

**Independent check:** Prime factorization of 42 → 2×3×7.

**Generator and feedback:** Numbers 2–100; primality test with small factors up to root; accept unordered prime factors.

#### P18 — Greatest common divisor

**Prerequisites:** P17,A46.  
**Objective:** Greatest common divisor — demonstrate the concept or technique independently.

**Teach:** The GCD is the largest positive integer dividing both. Use common prime factors or divide with remainders.

**Worked example:** GCD(18,24)=6.

**Guided practice:** GCD(12,20): common 2×2 → 4.

**Independent check:** GCD(15,25) → 5.

**Generator and feedback:** Positive pairs ≤100; include coprime pairs; do not return a merely common divisor.

#### P19 — Least common multiple

**Prerequisites:** P18,A39.  
**Objective:** Least common multiple — demonstrate the concept or technique independently.

**Teach:** The LCM is the smallest positive number divisible by both; take each prime to its largest needed exponent.

**Worked example:** LCM(6,8)=24.

**Guided practice:** LCM(12,18): 2²×3² → 36.

**Independent check:** LCM(4,10) → 20.

**Generator and feedback:** Positive pairs, bounded LCM≤240; distinguish GCD and LCM.

#### P20 — Modular arithmetic and cycles

**Prerequisites:** A49,P01.  
**Objective:** Modular arithmetic and cycles — demonstrate the concept or technique independently.

**Teach:** Two integers are congruent modulo d if their remainders match. Replace values by remainders before adding or multiplying.

**Worked example:** 123² mod 10 = 3² mod 10 = 9.

**Guided practice:** 17×19 mod 5: 2×4=8 → 3.

**Independent check:** 2⁶ mod 10 → 4.

**Generator and feedback:** Small modulus 2–12, positive remainder convention; powers with short cycles; define congruence notation.


---

<a id="world-n"></a>

### World N — Number sense and estimation

#### N01 — Magnitude benchmarks

**Prerequisites:** F11,F22,A19.  
**Objective:** Magnitude benchmarks — demonstrate the concept or technique independently.

**Teach:** Compare against easy anchors such as 10, 100 and 1,000 rather than calculate precisely.

**Worked example:** 487 is just below 500 and between 100 and 1,000.

**Guided practice:** Which is closer to 1,000, 850 or 1,090? Distances 150 and 90 → 1,090.

**Independent check:** Closest to 500: 490 or 530 → 490.

**Generator and feedback:** Choose anchors and unique nearest candidate; require comparison not unnecessary exactness.

#### N02 — Estimating sums and differences

**Prerequisites:** F23,A08,A17.  
**Objective:** Estimating sums and differences — demonstrate the concept or technique independently.

**Teach:** Round each input to a stated place and perform the simpler operation; the result is approximate.

**Worked example:** 387+596 ≈ 400+600=1,000.

**Guided practice:** Estimate 731−286 by nearest hundred: 700−300 → 400.

**Independent check:** Estimate 198+403 by nearest hundred → 600.

**Generator and feedback:** Explicit rounding method, grade its result not exact answer; discuss cancellation in close differences.

#### N03 — Estimating products

**Prerequisites:** A38,F22.  
**Objective:** Estimating products — demonstrate the concept or technique independently.

**Teach:** Round factors to convenient scales and multiply. Check order of magnitude before refining.

**Worked example:** 397×51 ≈ 400×50=20,000.

**Guided practice:** 198×51 ≈ 200×50 → 10,000.

**Independent check:** Estimate 61×39 by nearest ten → 2,400.

**Generator and feedback:** Explicit rounding rule or predeclared interval; use bounded products and unique choices.

#### N04 — Estimating quotients

**Prerequisites:** A48,N01.  
**Objective:** Estimating quotients — demonstrate the concept or technique independently.

**Teach:** Replace dividend and divisor with convenient nearby values; avoid rounding divisor to zero.

**Worked example:** 803÷19 ≈ 800÷20=40.

**Guided practice:** Estimate 598÷29 using 600 and 30 → 20.

**Independent check:** Estimate 1,198÷39 using 1,200 and 40 → 30.

**Generator and feedback:** Specify rounded values or method; positive divisor; don't claim exact equality.

#### N05 — Significant figures and precision

**Prerequisites:** N02,N03,R14.  
**Objective:** Significant figures and precision — demonstrate the concept or technique independently.

**Teach:** Significant figures describe meaningful digits beginning at the first nonzero digit. Round to match requested precision.

**Worked example:** 3,746 to two significant figures = 3,700.

**Guided practice:** 0.04763 to two significant figures → 0.048.

**Independent check:** 12,649 to three significant figures → 12,600.

**Generator and feedback:** Use exact decimal string rounding; specify significant figures, not decimal places; accept notation preserving requested precision.

#### N06 — Error and tolerance

**Prerequisites:** N02,R24.  
**Objective:** Error and tolerance — demonstrate the concept or technique independently.

**Teach:** Absolute error is distance from reference; relative error divides that distance by the reference magnitude.

**Worked example:** Estimate 98 versus 100: absolute error 2, relative error 2%.

**Guided practice:** Estimate 210 versus 200: error 10/200 → 5%.

**Independent check:** Absolute error of 49 vs 53 → 4.

**Generator and feedback:** Nonzero reference for relative error, friendly values; don't confuse error with estimate itself.

#### N07 — Checking answers

**Prerequisites:** A46,A17,P13.  
**Objective:** Checking answers — demonstrate the concept or technique independently.

**Teach:** Use inverse operations, parity, last digits and bounds to reject impossible answers without redoing every calculation.

**Worked example:** 37×24 must be even and near 900; 887 is impossible.

**Guided practice:** Check 96÷8=13: 13×8=104≠96 → false.

**Independent check:** Could 23×17 end in 2? → no.

**Generator and feedback:** Construct incorrect distractors violating a specified invariant; note passing a check does not prove correctness.

#### N08 — Units and dimensional analysis

**Prerequisites:** R28,R16.  
**Objective:** Units and dimensional analysis — demonstrate the concept or technique independently.

**Teach:** Convert quantities using stated conversion factors and cancel matching units.

**Worked example:** 2.5 km = 2,500 m using 1 km=1,000 m.

**Guided practice:** 90 minutes in hours: 90÷60 → 1.5 h.

**Independent check:** 3.2 kg in g → 3,200 g.

**Generator and feedback:** Provide conversion facts in teaching, use metric/time exact conversions; label required units.

#### N09 — Scale and rates

**Prerequisites:** N08,R28.  
**Objective:** Scale and rates — demonstrate the concept or technique independently.

**Teach:** A rate combines different units. Multiply by time or quantity to recover a total, or divide to recover rate.

**Worked example:** 60 km/h for 2.5 h → 150 km.

**Guided practice:** 120 km in 2 h → 60 km/h.

**Independent check:** At 4 pages/min for 15 min → 60 pages.

**Generator and feedback:** Exact convenient units; distinguish per-unit rate from total.

#### N10 — Fermi estimation

**Prerequisites:** N03,N06,R28.  
**Objective:** Fermi estimation — demonstrate the concept or technique independently.

**Teach:** Break an uncertain question into plausible factors, state assumptions, and check units. There may be many defensible answers.

**Worked example:** 100 homes × 2 residents × 3 meals/day ≈ 600 meals/day.

**Guided practice:** Given 200 students × 2 coffees/week, estimate weekly coffees → 400.

**Independent check:** Given 80 homes and 1.5 cars/home on average, estimate cars → 120.

**Generator and feedback:** Grade fixed-assumption prompts exactly or by stated range; open assumptions use rubric/self-reflection, not automatic mastery.


---

<a id="world-l"></a>

### World L — Algebra and functions

#### L01 — Variables and substitution

**Prerequisites:** A60,F17.  
**Objective:** Variables and substitution — demonstrate the concept or technique independently.

**Teach:** A variable represents a number. Substitute the supplied value and evaluate with normal precedence.

**Worked example:** For x=4, 3x+2=12+2=14.

**Guided practice:** For a=5, 2a−3 → 7.

**Independent check:** For x=3, 4x+1 → 13.

**Generator and feedback:** Small integer values and expressions; teach implied multiplication; grade numeric result.

#### L02 — Combining like terms

**Prerequisites:** L01,A56.  
**Objective:** Combining like terms — demonstrate the concept or technique independently.

**Teach:** Like terms share the same variable part; combine their coefficients, not their exponents.

**Worked example:** 3x+5x=8x.

**Guided practice:** 7a−2a+3a → 8a.

**Independent check:** 4x+2x−x → 5x.

**Generator and feedback:** Single-variable linear expressions, small signed coefficients; symbolic canonical coefficient; do not combine unlike terms.

#### L03 — One-step equations

**Prerequisites:** L01,F15,A12.  
**Objective:** One-step equations — demonstrate the concept or technique independently.

**Teach:** Keep equality balanced by performing the same inverse operation on both sides.

**Worked example:** x+7=12 → x=5.

**Guided practice:** 4x=20: divide both by 4 → x=5.

**Independent check:** x−9=6 → 15.

**Generator and feedback:** Generate known integer solution then equation; nonzero multipliers; check by substitution.

#### L04 — Two-step linear equations

**Prerequisites:** L03,A60.  
**Objective:** Two-step linear equations — demonstrate the concept or technique independently.

**Teach:** Undo operations in reverse order while keeping both sides equal.

**Worked example:** 3x+17=41 → 3x=24 → x=8.

**Guided practice:** 5x−4=21: add 4, divide by 5 → 5.

**Independent check:** 4x+3=31 → x=7.

**Generator and feedback:** Generate from small integer x and nonzero a; allow signed values after A59.

#### L05 — Equations with variables on both sides

**Prerequisites:** L04,L02.  
**Objective:** Equations with variables on both sides — demonstrate the concept or technique independently.

**Teach:** Collect variable terms on one side and constants on the other, then divide by the resulting nonzero coefficient.

**Worked example:** 5x+2=3x+10 → 2x=8 → x=4.

**Guided practice:** 7x−3=4x+9 → 3x=12 → 4.

**Independent check:** 6x+1=2x+17 → 4.

**Generator and feedback:** Construct distinct coefficients and known solution; no identity/no-solution until explicitly taught.

#### L06 — Inequalities

**Prerequisites:** L03,A55.  
**Objective:** Inequalities — demonstrate the concept or technique independently.

**Teach:** An inequality describes a set of values. Adding/subtracting preserves direction; multiplying or dividing by a negative reverses it.

**Worked example:** −2x<6 → x>−3.

**Guided practice:** x+4≤9 → x≤5.

**Independent check:** −3x≥12 → x≤−4.

**Generator and feedback:** Simple one/two-step bounds; exact symbolic inequality with orientation equivalence; teach sign flip via number line.

#### L07 — Distributive property and expansion

**Prerequisites:** L02,A36.  
**Objective:** Distributive property and expansion — demonstrate the concept or technique independently.

**Teach:** Multiply the outside factor by every term inside the parentheses.

**Worked example:** 3(x+4)=3x+12.

**Guided practice:** −2(x−5)=−2x+10.

**Independent check:** 4(x+3) → 4x+12.

**Generator and feedback:** Small linear expressions; grade equivalent expanded polynomial, not string matching.

#### L08 — Binomial products

**Prerequisites:** L07,P02.  
**Objective:** Binomial products — demonstrate the concept or technique independently.

**Teach:** Every term in one binomial multiplies each term in the other; combine like terms.

**Worked example:** (x+2)(x+3)=x²+5x+6.

**Guided practice:** (x+4)²=x²+8x+16.

**Independent check:** (x+1)(x+5) → x²+6x+5.

**Generator and feedback:** Monic small integer binomials; signed later; include middle cross term.

#### L09 — Factoring

**Prerequisites:** L07,L08,P06.  
**Objective:** Factoring — demonstrate the concept or technique independently.

**Teach:** Factoring reverses expansion; extract common factors or find a pair with the required sum and product.

**Worked example:** x²+5x+6=(x+2)(x+3).

**Guided practice:** x²−16=(x−4)(x+4).

**Independent check:** x²+7x+12 → (x+3)(x+4).

**Generator and feedback:** Generate from known integer factors; require factor form, accept reversed order; no arbitrary irreducible quadratics.

#### L10 — Solving factorable quadratics

**Prerequisites:** L09,L03.  
**Objective:** Solving factorable quadratics — demonstrate the concept or technique independently.

**Teach:** If a product equals zero, at least one factor is zero. Factor and solve both simple equations.

**Worked example:** x²−9=0 → (x−3)(x+3)=0 → x=±3.

**Guided practice:** x²−5x+6=0 → roots 2 and 3.

**Independent check:** x²−x−6=0 → −2,3.

**Generator and feedback:** Construct integer roots, accept unordered set, include repeated roots; do not divide away a possible zero root.

#### L11 — Small systems of equations

**Prerequisites:** L04,L02.  
**Objective:** Small systems of equations — demonstrate the concept or technique independently.

**Teach:** A solution satisfies both equations. Add/subtract equations to cancel one variable or substitute a known expression.

**Worked example:** x+y=12, x−y=4: 2x=16, x=8,y=4.

**Guided practice:** a+b=10,a−b=2 → a=6,b=4.

**Independent check:** x+y=14,x−y=6 → x=10,y=4.

**Generator and feedback:** Construct integer solutions, nonsingular small systems; labeled answers; verify both equations.

#### L12 — Arithmetic sequences

**Prerequisites:** F24,A39.  
**Objective:** Arithmetic sequences — demonstrate the concept or technique independently.

**Teach:** A constant difference d adds each step. The nth term equals first+(n−1)d.

**Worked example:** 2,5,8,…: 10th term=2+9×3=29.

**Guided practice:** 4,9,14,… sixth term=4+5×5 → 29.

**Independent check:** 7,11,15,… fifth term → 23.

**Generator and feedback:** Explicit first index, constant step; small n; avoid n vs n−1 error.

#### L13 — Arithmetic series

**Prerequisites:** L12,A53.  
**Objective:** Arithmetic series — demonstrate the concept or technique independently.

**Teach:** Pair first and last terms to see that sum = number of terms × average of endpoints.

**Worked example:** 1+…+10 = 10×11/2=55.

**Guided practice:** Sum 2+4+6+8+10: 5×6 → 30.

**Independent check:** Sum 1 through 20 → 210.

**Generator and feedback:** Generate finite arithmetic sequence, n≤30; average may be half-integer; grade exact.

#### L14 — Geometric sequences

**Prerequisites:** P01,F24.  
**Objective:** Geometric sequences — demonstrate the concept or technique independently.

**Teach:** Each term multiplies by a fixed ratio r. The nth term is first×r^(n−1).

**Worked example:** 3,6,12,… fifth term =3×2⁴=48.

**Guided practice:** 2,6,18,… fourth term → 54.

**Independent check:** 5,10,20,… fifth term → 80.

**Generator and feedback:** Ratios 2,3,1/2, simple terms and small n; explain difference vs ratio.

#### L15 — Finite geometric sums

**Prerequisites:** L14,P04.  
**Objective:** Finite geometric sums — demonstrate the concept or technique independently.

**Teach:** Multiply a finite sum by its ratio and subtract the original to cancel middle terms; for ratio r≠1, sum=a(1−r^n)/(1−r).

**Worked example:** 1+2+4+8=15; doubling gives 2+4+8+16, difference 15.

**Guided practice:** 3+6+12+24=3×(16−1) → 45.

**Independent check:** 1+3+9+27 → 40.

**Generator and feedback:** Small n and ratio 2 or 3 initially; r=1 handled as na; don't use infinite formula on finite sums.

#### L16 — Functions and notation

**Prerequisites:** L01.  
**Objective:** Functions and notation — demonstrate the concept or technique independently.

**Teach:** A function assigns exactly one output to each allowed input. f(x) names the output at x, not f times x.

**Worked example:** f(x)=2x+1 gives f(3)=7.

**Guided practice:** g(t)=t² (after P02), g(4) → 16.

**Independent check:** f(x)=3x−2, f(5) → 13.

**Generator and feedback:** Simple function evaluation, explicit domain if needed; reject treating f as a factor.

#### L17 — Compositions and inverse functions

**Prerequisites:** L16,L04.  
**Objective:** Compositions and inverse functions — demonstrate the concept or technique independently.

**Teach:** Composition feeds one output into another. An inverse reverses a one-to-one function on its stated domain.

**Worked example:** f(x)=2x+1, g(x)=x−3: f(g(5))=f(2)=5.

**Guided practice:** For f(x)=3x+2, recover input producing 14: (14−2)/3 → 4.

**Independent check:** f(x)=x+4,g(x)=2x; g(f(3)) → 14.

**Generator and feedback:** Linear functions with nonzero slopes; distinguish composition order; inverse notation not reciprocal.

#### L18 — Linear graphs and slope

**Prerequisites:** L16,L04,R28.  
**Objective:** Linear graphs and slope — demonstrate the concept or technique independently.

**Teach:** Slope is change in output divided by change in input; y=mx+b has slope m and vertical intercept b.

**Worked example:** y=3x+2: slope 3, intercept 2.

**Guided practice:** Points (1,4),(3,10): slope (10−4)/(3−1) → 3.

**Independent check:** Slope through (0,5),(2,1) → −2.

**Generator and feedback:** Small coordinates, distinct x; show labeled axes; vertical line explicitly undefined.


---

<a id="world-g"></a>

### World G — Geometry and trigonometry

#### G01 — Angles and degrees

**Prerequisites:** F05,A08.  
**Objective:** Angles and degrees — demonstrate the concept or technique independently.

**Teach:** An angle measures rotation between rays. A right angle is 90°, a straight angle 180°, and a full turn 360°.

**Worked example:** A quarter turn is 90°.

**Guided practice:** Half of a straight angle: 180÷2 → 90°.

**Independent check:** Three quarter turns → 270°.

**Generator and feedback:** Draw unambiguous labeled rays/arcs; ask angle facts, not visual measurement from an imprecise sketch.

#### G02 — Complementary and supplementary angles

**Prerequisites:** G01,A17.  
**Objective:** Complementary and supplementary angles — demonstrate the concept or technique independently.

**Teach:** Complementary angles sum to 90°; supplementary angles sum to 180°.

**Worked example:** Complement of 35° is 55°.

**Guided practice:** Supplement of 115°: 180−115 → 65°.

**Independent check:** Complement of 28° → 62°.

**Generator and feedback:** Angles within target; specify relationship, distinguish 90 and 180.

#### G03 — Triangle angle sum

**Prerequisites:** G02,A11.  
**Objective:** Triangle angle sum — demonstrate the concept or technique independently.

**Teach:** The interior angles of a Euclidean triangle sum to 180°. Subtract the two known angles to find the third.

**Worked example:** 50°+60° leaves 70°.

**Guided practice:** Angles 40°, 90°: 180−130 → 50°.

**Independent check:** Angles 45°, 65°: third → 70°.

**Generator and feedback:** Generate positive triples summing to 180; specify Euclidean plane.

#### G04 — Perimeter

**Prerequisites:** A11,A24.  
**Objective:** Perimeter — demonstrate the concept or technique independently.

**Teach:** Perimeter is total boundary length. Rectangles have two equal pairs of sides, so perimeter=2(l+w).

**Worked example:** Rectangle 8 by 5: 2×13=26.

**Guided practice:** Square side 7: four sides → 28.

**Independent check:** Rectangle 9 by 4 → 26.

**Generator and feedback:** Small lengths; distinguish length units from square units and perimeter from area.

#### G05 — Rectangle and triangle area

**Prerequisites:** A35,A39.  
**Objective:** Rectangle and triangle area — demonstrate the concept or technique independently.

**Teach:** Area counts square units. Rectangle area is length×width. A triangle is half a rectangle/parallelogram of same base and perpendicular height.

**Worked example:** Triangle base 8, height 6: 8×6÷2=24.

**Guided practice:** Rectangle 9 by 7 → 63.

**Independent check:** Triangle base 12, height 5 → 30.

**Generator and feedback:** Friendly dimensions, perpendicular height explicit; exact rational halves permitted.

#### G06 — Composite area and symmetry

**Prerequisites:** G05,A17.  
**Objective:** Composite area and symmetry — demonstrate the concept or technique independently.

**Teach:** Break a shape into nonoverlapping simpler pieces, or subtract missing area from a larger shape.

**Worked example:** A 10×8 rectangle minus a 3×2 corner: 80−6=74.

**Guided practice:** Two disjoint rectangles 4×5 and 3×2: 20+6 → 26.

**Independent check:** 8×8 square missing 2×3 corner → 58.

**Generator and feedback:** Diagrams with labeled dimensions and consistent shapes; no overlap unless explicitly subtracted.

#### G07 — Volume and surface area

**Prerequisites:** G05,P02.  
**Objective:** Volume and surface area — demonstrate the concept or technique independently.

**Teach:** Volume counts cubic units, so cuboid volume=lwh. Surface area adds the areas of its six faces.

**Worked example:** 2×3×4 cuboid: volume 24; surface 2(6+8+12)=52.

**Guided practice:** Cube side 3: volume 27, surface 6×9 → 54.

**Independent check:** Cuboid 2×5×6 volume → 60.

**Generator and feedback:** Dimensions 1–12, friendly products; explicitly ask volume or surface, correct units.

#### G08 — Similar triangles

**Prerequisites:** R26,G03.  
**Objective:** Similar triangles — demonstrate the concept or technique independently.

**Teach:** Similar shapes have equal corresponding angles and proportional side lengths. Use matching sides to find scale.

**Worked example:** Sides 3,4,5 scaled by 2 become 6,8,10.

**Guided practice:** Corresponding short sides 4 and 12, other original side 5 → 15.

**Independent check:** Scale factor 3/2 applied to side 8 → 12.

**Generator and feedback:** State similarity and corresponding sides; construct exact ratios; don't assume merely similar-looking diagrams are similar.

#### G09 — Pythagorean theorem

**Prerequisites:** P02,P07,G03.  
**Objective:** Pythagorean theorem — demonstrate the concept or technique independently.

**Teach:** For a right triangle, squared hypotenuse equals the sum of squared legs. The hypotenuse is opposite the right angle.

**Worked example:** Legs 9,12: 81+144=225; √225=15.

**Guided practice:** Hypotenuse 13, leg 5: √(169−25) → 12.

**Independent check:** Legs 6,8 → 10.

**Generator and feedback:** Use integer triples and scaled triples initially; allow exact radicals after P08. Do not add legs directly.

#### G10 — Coordinate geometry

**Prerequisites:** L18,R15.  
**Objective:** Coordinate geometry — demonstrate the concept or technique independently.

**Teach:** Coordinates locate a point. Midpoint averages each coordinate; slope is rise/run.

**Worked example:** Midpoint of (2,4) and (6,8) is (4,6).

**Guided practice:** Slope between (1,2),(3,6): 4/2 → 2.

**Independent check:** Midpoint of (0,2),(4,6) → (2,4).

**Generator and feedback:** Small integer coordinates, labeled pair; vertical slope undefined.

#### G11 — Coordinate distance

**Prerequisites:** G09,G10.  
**Objective:** Coordinate distance — demonstrate the concept or technique independently.

**Teach:** Horizontal and vertical differences form legs of a right triangle, so distance is √(Δx²+Δy²).

**Worked example:** From (1,1) to (4,5): √(9+16)=5.

**Guided practice:** From (0,0) to (6,8): √100 → 10.

**Independent check:** From (2,3) to (5,7) → 5.

**Generator and feedback:** Choose coordinate differences forming triples or axis-aligned distances; exact radicals later.

#### G12 — Radians

**Prerequisites:** G01,R10.  
**Objective:** Radians — demonstrate the concept or technique independently.

**Teach:** A radian measures angle by arc length divided by radius. The constant π is the ratio of a circle’s circumference to its diameter. One full revolution is 2π radians, equivalent to 360°.

**Worked example:** 180°=π radians, 90°=π/2.

**Guided practice:** Convert 60°: 60/180×π → π/3.

**Independent check:** 45° in radians → π/4.

**Generator and feedback:** Standard multiples of 15°, 30°,45°; accept equivalent symbolic fractions of π; do not require decimal π.

#### G13 — Right-triangle trigonometric ratios

**Prerequisites:** G09,R04.  
**Objective:** Right-triangle trigonometric ratios — demonstrate the concept or technique independently.

**Teach:** Relative to an acute angle, sine=opposite/hypotenuse, cosine=adjacent/hypotenuse, tangent=opposite/adjacent.

**Worked example:** Opposite 3, adjacent 4, hypotenuse 5: sin=3/5.

**Guided practice:** For same triangle, cosine → 4/5.

**Independent check:** Tangent with opposite 5 and adjacent 12 → 5/12.

**Generator and feedback:** Explicit reference angle, right triangle; grade exact rational; do not confuse opposite with adjacent.

#### G14 — Standard angle values

**Prerequisites:** G12,G13,G08,P08.  
**Objective:** Standard angle values — demonstrate the concept or technique independently.

**Teach:** Use special right triangles: 30–60–90 sides 1:√3:2; 45–45–90 sides 1:1:√2.

**Worked example:** sin 30°=1/2; cos 60°=1/2.

**Guided practice:** tan 45°=1/1 → 1.

**Independent check:** sin 60° → √3/2.

**Generator and feedback:** Angles 0°,30°,45°,60°,90° after endpoint explanation; undefined tan 90°; exact symbolic forms.

#### G15 — Unit circle and quadrant signs

**Prerequisites:** G14,G10.  
**Objective:** Unit circle and quadrant signs — demonstrate the concept or technique independently.

**Teach:** The unit-circle point at angle θ is (cos θ,sin θ). Signs follow x and y coordinates by quadrant.

**Worked example:** At 150° the reference angle is 30°, sin=1/2, cos=−√3/2.

**Guided practice:** At 225°, both coordinates negative; sin → −√2/2.

**Independent check:** cos 120° → −1/2.

**Generator and feedback:** Standard angles including axes, degrees/radians explicit; do not confuse reference and full angle.

#### G16 — Basic trigonometric identities

**Prerequisites:** G15,P02,L08.  
**Objective:** Basic trigonometric identities — demonstrate the concept or technique independently.

**Teach:** A unit-circle point obeys x²+y²=1, hence sin²θ+cos²θ=1. Tangent is sin/cos when cosine is nonzero.

**Worked example:** If sin θ=3/5 and θ acute, cos θ=√(1−9/25)=4/5.

**Guided practice:** Acute angle with cos=12/13: sin → 5/13.

**Independent check:** sin²30°+cos²30° → 1.

**Generator and feedback:** Use triples and standard angles; specify quadrant when recovering sign; no division by zero.


---

<a id="world-s"></a>

### World S — Probability, statistics and combinatorics

#### S01 — Sample spaces and simple probability

**Prerequisites:** R01,R04.  
**Objective:** Sample spaces and simple probability — demonstrate the concept or technique independently.

**Teach:** A sample space lists possible outcomes. With equally likely outcomes, probability is favorable outcomes divided by all outcomes.

**Worked example:** Fair die: P(even)=3/6=1/2.

**Guided practice:** Fair coin: P(heads)=1/2.

**Independent check:** Fair die: P(5 or 6) → 1/3.

**Generator and feedback:** Small explicitly equally likely sample spaces; otherwise supply weights. Do not assume all outcomes are equally likely.

#### S02 — Complement rule

**Prerequisites:** S01,R09.  
**Objective:** Complement rule — demonstrate the concept or technique independently.

**Teach:** An event and its complement cover all possibilities without overlap, so P(not A)=1−P(A).

**Worked example:** If rain probability is 1/4, no rain is 3/4.

**Guided practice:** P(not rolling a 6) on fair die → 5/6.

**Independent check:** P(not A) when P(A)=0.3 → 0.7.

**Generator and feedback:** Exact probabilities; specify exhaustive binary complement, never negative.

#### S03 — Independent events

**Prerequisites:** S01,R10.  
**Objective:** Independent events — demonstrate the concept or technique independently.

**Teach:** Independence means learning one outcome does not alter the probability of the other. Multiply probabilities for both.

**Worked example:** Two independent fair heads: 1/2×1/2=1/4.

**Guided practice:** Two independent fair die sixes → 1/36.

**Independent check:** Independent events with probabilities 1/3 and 1/2; both → 1/6.

**Generator and feedback:** Independence stated, small fractions; not add probabilities for both.

#### S04 — At least one success

**Prerequisites:** S03,S02.  
**Objective:** At least one success — demonstrate the concept or technique independently.

**Teach:** For independent trials, calculate none and subtract from one.

**Worked example:** At least one head in three fair flips: 1−1/8=7/8.

**Guided practice:** At least one six in two fair independent rolls: 1−25/36 → 11/36.

**Independent check:** At least one head in two flips → 3/4.

**Generator and feedback:** 2–4 independent trials with convenient probabilities; distinguish exactly one from at least one.

#### S05 — Union and overlap

**Prerequisites:** S01,R08.  
**Objective:** Union and overlap — demonstrate the concept or technique independently.

**Teach:** For A or B (inclusive), add probabilities and subtract overlap because it was counted twice.

**Worked example:** P(A)=1/2,P(B)=1/3,P(both)=1/6; union=2/3.

**Guided practice:** Disjoint events 1/4 and 1/2: union → 3/4.

**Independent check:** P(A)=0.4,P(B)=0.3,P(both)=0.1; union → 0.6.

**Generator and feedback:** Generate valid joint probability table; specify inclusive or; never subtract arbitrary impossible overlap.

#### S06 — Conditional probability

**Prerequisites:** S01,R11.  
**Objective:** Conditional probability — demonstrate the concept or technique independently.

**Teach:** Restrict attention to outcomes in the given event. P(A given B)=P(A and B)/P(B), with P(B)>0.

**Worked example:** Among even die rolls 2,4,6, chance of 6 is 1/3.

**Guided practice:** Given a card is red in a stated equal four-card set {red 1,red 2,black 1,black 2}, chance it is red 1 → 1/2.

**Independent check:** Of 10 people, 4 play chess and 2 of those play tennis. Given chess, tennis → 1/2.

**Generator and feedback:** Small count tables and conditional events; denominator conditional group, not all outcomes.

#### S07 — Dependent trials and probability trees

**Prerequisites:** S06,R10.  
**Objective:** Dependent trials and probability trees — demonstrate the concept or technique independently.

**Teach:** After sampling without replacement, update the remaining counts. Multiply conditional probabilities along each branch.

**Worked example:** Bag 3 red,2 blue; two red without replacement: 3/5×2/4=3/10.

**Guided practice:** Bag 2 red,2 blue; red then blue without replacement: 2/4×2/3 → 1/3.

**Independent check:** Bag 4 red,1 blue; two red → 3/5.

**Generator and feedback:** Small populations, clear replacement policy; never assume unchanged denominators.

#### S08 — Bayes' theorem through counts

**Prerequisites:** S06,S07,R08.  
**Objective:** Bayes' theorem through counts — demonstrate the concept or technique independently.

**Teach:** Reverse a conditional probability by building a joint count table and conditioning on the observed evidence.

**Worked example:** Of 100, 10 have a trait; 8 of those test positive; 9 of other 90 test positive. Given positive, trait probability=8/17.

**Guided practice:** 20 with trait, 10 positive; 80 without, 10 positive. Among 20 positives → 1/2.

**Independent check:** 5 trait-positive and 15 nontrait-positive; given positive, trait → 1/4.

**Generator and feedback:** Construct integer counts first; supply base rates or frequencies; distinguish P(test given trait) from P(trait given test).

#### S09 — Fundamental counting principle

**Prerequisites:** A35.  
**Objective:** Fundamental counting principle — demonstrate the concept or technique independently.

**Teach:** If a choice has m options and every option allows n subsequent options, there are mn ordered pairs.

**Worked example:** 3 shirts and 4 pants → 12 outfits.

**Guided practice:** 2 starters,3 mains,2 desserts → 12 menus.

**Independent check:** 5 hats and 3 shirts → 15.

**Generator and feedback:** Small independent choice sets, explicitly unrestricted combinations; if restrictions exist count valid options separately.

#### S10 — Factorials and permutations

**Prerequisites:** S09,P01.  
**Objective:** Factorials and permutations — demonstrate the concept or technique independently.

**Teach:** Arrange n distinct items: n choices first, n−1 next, down to one. This is n!; 0!=1 for the empty arrangement.

**Worked example:** 4!=4×3×2×1=24.

**Guided practice:** Arrange 5 distinct books: 5×24 → 120.

**Independent check:** 3! → 6.

**Generator and feedback:** n 0–7, later ordered k-of-n using falling product; no repeated objects without special instruction.

#### S11 — Combinations

**Prerequisites:** S10,A48.  
**Objective:** Combinations — demonstrate the concept or technique independently.

**Teach:** To choose k distinct objects without order, divide the ordered arrangements by k!, since each subset was counted k! times.

**Worked example:** Choose 2 of 6: 6×5/2=15.

**Guided practice:** Choose 3 of 5: 5×4×3/6 → 10.

**Independent check:** Choose 2 of 8 → 28.

**Generator and feedback:** n≤12, k≤3 or use symmetry n−k; support k=0 and k=n; distinguish ordered choice.

#### S12 — Exactly k successes

**Prerequisites:** S11,S03.  
**Objective:** Exactly k successes — demonstrate the concept or technique independently.

**Teach:** For identical independent Bernoulli trials, each specified success pattern has probability p^k(1−p)^(n−k); multiply by number of patterns.

**Worked example:** Exactly 2 heads in 3 fair flips: 3×1/8=3/8.

**Guided practice:** Exactly one head in 3 fair flips: 3×1/8 → 3/8.

**Independent check:** Exactly two heads in four fair flips → 3/8.

**Generator and feedback:** n≤5 initially, fair coins or friendly probabilities; independence stated; don't omit combinations.

#### S13 — Expected value

**Prerequisites:** R10,R08,S01.  
**Objective:** Expected value — demonstrate the concept or technique independently.

**Teach:** Expected value is a probability-weighted average of possible numeric outcomes, not a guaranteed outcome.

**Worked example:** 30% chance of $80, otherwise $0: 0.3×80=$24.

**Guided practice:** Half chance $10, half $0 → $5.

**Independent check:** 25% chance $40, otherwise $0 → $10.

**Generator and feedback:** 2–3 outcomes with probabilities summing to one, exact values; use signed outcomes after A56.

#### S14 — Fair games and net payoff

**Prerequisites:** S13,A56.  
**Objective:** Fair games and net payoff — demonstrate the concept or technique independently.

**Teach:** A fair entry price equals expected gross payout if only expected money matters; subtract entry fee to obtain net expected value.

**Worked example:** Equal chance of $0 or $20 gives fair price $10; paying $8 gives EV +$2.

**Guided practice:** 30% gain $100, otherwise lose $20: 30−14 → $16.

**Independent check:** Game pays $12 with probability 1/2, otherwise $0; cost $4 → net EV $2.

**Generator and feedback:** Specify gross versus net and fee; educational simulation only; EV does not guarantee profit.

#### S15 — Arithmetic mean

**Prerequisites:** A11,A48.  
**Objective:** Arithmetic mean — demonstrate the concept or technique independently.

**Teach:** Mean balances a sum across all observations: sum/count. Use deviations from an easy anchor when convenient.

**Worked example:** Mean of 8,10,12 = 30/3=10.

**Guided practice:** Mean 19,20,21,24: anchor 20, deviations sum 4 → 21.

**Independent check:** Mean 5,7,9 → 7.

**Generator and feedback:** 3–6 values with easy total; allow exact fraction; do not average endpoints unless symmetric.

#### S16 — Median, mode and range

**Prerequisites:** F06,R19.  
**Objective:** Median, mode and range — demonstrate the concept or technique independently.

**Teach:** Median is the middle sorted value (average two middle values if even count); mode is most frequent; range is max−min.

**Worked example:** 2,4,4,9: median 4, mode 4, range 7.

**Guided practice:** 3,7,1,5 sorted 1,3,5,7; median → 4.

**Independent check:** Range of 2,8,5 → 6.

**Generator and feedback:** 3–7 values; explicitly ask statistic, handle no unique mode by stated convention.

#### S17 — Variance and standard deviation

**Prerequisites:** S15,P02,R08.  
**Objective:** Variance and standard deviation — demonstrate the concept or technique independently.

**Teach:** Population variance is average squared deviation from population mean; standard deviation is its principal square root.

**Worked example:** Data 2,4,6: mean 4, squared deviations 4,0,4; variance 8/3.

**Guided practice:** Data 1,3: mean 2; variance 1, SD → 1.

**Independent check:** Population variance of 0,4 → 4.

**Generator and feedback:** 2–4 symmetric small values, population variance explicitly; avoid sample denominator ambiguity; exact radicals after P08.

#### S18 — Statistical intuition

**Prerequisites:** S15,S17.  
**Objective:** Statistical intuition — demonstrate the concept or technique independently.

**Teach:** Equal means can hide different spreads. Outliers can shift the mean more than median. A small sample is not proof of a population trend.

**Worked example:** {4,5,6} and {0,5,10} both average 5; second more spread.

**Guided practice:** Data 1,2,3,4,100; median remains 3; mean increases from replacing 5 by 100.

**Independent check:** More spread: {9,10,11} or {1,10,19} → second.

**Generator and feedback:** Conceptual comparison with unambiguous construction; explain variability rather than claim exact predictive certainty.


---

<a id="world-x"></a>

### World X — Advanced mathematical reasoning

#### X01 — Propositions and negation

**Prerequisites:** F15,F04.  
**Objective:** Propositions and negation — demonstrate the concept or technique independently.

**Teach:** A proposition has a truth value. Negation reverses that value.

**Worked example:** Statement 3<5 is true; its negation 3≥5 is false.

**Guided practice:** Negate 'x>4' → x≤4.

**Independent check:** Negate 'all objects are red' → at least one is not red.

**Generator and feedback:** Conceptual prompts with clear domain; don't confuse 'not all' with 'none'.

#### X02 — And, or, implication

**Prerequisites:** X01.  
**Objective:** And, or, implication — demonstrate the concept or technique independently.

**Teach:** And requires both; inclusive or at least one; implication P→Q is false only if P true and Q false.

**Worked example:** True AND false is false; true OR false is true.

**Guided practice:** P true, Q false: P→Q → false.

**Independent check:** False OR true → true.

**Generator and feedback:** Truth table combinations; explain inclusive vs exclusive or; implication is not converse.

#### X03 — Necessary and sufficient conditions

**Prerequisites:** X02.  
**Objective:** Necessary and sufficient conditions — demonstrate the concept or technique independently.

**Teach:** P is sufficient for Q if P guarantees Q; Q is necessary for P. The converse need not hold.

**Worked example:** Divisible by 4 guarantees even; even is necessary but not sufficient for divisibility by 4.

**Guided practice:** Multiple of 10 implies multiple of 5; does converse hold? 5 is counterexample → no.

**Independent check:** Is being a square sufficient to be nonnegative over integers? → yes.

**Generator and feedback:** Conceptual counterexamples with defined domains; no ambiguous real-world implication.

#### X04 — Sets and membership

**Prerequisites:** X01,F06.  
**Objective:** Sets and membership — demonstrate the concept or technique independently.

**Teach:** A set is a collection of distinct elements. Union collects all elements; intersection collects shared elements.

**Worked example:** A={1,2},B={2,3}: union={1,2,3}, intersection={2}.

**Guided practice:** A={2,4,6},B={1,2,3}: intersection → {2}.

**Independent check:** Number of elements in {1,2,2,3} → 3.

**Generator and feedback:** Small finite sets; unordered answer comparison; duplicates ignored.

#### X05 — Counting sets and inclusion-exclusion

**Prerequisites:** X04,A11.  
**Objective:** Counting sets and inclusion-exclusion — demonstrate the concept or technique independently.

**Teach:** Count union as sum of set sizes minus intersection size to undo double counting.

**Worked example:** 10 like A, 8 like B, 3 both → 15 at least one.

**Guided practice:** 12 and 9 with overlap 5 → 16.

**Independent check:** 5 and 6 with overlap 2 → 9.

**Generator and feedback:** Construct nonnegative consistent overlap; distinguish none/either/both.

#### X06 — Proof intuition and counterexamples

**Prerequisites:** X03,P13,P17.  
**Objective:** Proof intuition and counterexamples — demonstrate the concept or technique independently.

**Teach:** A universal claim is disproved by a single valid counterexample. Examples supporting a claim do not by themselves prove it.

**Worked example:** Claim all odd numbers are prime: 9 is odd but composite.

**Guided practice:** Claim all multiples of 3 are odd: 6 is a counterexample.

**Independent check:** Counterexample to 'every even integer is divisible by 4' → e.g. 6.

**Generator and feedback:** Conceptual, grade any valid counterexample by predicate; avoid demanding one canonical response.

#### X07 — Graph basics

**Prerequisites:** X04,A01.  
**Objective:** Graph basics — demonstrate the concept or technique independently.

**Teach:** A graph consists of vertices and edges. In an undirected simple graph, the sum of degrees is twice the number of edges.

**Worked example:** Degrees 2,2,2 in a triangle sum 6, so 3 edges.

**Guided practice:** Degrees 1,2,1: sum 4 → 2 edges.

**Independent check:** Complete graph on 4 vertices has edges → 6.

**Generator and feedback:** Generate actual small simple graph then ask degrees/edges; no impossible degree sequence.

#### X08 — Vectors and dot products

**Prerequisites:** A56,A35.  
**Objective:** Vectors and dot products — demonstrate the concept or technique independently.

**Teach:** A vector is an ordered list. Add coordinatewise; dot product multiplies corresponding coordinates and sums.

**Worked example:** (2,3)·(4,1)=8+3=11.

**Guided practice:** (1,−2)·(3,4)=3−8 → −5.

**Independent check:** (2,1)+(3,4) → (5,5).

**Generator and feedback:** 2D/3D small integer vectors, matching dimensions; distinguish dot product scalar from vector sum.

#### X09 — Matrix addition and multiplication

**Prerequisites:** X08.  
**Objective:** Matrix addition and multiplication — demonstrate the concept or technique independently.

**Teach:** Matrices arrange numbers by rows and columns. Add matching entries; product entry is row dot column.

**Worked example:** [[1,2],[0,1]]×(3,4)=(11,4).

**Guided practice:** [[2,0],[1,3]]×(1,2) → (2,7).

**Independent check:** [[1,1],[0,2]]×(2,3) → (5,6).

**Generator and feedback:** Start 2×2 matrix-vector; later small 2×2 products with low burden; require compatible dimensions and labeled cells.

#### X10 — Two-by-two determinants

**Prerequisites:** X09,A56.  
**Objective:** Two-by-two determinants — demonstrate the concept or technique independently.

**Teach:** For matrix [[a,b],[c,d]], determinant is ad−bc, the signed area scale factor; zero indicates collapse in two dimensions.

**Worked example:** [[2,1],[3,4]] determinant=8−3=5.

**Guided practice:** [[3,2],[1,4]]: 12−2 → 10.

**Independent check:** [[1,2],[2,4]] determinant → 0.

**Generator and feedback:** Entries −5…5; distinguish diagonal products from sums.

#### X11 — Intuitive limits

**Prerequisites:** L16,R19.  
**Objective:** Intuitive limits — demonstrate the concept or technique independently.

**Teach:** A limit describes the value approached as input approaches a point, whether or not the function equals that value there.

**Worked example:** As x→2, x+3→5.

**Guided practice:** As x approaches 0, 2x→0.

**Independent check:** lim x→3 of 2x+1 → 7.

**Generator and feedback:** Continuous simple functions; label approach point; teach limit need not equal defined value.

#### X12 — Limits by cancellation

**Prerequisites:** X11,L09,R11.  
**Objective:** Limits by cancellation — demonstrate the concept or technique independently.

**Teach:** For a removable 0/0 expression, factor and cancel for nearby nonzero denominator; then take the limit.

**Worked example:** lim x→2 (x²−4)/(x−2)=lim(x+2)=4.

**Guided practice:** lim x→3 (x²−9)/(x−3) → 6.

**Independent check:** lim x→1 (x²−1)/(x−1) → 2.

**Generator and feedback:** Generate cancelable factors, exact symbolic restriction x≠a; distinguish undefined original expression at a from limit.

#### X13 — Rates of change and derivative intuition

**Prerequisites:** X11,L18.  
**Objective:** Rates of change and derivative intuition — demonstrate the concept or technique independently.

**Teach:** A derivative is the limit of average rate of change over a shrinking interval. A linear function has constant slope.

**Worked example:** For f(x)=3x+2, all secant slopes equal 3, so derivative is 3.

**Guided practice:** For f(x)=x², secant from x=2 to x=3: (9−4)/1 → 5.

**Independent check:** Derivative of f(x)=5x−7 → 5.

**Generator and feedback:** Simple slopes and conceptual questions; do not treat a finite difference as exact derivative of nonlinear f.

#### X14 — Power rule and sums

**Prerequisites:** X13,P04,L07.  
**Objective:** Power rule and sums — demonstrate the concept or technique independently.

**Teach:** For positive integer n, derivative of x^n is nx^(n−1); differentiate sums termwise and constants to zero.

**Worked example:** d/dx(x³+2x)=3x²+2; at x=2 gives 14.

**Guided practice:** Derivative of 4x² at x=3: 8x → 24.

**Independent check:** d/dx(x²+5) → 2x.

**Generator and feedback:** Low-degree polynomial, small evaluation point; exact symbolic polynomial validator; avoid negative powers until domain taught.

#### X15 — Product rule

**Prerequisites:** X14,L08.  
**Objective:** Product rule — demonstrate the concept or technique independently.

**Teach:** Derivative of fg is f'g+fg', not f'g'. Each factor can change.

**Worked example:** d/dx[x(x+1)]=1(x+1)+x(1)=2x+1.

**Guided practice:** Derivative of x²(x+2): 2x(x+2)+x² → 3x²+4x.

**Independent check:** At x=1, derivative of x(x+4) → 6.

**Generator and feedback:** Small polynomial factors, expand or product rule accepted; no large symbolic burden.

#### X16 — Antiderivatives

**Prerequisites:** X14,R11.  
**Objective:** Antiderivatives — demonstrate the concept or technique independently.

**Teach:** An antiderivative reverses differentiation. For nonnegative integer n, integrate x^n as x^(n+1)/(n+1)+C.

**Worked example:** An antiderivative of 6x² is 2x³+C.

**Guided practice:** Integrate 4x: 2x²+C.

**Independent check:** Antiderivative of 3x² → x³+C.

**Generator and feedback:** Low-degree integer coefficients chosen for simple results; require +C for general antiderivative, not for 'one antiderivative'.

#### X17 — Definite integrals

**Prerequisites:** X16,L16.  
**Objective:** Definite integrals — demonstrate the concept or technique independently.

**Teach:** A definite integral is signed accumulation. For an antiderivative F, use F(b)−F(a).

**Worked example:** ∫ from 0 to 2 of 2x dx = 2²−0²=4.

**Guided practice:** ∫ from 1 to 3 of 2x dx: 9−1 → 8.

**Independent check:** ∫ from 0 to 3 of 2 dx → 6.

**Generator and feedback:** Small endpoints, low-degree polynomials, exact values; note signed area versus geometric area.

#### X18 — Invariants and reasoning puzzles

**Prerequisites:** X06,F13,A60,P12.  
**Objective:** Invariants and reasoning puzzles — demonstrate the concept or technique independently.

**Teach:** An invariant is a property that stays unchanged under allowed moves. Parity is often a useful invariant.

**Worked example:** Starting at even 4, adding 2 repeatedly never makes an odd number.

**Guided practice:** Starting at 7, each move adds or subtracts 2; can you reach 10? → no, parity remains odd.

**Independent check:** Start 0, add 3 per move: can you reach 10? → no, remains multiple of 3.

**Generator and feedback:** Generate explicit finite rule or modular invariant; ask yes/no with explanation; avoid open ambiguous puzzles.


---

<a id="world-q"></a>

### World Q — Competitive and quantitative mathematics

#### Q01 — Basic arithmetic benchmark

**Prerequisites:** A35,A46,A08,A17.  
**Objective:** Basic arithmetic benchmark — demonstrate the concept or technique independently.

**Teach:** Competitive arithmetic combines speed and accuracy; choose the shortest reliable method and avoid guessing.

**Worked example:** 8×7=56; checking recall is quicker than counting.

**Guided practice:** 54÷6: retrieve 6×9 → 9.

**Independent check:** 13+28 → 41.

**Generator and feedback:** Benchmark: fixed distribution of +,−,×,÷, integer results, recorded seed and difficulty; timed only after fluency; compare like-for-like.

#### Q02 — Advanced mental arithmetic benchmark

**Prerequisites:** A39,A54,P06.  
**Objective:** Advanced mental arithmetic benchmark — demonstrate the concept or technique independently.

**Teach:** Recognize structure before calculating: symmetric factors, round offsets and convenient exact divisions.

**Worked example:** 49×51=50²−1=2,499.

**Guided practice:** 76×25: 76÷4×100 → 1,900.

**Independent check:** 1,176÷28 → 42.

**Generator and feedback:** Benchmark: fixed families with matched workload, avoid technique label during test; include taught efficient explanations afterward.

#### Q03 — Rapid fractions and percentage conversion

**Prerequisites:** R19,R20,R21.  
**Objective:** Rapid fractions and percentage conversion — demonstrate the concept or technique independently.

**Teach:** Memorize common anchors and derive less familiar ones by doubling/halving or scaling.

**Worked example:** 11/16 = 0.6875 = 68.75%.

**Guided practice:** 3/8 = 37.5%; halve to get 3/16 → 18.75%.

**Independent check:** 7/8 as percent → 87.5%.

**Generator and feedback:** Fixed denominator set 2,4,5,8,10,16,20,25; exact output format, no recurring decimals required.

#### Q04 — Financial returns

**Prerequisites:** R24,R25.  
**Objective:** Financial returns — demonstrate the concept or technique independently.

**Teach:** Return is gain/loss divided by starting value. Consecutive returns multiply wealth factors, not add rates.

**Worked example:** $100→$120→$108 gives net +8%.

**Guided practice:** $200 increases 10%, then decreases 10% → $198.

**Independent check:** $80 grows to $100; return → 25%.

**Generator and feedback:** Educational examples, positive initial amounts, simple exact rates; explicitly state no fees unless given.

#### Q05 — Simple compounding

**Prerequisites:** Q04,P01,R17.  
**Objective:** Simple compounding — demonstrate the concept or technique independently.

**Teach:** With a fixed rate each period, value multiplies by (1+r) each period; repeated growth is multiplicative.

**Worked example:** $100 at 10% for two periods: 110→121.

**Guided practice:** $200 at 5% for two periods: 210→220.50.

**Independent check:** $100 at 20% for two periods → $144.

**Generator and feedback:** 2–3 periods, friendly rates; exact decimal or clearly declared approximation; avoid tedious compounding.

#### Q06 — Fair value of uncertain payouts

**Prerequisites:** S13,S14.  
**Objective:** Fair value of uncertain payouts — demonstrate the concept or technique independently.

**Teach:** For a risk-neutral one-shot valuation without costs, fair value is expected payout. Actual outcomes may differ.

**Worked example:** A payout of $100 if a fair coin lands heads has EV $50.

**Guided practice:** Payoff $0 with probability 1/4, $40 otherwise → $30.

**Independent check:** One fair die pays its face value → $3.50.

**Generator and feedback:** Small discrete payoff distributions, probabilities sum to one; explain risk-neutral assumption, not investment advice.

#### Q07 — Toy bid/ask and spread

**Prerequisites:** Q06,S02.  
**Objective:** Toy bid/ask and spread — demonstrate the concept or technique independently.

**Teach:** A bid is a buy price and ask a sell price from the quote-maker's perspective. Spread=ask−bid; midpoint=(ask+bid)/2.

**Worked example:** Bid 48, ask 52: spread 4, midpoint 50.

**Guided practice:** Bid 97, ask 103: spread 6, midpoint → 100.

**Independent check:** Bid 18, ask 22; spread → 4.

**Generator and feedback:** Toy quotes only, bid≤ask; do not imply midpoint equals fair value; clarify perspective.

#### Q08 — Updating a fair value

**Prerequisites:** S08,S13.  
**Objective:** Updating a fair value — demonstrate the concept or technique independently.

**Teach:** Evidence can change event probabilities; recalculate expected payout using the posterior, not the original prior.

**Worked example:** A $60 binary payout moves from probability 1/2 to 3/4; fair value 30→45.

**Guided practice:** Posterior 2/3 for $90 payout → $60.

**Independent check:** Payout $80, posterior 1/4 → $20.

**Generator and feedback:** Give explicit posterior or simple count table; separate conditioning and valuation steps.

#### Q09 — Counting and probability challenge

**Prerequisites:** S11,S12.  
**Objective:** Counting and probability challenge — demonstrate the concept or technique independently.

**Teach:** Choose whether order matters, then count equally likely outcomes or multiply conditional probabilities.

**Worked example:** Choose 2 of 6: 15 unordered pairs.

**Guided practice:** Exactly one head in four independent fair flips: 4/16 → 1/4.

**Independent check:** Choose 3 of 6 → 20.

**Generator and feedback:** Benchmark mixed counting and probability templates, no unstated independence; untimed conceptual mode first.

#### Q10 — Risk and variability intuition

**Prerequisites:** S17,S18.  
**Objective:** Risk and variability intuition — demonstrate the concept or technique independently.

**Teach:** A higher expected value need not imply lower risk. Compare outcome spread separately from mean.

**Worked example:** Sure $10 versus equal chance $0 or $20: same mean, second has variance 100.

**Guided practice:** Sure $5 versus 50% $0/50% $10: same mean, which has more spread? → lottery.

**Independent check:** Which has larger variance: sure 7 or equally likely 6,8? → second.

**Generator and feedback:** Conceptual toy distributions, no recommendations about real trading; distinguish expected payoff and risk.

#### Q11 — Structured estimation challenge

**Prerequisites:** N10,S09.  
**Objective:** Structured estimation challenge — demonstrate the concept or technique independently.

**Teach:** Break a large uncertain quantity into smaller factors and sanity-check the order of magnitude.

**Worked example:** If 1,000 people each buy 2 drinks/week, estimate 2,000 drinks/week.

**Guided practice:** 500 households × 3 people × 2 trips/day → 3,000 trips/day.

**Independent check:** 200 rooms × 4 chairs → 800 chairs.

**Generator and feedback:** Fixed assumptions for auto-grade, rubric for free-form estimates; don't reward exact guesses with unsupported precision.

#### Q12 — Mixed quantitative assessment

**Prerequisites:** Q01,Q02,Q03,Q06,Q09,Q11.  
**Objective:** Mixed quantitative assessment — demonstrate the concept or technique independently.

**Teach:** Switch between arithmetic, probability, estimation and expected value by identifying the underlying structure first.

**Worked example:** 17% of 200 = 34; 3/8 of 80=30; EV of $60 at 1/3=$20.

**Guided practice:** Select model: two independent fair heads → 1/4.

**Independent check:** If 40% chance of $50 and otherwise zero, EV → $20.

**Generator and feedback:** Benchmark with fixed mode/duration, calibrated question mix, correct/minute and accuracy; generic quant training, not firm-specific imitation. Allow configurable wrong-answer penalty stated before start.


---

<a id="world-m"></a>

### World M — Working memory (parallel program)

#### M01 — Forward digit recall

**Prerequisites:** —.  
**Objective:** Forward digit recall — demonstrate the concept or technique independently.

**Teach:** Group digits into small chunks, rehearse in order, then reproduce exactly. This measures this specific recall task, not intelligence.

**Worked example:** Show 4,7,2; hide; reproduce 472.

**Guided practice:** Show 8,1,5; hide; reproduce 815.

**Independent check:** Show 6,0,3; hide → 603.

**Generator and feedback:** Memory: seeded digit strings length 3–12, fixed display duration and no repeats of same sequence within session; preserve leading zeros; adjust length only after accuracy.

#### M02 — Reverse digit recall

**Prerequisites:** M01.  
**Objective:** Reverse digit recall — demonstrate the concept or technique independently.

**Teach:** Hold the sequence, then retrieve it from last to first. Start with short strings and expand gradually.

**Worked example:** Show 2,9,4; reverse → 492.

**Guided practice:** Show 5,1,8; reverse → 815.

**Independent check:** Show 3,0,7; reverse → 703.

**Generator and feedback:** Memory: length 2–10, hide before response; exact string comparison; do not allow display during response.

#### M03 — Running total

**Prerequisites:** M01,A01,A12.  
**Objective:** Running total — demonstrate the concept or technique independently.

**Teach:** Keep one current total in mind and update it after each displayed number; discard old values once used.

**Worked example:** Start 0: +5,+3,−2 → 6.

**Guided practice:** Start 0: +7,+4,−3 → 8.

**Independent check:** Start 0: +17,−8,+24,−13 → 20.

**Generator and feedback:** Memory: display one signed step at a time; initially ensure nonnegative intermediates; harder signed values only after A56; time between stimuli fixed per difficulty.

#### M04 — Flash arithmetic

**Prerequisites:** M03,A08,A17.  
**Objective:** Flash arithmetic — demonstrate the concept or technique independently.

**Teach:** When operands disappear, retain the current expression or partial result. Solve only after the final display.

**Worked example:** Show 24 then +13 then −5, hide → 32.

**Guided practice:** Show 36, +9, −4 → 41.

**Independent check:** Show 18, +27, −6 → 39.

**Generator and feedback:** Memory: 2–5 frames, ≤2 digit operands, adaptive exposure; store correctness and exposure duration separately from response time.

#### M05 — Holding intermediate results

**Prerequisites:** M03,A36.  
**Objective:** Holding intermediate results — demonstrate the concept or technique independently.

**Teach:** Compute each sub-result and retain it until the final instruction combines them. Use short verbal chunks.

**Worked example:** First 7×8=56; then 3×6=18; add → 74.

**Guided practice:** First 4×9=36, then 5×4=20; add → 56.

**Independent check:** Compute 6×7 and 8×3, then add → 66.

**Generator and feedback:** Memory: two independent results, hide prompts between stages, exact final answer; diagnostic optional intermediate recall to identify lost value.

#### M06 — Digit positions and visualization

**Prerequisites:** M01,F09.  
**Objective:** Digit positions and visualization — demonstrate the concept or technique independently.

**Teach:** Represent digits by named positions. Retrieve a requested position or rearrange them after the number disappears.

**Worked example:** Show 583; tens digit is 8.

**Guided practice:** Show 7249; hundreds digit → 2.

**Independent check:** Show 4062; tens digit → 6.

**Generator and feedback:** Memory: length 3–6, no leading zero for place-value numbers; hide before asking position; distinguish place from index.

#### M07 — Dual running totals

**Prerequisites:** M05,A12.  
**Objective:** Dual running totals — demonstrate the concept or technique independently.

**Teach:** Maintain two labeled totals, updating only the named one. Group by label instead of treating all updates as one stream.

**Worked example:** A=0,B=0; A+4,B+6,A+3 → A=7,B=6.

**Guided practice:** A=0,B=0; A+5,B+2,B+4 → A=5,B=6.

**Independent check:** A=0,B=0; A+3,B+7,A+2,B−1 → A=5,B=6.

**Generator and feedback:** Memory: two labels, 3–8 steps, small nonnegative totals initially; two-field answer; record which stream failed.

#### M08 — Delayed answer retention

**Prerequisites:** M05,A08,A17.  
**Objective:** Delayed answer retention — demonstrate the concept or technique independently.

**Teach:** Solve a first problem, retain its answer while solving a second, then report both in order.

**Worked example:** First 7×6=42; second 15+8=23; report 42,23.

**Guided practice:** First 8×4, second 26−9 → 32,17.

**Independent check:** First 6×9, second 19+6 → 54,25.

**Generator and feedback:** Memory: fixed retention interval and distractor workload; two-field answer, score each separately; do not infer broad cognitive transfer.


---

## 5. Content release gates and Codex handoff

### 5.1 MVP implementation order

1. Import the F and A registries as structured curriculum content, initially unlock F01 and allow placement. Support basic number lines, arrays, place-value diagrams, numeric input and comparison choices. F/A teaching content should be available in the first curriculum release; advanced A lessons can follow the initial core arithmetic MVP.
2. Build the lesson renderer and question interface before writing every generator. Create a vertical slice with F01, F15, A01 and A02 or their full prerequisite closure. Complete prerequisite validation, guided flow, independent answers, progress persistence and review scheduling.
3. Implement F/A generators in dependency order and test every canonical example. Complete the four arithmetic practice operations and a baseline benchmark using only mastered skills.
4. Implement R and N in parallel, then P and L. Add exact rational, decimal and restricted symbolic answer formats incrementally.
5. Add G, S and X with their diagram, probability and symbolic contracts. Add Q benchmarks once prerequisite skills are present; M may be implemented independently with its own stimulus and recall engine.
6. Keep unimplemented lessons visible only as clearly marked upcoming content, never as broken links or silently invented questions. Do not unlock downstream skills if prerequisites or required renderers are unavailable.

### 5.2 Acceptance checklist for each lesson

- [ ] Stable ID, version, title, prerequisite IDs and a specific measurable objective.
- [ ] Prerequisite graph validated; all links resolve and no cycles.
- [ ] Explanation reviewed for mathematical accuracy, defined notation and novice readability.
- [ ] Worked example is correct; method is genuinely feasible mentally at the intended level.
- [ ] Guided example uses a different prompt, explicit step-by-step hints, correct intermediate answers and actionable feedback.
- [ ] Independent example is correct and not an exact replay of teaching.
- [ ] Generator has deterministic seeds, bounded inputs, supported answer format, correct explanations and explicit edge cases.
- [ ] Correctness tests independently calculate reference answers; test canonical examples, boundaries and at least 1,000 seeded generated items when the generator's domain is sufficiently large. Exhaustively test smaller finite domains.
- [ ] Human sampling confirms difficulty, readability, and mental solvability; no calculator or paper required.
- [ ] Mastery, review and attempt logging work; retries and hints do not inflate independent accuracy.
- [ ] Timing is appropriate, configurable and disabled for first teaching.
- [ ] Screen-reader labels, text scaling, dark/light themes and offline mode verified on both platforms.

### 5.3 Benchmark and memory policies

Benchmark results are comparable only when duration, scoring, question distribution and difficulty version match. Record each separately. Exclude training interruptions from active practice time, but use explicit pause rules for competitive attempts. For memory tasks, store presentation duration, interstimulus interval, sequence length, recall accuracy and response time separately. Start with generous exposure; avoid presenting the same sequence repeatedly in the same session. Rehearse task instructions before collecting a baseline. Do not claim transfer to IQ, broad working-memory capacity or real quant interview success.

### 5.4 What remains to be authored and reviewed

This file includes an actual first-pass explanation and three canonical exercises per lesson for all eleven areas, not just a list of lesson names. It does **not** contain 470 fully polished lessons, complete machine-readable JSON, every diagram asset, multiple progressive hints per exercise, all generator implementations, a validated speed calibration dataset, or complete university mathematics. The 236 lessons are a practical initial registry. Later expansion should add finer-grained subskills, more guided examples, alternative techniques, transfer questions, domain-specific error diagnostics, and calibrated mastery policies. In particular, the advanced arithmetic, fractions, algebra, trigonometry, calculus, and probability content merits staged splitting and expert review. Some lessons cover several related skills that should be tracked separately once production generators exist.

Structural validation performed during authoring: all 236 lesson IDs are unique, every prerequisite resolves, and the dependency graph is acyclic. This does not validate every mathematical example or all pedagogical dependencies. Codex must run the content test suite, and a human reviewer should check examples, mental workload, accessibility and instructional ordering before a public release.

### 5.5 Suggested initial Codex instruction

> Read `Axiom_Product_Specification.md` and `Axiom_Curriculum_and_Lessons.md` in full before changing the codebase. Treat the former as the product and architecture specification, and the latter as the curriculum and educational content specification. Convert the drafted lessons into versioned typed data, preserve stable IDs and prerequisites, and implement the foundational vertical slice first. Do not attempt to build all 236 lesson generators at once. Add fixtures for the supplied worked, guided and independent examples and report any content inconsistency instead of silently inventing a correction. Verify the prerequisite graph, exact answer validation, offline persistence and mastery separation before expanding to new worlds.
