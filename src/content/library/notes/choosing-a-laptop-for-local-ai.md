---
title: "Choosing a laptop for local AI"
seoTitle: "How to choose a MacBook for running AI models locally"
date: 2026-12-09
tags: ["ai", "hardware"]
description: "Two numbers decide which AI models a laptop can run and how fast: memory size and memory bandwidth. The math from first principles, what fits where, and what I would buy in December 2026."
---

I run open models on my MacBook Pro, an M4 Pro with 24 GB. This month it scored Llama 3.1 8B, Qwen3 14B and Gemma 4 12B on my 18,365-question benchmark, one model at a time. Llama took about 11 hours, Qwen3 about 23 and Gemma about 20. A paper run with Qwen3 14B through MLX took 62 hours.

Then Qwen 4 came out on 4 December, and its default download is 36 GB. It does not fit on my Mac at all.

So I worked out what actually decides this. It comes down to two numbers, and once you see them, every spec sheet gets easy to read.

## Two numbers

**Memory size** decides which models fit. **Memory bandwidth** decides how fast they talk. CPU cores, storage and the display matter far less for this than the price list suggests.

On a Mac the memory is unified: the CPU and the GPU share one pool. That is why a laptop can hold a model a gaming GPU cannot. A graphics card has its own memory, and a model that doesn't fit in it slows to a crawl.

## What fits

A model is a big list of numbers, its weights. Its size on disk and in memory is simple:

> size ≈ parameters × bits per weight ÷ 8

A 14 billion parameter model at 16 bits is 14 × 16 ÷ 8 = 28 GB. Nobody runs it like that at home. Quantization stores each weight in fewer bits, usually about 4.5 to 5 for the common "4-bit" files, so the same model is about 9 GB. That is the `qwen3:14b` file I ran.

Two more things need room:

- **The KV cache**, the model's working memory for the conversation. A gigabyte or two at everyday lengths, far more at long contexts.
- **macOS.** By default the GPU may use about two thirds to three quarters of the memory. On my 24 GB that leaves about 16 GB for the model.

Pick a memory size below and see what lands inside it.

![Usable model memory on Macs with 24, 36, 48, 64 and 128 GB, with common 4-bit models placed by size. On 24 GB, models up to about 14B fit. Qwen 4 at 36 GB needs a 64 GB Mac. gpt-oss-120b and Qwen3.5-122B need 128 GB.](/blog/local-ai-laptop/fit.svg)

_Usable memory is about 70% of the total. Model sizes are the common 4-bit downloads._

## How fast it talks

A model writes one token at a time, a token being a word or a piece of one. For every token it reads every weight it uses, once, from memory. So the speed limit is how fast memory can be read:

> tokens per second ≈ bandwidth ÷ bytes read per token

My M4 Pro reads 273 GB/s. Qwen3 14B is about 9 GB, so 273 ÷ 9 ≈ 30 tokens a second at best, and closer to 20 in practice. The M5 Max reads 614 GB/s, more than twice as fast, so the same model writes more than twice as fast.

![Memory bandwidth and the estimated writing speed of a 9 GB model. M4 Pro: 273 GB/s, about 20 tokens a second. M5 Pro: 307, about 23. M5 Max with 32 GPU cores: 460, about 34. M5 Max with 40 GPU cores: 614, about 46.](/blog/local-ai-laptop/speed.svg)

_Estimates at about two thirds of the bandwidth. Pick a model size to see the speed change._

Reading your prompt is different work. The model takes the whole prompt in at once, which is limited by compute, not bandwidth. This is where the M5 generation jumped: Apple [measured](https://machinelearning.apple.com/research/exploring-llms-mlx-m5) up to 4 times faster time to first token than the M4, from new matrix units in every GPU core. Writing got only 19 to 27% faster, in line with its bandwidth.

## Why the future needs memory, not just speed

Most new open models are mixture of experts. A dense model uses all its weights for every token. A mixture-of-experts model splits them into many experts and uses only a few per token.

![A dense 70B model reads all 70 billion weights for every token. A mixture-of-experts model with 120 billion weights reads about 5 billion per token, so it writes faster even though it is larger.](/blog/local-ai-laptop/experts.svg)

_Tap the model to send a token through it._

That changes the math. The whole model still has to fit, but the speed depends only on the active part. gpt-oss-120b has 117 billion weights and about 5 billion active. On an M5 Max with 128 GB it [writes about 88 tokens a second](https://www.hardware-corner.net/m5-max-local-llm-benchmarks-20261233/), faster than a dense 14B on my Mac. Qwen 4's first open model is 35B with about 3B active.

So the size of the memory decides whether you can run next year's models at all, and the bandwidth decides how pleasant they are. Memory first.

## What that means for my own runs

Here is what my runs would take on an M5 Max, run the same way. These are my estimates from the math above, not measurements.

![Hours for my runs on an M4 Pro against estimates for an M5 Max. Llama 3.1 8B: 11 to about 4. Qwen3 14B: 23 to about 8. Gemma 4 12B: 20 to about 7. The Qwen3 14B paper run: 62 to about 25.](/blog/local-ai-laptop/runs.svg)

_M4 Pro times are measured. M5 Max times are estimates._

There is a bigger, free speedup that I had missed. My runs send one question at a time. Writing is limited by reading the weights, and one read can serve several questions at once. Ollama does this when you allow it:

```sh title=terminal
OLLAMA_NUM_PARALLEL=4 ollama serve
```

That alone should cut those runs by a lot on the Mac I already have. More memory lets you go further, because every parallel question needs its own KV cache.

## What to buy

Prices are Apple's rupee list prices at launch, December 2026, 14-inch unless noted.

| Mac | Memory | Bandwidth | Largest model, comfortably | Price |
|---|---|---|---|---|
| M4 Pro (mine) | 24 GB | 273 GB/s | 14B | |
| M5 Pro | 64 GB | 307 GB/s | Qwen 4, 70B tight | ₹3,05,900 |
| M5 Max, 32-core GPU | 36 GB | 460 GB/s | 27B | ₹3,66,900 |
| M5 Max, 40-core GPU | 64 GB | 614 GB/s | Qwen 4, 70B tight | ₹4,29,900 |
| M5 Max, 40-core GPU | 128 GB | 614 GB/s | 120B-class mixture of experts | ₹5,01,900 |

The 128 GB M5 Max is the one I would buy. It is the cheapest laptop that runs the 100 to 120 billion parameter models at a usable speed, and that is where the strongest open models a laptop can hold now sit. It costs ₹72,000 more than the 64 GB one, and that is the best ₹72,000 on the list.

A few rules I came away with:

- **Memory before everything.** You can't add it later.
- **Max over Pro.** The Max chip doubles the bandwidth.
- **Don't pay for the extras.** The new touchscreen MacBook Pro has the same chips, and its 128 GB model costs ₹8,61,900. The M6 MacBook Pro tops out at 32 GB.
- **Nothing is future-proof.** The biggest open models, hundreds of billions of weights, won't fit on any laptop. 128 GB buys you the tier just below them.

## If not a Mac

Two kinds of Windows laptops are worth a look.

**AMD Ryzen AI Max+ 395**, as in the ASUS ROG Flow Z13 with 128 GB. It shares memory like a Mac, so it fits the same large models for less. But its bandwidth is 256 GB/s, so it runs them at about my M4 Pro's speed.

**NVIDIA RTX 5090 laptops.** The GPU reads its memory at 896 GB/s and is the fastest here for anything that fits. But it has 24 GB of its own, the same ceiling I have now. CUDA, NVIDIA's software stack, is what most AI tooling targets first, which matters if you want to train models and not just run them.

## Running Qwen 4 locally

On a Mac with 64 GB or more:

```sh title=terminal
ollama run qwen4
```

It is a 36 GB download with a context of a million tokens. It also thinks at length: [Artificial Analysis](https://thenewstack.io/alibaba-qwen4-open-weights/) found it wrote about 82% more tokens than similar models. More tokens is one more reason bandwidth matters.

If you have a 24 GB Mac like mine, `qwen3:14b` and `gemma4:12b` are still the sweet spot. Turn on parallel requests before you buy anything.
