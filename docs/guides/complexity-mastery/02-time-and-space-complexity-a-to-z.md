# Chapter 02 — Time & Space Complexity: A to Z

---

## 1. The Complete Growth Hierarchy (From Fastest to Unusable)

Memorize this ordering—it determines whether a bioinformatics script finishes in milliseconds or runs past the age of the universe:

$$O(1) < O(\log \log n) < O(\log n) < O(\sqrt{n}) < O(n) < O(n \log n) < O(n^2) < O(n^3) < O(2^n) < O(n!)$$

### Concrete Scale Table (Assuming $10^8$ Simple Operations/Second)

| Complexity | Name | $n = 10$ | $n = 1{,}000$ | $n = 1{,}000{,}000$ | Bio / AI Example |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **$O(1)$** | Constant | 1 op | 1 op | 1 op | Codon lookup in Python `dict` (`CODON_TABLE["ATG"]`) |
| **$O(\log n)$** | Logarithmic | ~3 ops | ~10 ops | ~20 ops | Binary search in sorted genomic coordinates (VCF/BED index) |
| **$O(n)$** | Linear | 10 ops | $10^3$ ops | $10^6$ ops (~0.01s) | GC content scan, counting k-mers, streaming FASTQ |
| **$O(n \log n)$** | Linearithmic | ~33 ops | ~$10^4$ ops | ~$2 \times 10^7$ ops (~0.2s) | Sorting sequencing reads by genomic coordinate (`samtools sort`), suffix array construction |
| **$O(n^2)$** | Quadratic | 100 ops | $10^6$ ops | $10^{12}$ ops (~2.8 hrs!) | Pairwise sequence alignment (same length), pairwise distance matrix, standard Transformer self-attention |
| **$O(n^3)$** | Cubic | $10^3$ ops | $10^9$ ops (~10s) | $10^{18}$ ops (~317 yrs) | Matrix multiplication / PCA eigendecomposition ($O(p^3)$), Nussinov RNA secondary structure folding |
| **$O(2^n)$** | Exponential | 1,024 ops | $10^{301}$ ops (impossible) | — | Brute-force subset selection of genes, exact 0/1 knapsack |
| **$O(n!)$** | Factorial | $3.6 \times 10^6$ | impossible | — | Brute-force traveling salesman / enumerating all unrooted phylogenetic tree orderings |

---

## 2. How to Calculate Time Complexity From Code (Step-by-Step Rules)

### Rule 1: Sequential Blocks → Add (Keep the Largest)
```python
# O(n) + O(n^2) = O(n^2)
for base in dna:          # O(n)
    count += 1

for i in range(n):        # O(n^2)
    for j in range(n):
        score[i][j] = compare(dna[i], dna[j])
```

### Rule 2: Nested Loops → Multiply
```python
# Outer runs n times, inner runs m times -> Theta(n * m)
for i in range(len(seq1)):
    for j in range(len(seq2)):
        dp[i][j] = align_step(i, j)
```

### Rule 3: Triangular Loops Are STILL Quadratic!
```python
# Comparing every unique pair of proteins (no self-pairs, no duplicates)
for i in range(n):
    for j in range(i + 1, n):
        compute_similarity(proteins[i], proteins[j])
```
Total iterations:
$$(n - 1) + (n - 2) + \dots + 1 = \frac{n(n-1)}{2} = \frac{1}{2}n^2 - \frac{1}{2}n = \Theta(n^2)$$
Cutting work in half saves 50% wall-clock time (great in practice!), but **asymptotically it is still $\Theta(n^2)$**.

### Rule 4: Halving / Doubling Loops → Logarithmic $O(\log n)$
```python
# Binary search in sorted exon start positions
low, high = 0, len(exons) - 1
while low <= high:
    mid = (low + high) // 2
    if exons[mid] == target_pos:
        return mid
    elif exons[mid] < target_pos:
        low = mid + 1
    else:
        high = mid - 1
```
Each step divides remaining search space by 2: $n \to n/2 \to n/4 \to \dots \to 1$. Number of steps $k$ satisfies $2^k = n \implies k = \log_2 n \implies O(\log n)$.

### Rule 5: Hidden Complexity Inside Built-in Operations (Python Trap!)
In Python, one line of code is **NOT** always $O(1)$:

| Python Operation | Time Complexity | Why It Matters in Bio |
| :--- | :---: | :--- |
| `x in my_list` | **$O(n)$** | Checking if a gene is in a `list` inside a loop turns $O(n)$ into **$O(n^2)$**! |
| `x in my_set` / `my_dict[k]` | **$O(1)$ avg** | Convert gene lists / k-mer indexes to `set` or `dict` first! |
| `s = s + base` in a loop | **$O(n^2)$** | Python strings are immutable! Appending 1 base at a time copies the whole string each step. Use `"".join(bases)` for **$O(n)$**! |
| `my_list.append(x)` | **$O(1)$ amortized** | Fast end insertion; `my_list.insert(0, x)` is **$O(n)$** (shifts everything). |
| `sorted(items)` | **$O(n \log n)$** | Timsort (actually $O(n)$ on already-sorted genomic coordinates!). |
| `seq[i:j]` (slicing) | **$O(j - i)$** | Copies the slice! Slicing a 10M bp chromosome inside a loop blows up both time and RAM. |

---

## 3. Recursion & The Master Theorem (Made Intuitive)

When a function calls itself on smaller subproblems, write a **recurrence relation** $T(n)$:

$$T(n) = a \cdot T\!\left(\frac{n}{b}\right) + O(n^d)$$

- $a$ = number of recursive subproblems spawned per call
- $b$ = factor by which input size shrinks each level
- $O(n^d)$ = work done outside the recursive calls at each level

### The Master Theorem (3 Cases)
Compare the branching factor $a$ against the work shrinkage factor $b^d$:
1. **Work shrinks going down ($a < b^d$):** Root dominates → **$T(n) = \Theta(n^d)$**.
   - *Example (Binary Search):* $T(n) = 1 \cdot T(n/2) + O(1) \implies a=1, b=2, d=0 \implies a = b^d$ (Case 2!) → $\Theta(\log n)$.
2. **Work is equal at every level ($a = b^d$):** Multiply level work by $\log n$ levels → **$T(n) = \Theta(n^d \log n)$**.
   - *Example (Merge Sort):* $T(n) = 2 T(n/2) + O(n) \implies a=2, b=2, d=1 \implies 2 = 2^1$ → **$\Theta(n \log n)$**.
3. **Work explodes at the leaves ($a > b^d$):** Leaves dominate → **$T(n) = \Theta(n^{\log_b a})$**.
   - *Example (Strassen Matrix Multiplication):* $T(n) = 7 T(n/2) + O(n^2) \implies \Theta(n^{\log_2 7}) \approx \Theta(n^{2.81})$.

### Exponential Recursion (Watch Out!)
Naive recursive Fibonacci $T(n) = T(n-1) + T(n-2) + O(1)$ does NOT shrink $n$ by a ratio—it only subtracts 1 while branching by 2 → **$O(2^n)$**!
Adding **memoization / dynamic programming** (caching each subproblem `0..n` once) collapses it from $O(2^n)$ down to **$O(n)$**—the exact same principle behind sequence alignment DP!

---

## 4. Space Complexity: A to Z

**Space Complexity** measures the **peak memory** an algorithm uses as a function of input size $n$.

### Crucial Distinction: Total Space vs. Auxiliary Space
- **Total Space** = Input storage + Auxiliary space.
- **Auxiliary Space** = **Extra** memory allocated by your algorithm (arrays, hash maps, DP tables, AND the **recursion call stack**!).
- Usually when people say "space complexity," they mean **Auxiliary Space**.

### What Consumes Space?
1. **Data Structures You Allocate:**
   - A dictionary of all unique $k$-mers in a sequence of length $n$: up to $O(\min(n, 4^k))$ space!
   - A Needleman–Wunsch DP table for lengths $n$ and $m$: **$O(nm)$ space**.
2. **The Recursion Call Stack (Often Forgotten!):**
   - Each active recursive call stays on the call stack until it returns.
   - Binary search (recursive): depth $\log_2 n$ → **$O(\log n)$ space** (vs. **$O(1)$ space** iteratively!).
   - DFS on a phylogenetic tree of height $h$: **$O(h)$ space** ($O(\log n)$ if balanced, $O(n)$ if skewed!).

### Space–Time Trade-Offs (A Core Pattern in Bioinformatics!)
You can almost always trade **more RAM for faster speed**, or **more CPU time for less RAM**:
- **FM-Index / Burrows–Wheeler Transform (BWA / Bowtie2):** Compresses the entire 3-billion-bp human genome into ~3 GB RAM so short-read alignment runs in **$O(\text{read length})$** instead of scanning 3 GB per read!
- **Hirschberg's Algorithm (Linear-Space Alignment):** Reduces Needleman–Wunsch space from **$O(nm)$** (which would OOM on two 100,000-bp sequences: 40 GB!) down to **$O(\min(n, m))$** (under 1 MB!) at the cost of only 2x time!
- **Streaming Generators in Python:**
  ```python
  # BAD: O(n) space — loads entire 50 GB FASTQ file into RAM (crashes!)
  lines = open("reads.fastq").readlines()

  # GOOD: O(1) space — processes 1 read at a time in constant memory
  with open("reads.fastq") as f:
      for line in f:
          process(line)
  ```

---

## 5. Amortized Complexity (Why Dynamic Arrays Are Fast)

When Python appends to a `list`, occasionally the internal array fills up and Python allocates a bigger array (roughly 1.125x–2x larger) and copies all $n$ elements—a single $O(n)$ spike.

Why do we still say `list.append()` is **$O(1)$ amortized**?
- Suppose capacity doubles at sizes $1, 2, 4, 8, \dots, n$.
- Total copies over $n$ appends: $1 + 2 + 4 + \dots + n < 2n$.
- Average cost *per append* across the whole sequence: $\frac{2n}{n} = 2 = \mathbf{O(1)}$ **amortized**!

*(Note: Amortized analysis is NOT probabilistic average-case! It is a mathematical guarantee over any worst-case sequence of operations.)*

---

## 6. Bioinformatics Optimization Case Study: Finding Common k-mers

Suppose you have two lists of $n = 100{,}000$ k-mers from two bacterial genomes and want their intersection:

```python
# Version A: Nested list scan -> O(n^2) time (~10^10 ops = minutes!), O(1) extra space
common = [k for k in kmers_a if k in kmers_b]

# Version B: Hash set lookup -> O(n) time (~0.02 seconds!), O(n) extra space
set_b = set(kmers_b)
common = [k for k in kmers_a if k in set_b]
```

Moving from `O(n^2)` to `O(n)` at $n = 100{,}000$ is a **~100,000x speedup**—far bigger than upgrading from Python to C++ or buying a faster CPU!
