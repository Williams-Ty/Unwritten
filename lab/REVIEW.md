# Private episode review

Use Node 22 or later from the repository root. This local tool checks structured facts supplied by a human reviewer or a separate narrator. It cannot read the story, verify a package's origin or authorize publication.

Keep inputs on a private local drive outside source control. Use neutral filenames since command histories may record paths. Only supply the episodes already authorized for this review. Each UTF-8 JSON file is limited to 64 MiB.

```sh
node lab/review-cli.mjs /private/packages.json /private/claims.json
node lab/review-cli.mjs /private/packages.json /private/claims.json /private/callbacks.json
```

## Inputs

1. Put trusted private narrative packages in a JSON array in episode order, from episode 1 through the episode under review. Include all earlier episodes so the checker can follow equipment and revival evidence. Use exports with inventory in both snapshots.
2. In a separate JSON array, supply one claim record per story. Independently record what the story says. Copying the official checklist as the response defeats this check. Use contender IDs in place of display names. The following example is fictional.

```json
[
  {
    "seasonId": "fiction",
    "episodeNumber": 1,
    "openingAlive": ["A", "B", "C"],
    "closingAlive": ["A", "B"],
    "mentionedIds": ["A", "B", "C"],
    "outcomes": [
      {"eventNumber": 2, "type": "KILL", "actorId": "A", "targetId": "C", "cause": "COMBAT"}
    ],
    "equipment": [
      {"eventNumber": 1, "action": "use", "actorId": "B", "item": "Smoke Bomb", "remainingUses": 1, "fromId": null}
    ]
  }
]
```

- List every kill, arena elimination and revival in official event order. Use a null actor for arena eliminations. For a revival include method, originalEliminationEvent and originalKillerId in place of cause. Record missing actors and original killers as null.
- List every equipment change in order with remaining uses after the action. Use acquire, steal or use. A theft transfers existing durability and requires the prior owner's ID in fromId. List passive defense separately if the same event also consumes armor. Use empty arrays for no outcomes or no equipment changes.
- Include championId only for a finale whose package permits the reveal. Leave out story text and commentary.
- Optionally supply a third file such as `{"seasonId":"fiction","allow":["bow","fencing"]}`. Both callbacks are off by default. A different season or unknown option blocks the run. The bow prompt is limited to the opening episode.

## Results

Exit 0 reports a pass, the number of reviewed episodes and the aggregate count of eligible callbacks. Exit 1 reports a blocked step and, if available, the one-based position of the first failing record. No partial successes, package contents, paths, identifiers or callback text are printed. Inspect that record locally, correct discrepancies against trusted events, and review again from episode 1. A pass still requires human review of prose and spoilers.

Run `node lab/review-cli-test.mjs` for fictional examples including a revival across episodes.
