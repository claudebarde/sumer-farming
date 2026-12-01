# Warehouse production and demolition audit

Reviewed November 23, 2026. Player-facing rules are in `../game-rules.md`.

| Flow | Without a completed warehouse | Protection after acceptance |
| --- | --- | --- |
| Date harvest | Capacity and delivery-plan checks reject harvesting; dates stay on the palm under normal crop rules. | Unsettled crop work blocks demolition; market purchases respect its reservation. |
| Single/batch sesame harvest | Capacity checks reject harvesting; sesame stays in the field. | Crop work/planting jobs block demolition; market purchases respect harvest reservations. |
| Farmer/donkey oil milling | Full output capacity is required before ingredients are reserved. | Milling, finished oil piles and farmer delivery all count as reserved output; porter transfers its own reservation. Warehouse demolition checks the remaining capacity, including autonomous donkey production. |
| Shearing | A completed, reachable warehouse with space for the whole batch is required. | The unsettled saved job blocks demolition through delivery, including offline completion. Output is deposited once. |
| Flour/groats | Farm capacity remains usable. | Existing milling reservations protect the capacity needed for batches and bags; demolition is allowed only if remaining storage can support them. |
| Bread/beer | Farm capacity remains usable; bounded producer piles remain available. | Active work and deliveries block demolition. Pickup requires room for the pile. No unlimited overflow is introduced. |
| Clay/reeds, barley and fish | Existing farm/granary destinations remain usable as appropriate. | Existing gathering, planting/harvesting and delivery guards remain in force. |
| Cooking | Meals are consumed directly and require no output storage. | Normal ingredient and worker checks apply. |

Growing plants, live animals and idle producers alone do not prevent removal of
an empty warehouse. Their normal growth, feeding and expiry rules continue.
Rebuilding restores warehouse-only harvesting and production.

The audit fixed oil reservations being dropped when milling became a finished
output pile, and made explicit date destinations enforce the same completed-
warehouse requirement as sesame, oil and wool. Both UI and server use the shared
demolition guard. Server commands acquire the farm row lock, preventing production
acceptance and demolition from racing past each other's checks.
