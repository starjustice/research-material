# Speaking practice: Variables, scope and hoisting

- **Date:** 2026-12-03 17:02
- **Topic:** Variables, scope and hoisting (lesson file: `learn/javascript/01-variables-scope-and-hoisting.md`)
- **Language spoken:** English (US)
- **Length:** 1:39 · 210 words · 127 words per minute
- **Filler words found:** like x7, basically x2, kind of x2
- **Parts I ticked as covered:** [ ] Problem · [ ] How it works · [ ] Tradeoff · [ ] My example

## Transcript

Okay, I will start from the beginning but what is variables? Variables is kind of like something to store it or maybe something when we can place our value example like number can be string can be already object three types variables in JavaScript the first one is like basically it's can use like now where it can change the value, cons when we cannot change any value after we set the value and one thing less is the fault when the old one is kind like a lab but it's live in after the scope. So maybe we will talk about the second one is about scope when it's kind related to the right and the far. So scope is basically when this variable is live. For example, in that we can declare function on class and this variable that will be only live in this scope. Different with the fun, for example, we declare fun outside the function and we also can find with the same name inside the scope. We can still use it outside the scope with the failure inside the function. And hosting is kind of like a memory when the JavaScript makes a lot of memory when this function, like a function we run.

## For the coach

Review this like a senior interviewer. Use the `explain-coach` agent: score problem, how it works, tradeoff, example and clarity. Quote any sentence that sounds memorized. Also give speaking feedback: the order I told it in, filler words, pace, and where I sounded unsure. Then add the gaps to `my-learning/review-list.md`.

## Coach feedback

> Reviewed 2026-12-03 by the `explain-coach` agent. The words came from speech to text, so mis-heard words are not counted against you. I read them like this: "now", "lab" and "the right" = `let`, "cons" = `const`, "the fault", "the far" and "fun" = `var`, "already" = array, "hosting" = hoisting, "failure" = value. I judged the ideas only. I cannot hear the audio.

### 1. Score

| Check | Result | Why |
|---|---|---|
| Problem | missing | You never said what goes wrong with `var` or why `let` and `const` were added. |
| Mechanism | partial | You named the three kinds and said one rule for each. Hoisting got one vague sentence, and the `const` rule is wrong. |
| Tradeoff | missing | Nothing about what each choice costs or when to use which. |
| Example | missing | No code example and no project example. |
| Clarity | partial | Good order (variable, then scope, then hoisting). But sentences run on, restart, and the last one trails off. |

**Memorized, not understood yet.** You know the names and the order of the topic. The step by step picture under the names is not there yet.

### 2. What you got right

- **Good order.** You built it up: what a variable is, then the three kinds, then scope, then hoisting. That is the right order to teach it.
- **You knew `var` is the old one and behaves differently with scope.** "the old one is kind like a let but it's live in after the scope" is the right instinct: a `var` gets out of places where a `let` stays inside. It just needs the exact rule (see gap 3).

### 3. Gaps

**Gap 1. Hoisting has no mechanism.** (Big words with nothing under them.)

> "hosting is kind of like a memory when the JavaScript makes a lot of memory when this function, like a function we run."

- **Missing:** the two steps. Before line 1 runs, JavaScript makes a slot for every name. `var` starts as `undefined`. `let` and `const` start locked. A function declaration starts as the whole function. The code does not move.
- **Why it matters:** "What is hoisting?" is one of the most common JavaScript screening questions. "Memory" alone sounds like a phrase from a video, and the interviewer will ask "so what is in memory before line 1?"

**Gap 2. `const` is described wrong.** (Right answer for the wrong reason.)

> "cons when we cannot change any value after we set the value"

- **Wrong:** `const` stops you from pointing the name at something new. It does not freeze the value. `const user = { name: "Ana" }` then `user.name = "Budi"` works. Only `user = {}` throws a `TypeError`.
- **Why it matters:** you named arrays and objects yourself at the start. An interviewer will push `const arr = []; arr.push(1)` right away, and "cannot change any value" fails that test.

**Gap 3. The `var` scope rule is muddled.** (A term used but never explained.)

> "it's live in after the scope"
>
> "We can still use it outside the scope with the value inside the function."

- **Wrong or unclear:** which scope? A `var` leaks out of an `if` or `for` block. It does **not** leak out of a function. A `var` made inside a function cannot be used outside that function. The second sentence sounds like you think it can.
- **Why it matters:** "function scope against block scope" is the exact words interviewers listen for. Saying a function's `var` is visible outside is a red flag.

**Gap 4. Scope is "when", not "where", and there is no lookup.**

> "So scope is basically when this variable is live."

- **Missing:** scope is **where** in the code a name can be seen. When you use a name, JavaScript looks in the current block, then the function, then global, and stops at the first match. If "when" was a mis-heard "where", say so next time.
- **Why it matters:** "where" is about the shape of the code. "When" sounds like time, which is a different idea (that one is the locked slot from gap 1).

**Gap 5. No problem, no tradeoff, no example.** There is no sentence to quote, because these parts are not in the transcript. You also ticked none of the four parts, which is an honest match.

**Please confirm next time** (I could not tell what you meant):

- "in that we can declare function on class" may be "inside a function or a block". Which did you mean?
- "we declare fun outside the function and we also can find with the same name inside the scope" may be about two variables with the same name, one outside and one inside (shadowing). Was it?

### 4. The picture you should be able to draw

Hoisting: two steps, and what each name holds before line 1.

```mermaid
graph LR
    S["Step 1 setup<br/>before line 1 runs"] -->|var a| A["a holds undefined"]
    S -->|let b and const c| B["b and c are locked"]
    S -->|function hello| F["hello holds the whole function"]
    A -->|step 2 read a early| A2["quiet undefined<br/>the bug hides"]
    B -->|step 2 read b early| B2["ReferenceError<br/>loud and points at the line"]
    F -->|step 2 call hello early| F2["it works"]
```

Scope: where `var` and `let` can be seen.

```mermaid
graph LR
    V["var x inside an if"] -->|leaks out of the if braces| FN["seen in the whole function"]
    FN -->|stops at the function wall| OUT["not seen outside the function"]
    L["let y inside an if"] -->|stays inside the braces| IN["seen only inside the if"]
```

`const`: the arrow is locked, the inside is not.

```mermaid
graph LR
    N["const user"] -->|the arrow is locked| O["object with name Ana"]
    O -->|the inside can still change| O2["name becomes Budi"]
    N -->|point user at a new object| X["TypeError"]
```

Try drawing the first one from memory before your next recording.

### 5. Your explanation, improved

About 185 words, so about 85 seconds at your pace.

> A variable is a named box for a value, like a number, a string, an array or an object. JavaScript gives me three ways to make one: `var`, `let` and `const`.
>
> The problem is `var`, the old way. It ignores curly braces, so a `var` inside an `if` or a `for` leaks out to the whole function. If I read it too early, I get a quiet `undefined`, so the bug hides. For example, a `for` loop with `var` and `setTimeout` prints 3 3 3, because all the timers share one `i`.
>
> How it works: before line 1 runs, JavaScript makes a slot for every name. That is hoisting. The code does not move. A `var` slot starts as `undefined`. A `let` or `const` slot starts locked, so reading it early throws a `ReferenceError`. That is the temporal dead zone. A function declaration starts as the whole function.
>
> The cost: `const` only locks the name. I can still change what is inside a `const` object or array. I still meet `var` in old code.
>
> So my rule: `const` by default, `let` when the value changes, no `var`.

To pass the Example check fully, add one true sentence from your own work (DBO, Unloan, ZWS or Skyworx) where you met one of these bugs or chose `const`. Only say it if it really happened.

### 6. How you sounded

- **Order:** variable, three kinds, scope, hoisting. Logical, but it is a list of definitions, not the four parts. Hoisting, the main topic of the lesson prompt, got only the last sentence (about 25 of 210 words).
- **Filler words:** like x7, basically x2, kind of x2. That is about one filler every 19 words. They cluster at the start of each definition: "Variables is **kind of like**", "the first one is **like basically** it's can use **like** now", "scope is **basically**", "hoisting is **kind of like** a memory". A filler right before "X is..." is the sign you were unsure what X really is.
- **Pace:** 127 words per minute is calm and fine. Pace is not the problem. The problem is how much idea each sentence carries.
- **Restarts and trail offs:** "something to store it or maybe something when we can place our value" (restart), "it's can use like now where" (restart), and the last sentence "when this function, like a function we run." stops without finishing. You sounded least sure on the `var` part in the middle and on hoisting at the end.
- **Do this next time:** say the four part names out loud as signposts: "The problem is... How it works... The cost is... For example...". When you feel a "like" coming, pause for one second instead.

### 7. Three why questions for next time

1. Both `var` and `let` are hoisted. So why does reading `var` early give `undefined` but reading `let` early throw a `ReferenceError`?
2. Why does `for (var i = 0; i < 3; i++) setTimeout(() => console.log(i), 0)` print 3 3 3, and why does changing `var` to `let` print 0 1 2?
3. Why can you write `user.name = "Budi"` on a `const user`, but not `user = {}`?

### 8. What to do next

Open the [scope and hoisting stepper](../../learn/javascript/visuals/01-scope-and-hoisting.html) and step through the `var`, `let`, function and block scope programs, guessing before each Next. Then reread card 7 (`const`) of the lesson, draw the first picture above from memory, and record again using the four part names out loud. Aim for under 90 seconds.
