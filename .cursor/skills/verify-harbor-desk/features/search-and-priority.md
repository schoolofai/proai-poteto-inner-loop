# Search and priority filter

The toolbar's search field shows a focus ring while focused and echoes the query in the panel's description. The `Priority only` button toggles a priority filter, shown by its pressed styling and an extra sentence in the description. No message list exists yet, so the description is the only observable filtering result.

## Sub-features

- `search-focus` shows a blue border and outline while the field is focused and removes them on blur.
- `search-query` appends `Filtered by “<query>”.` to the description, and removes it when the field is cleared.
- `priority-toggle` sets the button pressed and highlighted, adds `Priority messages only.`, and reverses all of it on a second click.

## How to get to it (user POV)

- Click the `Search this folder` field (or Tab to it) and type.
- Click the `Priority only` button (or Tab to it and press Enter or Space).

## Driving it with drive.py

Preconditions:

- Baseline state after `$D goto /`.

- **Focus styling.** Click the field. Run `$D click --role searchbox --name "Search this folder"`, then `$D inspect --role searchbox --name "Search this folder" --style border-color --expect-class is-focused`. `"focused": true`, border `rgb(47, 111, 173)`.
- **Blur styling.** Click the heading to move focus away. Run `$D click --role heading --name Inbox`, then `$D inspect --role searchbox --name "Search this folder" --expect-no-class is-focused`.
- **Query.** Run `$D fill --role searchbox --name "Search this folder" --value invoice`, then `$D inspect --testid view-copy --expect-text "Showing a list of messages. Filtered by “invoice”."`.
- **Clear query.** Run `$D fill --role searchbox --name "Search this folder" --value ""`, then `$D inspect --testid view-copy --expect-text "Showing a list of messages."`.
- **Priority on.** Run `$D click --role button --name "Priority only"`, then `$D inspect --role button --name "Priority only" --style background-color --expect-class is-active --expect-attr aria-pressed=true`. Background `rgb(47, 111, 173)`. The description ends with `Priority messages only.`
- **Priority off.** Click again, then `$D inspect --role button --name "Priority only" --expect-no-class is-active --expect-attr aria-pressed=false`.
- **Proof.** With a query and priority both on, run `$D snapshot --path search-and-priority/final.aria.yml` and `$D screenshot --path search-and-priority/final.png`. The snapshot shows `searchbox "Search this folder": <query>` and `button "Priority only" [pressed]`.

## Gotchas

- The description uses curly quotes (`“invoice”`). Copy them exactly into `--expect-text`.
- `fill` focuses the field, so check blur styling after moving focus with a real click elsewhere, not after `fill`.
- Search and priority don't filter any list. No message list exists, so don't claim results were filtered.
