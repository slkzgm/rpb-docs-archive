# Internal Season 5 Upgrade Scaling Notes

This note preserves the non-public scaling formula for Season 5 bakery upgrades.
It is intentionally outside `src/` and is not rendered by the player-facing app.

```text
committed_at =
  max(member_joined_bakery_at, baking_start_at) + 24 hours

committed_member =
  now >= committed_at
  and qualifying_actions_after_baking_start >= 10

upgrade_size_band =
  highest committed-member size band reached
  while the upgrade is incomplete

final_action_goal =
  round(base_action_goal * size_multiplier * unlock_multiplier)

final_cookie_goal =
  round(base_cookie_goal * size_multiplier * unlock_multiplier)

final_unique_contributors =
  min(
    committed_members,
    base_unique_contributors + unique_contributor_bonus
  )
```
