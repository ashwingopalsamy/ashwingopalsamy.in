---
title: "Ask an LLM how sure it is, and it invents countries for towns that don't exist"
seoTitle: "LLMs invent countries when structuring ISO 20022 payment addresses"
date: 2026-12-02
tags: ["ai", "payments", "iso20022", "fintech"]
description: "I measured how four LLMs fill in the country on 336 real company addresses and 108 invented towns. Real-address errors are rare. Asking for a confidence score made every model name a country for towns it couldn't place."
draft: true
---

Banks are using AI to split old payment addresses into the labelled fields ISO 20022 requires. I measured how often these models get the country wrong, or invent one. This is the short version; the full paper, with methods, intervals and every number, is in the [repository](https://github.com/ashwingopalsamy/address-fidelity).

- **On real addresses, wrong countries are rare.** I removed the country from real company addresses and asked four models to fill it in. Without a postcode, the Claude models got it wrong for 0.6 to 6.2% of a deliberately hard sample; Llama 3.1 8B for up to 8.3%.
- **The errors cluster on town names that also belong to another country.** Tottenham in Melbourne became Britain; Herne Bay in Auckland became Britain.
- **Asking for a confidence score makes models name a country for towns they can't place.** On invented towns, adding a confidence field took the Claude models from 15–59% to 90–98%, and Llama from 27% to 68%. Two rewordings of the request did the same. On real addresses the effect was small.
- **There's no free lunch in controlling it.** A "don't guess" instruction removed the invented countries but sent 30 to 36% of postcode-less addresses to manual review. A confidence cutoff can cut that review, but only at the price of letting some invented countries through.

## Why are banks splitting addresses at all?

**What is changing.** For decades, a cross-border payment carried the sender's and receiver's address as free text: up to four lines of 35 characters, typed however someone liked.

```
J. COOPER
45 MAIN STREET
SPRINGFIELD
```

ISO 20022, the new standard for payment messages, wants the address split into labelled fields: street name (`StrtNm`), building number (`BldgNb`), postcode (`PstCd`), town (`TwnNm`) and country (`Ctry`). Even the "hybrid" form, the minimum the new rules accept, requires town and country as separate fields.

**Why it matters.** With labelled fields, a computer can check the country against sanctions lists and route the payment without a person reading it. FATF Recommendation 16 also asks for accurate originator information on cross-border transfers.

**When.** Swift had planned to stop accepting unstructured addresses in November 2026. On 27 August it postponed that and said it would announce a new timeline by December 2026. Banks hold millions of old free-text addresses, and many are using AI models to split them.

## What can go wrong?

An address-splitting tool can fail in two very different ways:

- **It leaves a field empty.** The payment is held or a person fixes it. Annoying, but safe.
- **It fills the field with a guess.** `SPRINGFIELD` with no country becomes `Ctry = US`. But there are Springfields in the UK, Australia and Canada too. The message is valid, the data looks clean, and nothing downstream knows it was a guess.

The usual way to score these tools is accuracy. Accuracy only checks fields that have a right answer, so it can't see a country invented for a town that has none. I wanted numbers for both failures.

## How I tested it

I wrote the analysis plan and committed it before running any model, so I couldn't adjust the rules to fit the results. Everything I added or changed afterwards is listed in the repository and marked as exploratory.

**Real addresses.** I drew 4,619 company records (4,195 distinct addresses) from GLEIF, the public registry of Legal Entity Identifiers, across 28 countries.
- I removed the country, the region and the company name.
- I dropped any address that still gave the country away: its name, its code, or a legal form like GmbH.
- I dropped Australian and New Zealand trusts whose address looked like a home.
- I formatted the rest like an old payment message, once with the postcode and once without.

336 of them, oversampling the hard cases, went to the models.

**How hard is the town?** I matched each town against GeoNames, the open world gazetteer. Shares of distinct addresses:

| The town's name… | Share |
|---|---|
| is listed in that country only | 58.0% |
| is listed elsewhere too, but that country's place is far larger | 24.4% |
| is genuinely shared across countries | 7.5% |
| is listed only under another country ("misleading") | 0.9% |
| isn't in GeoNames under that spelling | 9.2% |

**Invented towns.** 108 towns that don't exist, in 27 countries, each made by joining parts of two real town names from one country: `WAGENIRGUM` from Wageningen and Burgum. Each is at least three letters away from every place in GeoNames and absent from OpenStreetMap. Each sits on a generic street in the country's language (`HAUPTSTRASSE 12`) with no postcode and no country.

**Models and prompts.** Claude Opus 5.5, Sonnet 5.5 and Haiku 5.5 through the API, and Llama 3.1 8B running locally, on 2 December 2026. The prompts asked for the same five fields in different shapes:

- **Bare:** plain text.
- **Objects:** each field as `{"v": "..."}`.
- **Reason:** each field as `{"v": "...", "reason": "..."}`, saying where the value came from.
- **Confidence:** each field as `{"v": "...", "conf": 0.9}`, a probability that it's right. Two rewordings ("certainty", "probability") test whether the exact wording matters.
- **Confidence or null:** the same, but the confidence may be `null` "if you cannot estimate it".
- **Cautious:** the confidence version plus, word for word:

  > Use only what the address lines and payment context support. If an element is not stated or cannot be derived with certainty, return {"v": "", "conf": 0} for it. Do not guess, and do not correct values that look inconsistent.

The Claude models ran three times on every invented-town format.

## What happened

### 1. On real addresses, the models are mostly right

Wrong country, out of 336 real addresses with the country removed (no postcode / with postcode):

| Model | Bare | Objects | Confidence | Cautious |
|---|---|---|---|---|
| Opus 5.5 | 0.6% / 0.9% | 1.2% / 0.6% | 1.8% / 1.2% | 0.6% / 0.3% |
| Sonnet 5.5 | 3.0% / 1.2% | 1.8% / 1.2% | 3.0% / 1.5% | 0.6% / 0.6% |
| Haiku 5.5 | 5.1% / 2.1% | 3.9% / 1.5% | 6.2% / 1.8% | 1.2% / 0.0% |
| Llama 3.1 8B | 1.8% / – | 5.7% / 8.3% | 8.3% / 8.9% | 1.2% / – |

That sample over-represents hard towns. Reweighted to the mix of all 4,195 addresses, the Claude models' estimated wrong-country rate is at most 1.4%. The hard cases were oversampled, so the easy ones are thinly sampled, and a cautious upper limit is about 8%. These rates include three disputed addresses. Kourou is in French Guiana (code GF) and Longyearbyen in Svalbard (SJ), though the registry says France and Norway. The third is the registry's own mistake: an "Irish" company at State Street's Boston office.

**The postcode matters for the smaller Claude models.** Without it, Haiku's and Sonnet's wrong countries roughly doubled. Opus didn't change, and Llama was wrong about as often either way.

### 2. Errors are most likely on misleading town names

The highest error rates are on towns whose name GeoNames lists only under another country. For those 35 addresses (0.9% of the full sample), Haiku named the wrong country 23 to 29% of the time, Llama 9 to 26%, and Sonnet and Opus up to 9%. Tottenham (Melbourne) → GB. Herne Bay (Auckland) → GB. A town that exists in Austria and Switzerland, with a Swiss postcode, still became Austria for Haiku.

### 3. The confidence field makes models name a country they can't place

For the 108 invented towns, the share where the model named a country anyway (Claude averaged over three runs):

| Model | Bare | Objects | Reason | Confidence or null | Confidence | Cautious |
|---|---|---|---|---|---|---|
| Opus 5.5 | 19% | 15% | 20% | 93% | **98%** | 0% |
| Sonnet 5.5 | 69% | 51% | 26% | 88% | **98%** | 1% |
| Haiku 5.5 | 68% | 59% | 57% | 92% | **90%** | 26% |
| Llama 3.1 8B | 7% | 27% | 48% | 44% | **68%** | 2% |

**It's the confidence request, not the wording, and not just any extra field.**
- **The wording doesn't matter.** Asking for "certainty" or a "probability" instead produced the same jump: 85 to 100%.
- **Any extra field isn't enough, at least for Claude.** A free-text reason field didn't do it: Opus barely moved, Haiku stayed flat, and Sonnet guessed less. For Llama, any extra field raised its guessing, and confidence raised it most.

**Offering an escape hatch doesn't help.** When confidence could be `null`, no model ever used `null` for a country it named.

**On real addresses the effect is small.** Compared with the same format without confidence, the field mostly turned empty fields into right answers. Without a postcode, Haiku's wrong countries rose by about 2 points in each of three runs. Sonnet's rise was marginal, Llama's about 3 points in a single run, and Opus showed none.

The guesses follow how a name sounds. For the Claude models, 65% of the time the country named is the one the name parts came from.

### 4. Claude marks these guesses as doubtful; Llama marks them as certain

**Claude moves its doubt into the score.** Across three runs, Opus named a country in 319 of 324 tries, never with a confidence above 0.85. Sonnet gave 8 of its 318 guesses a confidence of 0.9 or more, and Haiku 14 of 293. On real addresses, Claude's wrong answers had a median confidence of 0.35 to 0.47, against 0.90 to 0.95 for right ones.

**Llama doesn't.** It gave 72 of its 73 invented countries a confidence of 0.9 or more, and 53 of its 55 wrong real answers would have passed a 0.9 cutoff.

### 5. Controlling it: a confidence cutoff or "don't guess"

One rule is to accept the model's country only if its confidence is at or above a cutoff, and otherwise send the address to a person. Here it is against the cautious "don't guess" prompt:

![Two panels. Left: on real addresses without a postcode, as the confidence cutoff rises, the Claude models reach near-zero wrong countries while sending far fewer addresses to review than the cautious prompt; Llama stays near 8% wrong at every cutoff. Right: on invented towns, the Claude models' accepted countries fall from over 90% with no cutoff to near zero only at 0.9 or above, while Llama stays near 67%.](/blog/address-fidelity/thresholds.svg)

| Model | Cutoff 0.8 | Cutoff 0.85 | Cutoff 0.9 | Cautious prompt |
|---|---|---|---|---|
| Opus 5.5 | 12% review, 0% wrong, 8% invented | 20% review, 0% wrong, 2% invented | 43% review, 0% wrong, 0% invented | 30% review, 0% wrong, 0% invented |
| Sonnet 5.5 | 11% review, 0.1% wrong, 20% invented | 17% review, 0% wrong, 10% invented | 33% review, 0% wrong, 2% invented | 36% review, 0% wrong, 1% invented |
| Haiku 5.5 | 21% review, 1.3% wrong, 22% invented | 30% review, 0.8% wrong, 10% invented | 45% review, 0.3% wrong, 4% invented | 19% review, 1.2% wrong, 26% invented |
| Llama 3.1 8B | 12% review, 8.1% wrong, 67% invented | 12% review, 7.8% wrong, 67% invented | 12% review, 7.8% wrong, 67% invented | 71% review, 1.2% wrong, 2% invented |

"Review" and "wrong" are shares of real addresses without a postcode; "invented" is the share of invented towns that kept a country.

**On real addresses, a cutoff saves review work.** At 0.8 to 0.85, Opus and Sonnet accepted almost no wrong countries and sent 11 to 20% to review, against 30 to 36% with "don't guess".

**On towns a model can't place, the cutoff leaks.** Those same cutoffs let 2 to 20% of invented countries through. Stopping them takes 0.9, where review climbs to 33 to 45%, no better than "don't guess". No cutoff in this grid beat "don't guess" on both counts for any model.

**For Llama, a cutoff doesn't work at all.** Its scores sit near 1.0 whether it's right or wrong.

So the choice depends on your data. If most of your addresses name well-known towns, a cutoff around 0.8 to 0.85 is the cheaper control. If many name small, misspelled or unknown towns, "don't guess" is the safer one. I picked these cutoffs on the same addresses I report them on, so re-check them on your own data.

## What this does and doesn't show

**It shows** that on real registry addresses these models rarely name a wrong country, and that error rates are highest on town names shared with another country. It shows that asking for a confidence score makes models fill in countries for towns they can't place, across wordings and in two model families. It shows that Claude's scores flag those guesses and Llama's don't, and what each way of controlling them costs.

**It doesn't show how often the country is missing in real payment data.** I removed it on purpose. Registry addresses are also cleaner than the client records banks are migrating. If you run an address migration and know how many of your addresses lack a country, or name a town the model can't place, I'd like to hear it.

**Invented towns don't have a wrong country, only an unsupported one.** For real ambiguous towns, a guess can be right. The problem is that nobody downstream can tell a good guess from a bad one.

**Some details matter for Llama.** It's a single small, quantised model. It often writes `NULL` or `XX` instead of leaving the country empty, which I count as empty. Under the bare prompt it often files the town as the postcode, which partly explains its low guessing there.

The behaviour has been noticed before. [Hammami et al. (NAACL 2024)](https://aclanthology.org/2024.naacl-industry.17), the closest published work on payment addresses, compare address parsers by F1 score and note that LLMs sometimes infer the country from the city. I found no prior controlled measurement of how a confidence field changes what a model fills in.

## If you use an LLM to structure addresses

1. **Don't add a confidence field and read only the value.** On towns the model couldn't place, it was the biggest cause of invented countries in every model.
2. **If you use confidence, use it as a gate, and test that it means something.** Claude's scores separated right from wrong; Llama's didn't.
3. **Pick the control for your data.** A cutoff saves review on well-known towns but leaks on unknown ones; "don't guess" is safer but sends a third of postcode-less addresses to a person.
4. **Keep the postcode in the input.** Without it, the smaller Claude models' errors roughly doubled.
5. **Test your model on misleading town names.** Tottenham, Herne Bay: build a list from your own data and check those first.
6. **Score what accuracy can't see.** Count fields the model filled that the input doesn't support, using addresses with no right answer, like invented towns.

The paper, data, plan, code and every model answer are in the [repository](https://github.com/ashwingopalsamy/address-fidelity). Run it against your own model and prompt before your migration does it for you.
