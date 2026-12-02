---
name: learning-question-authoring
description: Drafts or revises a learner question, its answer and feedback for a specific learning objective and question bank.
license: MIT
---

# Learning Question Authoring

Use this skill to produce an original draft in the requested language and response format. The question, scoring key and explanation must agree about what the learner is being asked to do.

## Establish the task

- **What should a learner do to answer?** Name an observable action, such as comparing two quantities, applying a rule to a new case or interpreting an expression in context. Identify the intended audience, prerequisites and whether this is guided practice or an independent check.
- **What does this bank accept?** Inspect the destination module, its authoring instructions and a representative record. Establish what the learner sees, what the scorer accepts and what stays private. Follow the local rules for IDs, revisions, field names, language, review status and inventory updates. Use the bank's own source of truth when it generates questions from parameters.
- **What would this item add?** Compare nearby items when available. Repeating an idea in a genuinely different context can be useful practice. Changing names while asking for the same inference adds little when the request calls for transfer.

## Write and solve the question

1. Write down the intended reasoning and check the fact, rule or calculation independently of any stored key. Use the source and subject expertise the bank requires. Where the intended answer depends on a convention, region or point in time, supply the relevant context or accept the alternatives the contract permits.
2. Give the learner enough information to perform that reasoning. Put decisive clues in the displayed stem, stimulus or accessible equivalent. Check units, reference points, diagrams and words that alter the meaning. Match the language and cognitive demand to the intended learner. For a perspective-taking question, describe what the character said or did and ask what the details support. Several interpretations may remain reasonable.
3. For each wrong option, name a plausible mistake that produces it and the visible detail that rules it out. Use comparable wording and units where appropriate. For multiple selection, test every option and the resulting full set. For constructed responses, establish acceptable equivalents or tolerance where the bank supports them.
4. Hide the key and feedback. Solve the learner-facing version and try to defend the strongest alternative. A second valid answer in a single-answer item calls for a change to the wording, options or response format. If the essential stimulus or factual authority is unavailable, identify it before offering a keyed draft. A hint that reveals a result may serve guided practice. Record what reasoning the learner still supplies before claiming the item checks independent understanding.
5. Write feedback that connects the decisive clue to the answer and explains a likely error in learner-friendly language. After editing a stem, option order or generated parameter, verify that the stored answer and feedback still point to the displayed response. For generated items, include a boundary case where the answer, number of valid choices or intended difficulty could change.

**Worked example.** To assess measuring from a nonzero mark, ask “A ribbon starts at the 4 cm mark on a ruler and ends at the 11 cm mark. How long is it?” With choices of 7 cm, 8 cm and 11 cm, counting the printed marks gives 8 and reading the endpoint gives 11. Feedback can say “The ribbon covers the gaps from 4 to 11. There are seven 1 cm gaps, so it is 7 cm long.” Starting the ribbon at zero would let the learner use the endpoint alone.

## Deliver the draft

Use the bank's native record and authorized private destination when requested. A sample for discussion can use a learner-facing prompt and a separate author-only key, rationale and feedback. Keep unpublished items in the bank's permitted channels. Use independently written material and check rights for any supplied asset.

Return `DRAFT` for a usable item, with the learning objective, the checks actually performed, and any outstanding editorial or subject review. Keep private proof outside learner-facing fields. For a revision, `LEAVE ALONE` fits an existing item that meets the requested objective as written. Use `INSUFFICIENT EVIDENCE` when a missing fact, stimulus or scoring rule prevents a defensible answer. Report a schema or preview check separately from human sign-off. Leave release decisions with the bank.
