# UK chemical naming proposal

Date: 11 December 2026
For: Pete Currey, to approve, rename or reject line by line.

Alkota UK sells US master formulations under UK retail names. 20 are named. This proposes names for the remaining 44 so the UK site carries the full US chemical range.

Nothing here is written to the site yet. The master formulations and their technical data can be loaded without names, and each product appears only once you approve a name.

## The grammar these follow

The 20 approved names read `<Family> <plain description of what it does>`:

> RoadForce Fleet Heavy TFR · CarbonForce Ultra Caustic Concentrate · AlumaRestore Aluminium Acid Brightener · ScaleGuard Water Softener & Coil Protector · GraffitiClear Porous Masonry Stripper

Families in use: RoadForce, LumaForce, Degrease Pro, FieldForce, AgriForce, IronForce, Forge, CarbonForce, Redline, GreaseCut, CitrusForce, AlumaRestore, MetalForce, ScaleGuard, CoilRestore, GlossGuard, SaltGuard, GraffitiClear, HydroClean.

Proposals below reuse an existing family wherever the product belongs to it, and introduce a new one only for a product line the UK does not yet sell. Five new families are proposed: **PartsForce** (parts washer and inline chemistry), **CreteForce** (masonry), **AsphaltClear** (asphalt and tar), **BioGuard** (food processing sanitation), **AeroClean** (aviation).

## Group 1: formulation already recorded, name needed (12)

These have a verified master code in `src/lib/chemicals/seed-data.ts` already. Naming them is the only thing between them and being sellable.

| US master | US name | Proposed UK retail name | Family |
|---|---|---|---|
| TS-635 | Salt Blaster | SaltGuard Heavy Salt & Brine Remover | SaltGuard |
| SD-958 | KATS Coating | IronForce Rust Inhibiting Topcoat | IronForce |
| TS-617 | More Foam | RoadForce Foam Booster Additive | RoadForce |
| TS-623 | DeFoam | RoadForce Foam Suppressant Additive | RoadForce |
| TS-660 | Rinse Aid | GlossGuard Spot Free Rinse Aid | GlossGuard |
| SD-919 | Iron Phostight | MetalForce Iron Phosphate Pretreatment | MetalForce |
| TS-630 | Luma Polish 2 | AlumaRestore Polish Stage Two | AlumaRestore |
| DE-782 | Ready Clean | Degrease Pro Ready To Use Workshop Cleaner | Degrease Pro |
| RA-248 | Graffiti Eradicator | GraffitiClear Sealed Surface Remover | GraffitiClear |
| RA-250 | Wood Refresh | HydroClean Timber & Decking Restorer | HydroClean |
| RA-251 | Vinyl Rejuvinator | HydroClean uPVC & Cladding Renovator | HydroClean |
| RA-253 | 1 Step Deck/House Cleaner HD | HydroClean One Step Exterior Wash | HydroClean |

## Group 2: not yet on the UK site at all (32)

These need the master code and technical data extracting from the Alkota detergent catalogue before they can be listed. The names are the decision; the data is mechanical work once the names are settled.

### Parts washer and inline chemistry (8) — new family, PartsForce
Alkota UK sells 22 parts washers and no chemistry to run in them. This is the clearest commercial gap in the range.

| US name | Proposed UK retail name |
|---|---|
| APW Pro Clean | PartsForce Aqueous Parts Wash Concentrate |
| APW Pro White | PartsForce Low Foam Alloy Safe Wash |
| APW Phostight | PartsForce Phosphate Rinse & Passivate |
| APW Antirust | PartsForce Flash Rust Inhibitor |
| APW Luma Strip | PartsForce Alloy Brightening Strip |
| APW-229 | PartsForce Heavy Carbon Soak |
| D-Foam | PartsForce Tank Foam Suppressant |
| HD-80 | PartsForce Heavy Duty Immersion Cleaner |

### Vehicle and truck wash (7)
| US name | Proposed UK retail name |
|---|---|
| Rigcleaner | RoadForce HGV Traffic Film Remover |
| Rig Shine | GlossGuard HGV Body Shine |
| Vehicle Shine | GlossGuard Vehicle Finishing Gloss |
| Super Luster | LumaForce High Gloss Drying Agent |
| Touchless | RoadForce Touchless Two Step Alkaline |
| Xtreme | RoadForce Extreme Traffic Film Remover |
| Xtreme Plus | RoadForce Extreme Plus Heavy Film Remover |

### Masonry and asphalt (6) — new families, CreteForce and AsphaltClear
| US name | Proposed UK retail name |
|---|---|
| Crete Clean | CreteForce Concrete & Hardstanding Cleaner |
| Cal Clean | CreteForce Lime & Cement Residue Remover |
| Masonry Clean Off | CreteForce Brick & Stone Deep Clean |
| Asphalt Release | AsphaltClear Plant & Body Release Agent |
| Asphalt & Tar Remover | AsphaltClear Tar & Bitumen Remover |
| Bio Asphalt Remover | AsphaltClear Bio Bitumen Remover |

### Food processing and institutional (4) — new family, BioGuard
| US name | Proposed UK retail name |
|---|---|
| Chloro-Clean | BioGuard Chlorinated Food Area Cleaner |
| PERACLEAN | BioGuard Peracetic Sanitiser |
| Super Blitz | BioGuard Heavy Plant Sanitation Cleaner |
| Clean Clothes | BioGuard Industrial Laundry Detergent |

### Aluminium brightening (2)
| US name | Proposed UK retail name |
|---|---|
| Aluminum Polish Restore | AlumaRestore Polished Alloy Reviver |
| Aluma Brite HD | AlumaRestore Heavy Duty Alloy Brightener |

### Remaining five
| US name | US product line | Proposed UK retail name |
|---|---|---|
| Carbontuf | Industrial Detergents | CarbonForce Baked Carbon Remover |
| AV Wash | Aviation | AeroClean Airframe Wash |
| House & Siding | Residential | HydroClean House & Render Wash |
| Spray Away | Residential | HydroClean Spray & Rinse Cleaner |
| Cherry Scent | Additives | RoadForce Cherry Fragrance Additive |

## Three things worth your judgment

1. **PERACLEAN** is a peracetic acid sanitiser. If it is sold in the UK as a biocide it falls under GB BPR and needs its own compliance route, not just a name. Worth confirming before it is listed.
2. **Asphalt Release** is a release agent rather than a cleaner, so it may belong in a consumables or plant section rather than the detergent range.
3. **Clean Clothes** is an industrial laundry detergent, which is a different buyer from the rest of the range. It may be better left off the UK site than listed as an outlier.
