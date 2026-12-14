# Tasting file format

One JSON file. The machine-readable version is `schema.json` in this skill. Unknown fields are errors.

## Top level

| Field | Type | Notes |
| --- | --- | --- |
| `event` | text, required, up to 80 | The name of the evening. |
| `kind` | required | `wine`, `coffee`, `tea`, `beer`, `cheese`, `chocolate` or `whisky`. |
| `flights` | list, required | 1 to 5 flights. At most 20 items in all. |
| `host` | text, up to 60 | Printed as "hosted by". |
| `date` | text, up to 40 | Free text, printed in the page foot. |
| `venue` | text, up to 80 | Printed in the page foot. |
| `scale` | 5, 10, 20 or 100 | Default 5. Scales 5 and 10 print tick boxes. Scales 20 and 100 print a write-in box. |
| `blind` | true or false | Default false. Hides name, producer and origin on guest sheets and mats. |
| `words` | list of text | Up to 24 words, each up to 24 characters. Printed on every guest sheet. |
| `responsible` | text, up to 160 | Replaces the default drinking-responsibly line. Printed for wine, beer and whisky. |
| `guests` | list | Up to 12. Adds scores to the results grid. |
| `guestRows` | whole number, 1 to 12 | Blank taster columns on the results grid when there are no `guests`. Default 8. |
| `theme` | `claret`, `brasserie`, `field`, `lab`, `pop` | Default `claret`. |
| `paper` | `a4` or `letter` | Default `a4`. |
| `lang` | language tag | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |

## A flight

| Field | Type | Notes |
| --- | --- | --- |
| `name` | text, required, up to 60 | Printed as the title of the guest sheet. |
| `items` | list, required | 1 to 8 items. |

## An item

| Field | Type | Notes |
| --- | --- | --- |
| `name` | text, required, up to 70 | |
| `producer` | text, up to 60 | Hidden on blind guest sheets. |
| `origin` | text, up to 60 | Hidden on blind guest sheets. |
| `notes` | text, up to 240 | The host sheet only. |

Items are numbered 1 to N across all flights, in file order.

## A guest

| Field | Type | Notes |
| --- | --- | --- |
| `name` | text, required, up to 40 | |
| `scores` | list of numbers or `null` | One per item in running order. Each from 0 to `scale`. `null` skips an item. |

A skipped score is left out of the average. It does not count as zero. The rank is 1 for the highest average; equal averages share a rank.
