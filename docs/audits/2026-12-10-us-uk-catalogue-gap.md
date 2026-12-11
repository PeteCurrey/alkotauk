# US vs UK catalogue gap analysis

Date: 10 December 2026
Sources: `alkota.com` sitemaps and all 254 product pages, fetched and parsed on 10 December 2026 (0 fetch failures), against `scripts/data/alkota-canonical-catalogue.json`, `src/lib/chemicals/seed-data.ts`, `src/lib/parts/*` and `src/lib/attachments/seed-data.ts`.

The US site is WooCommerce. Its product sitemap was last modified the same day it was read, so this is current.

## Headline

| | US site | UK site | Gap |
|---|---|---|---|
| Machine pages | 191 | 131 | **69 machines missing** |
| Machine categories | 8 | 8 | none |
| Machine series | 45 | 36 | 9 series entirely absent |
| Chemicals | 63 | 31 formulations / 20 branded products | **32 absent, 12 unbranded** |
| Parts | 2,510 extracted from the Alkota parts catalogue | ~64 in code-level seed data | **unknown, DB state not visible** |
| Attachments | no separate US catalogue | 32 verified | n/a |

## 1. Machines

### Unit conversion: already clean
The `Product` type carries both systems as paired fields (`flow_rate_gpm`/`flow_rate_lpm`, `pressure_psi`/`pressure_bar`, `weight_lbs`/`weight_kg`, `dimensions_inches`/`dimensions_mm`) and all 131 existing records were checked arithmetically: **0 conversion errors** across flow, pressure and weight. Where one unit is absent its pair is absent too, so nothing is half-converted. Whatever is added needs to follow the same pattern; the conversions themselves do not need revisiting.

### 69 machines on alkota.com with no UK record

Every one of them has GPM, PSI, voltage, phase, amperage and a series brochure PDF on its US page, so none of this needs inventing.

| Series | Missing | Models |
|---|---|---|
| Gas Fired Series (hot water) | 14 | 2161, 3111, 3201, 3241, 3301, 4181, 4231, 5181, 5231, 5401, 5501, 7301, 8251, 10201 |
| X4 Belt Drive Series | 10 | 311X4, 330X4, 418X4, 423X4, 425X4 (×2 variants), 430X4, 518X4, 530X4 1-phase, 530X4 3-phase |
| Wash Bay Series (cold) | 8 | 423B, 518B, 523B, 540B, 550B, 730B, 825B, 1020B |
| All Electric Series | 7 | 2148, 3158, 4108, 4258, 4358, 8208, 8308 |
| SM Gasoline (cold) | 7 | 435SM, 445SM, 535SM, 545SM, 555SM, 555SVM, 845SM, 1035SM |
| Narrow Self-Contained Gas/Oil Fired | 6 | 4405ENL, 4405ENS, 4405HNL, 4405HNS, 5355HNL, 7405HNL |
| S Series Electric (cold) | 5 | 430S, 520S, 540S, 550S, 830S |
| SG Diesel Series (cold) | 3 | 337S, 537SK, 557S, 837S |
| Challenger Cold Water | 2 | 445CSB, 445CSH |
| DED Big Boy Diesel | 2 | 5407K, 10307KK |
| Others | 5 | 5305EAD (GED 12V), 420AX4, 4405XB4, 1035SM variant, 435S |

Nine of those series have no UK presence at all: Gas Fired Series, Wash Bay Series, All Electric Series, SM Gasoline, SG Diesel, S Series Electric, Narrow Self-Contained, Challenger extensions, DED Big Boy extensions. Series pages are generated from the product data, so adding the machines creates the series routes automatically.

### Series naming mismatch
The UK catalogue uses long descriptive series names ("Hot Water Pressure Washer Gas Fired X4 Portable") where the US site uses the trade names buyers search for ("AX4 Belt Drive Series", "Gas Fired Series", "DED Big Boy"). Since `/machines/[category]/series/[series]` slugs are derived from these strings, the UK URLs do not match the names buyers know. Worth deciding on before 69 more machines are slugged.

## 2. Chemicals

63 products on the US site across 12 product lines. The UK model is: US master formulation (`master_code`, e.g. TR-407 "Power Blast") → UK branded retail product (e.g. "RoadForce Fleet Heavy TFR") carrying `originating_master_code`.

- **31** US chemicals exist as UK master formulations
- **19** of those have a UK branded retail product
- **12** have a formulation recorded but no UK brand name yet: Salt Blaster (TS-635), KATS Coating (SD-958), More Foam (TS-617), Vinyl Rejuvinator (RA-251), Wood Refresh (RA-250), DeFoam (TS-623), Rinse Aid (TS-660), Iron Phostight (SD-919), 1 Step Deck/House Cleaner HD (RA-253), Graffiti Eradicator (RA-248), Ready Clean (DE-782), Luma Polish 2 (TS-630)
- **32** are absent from the UK data entirely

Four whole US product lines are missing from the UK side:

| US product line | Missing | Products |
|---|---|---|
| Parts Washer / Inline Washers | 8 | APW Pro Clean, APW Pro White, APW Phostight, APW Antirust, APW Luma Strip, APW-229, D-Foam, HD-80 |
| Auto / Truck Wash | 7 | Rigcleaner, Rig Shine, Vehicle Shine, Super Luster, Touchless, Xtreme, Xtreme Plus |
| Masonry & Asphalt | 6 | Crete Clean, Cal Clean, Masonry Clean Off, Asphalt Release, Asphalt & Tar Remover, Bio Asphalt Remover |
| Institutional / Food Processing | 4 | Chloro-Clean, Clean Clothes, PERACLEAN, Super Blitz |
| Other | 7 | Aluminum Polish Restore, Aluma Brite HD, AV Wash, Spray Away, House & Siding, Cherry Scent, Carbontuf |

That is a notable commercial gap: the UK site sells no parts-washer chemistry even though it sells 22 parts washers, and no food-processing sanitation chemistry even though food processing is one of the industry pages.

Each US chemical page carries active ingredients, pH at 5% solution, specific gravity, VOC, appearance, hazard class and shelf life. Master codes are not in the page markup for most of them; they live in the detergent catalogue PDF (the 2019 edition is in `Literature/`, the 2022 edition is linked from the US site). So codes can be sourced rather than invented, but it needs the PDF extraction step.

## 3. Parts and attachments

This is the part I cannot answer from the repo alone.

- `scripts/data/alkota-parts-extracted.json` holds **2,510 parts** extracted from `Literature/Alkota Parts.pdf`, with part numbers, sections, catalogue pages and provenance flags.
- Code-level seed data holds far less: 14 `VERIFIED_PARTS`, 50 `PARTS_CATALOGUE_V2`, 3 service kits, 2 assemblies.
- `MASTER_TAXONOMY` has 164 category nodes, and 25 brands are registered (Alkota, Giant, Interpump, General Pump, CAT, Hawk, AR, Comet, Udor, Speck, Pratissoli, PA, Mosmatic, Suttner/R+M, CoxREELS, Steel Eagle and others), with 6 UK suppliers configured (Dual Pumps, Flowjet, Exchange Engineering, G&S Penrith, Stinson, Alkota OEM direct).
- `scripts/ingest-catalogue.ts` exists to merge the extracted parts into Supabase and is explicitly idempotent and non-inventing.

**Whether those 2,510 parts are live in Supabase cannot be determined without database credentials.** `getProducts()` and the parts services prefer the database and only fall back to the canonical snapshot when it returns nothing, so the live site may already show them all, or may show the 64 in code. The same applies to how many of the 32 attachments and which supplier ranges are live.

The US site does not sell parts online: it has a "Request Replacement Parts" form. So the US site is not the source for parts data; the Alkota parts catalogue PDF is, and it has already been extracted. Non-Alkota supplier ranges (Mosmatic, CoxREELS, Steel Eagle, Suttner) are not on alkota.com at all and have to come from each supplier's own feed, which is what `src/lib/supplier-connectors/` and its JSON, XML and REST adapters are built for.

## What this needs before data is written

1. **Supabase credentials** (a `.env.local`, read access at minimum). Without them I cannot see what is already live, and anything I add to the canonical snapshot will be invisible on the live site, because the database wins whenever it has rows. The existing seed scripts (`seed-products-to-db.ts`, `ingest-catalogue.ts`) are the right way in and both want `.env.local`.
2. **A decision on chemical brand names.** 44 US chemicals need a UK retail identity. The existing 20 follow clear families (RoadForce, LumaForce, AlumaRestore, CarbonForce, Degrease Pro, GlossGuard, SaltGuard, ScaleGuard, CoilRestore, GraffitiClear, HydroClean, FieldForce, AgriForce, IronForce, CitrusForce, MetalForce, Redline, GreaseCut, Forge). Naming 44 more products is a branding act, and the standing instruction here is not to touch branding, so this is yours to direct.
3. **A decision on series naming** for the 69 new machines, per section 1.
