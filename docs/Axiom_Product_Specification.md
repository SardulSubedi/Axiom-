# Axiom — Mental Mathematics Training Platform

> **Working tagline:** Build your mathematical mind.

**Document:** Consolidated product requirements, curriculum, UX, technical design, and development roadmap  
**Version:** 2.1 (consolidated planning specification)  
**Status:** Proposed; ready for curriculum planning and incremental implementation  
**Platforms:** Android and iOS  
**Initial distribution:** Personal use, Android-first installation; iOS support from the shared codebase

## Table of contents

1. [Product vision and scope](#1-product-vision-and-scope)
2. [Product requirements and principles](#2-product-requirements-and-principles)
3. [Learning model](#3-learning-model)
4. [Curriculum and skill tree](#4-curriculum-and-skill-tree)
5. [Lesson system and examples](#5-lesson-system-and-examples)
6. [Question-generation and answer-validation engine](#6-question-generation-and-answer-validation-engine)
7. [Training modes](#7-training-modes)
8. [Personalized daily workout](#8-personalized-daily-workout)
9. [Mastery, adaptive difficulty, and spaced review](#9-mastery-adaptive-difficulty-and-spaced-review)
10. [Mistake analysis and feedback](#10-mistake-analysis-and-feedback)
11. [Competitive and quantitative training](#11-competitive-and-quantitative-training)
12. [Working memory lab](#12-working-memory-lab)
13. [UX, navigation, and screen specifications](#13-ux-navigation-and-screen-specifications)
14. [Gamification](#14-gamification)
15. [Progress analytics](#15-progress-analytics)
16. [Technology stack](#16-technology-stack)
17. [System architecture and project structure](#17-system-architecture-and-project-structure)
18. [Content and question contracts](#18-content-and-question-contracts)
19. [Database and persistence](#19-database-and-persistence)
20. [Privacy, security, distribution, and costs](#20-privacy-security-distribution-and-costs)
21. [Testing and quality assurance](#21-testing-and-quality-assurance)
22. [MVP requirements and acceptance criteria](#22-mvp-requirements-and-acceptance-criteria)
23. [Development roadmap](#23-development-roadmap)
24. [Long-term scope and product identity](#24-long-term-scope-and-product-identity)
25. [Decisions, limitations, and next steps](#25-decisions-limitations-and-next-steps)

---

## 1. Product vision and scope

Axiom is a personal mathematics learning and training platform designed to take a learner from absolute mathematical foundations to advanced mental calculation, number sense, mathematical reasoning, and competitive quantitative problem-solving.

The distinction between Axiom and a conventional arithmetic quiz is that Axiom **teaches, diagnoses, trains, measures, and reviews** mathematical skills. It should not merely produce random questions or reward users for repeatedly practicing what they already know.

Every question must be reasonably solvable without a calculator. The default training experience is mental-first, without requiring paper or external tools. Complex material should be represented by carefully selected examples, exact symbolic answers, conceptual reasoning, or explicit estimation tasks rather than tedious computations. The app is not intended to replace a complete university mathematics education involving lengthy proofs or derivations.

### 1.1 User-selected goals

- Everyday arithmetic.
- Advanced mental mathematics.
- Quant interview preparation.
- Competitive mental mathematics.
- Working memory exercises.
- General mathematics.
- Number sense and estimation.
- Starting level: absolute beginner.
- Training experience: structured learning, competitive training, and fully customizable practice.
- Gamification: moderate.
- Platforms: Android and iOS.
- Daily training target: 15 minutes.
- Teach the basic concept and how to perform the mathematics before asking the learner to practice it independently.

### 1.2 Design inspirations

| Inspiration | What to take from it |
|---|---|
| Duolingo | Structured learning path, regular practice, visible progression |
| Khan Academy | First-principles instruction and worked examples |
| Zetamac | Fast, distraction-free competitive arithmetic |
| Brilliant | Interactive conceptual explanations and mathematical intuition |
| Fitness tracking applications | Personalized workouts, records, longitudinal analytics |

These are design references, not requirements to copy proprietary content, branding, or interfaces. Axiom should feel like one unified training platform rather than five separate products.

### 1.3 Outcomes

| Objective | Desired outcome |
|---|---|
| Understanding | Know what mathematical concepts mean and why rules work |
| Accuracy | Solve problems correctly and identify recurring errors |
| Speed | Reduce calculation time without sacrificing accuracy |
| Number sense | Develop intuition for magnitude, relationships, and estimation |
| Technique | Select efficient mental-solving strategies |
| Retention | Preserve skills through periodic review |
| Transfer | Apply mathematical reasoning outside the app |
| Consistency | Establish a sustainable daily learning habit |

## 2. Product requirements and principles

### 2.1 Requirements

| Requirement | Specification |
|---|---|
| Audience | Absolute beginners through advanced practitioners |
| Platforms | Android and iOS, shared codebase |
| Default daily goal | 15 minutes; adjustable |
| Calculator | Never required |
| Teaching | Conceptual explanations and worked examples before independent practice |
| Training modes | Structured learning, personalized workouts, competitive challenges, custom practice, memory, assessments |
| Personalization | Track subskills individually; adapt difficulty and review |
| Connectivity | Core functionality fully offline |
| Accounts | None initially |
| Storage | On-device SQLite; manual export/import |
| Backend | None initially |
| Advertising and tracking | None |
| Monetization | None initially |
| Accessibility | Adjustable text, accessible contrast, optional timing, sound and haptics |
| Distribution | Private installation first; public distribution optional |

### 2.2 Non-negotiable learning principles

1. **Teach before testing.** Do not assume a beginner knows an unfamiliar operation. Voluntary placement tests, assessments and challenges are explicit exceptions.
2. **Understanding before memorization.** Explain why rules work, then build fluent recall.
3. **Accuracy before speed.** Timed practice is introduced after demonstrated understanding. Timers can be hidden or disabled in learning modes.
4. **Mental-first questions.** Each problem has an appropriate calculator-free solution, and estimation prompts state that an approximation is expected.
5. **No unnecessary repetition.** Offer optional placement assessments and allow users to skip content they have demonstrated mastery of.
6. **Transferable learning.** Practice unfamiliar examples and mixed contexts rather than memorizing a fixed question bank.
7. **Multiple valid methods.** Teach a conventional or intuitive method first, then shortcuts; accept valid equivalent answers unless a particular answer form is explicitly required.
8. **Evidence-based progress reporting.** Separate observed performance from inferred mastery and distinguish mastery from cumulative activity or XP.
9. **Privacy by design.** Store practice data locally and avoid unnecessary permissions, services and third-party data collection.

## 3. Learning model

### 3.1 Universal learning cycle

```mermaid
flowchart TD
    A[Understand the concept] --> B[Observe worked examples]
    B --> C[Guided practice with hints]
    C --> D[Independent untimed practice]
    D --> E[Build fluency and speed]
    E --> F[Mastery assessment]
    F --> G[Spaced review and retention]
    C -->|Repeated difficulty| B
    D -->|Repeated difficulty| C
    F -->|Insufficient evidence| D
    G -->|Skill deterioration| D
```

| Stage | Learner experience |
|---|---|
| Understand | Learn definitions, notation, meaning and why a concept works |
| Observe | Read or interact with several worked examples |
| Guided practice | Complete intermediate steps with progressively fewer hints |
| Independent practice | Solve new questions without assistance or time pressure |
| Fluency | Improve consistency and then calculation speed where relevant |
| Assessment | Demonstrate mastery on unfamiliar and mixed problems |
| Retention | Revisit previously learned skills after increasing intervals |

For example, fractions must be introduced through equal parts, numerator and denominator, equivalent fractions, and common denominators before the learner is asked to add unrelated fractions such as `3/7 + 2/5`.

### 3.2 Content hierarchy

```text
Curriculum
└── World (broad area of mathematics)
    └── Unit (related concepts)
        └── Skill (independently tracked ability)
            ├── Prerequisites
            ├── Lesson(s)
            │   ├── Explanation and visualizations
            │   ├── Worked examples
            │   ├── Guided exercises
            │   └── Independent exercises
            ├── Question generator(s)
            ├── Techniques and hints
            ├── Mastery assessment
            └── Spaced review configuration
```

The curriculum is a prerequisite graph, not a rigid linear sequence. For example, place value supports arithmetic and decimals; basic fractions support probability; algebra and exponent rules support calculus. Number sense and memory can be trained in parallel from the beginning.

A user starts at the foundations by default, but may voluntarily test out of individual units. Failed placement assessments route the user to relevant lessons rather than prevent access to unrelated skills.

## 4. Curriculum and skill tree

The ten worlds below describe the long-term product, not the first release. Individual skills should be granular enough that the app can distinguish, for example, a learner who knows multiplication tables but struggles with two-digit multiplication from one who struggles with the tables themselves.

### 4.1 World 1 — Mathematical Foundations

**Level:** Absolute beginner.

**Purpose:** Build a reliable understanding of numbers and mathematical notation.

| Unit | Proposed subskills |
|---|---|
| Numbers and counting | Number recognition, counting forward/backward, natural numbers, zero, grouping, simple patterns |
| Place value | Ones, tens, hundreds, thousands, expanded form, regrouping, reading larger numbers |
| Comparison | Greater than, less than, equality, number ordering, number lines |
| Number relationships | Odd/even, neighboring numbers, doubles, halves, complements to 10 and 100 |
| Rounding | Nearest ten, hundred, thousand; midpoint conventions; reasonable approximations |
| Notation | Operation symbols, parentheses, equality, basic mathematical vocabulary |
| Early reasoning | Missing numbers, simple sequences, visual grouping and magnitude |

**Example:** What does the digit 7 represent in 3,752? **700**.

### 4.2 World 2 — Arithmetic

**Level:** Beginner to advanced.

| Unit | Proposed subskills |
|---|---|
| Addition | Meaning of addition, single digits, making ten, doubles, near doubles, carrying, two-digit addition, three-digit addition, multiple operands, rounding and compensation |
| Subtraction | Meaning of subtraction, single digits, borrowing/regrouping, counting up, complements, two- and three-digit subtraction, negative results, compensation |
| Multiplication | Repeated addition, arrays, zero and one, tables 1–12, special multipliers, distributive property, two-by-one-digit, two-by-two-digit, three-by-one-digit, three-by-two-digit and advanced products |
| Division | Equal sharing and grouping, inverse of multiplication, division facts, exact division, remainders, decomposition, divisibility, division by special numbers, manageable noninteger results |
| Signed arithmetic | Negative number intuition, addition, subtraction, multiplication and division involving negatives |
| Mixed arithmetic | Parentheses, order of operations, mixed expressions, nested expressions, multiple operands |
| Mental strategies | Rounding/compensation, distributive property, doubling/halving, near-base methods, difference of squares, complement methods |

**Example:** `387 + 596 = 983`.

#### Detailed multiplication pathway

| Step | Skill | Example |
|---:|---|---|
| 1 | Meaning of multiplication | 3 groups of 4 |
| 2 | Repeated addition | 4 + 4 + 4 |
| 3 | Multiply by zero and one | 7 × 1 |
| 4 | Multiply by two | 8 × 2 |
| 5 | Multiply by five and ten | 9 × 5 |
| 6 | Remaining tables through 12 | 7 × 8 |
| 7 | Distributive property | 13 × 6 |
| 8 | Two-digit by one-digit | 47 × 8 |
| 9 | Special multipliers | 48 × 25; ×11, ×50, ×99 |
| 10 | Two-digit by two-digit | 34 × 27 |
| 11 | Three-digit by one- and two-digit | 837 × 6; 437 × 23 |
| 12 | Advanced mental strategies | 97 × 103 |
| 13 | Mixed mastery assessment | Unfamiliar products using appropriate methods |

Decimal multiplication builds on this world and the decimal unit in World 3. An expert extension may include larger products such as `987 × 763`, provided the learner has the relevant techniques and sufficient untimed practice.

### 4.3 World 3 — Fractions, Decimals and Percentages

**Level:** Beginner to advanced.

| Unit | Proposed subskills |
|---|---|
| Fraction foundations | Equal parts, numerator, denominator, proper/improper fractions, mixed numbers, number-line representations |
| Fraction equivalence | Equivalent fractions, simplification, common denominators, comparison |
| Fraction arithmetic | Addition, subtraction, multiplication, division, mixed-number arithmetic |
| Decimal foundations | Decimal place value, comparison, rounding, powers of ten |
| Decimal arithmetic | Addition, subtraction, multiplication and division with manageable values |
| Conversions | Fraction ↔ decimal ↔ percentage; common equivalents such as eighths and sixteenths |
| Percentages | Meaning of percent, 1%, 5%, 10%, 12.5%, 25%, 50%, decomposition, reverse percentages |
| Percentage change | Discounts, markups, percentage points, growth, successive changes |
| Ratios and proportions | Simplification, scaling, unit rates, proportional allocation, direct and inverse proportionality |

**Examples:** `3/7 + 2/5 = 29/35`; `37.5% of 640 = 240`; `42 is 15% of 280`; split 240 in a 3:5 ratio → 90 and 150.

### 4.4 World 4 — Powers, Roots and Number Theory

**Level:** Intermediate to advanced.

| Unit | Proposed subskills |
|---|---|
| Powers | Squares, cubes, powers of two and ten, exponent notation, exponent laws |
| Mental squaring | Memorized squares, near-base squaring, difference of squares |
| Roots | Perfect square and cube roots, simplified radicals, root estimation |
| Logarithms | Meaning of logarithms, exact logs, inverse relationship with powers, logarithm rules |
| Divisibility | Rules for 2, 3, 4, 5, 6, 8, 9, 10, 11 and other useful divisors |
| Factors and primes | Factors, multiples, prime/composite numbers, prime factorization |
| GCD and LCM | Factor methods, manageable Euclidean algorithm, common multiples |
| Modular arithmetic | Remainders, cycles, last digits, small congruences |

**Examples:** `47² = 2,209`; `√1849 = 43`; `log₂(128) = 7`; remainder of `123² ÷ 10 = 9`.

### 4.5 World 5 — Number Sense and Estimation

**Level:** All levels, accessible early and developed throughout the curriculum.

| Unit | Proposed subskills |
|---|---|
| Magnitude | Relative sizes, benchmarks, order of magnitude, powers of ten |
| Approximation | Rounding inputs, estimating sums, differences, products and quotients |
| Precision | Significant figures, choosing appropriate precision, approximate error bounds |
| Checking answers | Reverse operations, parity, last-digit checks, reasonableness checks |
| Scaling and units | Unit conversions, dimensional analysis, rates, proportional reasoning |
| Fermi estimation | Decomposition of uncertain quantities, explicit assumptions and plausible ranges |

**Example:** Is `397 × 51` closer to 10,000, 20,000 or 30,000? **20,000**.

### 4.6 World 6 — Algebra and Functions

**Level:** Beginner to advanced.

| Unit | Proposed subskills |
|---|---|
| Variables and expressions | Substitution, notation, combining like terms, evaluating expressions |
| Equations | Equality and inverse operations, one- and two-step equations, simple linear equations |
| Inequalities | Meaning, comparison, solving and sign reversal when multiplying by negatives |
| Identities | Distributive property, binomial expansion, difference of squares, factoring |
| Systems | Small systems by substitution, elimination and symmetry |
| Sequences and series | Patterns, arithmetic/geometric sequences, small finite sums |
| Functions | Inputs and outputs, function notation, simple compositions and inverses, intuitive graphs |
| Exponential and logarithmic rules | Exact and simplified expressions, basic growth and decay |

**Examples:** `3x + 17 = 41` → `x = 8`; if `x+y=12` and `x−y=4`, then `xy=32`.

### 4.7 World 7 — Geometry and Trigonometry

**Level:** Intermediate to advanced.

| Unit | Proposed subskills |
|---|---|
| Angles | Degrees, complementary and supplementary angles, triangle angle sums |
| Plane geometry | Perimeter and area of familiar shapes, symmetry and decomposition |
| Solid geometry | Volume and surface area with convenient dimensions |
| Triangles | Similarity, ratios, Pythagorean theorem and familiar Pythagorean triples |
| Coordinate geometry | Slope, midpoint, simple distances, interpreting lines |
| Trigonometry foundations | Right-triangle ratios, degrees/radians, unit circle |
| Exact trigonometry | Standard angle values, signs by quadrant, simple identities |

**Examples:** Hypotenuse with legs 9 and 12 → 15; `sin(30°) = 1/2`. Geometry diagrams may be provided in the app; no calculator is required.

### 4.8 World 8 — Probability, Statistics and Combinatorics

**Level:** Intermediate to advanced.

| Unit | Proposed subskills |
|---|---|
| Probability foundations | Sample spaces, events, probabilities, complements |
| Combined events | Independence, dependence, union and intersection, repeated trials |
| Conditional probability | Conditional sample spaces, simple probability trees, Bayes' theorem |
| Counting | Fundamental counting rule, factorials, permutations, combinations |
| Random variables | Expected value, simple weighted outcomes, fair games |
| Descriptive statistics | Mean, median, mode, range, simple variance and standard deviation when manageable |
| Statistical intuition | Comparing distributions, variability, base rates, simple sampling reasoning |

**Examples:** Exactly two heads in three fair coin flips → `3/8`; expected value of $80 with probability 30%, otherwise zero → $24.

### 4.9 World 9 — Advanced Mathematical Reasoning

**Level:** Advanced. Constrain to appropriate mental examples and conceptual reasoning.

| Unit | Proposed subskills |
|---|---|
| Logic | Propositions, truth values, implication, negation, necessary and sufficient conditions |
| Discrete mathematics | Sets, unions, intersections, counting, simple graphs, basic proof intuition |
| Linear algebra | Vectors, small dot products, matrix addition and multiplication, simple determinants |
| Limits | Intuitive limits, direct substitution, simple cancellation, asymptotic behavior |
| Derivatives | Meaning of rate of change, power rule, basic sum/product rules, evaluation at convenient points |
| Integrals | Accumulation, antiderivatives of simple functions, small exact definite integrals |
| Mathematical puzzles | Patterns, invariants, logical deductions, problem decomposition |

**Example:** Derivative of `x³ + 2x` at `x=2` → 14.

The app may teach selected ideas from university-level mathematics but cannot cover all rigorous proofs, long symbolic calculations or complex derivations in a mental-only format.

### 4.10 World 10 — Competitive and Quantitative Mathematics

**Level:** Intermediate to expert.

| Unit | Proposed subskills |
|---|---|
| Rapid arithmetic | High-speed mixed operations and special mental techniques |
| Conversions | Fractions, decimals, percentages and odds |
| Expected value | Fair pricing of uncertain payouts, weighted outcomes |
| Probability | Conditional probability, Bayes, repeated events, combinatorics |
| Financial arithmetic | Returns, discounts, compounding with tractable values, percentage changes |
| Market-making exercises | Fair-value estimation, simple bid/ask reasoning, uncertainty |
| Statistical intuition | Comparing distributions and outcomes |
| Estimation and puzzles | Fermi questions, logic, numerical reasoning |
| Competitive assessments | Timed mixed problems and standardized benchmarks |

**Example:** A game pays $100 with 30% probability and loses $20 otherwise. Expected value = `0.3 × 100 − 0.7 × 20 = $16`.

This is generic quantitative training, particularly relevant to quant trading and numerical reasoning. It does not claim to reproduce current interviews at particular firms or replace programming, algorithms and systems preparation for quant SWE roles.

### 4.11 Parallel program — Working memory

Available from the start, with difficulty adapted separately from mathematics. See [Working memory lab](#12-working-memory-lab).

### 4.12 Mental technique library

| Technique | Example and explanation |
|---|---|
| Making ten | `8 + 7 = 8 + 2 + 5 = 15` |
| Rounding and compensation | `98 + 47 = 100 + 47 − 2 = 145` |
| Counting up | `73 − 48 = 2 + 20 + 3 = 25` |
| Distributive multiplication | `37 × 6 = 30 × 6 + 7 × 6 = 222` |
| Difference of squares | `48 × 52 = 50² − 2² = 2496` |
| Multiply by 11 | `43 × 11 = 473`; include carrying for larger digit sums |
| Multiply by 25 | `68 × 25 = 6800 ÷ 4 = 1700` |
| Multiply by 99 | `47 × 99 = 4700 − 47 = 4653` |
| Doubling and halving | `16 × 35 = 8 × 70 = 560` |
| Percentage decomposition | `17% = 10% + 5% + 2%` |
| Fraction simplification | `18/24 = 3/4` |
| Complements | `1000 − 637 = 363` |
| Divisibility rules | Sum of digits for divisibility by 3 or 9 |
| Squaring near a base | `103² = 10000 + 600 + 9 = 10609` |
| Approximation | `198 × 51 ≈ 200 × 50 = 10000` |
| Inverse operation checks | Verify subtraction by addition, division by multiplication |

Each technique entry should state its prerequisites, why it works, where it is useful, when it is inefficient, worked examples, common mistakes, and generator bindings for practice.

## 5. Lesson system and examples

### 5.1 Lesson format

A lesson is an interactive sequence of reusable components, not a single static paragraph followed by a quiz. A typical lesson contains:

- Learning objectives and relevant prerequisites.
- A plain-language conceptual introduction.
- Mathematical notation explained explicitly.
- A visual model when useful (number line, groups, fraction bars, graph, probability tree).
- Multiple step-by-step worked examples, including why the method works.
- Guided exercises with hints and intermediate steps.
- Independent untimed questions with gradually reduced scaffolding.
- Feedback, optional alternative approaches, and a short summary.
- A checkpoint recording what the learner has understood and what to review.

Suggested early lesson length is a few minutes; split long lessons so a user can stop and resume within a 15-minute workout.

### 5.2 Example lesson — Understanding fractions

**World:** 3 — Fractions, Decimals and Percentages.  
**Prerequisites:** Counting, equal groups, basic division.  
**Objective:** Interpret the numerator and denominator as a quantity of equal parts.

A fraction represents a quantity relative to a whole divided into equal parts.

```text
[■■■□]    3 of 4 equal parts = 3/4
```

- The denominator (4) tells us how many equal pieces the whole is divided into.
- The numerator (3) tells us how many pieces are represented.

Interactive component: select a denominator of 4, 6, or 8 and drag a numerator slider from 0 through the denominator. Update the shaded pieces, fraction notation, and percentage representation. Label rounded percentages as approximate (e.g. 1/6 ≈ 16.67%).

Guided prompts: shade two of four parts; identify the numerator; identify the denominator; compare two visual fractions. Later lessons introduce improper fractions, equivalent fractions, simplification and common denominators.

### 5.3 Example lesson — Distributive multiplication

**World:** 2 — Arithmetic.  
**Prerequisites:** Place value, addition, single-digit multiplication.  
**Objective:** Multiply a two-digit number by splitting it into easier components.

Worked example:

```text
47 × 8
= (40 + 7) × 8
= 40 × 8 + 7 × 8
= 320 + 56
= 376
```

Explain that this works because multiplication distributes over addition.

Guided practice: `53 × 6`.

1. Compute `50 × 6` → 300.
2. Compute `3 × 6` → 18.
3. Add `300 + 18` → 318.

The first guided example explicitly provides the decomposition. Later guided examples ask the user to choose the decomposition. Finally, independent practice shows only the original question, and the learner chooses a valid strategy.

### 5.4 Example lesson — Difference of squares

**Prerequisites:** Squaring, multiplication, algebraic identities.

```text
48 × 52
= (50 − 2)(50 + 2)
= 50² − 2²
= 2500 − 4
= 2496
```

General rule: `(a − b)(a + b) = a² − b²`.

Guided exercise: `97 × 103 = 100² − 3² = 9991`.

Practice should contain products with convenient midpoints and then mixed products requiring the learner to decide when this technique applies.

### 5.5 Multiple methods for one calculation

For `48 × 25`:

| Method | Solution |
|---|---|
| Distributive | `40 × 25 + 8 × 25 = 1000 + 200` |
| Doubling and halving | `24 × 50 = 1200` |
| Multiply by 100, divide by 4 | `4800 ÷ 4 = 1200` |
| Rounding and compensation | `50 × 25 − 2 × 25 = 1250 − 50` |

All are valid. A guided exercise may specifically request one technique to teach it, but independent answer validation should not penalize a different valid method. A final answer alone does not reveal which method the learner used.

## 6. Question-generation and answer-validation engine

### 6.1 Question classes

| Class | Example | Accepted result |
|---|---|---|
| Exact calculation | `97 × 103` | 9991 |
| Approximation | Estimate `397 × 51` | Answer within a stated precision/tolerance |
| Symbolic calculation | Simplify `√72` | `6√2` |
| Conceptual reasoning | Is `7/13` greater than `1/2`? | Yes |
| Memory exercise | Recall a sequence or running total | Correct sequence or total |

### 6.2 Calculator-free generation rules

Do not rely on unrestricted random arithmetic. Use generators with mathematically meaningful constraints and deliberate number selection.

| Avoid | Generate instead |
|---|---|
| `√1837` as an exact decimal | `√1849 = 43`, or request an explicit estimate |
| `sin(37°)` as an exact decimal | `sin(30°) = 1/2` |
| `log₁₀(237)` as an exact decimal | `log₁₀(1000) = 3` |
| `817 ÷ 37` as an exact decimal | `814 ÷ 37 = 22`, or ask for quotient and remainder |
| Arbitrary long matrix calculations | Small matrices and tractable entries |
| Tedious exact compound interest | Convenient rates, horizons, exact symbolic forms or approximation |

Generator rules:

- Use operation-specific bounds on operands, signs, result sizes and complexity.
- For exact division, choose divisor `b != 0` and quotient `q`, then generate dividend `b*q`.
- For beginner subtraction, ensure nonnegative answers until signed numbers have been introduced.
- Generate fractions using safe nonzero denominators; deliberately select common-denominator or simplification patterns when teaching them.
- Generate exact logarithms from valid bases and powers; avoid undefined expressions.
- Use convenient values, roots, identities, angles and ratios for advanced mental problems.
- Every question must have a verified expected answer, a worked solution and at least one reasonable calculator-free approach.
- Explicitly state whether the answer should be exact, rounded, simplified or approximate.
- Use controlled variety and avoid immediately repeating questions unless repetition is intentional (e.g. fact recall or review).
- Where applicable use deterministic, seeded generation to reproduce benchmark sessions and debug issues.

### 6.3 Difficulty dimensions

Difficulty must reflect more than number magnitude:

| Dimension | Examples |
|---|---|
| Digits and value range | Single-digit through multidigit operands |
| Number of operands | Two values versus a sequence of five |
| Carrying and borrowing | None, one regrouping, multiple regroupings |
| Signs | Positive only, mixed signed values |
| Operation mix | One operation versus nested mixed expressions |
| Fractions and decimals | Familiar denominators, unrelated denominators, decimal places |
| Technique | Direct recall versus decomposition or choosing an identity |
| Cognitive load | Intermediate results, number visibility, steps to retain |
| Time pressure | Untimed, relaxed, competitive |
| Familiarity | Common number patterns versus unfamiliar problems |
| Scaffolding | Full hints, partial hints, independent |

Custom practice should expose relevant settings by question type rather than every setting for every operation. An illustrative control allows 1–4 digits, 2–5 operands, negative numbers on/off, and none/relaxed/strict timing.

### 6.4 Answer formats and validation

- Integer and signed integer input.
- Exact decimal input, including equivalent trailing-zero formats.
- Fraction input, including equivalent fractions where allowed.
- Multiple choice, true/false, and conceptual selections.
- Symbolic answers using a limited safe grammar (e.g. simple radicals or multiples of π).
- Estimates with explicit acceptance ranges, rounding requirements or rubric-based reasoning.
- Ordered sequences for memory tasks.
- Reject malformed inputs and undefined values without crashing.
- Use integer and rational arithmetic for exact questions, avoiding floating-point equality errors. Use explicitly defined decimal or approximate tolerances only where appropriate.
- If a prompt requests a reduced fraction, require reduced form; otherwise `1/2`, `2/4` and `0.5` may be accepted as equivalent.
- Do not execute arbitrary user-entered expressions with `eval` or a similar mechanism.
- Store the generator version and relevant question parameters with attempts so historical answers remain interpretable after updates.

Open-ended estimation problems may require a transparent assumption/range-based rubric rather than a single definitive answer.

## 7. Training modes

The finished product has eight primary modes. All use the same curriculum, question engine, attempt history and mastery model; they differ in how questions are selected, whether help is available and how results are interpreted.

| Mode | Purpose | Behavior |
|---|---|---|
| Daily Workout | Personalized 15-minute routine | Combine review, learning, independent practice and a short challenge |
| Learn | Structured curriculum | Concepts, techniques, worked examples, guided and independent practice |
| Custom Practice | Fully configurable sessions | Choose skills, ranges, difficulty, question count, duration and feedback |
| Speed Training | Improve calculation fluency | Practice already-understood skills under adjustable timing |
| Weakness Training | Address specific deficiencies | Select weak skills and recurring mistake patterns; suggest remedial lessons |
| Competitive Arena | Benchmark performance | Standardized timed challenges, personal records, mixed assessments |
| Memory Lab | Practice numerical working memory | Digit recall, running totals and other progressive tasks |
| Assessment | Determine proficiency | Placement tests and standardized mastery/retention assessments |

Spaced review is also accessible directly from Train. Quantitative training is a curriculum pathway and a group of Arena challenges rather than a separate disconnected engine.

### 7.1 Custom practice configuration

- Select one or multiple skills and operations, including mixed sessions.
- Set difficulty, number ranges, operands, signs and supported answer forms.
- Choose fixed question count, fixed time limit or open-ended practice.
- Enable or disable hints, timer display, automatic submission, answer feedback and haptics.
- Choose immediate correction, correction after the session, or retry behavior.
- Choose whether skips are permitted; record skips separately.
- Save frequently used configurations as local presets in a later release.

### 7.2 Session lifecycle

1. Configure or select a workout.
2. Resolve eligible question generators and difficulty settings.
3. Display clear instructions before starting.
4. Generate a question; show the prompt and start question timing when interactive.
5. Accept, normalize and validate the answer; record timing, hints, outcome and relevant context.
6. Show mode-appropriate feedback, then transition to the next question.
7. Stop when the count, duration or user-selected end condition is reached.
8. Persist and summarize the session, update skill progress and schedule relevant reviews.
9. Offer recommended follow-up: lesson, retry, review or next skill.

Learning sessions should be resumable. Competitive sessions must define interruption behavior explicitly: for example, invalidate a standardized record when backgrounded or allow the elapsed challenge clock to continue, rather than silently awarding extra time.

## 8. Personalized daily workout

### 8.1 Default 15-minute session

| Activity | Time | Purpose |
|---|---:|---|
| Warm-up | 2 min | Familiar calculations and previously learned skills |
| Learn something new | 5 min | Conceptual explanation, technique and guided examples |
| Independent practice | 4 min | Apply new material without assistance |
| Weakness and retention | 3 min | Practice difficult and previously learned skills |
| Speed or memory challenge | 1 min | Finish with an appropriate short challenge |
| **Total** | **15 min** | |

Allow the user to change the daily target, with suggested presets of 5, 15, 30 and 60 minutes. Scale the allocation approximately, but adapt actual segment lengths to the lesson and user needs. Do not cut a worked example off mid-step just to meet a timer. A longer daily plan can include additional practice without requiring multiple new concepts.

### 8.2 Adaptive workout selection

The original practice-only weighting (40% current learning level, 30% weaknesses, 20% spaced review and 10% stretch questions) remains a useful starting policy for selecting practice questions within the workout. It is not an additional time allocation on top of the table above.

Proposed selection policy:

1. Load the learner's selected goals and most recent progress.
2. Identify overdue reviews, skills with prerequisites satisfied and weak skills with sufficient evidence.
3. Prioritize prerequisite gaps that block progress.
4. Select at most a manageable number of unfamiliar concepts for one short session.
5. Mix current practice with relevant review and weaknesses.
6. Include stretch questions only when appropriate and clearly distinguish them from the teaching sequence.
7. Offer speed practice only for skills that the learner can already solve independently; otherwise offer an untimed or memory exercise.
8. Update recommendations after the session rather than forcing a rigid daily sequence.

For a beginner, the workout may consist of place value, addition, subtraction and simple number relationships. For an advanced learner it may include rapid multiplication, fraction conversion, conditional probability and quantitative reasoning.

### 8.3 Goal prioritization

All curriculum content remains available, but the user can emphasize everyday mathematics, advanced mathematics, quant preparation, competition, estimation or memory. A quant-focused path gives more weight to arithmetic, probability, combinatorics and estimation without assuming the user already knows the prerequisites.

## 9. Mastery, adaptive difficulty and spaced review

### 9.1 Track proficiency independently per skill

Maintain distinct progress for every subskill, including:

- Number of attempts and unassisted attempts.
- Accuracy, recent accuracy and errors by question type.
- Median correct-response time and consistency.
- Difficulty and generator version of attempted questions.
- Hints, skips and guided versus independent context.
- Recent sessions, most recent review and retention results.
- Current mastery stage and supporting evidence.

Do not infer that mastering one operation automatically establishes mastery of every operation. A high overall accuracy can hide serious weakness in a particular subskill.

### 9.2 Mastery stages

| Stage | Name | Meaning |
|---:|---|---|
| 0 | Unlearned | Concept not encountered or assessed |
| 1 | Introduced | Explanation completed |
| 2 | Understood | Can complete guided exercises |
| 3 | Independent | Can solve unfamiliar problems without hints |
| 4 | Fluent | Consistently accurate on independent practice |
| 5 | Mastered | Meets relevant accuracy and speed/fluency targets across multiple sessions |
| 6 | Retained | Demonstrates mastery again after spaced review |

### 9.3 Proposed promotion defaults

| Transition | Initial requirement |
|---|---|
| Introduced | Complete conceptual explanation and examples |
| Understood | Complete guided practice successfully |
| Independent | At least 80% accuracy over 10 unassisted questions |
| Fluent | At least 90% accuracy over 30 comparable questions |
| Mastered | At least 95% accuracy, appropriate skill-specific fluency and evidence from multiple sessions |
| Retained | Demonstrate mastery after a spaced interval |

These thresholds are provisional, not validated educational standards. They must be tuned by skill and actual use. Some conceptual reasoning skills should have no speed threshold; understanding and correctness are more important. Assessments may establish several stages at once if they supply sufficient evidence.

### 9.4 Adaptive difficulty rules

| Performance | Response |
|---|---|
| Below 70% recent accuracy | Reduce difficulty, check prerequisites or suggest the relevant lesson |
| 70–89% | Continue current practice; target errors |
| 90–94% | Consolidate accuracy and fluency; avoid premature promotion |
| At least 95% but below appropriate speed | Offer optional fluency training for speed-relevant skills |
| At least 95% with sufficient evidence and appropriate fluency | Offer harder variants or mastery assessment |
| Previously mastered skill deteriorates | Reintroduce review and relevant exercises |

Use sample-size gates rather than reacting to a single wrong answer. Compare performance only within comparable skills and difficulty bands. Prefer interpretable deterministic rules over a machine-learning model for the first version.

A 0–100 proficiency score can be displayed as an optional summary if its formula and evidence are transparent, but mastery stages should remain the primary indicator. Do not imply psychometric precision from an arbitrary score.

### 9.5 Spaced review

Initial illustrative intervals after mastery:

```text
Day 0: Learn / demonstrate mastery
Day 1: Review
Day 3: Review
Day 7: Review
Day 14: Review
Day 30: Review
Day 90: Review
```

Increase the interval when the learner demonstrates retention. Shorten it when accuracy or understanding deteriorates. Avoid punishing a learner merely for missing a day; prioritize overdue reviews within the available workout time.

The scheduling algorithm, exact interval interpretation, sample-size requirements, speed thresholds and stage-demotion rules must be finalized and tested during implementation.

## 10. Mistake analysis and feedback

The application should do more than say whether the answer is correct. It should offer useful explanations, identify recurring difficulties and route the learner to relevant material.

### 10.1 Example error classification

Question: `47 × 8` (correct: 376).

| Answer | Possible explanation |
|---|---|
| 320 | Ignored units-digit partial product |
| 56 | Ignored tens-digit partial product |
| 366 | Incorrect sum of partial products or another calculation error |
| 375 | Small calculation error or typing mistake |
| Blank / skip | Could reflect unfamiliarity, time pressure or choice to skip |

These are hypotheses, not definitive diagnoses. A final answer cannot reveal the user's exact reasoning. Intermediate guided answers provide stronger evidence.

### 10.2 Feedback policies

- Correct answer: brief positive feedback; show a worked solution on request.
- Incorrect answer in learning mode: show a useful hint or explanation; allow retry when appropriate.
- Incorrect answer in independent assessment: record the first attempt separately from any corrected retry.
- Repeated pattern: suggest a relevant technique, prerequisite or worked example.
- Persistent difficulty: lower complexity and increase scaffolding.
- Slow but correct performance: offer a more efficient mental technique where applicable.
- Competitive mode: minimize interruptions; use immediate or end-of-session correction according to the challenge rules.

The feedback engine can be rule-based, using question templates, expected intermediate results and common misconception patterns. No online AI tutor or AI API is required.

## 11. Competitive and quantitative training

### 11.1 Competitive challenge types

| Challenge | Format |
|---|---|
| Sprint | 30-second timed session |
| Classic | 2-minute standardized arithmetic session |
| Endurance | 5- or 10-minute timed session |
| Accuracy | Fixed number of questions, untimed |
| Pressure | Timed session with explicit incorrect-answer penalty |
| Survival | Limited number of mistakes; optional challenge only |
| Expert mix | Advanced arithmetic and randomized operations |
| Quant simulation | Configurable count, difficulty, duration and scoring |
| Daily challenge | Date-seeded standardized challenge |
| Boss battle | Mixed assessment covering the prerequisites of a unit or world |

Additional durations can include 1 minute and 5 minutes. A generic advanced quantitative simulation may use 80 questions in 8 minutes, but no claim is made that it reproduces a specific firm's interview.

### 11.2 Standardized benchmark design

To compare results meaningfully, define a benchmark by stable ID, generator version, question mix, difficulty bands, duration and scoring rules. Scores should only be compared within equivalent benchmark configurations. Date-seeded daily challenges can provide consistent local tests without a server.

Record attempts, correct answers, incorrect answers, skips, elapsed time, score, correct answers per minute, and accuracy. Any incorrect-answer penalty must be shown before starting. Personal records should not mix different rulesets.

### 11.3 Quantitative modules

| Module | Example |
|---|---|
| Rapid multiplication | `23 × 47 = 1081` |
| Rapid division | `1176 ÷ 28 = 42` |
| Fraction conversions | `11/16 = 68.75%` |
| Decimal arithmetic | `0.35 × 0.48 = 0.168` |
| Percentages | `12.5% of 648 = 81` |
| Expected value | Biased coin games and weighted outcomes |
| Conditional probability | Probability given partial information |
| Bayesian reasoning | Update a probability using new evidence |
| Combinatorics | Select 3 of 6 objects in 20 ways |
| Market-making | Estimate a fair value for an uncertain payout |
| Financial mathematics | Discounts, returns, growth and compounding |
| Statistical intuition | Compare variability between distributions |
| Logic | Deductive puzzles and numerical reasoning |
| Fermi estimation | Approximate the number of cars in a city using explicit assumptions |
| Working memory | Retain and combine intermediate results |

Each module has its own teaching sequence before timed or advanced practice. This training is complementary to, not a substitute for, coding interviews and systems preparation for quant software engineering.

## 12. Working memory lab

### 12.1 Exercise types

| Exercise | Behavior | Progression dimensions |
|---|---|---|
| Forward digit recall | Display digits sequentially; reproduce order | Sequence length, display duration |
| Reverse digit recall | Reproduce digits in reverse order | Sequence length, display duration |
| Running total | Display additions/subtractions one by one | Sequence length, operand magnitude, signs |
| Flash arithmetic | Briefly display operands before hiding | Display duration, operand count, complexity |
| Intermediate results | Calculate and retain partial answers before combining | Number of retained results, arithmetic complexity |
| Number visualization | Mentally manipulate positions or digits | Number length, transformation complexity |
| Dual calculations | Alternate two running calculations | Number of steps, magnitude, switching load |
| Delayed answers | Retain a computed result while performing a second task | Delay, distractor complexity, number of retained items |

### 12.2 Running-total example

Begin at zero. Show each card individually, then hide it before showing the next:

```text
+17  →  −8  →  +24  →  −13  →  ?
```

Correct final total: 20. In the real exercise, the user should not be able to see the previous cards unless a training hint is explicitly allowed.

### 12.3 Memory-specific requirements

- Teach the instructions and provide an easy demonstration before each unfamiliar exercise.
- Allow the user to choose display duration and sequence length.
- Measure sequence accuracy, digit/position accuracy, longest successful span and task-specific performance as appropriate.
- Store memory metrics separately from arithmetic mastery.
- Pause or restart appropriately when the app is interrupted.
- Do not promise improvements in IQ, general cognitive capacity or unrelated cognitive abilities. Report demonstrated improvement on the practiced tasks.

## 13. UX, navigation and screen specifications

### 13.1 Visual design

The app should look like a professional personal training application rather than a children's game. Use clean typography, large equations, responsive transitions, subtle visual feedback, consistent spacing and uncluttered screens. Support light and dark themes, accessible font sizes and contrast, optional haptics and sound, and reduced-motion preferences. Color alone should not communicate correctness or errors.

The previous product plans used a dark illustrative palette: background near `#101319`, surface near `#20242C`, primary blue near `#A9CBFF`, Arena gold near `#F6CE80`. These are design starting points, not final brand specifications.

### 13.2 Navigation

Five primary tabs:

| Tab | Primary purpose | Secondary destinations |
|---|---|---|
| Home | Daily workout, continue learning, quick access | Streak, daily goal, settings |
| Learn | Curriculum and skill tree | Worlds, units, lessons, checkpoints, technique library |
| Train | Custom, weakness, fluency and memory practice | Spaced review, assessments, practice presets |
| Arena | Competitive challenges | Daily challenge, quant simulations, records, boss battles |
| Progress | History, analytics and mastery | Skill details, achievements, personal records |

Settings are reached from Home or Progress, rather than consuming a primary tab. A practice session should be reachable within two taps of opening the app.

### 13.3 Home screen wireframe

```text
┌──────────────────────────────┐
│ Axiom                   ⚙    │
│ 7-day streak       Level 12  │
│                              │
│ YOUR PERSONAL WORKOUT        │
│ Today's training             │
│ 15 minutes · 5 activities    │
│ [ Start workout            ] │
│                              │
│ CONTINUE LEARNING            │
│ Multiplication               │
│ Breaking numbers apart       │
│ ███████░░░░░░░░              │
│                              │
│ [Speed]        [Memory]      │
│ Home Learn Train Arena Prog. │
└──────────────────────────────┘
```

The values shown are illustrative, not actual learner data. The Home screen should show the next useful action clearly. A new learner sees onboarding and the first lesson instead of fabricated progress.

### 13.4 Learn screen

```text
Learn Mathematics
Your learning path

Foundations           18/18  ██████████
Arithmetic            24/70  ███░░░░░░░
Fractions & decimals   3/42  █░░░░░░░░░
Powers & number theory 0/28  ░░░░░░░░░░
Number sense           0/25  ░░░░░░░░░░
Algebra                0/45  ░░░░░░░░░░
Geometry               0/30  ░░░░░░░░░░
... additional worlds
```

Tap a world to see units, prerequisites and progress. Tap a unit to see individual lessons and skill states. Show which skills are recommended, available, mastered or awaiting prerequisites. Offer optional placement assessments and direct review of learned material. Counts are illustrative placeholders until the curriculum is finalized.

### 13.5 Lesson screen

- Header with world, unit and lesson progress.
- Large readable mathematical notation.
- Explanations, diagrams and worked examples in short steps.
- Interactive components such as number lines, fraction sliders and guided answer steps.
- Continue/back controls; save progress and resume.
- Optional hint and alternative methods.
- Clear transition from teaching to guided to independent work.

### 13.6 Question-answering screen

```text
┌──────────────────────────────┐
│ ×   ███████░░░  13/20        │
│       MULTIPLICATION         │
│           00:42              │
│                              │
│          37 × 24             │
│                              │
│         [ 88| ]              │
│                              │
│      1       2       3       │
│      4       5       6       │
│      7       8       9       │
│      −       0       ⌫       │
│      [ Submit answer ]       │
│ Score: 12        Skip        │
└──────────────────────────────┘
```

Core interaction requirements:

- Fast, thumb-friendly custom keypad with appropriately sized targets.
- Contextual decimal, negative sign, fraction and symbolic input controls.
- Optional automatic submission for compatible question types, off by default where it could submit a partial answer.
- Support explicit Submit/Enter and quick transition after feedback.
- Optional skip, retry and hints according to the selected mode.
- Optional countdown or elapsed timer; hide timing for untimed learning.
- Disable duplicate submissions and protect state during transitions.
- Correct/incorrect feedback with visual and accessible text cues.
- Haptic feedback configurable; avoid latency or unnecessary animations between questions.
- Handle screen rotation, app backgrounding and interruptions according to mode.

A minimal practice prototype supports the four operations, mixed mode, three difficulty presets, clear/backspace, submit/next, current correct count, accuracy and consecutive-correct streak. Exact division should generate integer quotients for these initial presets. The production app adds persistent timing and full answer formats.

### 13.7 Train screen

Prominent weakness-training card, then custom practice, speed training, memory lab, spaced review and assessments. Show overdue review count and evidence-backed weak areas rather than random recommendations.

### 13.8 Arena screen

Daily challenge, quick-start standard benchmarks, personal records, competitive arithmetic, quant simulations and boss battles. Each challenge displays duration, difficulty, scoring rules and eligibility before launch. Online leaderboards are not required.

### 13.9 Results screen

Show score, correct/incorrect/skipped questions, accuracy, time, correct answers per minute where applicable, and personal record status. Include reviewable question history with solutions, notable improvement, observed weak areas and next recommended practice. Do not claim mastery on the basis of one insufficient sample.

### 13.10 Progress screen

- Today/7-day/30-day/all-time views where appropriate.
- Practice time, accuracy, correct answers per minute, median response time and mastered/retained skills.
- Skill-by-skill breakdown, learning stages and review status.
- Comparable benchmark trends and personal records.
- Optional skill radar chart with clearly labeled score definitions.
- Recurring error patterns and weak areas with sample counts.
- Achievements, daily activity and session history.

### 13.11 Settings and data management

Daily goal, goal emphasis, light/dark/system theme, text size, haptics, sound, timer preference, reduced motion, input preferences, export/import, and reset progress with explicit confirmation. No account requirement. Provide a clear description of local storage and backup behavior.

## 14. Gamification

The app uses moderate gamification. Reward actual learning and consistency without obstructing practice or requiring purchases.

| Mechanic | Decision |
|---|---|
| Experience points | Include; award meaningful practice and progress |
| Player levels | Include; reflect accumulated activity, not mathematical expertise |
| Daily streaks | Include; encourage regular training without punitive loss mechanics |
| Achievements | Include; use transparent accomplishment criteria |
| Skill tree | Include; represents learning progression |
| Personal records | Include; use comparable standardized tests |
| Daily challenges | Include; can be deterministic and offline |
| Boss battles | Include; mixed-skill assessments |
| Global leaderboards | Optional later; would require a privacy and infrastructure decision |
| Virtual currency | Exclude |
| Limited lives in ordinary practice | Exclude |
| Energy systems and loot boxes | Exclude |
| Punitive absence mechanics | Exclude |

Illustrative achievements:

| Achievement | Example requirement |
|---|---|
| Speed Demon | 30 correct answers in 60 seconds on a specified benchmark |
| Precision | 100 consecutive correct answers under a defined mode/ruleset |
| Consistent | Train on 30 days (streak or cumulative definition to be finalized) |
| Memory Master | Recall 10 digits backward under specified conditions |
| Percentage Pro | Master the percentage curriculum |
| Advanced Quant Challenge | Pass the app's advanced quantitative assessment |

The last achievement replaces the earlier working label “Quant Ready” to avoid implying that completing the app guarantees interview readiness. XP and skill mastery must remain separate; repeatedly answering easy questions does not make someone an advanced mathematician.

## 15. Progress analytics

### 15.1 Metrics

| Metric | Definition / purpose |
|---|---|
| Total attempts | Count of attempted questions; distinguish unanswered/skipped |
| Accuracy | Correct answers divided by submitted answers; state skip handling separately |
| Accuracy by skill | Identify specific strengths and weaknesses |
| Median response time | Typical time on comparable correctly answered questions |
| 90th percentile response time | Identify unusually slow questions within comparable data |
| Correct answers per minute | Correct count divided by active benchmark minutes, using defined timing rules |
| Mastery stage | Evidence-based state per skill |
| Practice time | Active training time rather than merely having the app open |
| Retention | Results of delayed review attempts |
| Personal records | Best performance on an equivalent benchmark configuration |
| Recurring mistakes | Repeated error patterns with uncertainty and sample counts |
| Hint usage | Track assisted versus unassisted performance |
| Skill coverage | Which units and skills have been introduced, mastered and retained |
| Memory metrics | Task-specific sequence accuracy, span or running-total performance |

Store sufficient detail to distinguish guided attempts, independent attempts, assessments, practice and standardized competitive sessions. Do not compare time spent reading a lesson with answer-entry time on an arithmetic benchmark.

### 15.2 Illustrative trend data

These datasets are examples for implementing charts, not expected results or guarantees.

| Week | Median multiplication response time (same difficulty) | Correct answers/minute (equivalent benchmark) |
|---:|---:|---:|
| 1 | 8.4 s | 8 |
| 2 | 7.1 s | 12 |
| 3 | 6.8 s | 17 |
| 4 | 5.2 s | 20 |
| 5 | 4.3 s | 24 |
| 6 | 3.1 s | 29 |
| 7 | — | 32 |
| 8 | — | 36 |

The illustrative 8.4-to-3.1-second improvement is a roughly 63% reduction in time, not a guarantee of progress. If difficulty increases, show that change separately rather than incorrectly labeling a slower response as regression.

### 15.3 Progress interpretation

Every analytics view should answer one or more of these questions:

1. What mathematics do I know?
2. How well can I apply it accurately, independently and fluently?
3. What should I learn or review next?

Show unavailable metrics as unavailable rather than zero. Explain weak-skill classifications and avoid overinterpreting small samples. Compare only equivalent question types and benchmark rulesets.

---

## 16. Technology stack

The following is a proposed cross-platform stack, to be pinned to mutually compatible versions when implementation starts.

| Layer | Proposed technology |
|---|---|
| Language | TypeScript |
| Mobile framework | React Native |
| Development/build framework | Expo |
| Navigation | Expo Router |
| Local persistence | `expo-sqlite` |
| UI state | Zustand (React Context is an acceptable simpler alternative for early MVP) |
| Diagrams and charts | React Native SVG |
| Mathematical notation | Bundled, offline-compatible renderer; select and test exact library |
| Animation | React Native Reanimated where necessary |
| Exact mathematics | Integer and rational arithmetic; restricted symbolic parsing |
| Unit tests | Jest |
| Property-based tests | fast-check |
| Mobile end-to-end tests | Maestro |
| Version control | Git and GitHub |
| Android distribution | Signed APK, optional Play Store later |
| iOS distribution | Appropriate development/internal distribution or App Store route |
| Backend/authentication | None initially |
| AI runtime/API | None required |
| Tracking/advertising SDKs | None |

The curriculum, generators, scoring, mastery, review scheduling and statistics can all be deterministic. AI coding tools may help author the software and educational content, but the application itself does not need to call an AI model or external API.

## 17. System architecture and project structure

### 17.1 Architecture

```mermaid
flowchart TD
    UI[React Native UI / Expo Router] --> SC[Session controller]
    SC --> CE[Curriculum engine]
    SC --> QE[Question engine]
    SC --> AE[Adaptive engine]
    SC --> AN[Scoring and analytics engine]
    QE --> AV[Answer normalization and validation]
    CE --> CD[Bundled versioned curriculum]
    QE --> GE[Deterministic generator registry]
    AE --> MS[Mastery and review scheduling]
    AN --> PR[Persistence repository]
    SC --> PR
    MS --> PR
    PR --> DB[(Local SQLite database)]
    DB --> EX[Explicit export / import]
```

Keep mathematical logic, content, persistence and UI separated. The pure TypeScript question and mastery engines should be testable independently of React Native. Store curriculum content in structured, versioned definitions, not hundreds of hardcoded React Native screens.

### 17.2 Suggested folder structure

```text
axiom/
├── app/
│   ├── _layout.tsx
│   ├── (tabs)/
│   │   ├── _layout.tsx
│   │   ├── index.tsx
│   │   ├── learn.tsx
│   │   ├── train.tsx
│   │   ├── arena.tsx
│   │   └── progress.tsx
│   ├── lesson/[lessonId].tsx
│   ├── session/[sessionId].tsx
│   ├── results/[sessionId].tsx
│   └── settings.tsx
├── components/
│   ├── NumberPad.tsx
│   ├── QuestionCard.tsx
│   ├── Timer.tsx
│   ├── SkillCard.tsx
│   ├── MathText.tsx
│   ├── LessonRenderer.tsx
│   └── lesson/
│       ├── Explanation.tsx
│       ├── WorkedExample.tsx
│       ├── GuidedPractice.tsx
│       ├── FractionDiagram.tsx
│       └── NumberLine.tsx
├── engine/
│   ├── generators/
│   │   ├── addition.ts
│   │   ├── subtraction.ts
│   │   ├── multiplication.ts
│   │   ├── division.ts
│   │   ├── fractions.ts
│   │   ├── percentages.ts
│   │   └── registry.ts
│   ├── math/
│   │   ├── rational.ts
│   │   └── symbolic.ts
│   ├── validation.ts
│   ├── scoring.ts
│   ├── session.ts
│   ├── adaptive.ts
│   ├── mastery.ts
│   ├── review.ts
│   ├── analytics.ts
│   └── memory.ts
├── curriculum/
│   ├── skills.ts
│   ├── worlds.ts
│   ├── techniques.ts
│   ├── benchmarks.ts
│   └── lessons/
├── database/
│   ├── schema.ts
│   ├── migrations/
│   ├── queries.ts
│   └── repositories/
├── stores/
├── tests/
│   ├── unit/
│   ├── property/
│   ├── integration/
│   └── content/
├── .maestro/
├── assets/
└── docs/
```

The structure is illustrative; introduce modules when needed instead of creating empty abstractions for every future feature. Use stable IDs and clean contracts so new worlds can be added without rewriting the session interface.

### 17.3 Core architectural responsibilities

| Module | Responsibility |
|---|---|
| Curriculum engine | Resolve lesson content, objectives, prerequisites and eligible skills |
| Generator registry | Generate a versioned question from skill, configuration and optional seed |
| Validation engine | Parse and compare answers using exact or explicit approximate rules |
| Session controller | Manage question lifecycle, pause/resume, hints, timing, scoring and results |
| Adaptive engine | Recommend skills, difficulty and lesson remediation |
| Mastery/review engine | Apply transparent promotion and review rules |
| Analytics engine | Aggregate comparable attempts and standardized benchmark results |
| Persistence repository | Encapsulate SQLite transactions, queries, migrations and export/import |
| UI | Render content and collect inputs; avoid duplicating mathematical logic |

## 18. Content and question contracts

### 18.1 Structured lesson example

```typescript
const lesson = {
  id: "multiplication_distributive_01",
  version: 1,
  title: "Breaking Numbers Apart",
  world: "arithmetic",
  unit: "multiplication",
  skillId: "multiplication_2x1_distributive",
  prerequisites: [
    "basic_addition",
    "place_value",
    "single_digit_multiplication"
  ],
  objectives: [
    "Understand the distributive property",
    "Multiply two-digit numbers mentally"
  ],
  steps: [
    {
      type: "explanation",
      content: "Split a number into easier parts."
    },
    {
      type: "worked_example",
      question: "47 × 8",
      steps: [
        "47 = 40 + 7",
        "40 × 8 = 320",
        "7 × 8 = 56",
        "320 + 56 = 376"
      ]
    },
    {
      type: "guided_practice",
      generator: "multiplication_2x1_guided",
      count: 3
    },
    {
      type: "independent_practice",
      generator: "multiplication_2x1",
      count: 10
    }
  ]
};
```

Recommended content schema extensions include localized text identifiers if localization becomes necessary, an explicit estimated lesson duration, diagram configuration, misconception hints, content version, and a structured learning-objective checklist. Keep lesson data safe and renderable without executing arbitrary code from content.

### 18.2 Question contract (illustrative TypeScript)

```typescript
type AnswerType =
  | "integer"
  | "decimal"
  | "fraction"
  | "symbolic"
  | "estimate"
  | "multiple_choice"
  | "sequence";

interface Question {
  id: string;
  skillId: string;
  difficulty: number;
  prompt: string;
  answer: string;
  answerType: AnswerType;
  explanation: string[];
  hints: string[];
  techniques: string[];
  estimatedMentalTimeMs?: number;
  tolerance?: number;
  choices?: string[];
  requireSimplified?: boolean;
  generatorId: string;
  generatorVersion: number;
  seed?: string;
}
```

The real implementation should use discriminated unions for exact, approximate, symbolic and sequence answers so each format can enforce its own validation requirements. For example, an estimate should explicitly store its allowed range or precision policy, and a multiple-choice question should carry valid choice IDs. The interface above is a readable planning example rather than a complete implementation.

### 18.3 Skill definition

Each skill should have a stable ID, title, world/unit IDs, description, prerequisite IDs, lesson IDs, eligible generator IDs, difficulty bands, mastery policy, whether speed is relevant, review policy and version. Validate all references and detect prerequisite cycles as part of the build.

### 18.4 Session and attempt records

Suggested per-attempt representation:

```json
{
  "session_id": 102,
  "skill_id": "multiplication_2x2",
  "question": "37 × 24",
  "correct_answer": "888",
  "user_answer": "888",
  "is_correct": true,
  "outcome": "correct",
  "response_time_ms": 4200,
  "difficulty": 4,
  "hint_count": 0,
  "generator_id": "multiplication_2x2",
  "generator_version": 1
}
```

Include creation time and mode/context. Distinguish first submission, retries and skip events as needed so hints and corrected attempts cannot falsely improve independent assessment results.

## 19. Database and persistence

### 19.1 Logical tables

| Table | Responsibility |
|---|---|
| `skills` | Stable IDs and optionally cached skill metadata |
| `skill_prerequisites` | Dependencies if persisted; may instead be bundled content |
| `lesson_progress` | Lesson completion, current step and content version |
| `skill_progress` | Mastery state and evidence summary |
| `sessions` | Mode, timestamps, status, configuration, score and duration |
| `question_attempts` | Per-question prompt, response, outcome, timing, hints and generator version |
| `review_schedule` | Due dates, intervals and most recent review outcome |
| `assessments` | Standardized assessment definitions/results or links to sessions |
| `personal_records` | Best scores for equivalent benchmark configurations |
| `achievements` | Achievement unlock state and evidence |
| `daily_activity` | Daily practice totals and consistency |
| `settings` | User preferences and training goals |

Do not duplicate static curriculum content unnecessarily. It can be bundled with the application; database rows can reference stable skill and lesson IDs. Derived metrics may be calculated from attempt history or cached transactionally when performance warrants it.

### 19.2 Persistence requirements

- Use migrations with explicit schema versions and foreign-key enforcement where applicable.
- Store unique IDs and enforce consistency for session and attempt relationships.
- Save important learning progress promptly, including interrupted sessions.
- Apply related attempt, progress and scheduling updates transactionally or with a documented recoverable strategy.
- Make repeated submit events idempotent; prevent duplicate attempt records.
- Preserve historical generator versions and question answers when content updates.
- Index commonly queried fields, including skill ID, session ID, review due date and attempt time.
- Store timestamps consistently; calculate streak dates using a defined local-day policy.
- Export a versioned JSON backup and optionally CSV for analytics. CSV alone is not a complete restorable backup.
- Validate imports, handle incompatible versions and ask before replacing existing progress.
- Never silently reset or erase progress during migration or update.

---

## 20. Privacy, security, distribution and costs

### 20.1 Privacy and security

The original premise is a personal app without public distribution, accounts, tracking or a backend. Keep those constraints unless the user deliberately chooses a different product model.

| Area | Initial policy |
|---|---|
| Personal data | Do not request name, email, location or device identifiers |
| Practice history | Local SQLite |
| Network | Core features must work in airplane mode; avoid runtime network requests |
| Permissions | No sensitive or unnecessary permissions |
| Advertising | None |
| Analytics SDKs | None; local performance analytics only |
| Cloud synchronization | None initially |
| Secrets | Do not embed credentials, API keys or passwords |
| Dependencies | Minimize, audit and maintain them |
| Backups | Explicit export/import; review OS automatic backup behavior |
| Source code | Keep version-controlled backups; protect signing credentials |

Operating systems may automatically back up application data. If the requirement is strictly on-device data, configure applicable Android and iOS backup exclusions and verify release-build behavior rather than merely assuming SQLite guarantees that data never leaves the phone. A user-initiated export can leave the device if the user chooses to share or store it elsewhere.

### 20.2 Distribution options

| Option | Benefits and responsibilities |
|---|---|
| Private Android APK | Direct installation, no public listing or store review; sign the build and authorize installation from the relevant source |
| Google Play internal testing | Store-mediated testing and updates; developer account and Play Console setup |
| Public Google Play release | Listing, policy compliance, accurate data safety disclosures, privacy policy, testing and maintenance |
| iOS personal development build | Development signing/provisioning restrictions apply |
| iOS internal/ad hoc distribution | Device registration and appropriate Apple provisioning/membership requirements |
| Public App Store release | Apple developer membership, App Store review, privacy disclosures and maintenance |

Recommended path: build a shared Android/iOS codebase, get a signed Android APK working first, test the iOS app and then choose a sustainable iOS distribution route. Private installation is not equivalent on the two platforms. Free Xcode personal provisioning has historically imposed short expiration limits (commonly seven days); longer-term distribution normally requires appropriate paid membership or another permitted route.

Store, signing and sideloading policies can change. The current specification carries forward the earlier planning assumptions, not independently reverified platform or legal requirements. Check official documentation when preparing actual release builds.

### 20.3 Public release and legal considerations

Private personal use generally has substantially lower administrative burden than public distribution. If later releasing publicly, review applicable privacy law and platform policies; maintain accurate data collection disclosures, privacy policy, contact/support information and dependency disclosures as required. Do not copy proprietary content, branding or copyrighted assets without permission. Avoid misleading claims about mathematical or cognitive improvements.

The original plan referenced Canada's PIPEDA as relevant to organizations handling personal information in commercial activities and noted that an individual can publish an app without necessarily incorporating a company. These are general planning considerations, not legal advice or a legal determination for this application. The original plan also referenced Google Play's closed-testing requirements for certain newer personal developer accounts (12 opted-in testers for 14 continuous days); verify the current requirements at the time of release.

Useful official documentation for implementation-time verification:

- [Android app publishing](https://developer.android.com/studio/publish)
- [Google Play user data policy](https://support.google.com/googleplay/android-developer/answer/10144311)
- [Google Play testing requirements](https://support.google.com/googleplay/android-developer/answer/14151465)
- [Expo SQLite](https://docs.expo.dev/versions/latest/sdk/sqlite/)
- [Expo APK builds](https://docs.expo.dev/build-reference/apk/)
- [Expo internal distribution](https://docs.expo.dev/build/internal-distribution/)
- [Apple Developer membership comparison](https://developer.apple.com/support/compare-memberships/)

### 20.4 Cost assumptions

| Expense | Initial assumption |
|---|---|
| React Native, Expo and SQLite tooling | Free for local development |
| Git/GitHub repository | Free tier or local Git |
| Backend and database hosting | $0; none needed |
| AI API usage inside app | $0; none needed |
| Private Android APK installation | No Play Store account required for ordinary private installation, subject to current platform rules |
| Optional hosted builds | Depends on usage and provider plan |
| Paid AI coding tools | Optional subscription costs |
| Apple developer membership / public store accounts | Additional cost if required by distribution route |
| Hardware, devices and local build environment | Depends on what the developer already owns |

A basic privately installed Android MVP can have no incremental hosting or software licensing expense. Do not interpret the earlier $0 estimate as a promise that long-term iOS or public distribution will be free.

## 21. Testing and quality assurance

The principal risk is mathematically incorrect content or subtle engine bugs rather than the visual design. Build and test each subsystem before adding more curriculum.

### 21.1 Mathematical correctness

- Unit-test each generator and answer validator on known examples.
- Property-test thousands of generated problems within each supported configuration where feasible.
- Verify mathematical identities, answer correctness, nonzero divisors, nonzero denominators, valid logarithm domains, exact integer division, signed arithmetic and order of operations.
- Verify decimal precision and rational equivalence; test simplified-form requirements separately.
- Test question bounds, difficulty boundaries, duplicate behavior and deterministic seed reproduction.
- Verify explanation steps as well as the final answer.
- Review lessons for conceptual accuracy, notation, prerequisites and comprehensibility.
- Validate that every generator and lesson has a reasonable calculator-free approach appropriate to its intended level.
- For advanced questions, use a reviewed reference calculation or independent oracle when practical; do not rely only on the same implementation to validate itself.

### 21.2 Application behavior

- Submit once, rapid taps, empty inputs, invalid entries, correction, skip and retry.
- Timed session start/end, countdown, app backgrounding, pause/resume and screen interruptions.
- Session persistence across app restarts, interrupted writes, database migrations and upgrade paths.
- Correct promotion, retention and review scheduling at threshold boundaries.
- Fair scoring and personal records only for equivalent challenge configurations.
- Date changes and time zone changes for daily workouts and streaks.
- Export/import round-trip, invalid backup rejection and explicit reset confirmation.
- Airplane mode behavior and absence of unnecessary runtime network calls.
- Android and iOS layout, keyboard behavior, accessibility, contrast and reduced motion.
- Verify no accidental loss of practice history when updating content or schema.

### 21.3 Testing strategy

| Type | Focus |
|---|---|
| Unit | Math functions, normalization, scoring and scheduler rules |
| Property-based | Generator correctness and mathematical invariants over many inputs |
| Content validation | Schema, references, prerequisite cycles, example answers |
| Integration | Session controller, SQLite repositories and transactional updates |
| End-to-end | Real mobile learning, practice, history, settings and backup workflows |
| Manual | Pedagogical quality, mental solvability, UX, devices and release builds |

Use reproducible failures with recorded seeds. Require passing tests for a feature before expanding to additional feature families. Human review of educational explanations remains necessary even when using AI to generate content.

## 22. MVP requirements and acceptance criteria

The MVP is deliberately much smaller than the long-term vision. Build a reliable learning-to-practice loop for foundations and basic arithmetic first.

### 22.1 Implementation checklist

- [ ] Initialize TypeScript Expo project with Android/iOS-compatible architecture.
- [ ] Implement home screen and primary navigation.
- [ ] Implement reusable lesson renderer, worked examples and guided practice.
- [ ] Create basic number sense and place-value lessons.
- [ ] Create addition curriculum and generators.
- [ ] Create subtraction curriculum and generators.
- [ ] Create multiplication curriculum and generators.
- [ ] Create division curriculum and generators.
- [ ] Implement independent untimed practice.
- [ ] Implement fast numeric keypad, clear, backspace and Submit.
- [ ] Implement answer validation and immediate explanations.
- [ ] Implement custom practice configuration for supported operations.
- [ ] Implement basic timed arithmetic challenges.
- [ ] Implement SQLite persistence for sessions and attempts.
- [ ] Implement basic mastery tracking by skill.
- [ ] Implement a basic personalized 15-minute daily workout.
- [ ] Implement results screen and basic progress dashboard.
- [ ] Verify offline operation.
- [ ] Implement automated mathematical correctness tests.
- [ ] Build and install signed Android APK; smoke-test core flows on iOS when feasible.

### 22.2 Acceptance criteria

| Capability | Definition of done |
|---|---|
| Onboarding | A first-time learner can begin foundations without an account |
| Teaching | At least one complete lesson per implemented foundational skill includes explanation, worked example, guided practice and independent practice |
| Practice | All four operations generate valid questions within documented ranges; exact division excludes zero divisors |
| Answer input | Valid numeric answers are accepted, malformed answers handled, and repeated taps do not double-score |
| Session | Fixed-count and timed sessions end reliably and display correct results |
| Persistence | Attempts and learning progress survive app restart; recorded session totals agree with attempt history |
| Adaptation | The workout selects eligible learned/new skills and adjusts based on meaningful evidence, not one arbitrary error |
| Analytics | The learner sees real accuracy, time and skill progress; no fabricated values |
| Offline | Core learning, practice, scoring and history work without connectivity |
| Testing | Documented generator/validator tests pass; core flows are manually or automatically tested |
| Installation | A signed build installs and runs on the intended Android device |

### 22.3 Explicitly out of scope for the MVP

Advanced algebra/calculus, the full quant curriculum, the complete memory lab, sophisticated mistake analysis, full spaced-review optimization, online leaderboards, accounts, multiplayer, cloud sync, AI tutoring, subscriptions, advertisements and elaborate animations. Basic architecture should allow adding them later without implementing them prematurely.

## 23. Development roadmap

This is the revised roadmap for the expanded product, superseding the original three-week schedule for a smaller arithmetic-only application. Dates and effort estimates are illustrative; they assume substantial coding assistance and may extend significantly with debugging, content review and device testing.

| Release | Indicative sequence | Deliverables |
|---|---|---|
| 0.1 — Core engine | Week 1 | Expo setup, navigation, generator registry, keypad, validation, timing, local persistence |
| 0.2 — Foundations/arithmetic | Weeks 2–3 | Reusable lesson components, foundational curriculum, four operations, first mental techniques, results |
| 0.3 — Personalized training | Weeks 4–5 | Mastery, daily workouts, optional placement, spaced review, basic weakness analysis |
| 0.4 — Intermediate mathematics | Weeks 6–8 | Fractions, decimals, percentages, number sense, powers, roots, number theory |
| 0.5 — Competitive and memory | Weeks 9–10 | Memory exercises, speed challenges, benchmarks, records and achievements |
| 0.6 — Advanced mathematics | Weeks 11–16 | Algebra, geometry, trigonometry, probability, statistics and advanced reasoning |
| 1.0 — Complete personal platform | Weeks 17–20+ | Quant modules, richer analytics, accessibility, verified content and cross-platform release readiness |

### 23.1 First vertical slice

Implement one complete skill end-to-end before building the rest of the curriculum:

1. Create stable skill and lesson definitions for single-digit addition (with foundational prerequisites).
2. Render explanation and worked examples from the content schema.
3. Implement guided practice and independent practice.
4. Implement the corresponding question generator and validator with automated tests.
5. Record attempts and lesson progress in SQLite.
6. Display results and update the basic mastery state.
7. Make the skill available from the home workout and Learn tab.
8. Test the entire flow on a physical device in airplane mode.

Once the vertical slice is reliable, extend the same architecture to subtraction, multiplication and division rather than rebuilding screens for each topic.

### 23.2 AI-assisted implementation workflow

- Keep this specification in the repository, for example `docs/product-specification.md`.
- Break implementation into small scoped tasks with explicit acceptance criteria.
- Ask the coding agent to implement the smallest working slice and its tests, not the entire product in one prompt.
- Review diffs, run tests and test real device behavior before merging.
- Record design decisions and update the specification when scope changes.
- Have educational content and mathematical examples independently reviewed rather than trusting generated text by default.
- Maintain a working build throughout development; do not add a new feature family while core mathematical correctness or persistence is broken.

## 24. Long-term scope and product identity

### 24.1 Indicative content targets

| Content | Proposed target |
|---|---:|
| Curriculum worlds | 10 |
| Units | 60–100 |
| Tracked subskills | 300–500 |
| Interactive lessons | 200–400 |
| Mental techniques | 50–100 |
| Question generator types | 150–300 |
| Primary training modes | 8 |
| Memory exercises | 8–15 |
| Standardized assessments | 20–40 |
| Practice questions | Procedurally generated, supplemented by reviewed authored examples |

These are planning ranges, not content quotas or approved commitments. The quality, comprehensibility and relevance of lessons matter more than reaching an arbitrary number.

### 24.2 Names explored

| Name | Positioning |
|---|---|
| Axiom | Mathematics from first principles |
| Numeris | Comprehensive numerical training |
| MathForge | Building mathematical ability |
| Mentalis | Mental calculation and reasoning |
| Cortex | Mental performance training |
| Fluent | Developing mathematical fluency |
| NoCalc | Mathematics without a calculator |
| MathGym | Daily mathematical workouts |

**Working name:** Axiom. **Tagline:** Build your mathematical mind.

Name, trademark, domain and app-store availability have not been checked. The working name is not a final branding decision.

### 24.3 Defining differentiators

1. **First-principles teaching:** Explain concepts and techniques before ordinary independent practice.
2. **Comprehensive curriculum:** Progress from mathematical foundations to advanced mental and quantitative reasoning.
3. **Personalized training:** Identify specific weaknesses, prioritize prerequisite gaps and schedule reviews.
4. **Mental-first mathematics:** Every problem is designed for calculator-free thinking rather than computational tedium.

The intended product is a training platform the user can use for years: starting with multiplication tables, developing numerical fluency and estimation, and progressing into probability, algebra, advanced mathematics and quantitative challenges.

## 25. Decisions, limitations and next steps

### 25.1 Confirmed user preferences versus proposed decisions

**Confirmed:** All seven training goals; beginner starting point; combination of structured/custom/competitive training; moderate gamification; Android and iOS; default 15-minute sessions; calculator-free problems; explain basics before practice.

**Carried forward from the supplied plan:** Personal-use-first, offline functionality, local storage, no accounts/backend/advertising, private installation initially.

**Proposed implementation decisions:** Axiom working name, five-tab navigation, ten-world structure, eight primary modes, React Native/Expo/SQLite, Android-first build validation, mastery thresholds, review intervals, workout allocation, content-count ranges and staged release roadmap. These are recommendations and remain adjustable.

### 25.2 Open questions and limitations

- Exact lesson-by-lesson curriculum, skill IDs, prerequisites, generator definitions and target fluency benchmarks still need to be authored and reviewed; the curriculum above is a detailed map, not a complete authored lesson bank.
- Define how much symbolic input is necessary and which symbolic grammar/renderer is safe and usable on mobile.
- Define precise mastery sample windows, timing rules, review intervals, achievement eligibility and score formulas before treating them as stable contracts.
- Determine the long-term iOS distribution route and verify current platform requirements, costs and backup behavior before release.
- Decide whether to support paper-assisted but calculator-free advanced reasoning in a separate future mode; the default specified here is mental-first and does not require paper.
- Public distribution, cloud sync, global leaderboards and monetization are not decided and are excluded from the initial architecture.
- This is a specification, not implemented or tested software. No APK, iOS build, validated educational model or release-ready codebase has been produced by creating this document.
- The prior in-chat interactive demos have been translated into Markdown descriptions, examples and wireframes. They are not executable components in this file.
- Platform/legal claims from prior planning are included as context; this consolidation does not constitute new policy research or legal advice.

### 25.3 Immediate next steps

1. Finalize the foundational and arithmetic curriculum into an explicit skill manifest with lesson IDs, prerequisites, generator bindings, examples and mastery criteria.
2. Define the reusable lesson and question schemas, including exact answer representation and validation.
3. Create the first vertical slice for foundational addition, with an interactive lesson, guided/independent practice, SQLite persistence and automated tests.
4. Install and test a working mobile build, then extend the curriculum systematically.

---

**Source basis:** This document consolidates the user's supplied personal mental-math app planning text, the initial product plan, the user's selected preferences, and the V2 product specification in this conversation. Later explicit preferences take precedence over the original Android-only proposal. Additional implementation-oriented acceptance criteria and safety/quality clarifications are included as proposed design decisions, not claims that the application has already been built.
