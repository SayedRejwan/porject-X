# Chapter 01 — Asymptotic Notations: Big-O ($O$), Big-Omega ($\Omega$), and Big-Theta ($\Theta$)

---

## 1. Why Asymptotic Notation Exists

Suppose you write a Python function to count GC bases in a DNA sequence. On your laptop it takes **0.002 seconds**; on a slower machine it takes **0.009 seconds**; rewritten in C it takes **0.0001 seconds**.

Wall-clock seconds depend on CPU clock speed, RAM speed, compiler, and background apps. **Asymptotic notation** removes machine-specific constant factors so we can answer a universal mathematical question:

> **As the input size $n$ grows very large ($n \to \infty$), what is the shape (growth rate) of the resources required?**

Whether your algorithm takes $3n + 10$ operations or $50n + 1000$ operations, doubling the DNA length $n$ **doubles** the work in both cases. Both grow **linearly** with $n$.

---

## 2. The Three Core Notations: $O$, $\Omega$, and $\Theta$

Think of asymptotic notations as **inequalities for growth rates of functions** (just like $\le$, $\ge$, and $=$ for numbers!):

| Notation | Name | Numeric Analogy | Meaning |
| :---: | :--- | :---: | :--- |
| **$O(g(n))$** | **Big-O** | $\le$ | **Asymptotic Upper Bound** — grows *at most as fast as* $g(n)$ |
| **$\Omega(g(n))$** | **Big-Omega** | $\ge$ | **Asymptotic Lower Bound** — grows *at least as fast as* $g(n)$ |
| **$\Theta(g(n))$** | **Big-Theta** | $=$ | **Asymptotic Tight Bound** — grows *at the exact same rate as* $g(n)$ |
| **$o(g(n))$** | **Little-o** | $<$ | **Strict Upper Bound** — grows *strictly slower* than $g(n)$ |
| **$\omega(g(n))$** | **Little-omega** | $>$ | **Strict Lower Bound** — grows *strictly faster* than $g(n)$ |

```mermaid
flowchart LR
    subgraph Bounds["Bounding a Function f(n) for all n ≥ n₀"]
        L["Lower Bound: c₁ · g(n)<br/>Big-Omega Ω(g(n))"]
        F["Actual Cost: f(n)<br/>Sandwiched tightly → Big-Theta Θ(g(n))"]
        U["Upper Bound: c₂ · g(n)<br/>Big-O O(g(n))"]
        L --- F --- U
    end
```

---

## 3. Formal Mathematical Definitions (Made Crystal Clear)

Let $f(n)$ be the actual number of operations (or memory units) your algorithm uses on input size $n$, and let $g(n)$ be a clean reference function (like $n$, $n \log n$, or $n^2$).

### A. Big-O Notation — $O(g(n))$ (Upper Bound / "At Most")
$$f(n) \in O(g(n)) \iff \exists\, c > 0,\; n_0 \ge 0 \quad \text{such that} \quad 0 \le f(n) \le c \cdot g(n) \quad \forall\, n \ge n_0$$

- **Plain English:** After some starting threshold $n_0$, $f(n)$ **never rises above** some constant multiple $c \cdot g(n)$.
- **Proof Example:** Show that $f(n) = 3n^2 + 10n + 25$ is $O(n^2)$.
  - For all $n \ge 1$:
    $$3n^2 + 10n + 25 \le 3n^2 + 10n^2 + 25n^2 = 38n^2$$
  - Choose $c = 38$ and $n_0 = 1$. Since $f(n) \le 38 \cdot n^2$ for all $n \ge 1$, we have proved $f(n) = O(n^2)$.
- **Important Subtlety (Loose Upper Bounds):** Technically, $3n + 5$ is *also* $O(n^2)$ and $O(n^3)$ and $O(2^n)$—because $3n + 5 \le n^2$ for large $n$! Just like saying "a mouse weighs $\le 10$ tons" is mathematically true, it's just not tight. In engineering, we always prefer the **tightest** upper bound ($O(n)$).

---

### B. Big-Omega Notation — $\Omega(g(n))$ (Lower Bound / "At Least")
$$f(n) \in \Omega(g(n)) \iff \exists\, c > 0,\; n_0 \ge 0 \quad \text{such that} \quad 0 \le c \cdot g(n) \le f(n) \quad \forall\, n \ge n_0$$

- **Plain English:** After some threshold $n_0$, $f(n)$ **never drops below** some constant multiple $c \cdot g(n)$.
- **Proof Example:** Show that $f(n) = 3n^2 + 10n + 25$ is $\Omega(n^2)$.
  - For all $n \ge 1$: $3n^2 + 10n + 25 \ge 3n^2$.
  - Choose $c = 3$ and $n_0 = 1$. Done! $f(n) = \Omega(n^2)$.
- **Where $\Omega$ shines in science & algorithms:** Proving **fundamental limits** of a problem!
  - Any comparison-based sorting algorithm takes $\Omega(n \log n)$ comparisons in the worst case—no clever code can ever beat it.
  - Reading an entire FASTA sequence of length $n$ to count GC content takes $\Omega(n)$ time—you *must* inspect every base at least once!

---

### C. Big-Theta Notation — $\Theta(g(n))$ (Tight Bound / "Exact Growth Rate")
$$f(n) \in \Theta(g(n)) \iff \exists\, c_1, c_2 > 0,\; n_0 \ge 0 \quad \text{such that} \quad 0 \le c_1 \cdot g(n) \le f(n) \le c_2 \cdot g(n) \quad \forall\, n \ge n_0$$

Equivalently:
$$f(n) \in \Theta(g(n)) \iff f(n) \in O(g(n)) \;\text{ AND }\; f(n) \in \Omega(g(n))$$

- **Plain English:** $f(n)$ is **sandwiched** between two constant multiples of $g(n)$ forever once $n \ge n_0$. It grows *neither faster nor slower* than $g(n)$.
- **Proof Example:** For $f(n) = 3n^2 + 10n + 25$:
  - We already proved $3n^2 \le f(n) \le 38n^2$ for all $n \ge 1$.
  - With $c_1 = 3$, $c_2 = 38$, $n_0 = 1$, we have $f(n) = \Theta(n^2)$!
- **Real-world note:** When engineers casually say *"Merge sort is $O(n \log n)$"* or *"Needleman–Wunsch alignment is $O(nm)$"*, they almost always mean **$\Theta(n \log n)$** and **$\Theta(nm)$** (exact tight bounds).

---

### D. Little-o ($o$) and Little-omega ($\omega$) (Strict Bounds)
- **$f(n) = o(g(n))$** means $\lim_{n \to \infty} \frac{f(n)}{g(n)} = 0$. Example: $n = o(n^2)$, because $n$ becomes negligible compared to $n^2$. (Whereas $n^2$ is $O(n^2)$, it is **not** $o(n^2)$.)
- **$f(n) = \omega(g(n))$** means $\lim_{n \to \infty} \frac{f(n)}{g(n)} = \infty$. Example: $n^2 = \omega(n)$.

---

## 4. The #1 Most Common Myth: "$O$ = Worst Case, $\Omega$ = Best Case, $\Theta$ = Average Case"

**THIS IS FALSE!** Even many tutorials get this wrong. Separate the **two independent dimensions**:

1. **Which input case are we analyzing?** → **Best case**, **Average case**, or **Worst case**.
2. **How are we bounding that case's runtime function?** → **Upper bound ($O$)**, **Lower bound ($\Omega$)**, or **Tight bound ($\Theta$)**.

### Proof by Example: Linear Search for a Stop Codon (`TAA`) in a DNA Sequence
```python
def find_stop_codon(seq: str) -> int:
    for i in range(0, len(seq) - 2, 3):
        if seq[i : i + 3] == "TAA":
            return i
    return -1
```

Let's analyze **each case** separately with exact bounds:
- **Best Case** (the very first codon is `TAA`): Takes 1 comparison → **$\Theta(1)$** (so it is $O(1)$ and $\Omega(1)$).
- **Worst Case** (no `TAA` anywhere in the sequence): Checks all $n/3$ codons → **$\Theta(n)$** (so it is $O(n)$ and $\Omega(n)$).
- **Average Case** (random location of `TAA`): Checks ~$n/6$ codons → **$\Theta(n)$**.
- **Overall Algorithm (across ALL possible inputs of length $n$):**
  - It *never* takes more than $c \cdot n$ steps → **$O(n)$**.
  - It *always* takes at least 1 step → **$\Omega(1)$**.
  - Because the best case ($\Theta(1)$) and worst case ($\Theta(n)$) differ, we **cannot** say "linear search is $\Theta(n)$ for all inputs"—we say **"linear search is $O(n)$ overall, $\Omega(1)$ best case, and $\Theta(n)$ worst case."**

Now contrast that with **Counting GC Content**:
```python
def gc_content(seq: str) -> float:
    gc = 0
    for base in seq:
        if base in ("G", "C"):
            gc += 1
    return gc / len(seq)
```
No matter what sequence you pass in (all `A`s, all `G`s, or random), it ALWAYS scans every single base!
- Best case = $\Theta(n)$
- Average case = $\Theta(n)$
- Worst case = $\Theta(n)$
- Overall algorithm = **$\Theta(n)$**!

---

## 5. Rules for Simplifying Asymptotic Expressions

1. **Drop Constant Multipliers:** $5n \to \Theta(n)$, $\frac{1}{100}n^2 \to \Theta(n^2)$.
2. **Keep Only the Dominant Term:** $n^2 + 500n + 10000 \to \Theta(n^2)$, because as $n \to \infty$, $n^2$ dwarfs $500n$.
3. **Logarithm Bases Don't Matter (Inside $O/\Omega/\Theta$):**
   $$\log_2 n = \frac{\ln n}{\ln 2} = \text{const} \cdot \ln n \implies \Theta(\log_2 n) = \Theta(\log_{10} n) = \Theta(\ln n)$$
4. **Never Drop Different Input Variables!**
   - In bioinformatics, aligning sequence A (length $n$) and sequence B (length $m$) takes **$\Theta(nm)$**—NOT $\Theta(n^2)$, because $m$ could be a 20-bp primer and $n$ could be a 250,000,000-bp chromosome!
   - Scanning $k$ genes across $s$ samples is **$\Theta(ks)$**.

---

## 6. Quick Self-Check Exercises

1. **True or False:** $10n + 500 = O(n^2)$?
   - *Answer:* **True** mathematically ($10n + 500 \le 11n^2$ for $n \ge 50$), though $O(n)$ / $\Theta(n)$ is the tight bound.
2. **True or False:** $10n + 500 = \Theta(n^2)$?
   - *Answer:* **False**! It is not $\Omega(n^2)$ because $10n + 500$ cannot stay above $c \cdot n^2$ for large $n$.
3. **Bioinformatics Question:** Needleman–Wunsch global alignment fills every cell of an $(n+1) \times (m+1)$ matrix regardless of whether the two proteins are identical or completely unrelated. What is its tight bound $\Theta(\cdot)$?
   - *Answer:* **$\Theta(nm)$** time (and $\Theta(nm)$ space for full traceback; $\Theta(\min(n, m))$ space if only the score is needed).
