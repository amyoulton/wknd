# table-trip-facts

Custom **table** block. 

## Authoring (Document Authoring)

Model: `standalone`

Single block table. One row per fact, two cells, no header row:

| table-trip-facts | |
| --- | --- |
| Label (e.g. Activity) | Value (e.g. Rock Climbing) |

Renders as a description list (`dl > div > dt + dd`), label above value. Empty rows are dropped; a one-cell row renders as a value with no label; extra cells are appended to the value.

## Supported variations

No variations.

## Universal Editor fields

N/A (Document Authoring project)
