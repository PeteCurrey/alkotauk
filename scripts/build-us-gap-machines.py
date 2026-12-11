#!/usr/bin/env python3
"""
Build canonical catalogue records for the Alkota machines that are published on
alkota.com but missing from the UK catalogue.

Provenance rules, same as the rest of the ingestion tooling:
  * Nothing is invented. Every spec value comes from the model's own US product
    page, and every record carries source_url and source_last_checked.
  * Imperial figures are kept verbatim in their *_gpm / *_psi / *_lbs / *_inches
    fields, and the metric pair is computed with exact factors, matching the
    existing 131 records (verified: 0 conversion errors).
  * Editorial fields that would need a human (engineering_story, options,
    features) are left empty rather than filled with plausible copy.

Usage: python3 scripts/build-us-gap-machines.py <scraped.json> <out.json>
"""
import json
import re
import sys

GAL_L = 3.785411784      # US liquid gallon
PSI_BAR = 14.5037738
LB_KG = 0.45359237
HP_KW = 0.745699872
F_TO_C = lambda f: (f - 32) * 5 / 9

CATEGORY = {
    'hot-water-pressure-washers': 'hot-water',
    'cold-water-pressure-washers': 'cold-water',
    'steam-cleaners': 'steam',
    'parts-washer': 'parts-washer',
    'water-heaters': 'water-heater',
    'water-treatment': 'water-treatment',
    'space-heaters': 'space-heater',
    'trailers': 'trailer',
}

# Model codes that need disambiguating because one code covers two SKUs.
VARIANTS = {
    'pressure-washer-hot-water-530x4-3-phase-alkota': '530X4-3PH',
    'pressure-washer-hot-water-530x4-1-phase-alkota': '530X4-1PH',
}


# Already in the UK catalogue, under a code the US page title does not spell out:
# 1011-LP / 1011-NG, 15/20-LP / 15/20-NG, and the 210 heater as INDUSTRIAL-HEATERS.
ALREADY_PRESENT = (
    'alkota-1011-lp-stationary-gas-fired-ul-csa',
    'alkota-1011-ng-stationary-gas-fired-ul-csa',
    'alkota-15-20-lp-evaporation-systems',
    'alkota-15-20-ng-evaporation-systems',
    'alkota-210-space-heaters',
)


# Series names the URL fallback title-cases wrongly.
SERIES_FIXUPS = {'Sg Gasoline Series': 'SG Gasoline Series'}


def model_code(rec):
    key = rec['url'].rstrip('/').split('/')[-1]
    if key in VARIANTS:
        return VARIANTS[key]
    title = rec['title'].split('|')[0].strip().upper()
    # The model code is the title's alphanumeric word carrying digits:
    # 2161, 4405ENL, 845SM, 518X4, 445CSH, 5305EAD, 10307KK.
    words = [w.strip('.,()/') for w in title.split()]
    tokens = [
        w for w in words
        if re.fullmatch(r'[A-Z0-9][A-Z0-9-]{1,11}', w)
        and re.search(r'\d', w)
        and not re.fullmatch(r'\d{1,3}V|\d{1,2}|PH\d', w)
    ]
    if not tokens:
        raise ValueError(f"no model code in {title!r}")
    # the longest token is the full code (4405ENL, not 4405)
    return max(tokens, key=len)


def number(value):
    if value is None:
        return None
    m = re.search(r'(\d[\d,]*\.?\d*)', str(value))
    if not m:
        return None
    try:
        return float(m.group(1).replace(',', ''))
    except ValueError:
        return None


def rnd(n, places=0):
    if n is None:
        return None
    v = round(n, places)
    return int(v) if places == 0 else v


def spec(rec, *labels):
    """
    Reads the WooCommerce "Additional information" attributes table only.

    The loose spec text elsewhere on an alkota.com product page is NOT usable:
    it picks up the "Related to This Item" panel, so a page for the 1020B
    yielded another model's engine and electrical figures. Verified against the
    live 1020B page on 11 December 2026, whose attributes table reads GPM 10,
    PSI 2000, Series Wash Bay Series, Voltage 460V, Stationary, Electric, and
    which carries no engine, phase or amperage data at all. Those figures live
    in the series brochure PDF, which every record links instead.
    """
    for label in labels:
        value = rec['attributes'].get(label)
        if value is not None and str(value).strip() and str(value).strip().upper() not in ('NA', 'N/A'):
            return str(value).strip()
    return None


def build(rec):
    code = model_code(rec)
    category = CATEGORY[rec['url'].split('/')[4]]
    series = spec(rec, 'Series')
    if not series:
        # the US URL carries the series as its own path segment
        series = rec['url'].split('/')[5].replace('-', ' ').title()
        series = SERIES_FIXUPS.get(series, series)

    gpm = number(spec(rec, 'GPM'))
    psi = number(spec(rec, 'PSI'))
    voltage = spec(rec, 'Voltage')
    heating = spec(rec, 'Heating Fuel')
    power = spec(rec, 'Power Source')
    portability = spec(rec, 'Portability') or ''

    extra = []
    for label in ('Turntable Diameter', 'Axle Configuration', 'Tank Capacity'):
        value = spec(rec, label)
        if value:
            extra.append({'label': label, 'value': value})

    name = f'Alkota {code}'
    lpm = rnd(gpm * GAL_L, 1) if gpm else None
    bar = rnd(psi / PSI_BAR) if psi else None

    uk = None
    if bar and lpm:
        uk = (f'{name} is an Alkota machine built in Alcester, South Dakota and supplied in the '
              f'United Kingdom by Alkota UK. It delivers {bar} bar ({int(psi)} PSI) at '
              f'{lpm} L/min ({gpm} GPM).')

    return {
        'slug': f'alkota-{code.lower()}',
        'model_code': code,
        'name': name,
        'series': series,
        'category': category,
        'subcategory': None,
        'status': 'published',
        'active': True,
        'featured': False,
        'is_elite_series': False,
        'sort_order': 500,
        'tagline': f'{code} {series}' if series else code,
        'short_description': None,
        'description': None,
        'uk_description': uk,
        'engineering_story': None,
        'flow_rate_gpm': gpm,
        'flow_rate_lpm': lpm,
        'pressure_psi': rnd(psi) if psi else None,
        'pressure_bar': bar,
        'power_source': power,
        'heating_fuel': heating,
        'voltage': voltage,
        'phase': None,
        'amp_requirement': None,
        'motor_hp': None,
        'motor_kw': None,
        'engine_details': None,
        'burner_btu': None,
        'fuel_tank_capacity_gal': None,
        'fuel_consumption_gph': None,
        'max_temp_c': None,
        'portable': portability.lower().startswith('portab') if portability else None,
        'mobility': portability or None,
        'dimensions_mm': None,
        'dimensions_inches': None,
        'weight_kg': None,
        'weight_lbs': None,
        'pump_type': None,
        'coil_type': None,
        'coil_length_ft': None,
        'warranty_years': None,
        'coil_warranty_years': None,
        'certifications': [],
        'duty_application': None,
        'applications': [],
        'industries': [],
        'features': [],
        'options': [],
        'extra_specs': extra,
        'pdf_spec_url': rec['pdfs'][0] if rec['pdfs'] else None,
        'pdf_manual_url': None,
        'pdf_brochure_url': rec['pdfs'][0] if rec['pdfs'] else None,
        'primary_image_url': rec['images'][0] if rec['images'] else None,
        'gallery_images': [],
        'video_url': None,
        'canonical_url': f'https://alkota.co.uk/machines/{category}/alkota-{code.lower()}',
        'meta_title': (f'Alkota {code} | {bar} Bar {category.replace("-", " ").upper()} Specification | Alkota UK'
                       if bar else f'Alkota {code} | {category.replace("-", " ").upper()} | Alkota UK'),
        'meta_description': (f'Alkota {code}: {lpm} L/min at {bar} bar. Industrial cleaning engineering '
                             f'built in South Dakota for UK operators.' if bar and lpm else None),
        'no_index': False,
        'source_url': rec['url'],
        'source_last_checked': '2026-12-11',
        'upstream_data': {
            'raw_attributes': rec['attributes'],
            'source': 'alkota.com WooCommerce product attributes table',
            'needs_editorial_pass': True,
            'note': ('Specs limited to the attributes table, the only authoritative block on the '
                     'US page. Phase, amperage, weight, dimensions, BTU and pump data are in the '
                     'linked series brochure and still need extracting.'),
        },
    }


def main():
    scraped, out = sys.argv[1], sys.argv[2]
    records = json.load(open(scraped))

    seen_urls = set()
    built = {}
    for rec in records:
        if rec['url'] in seen_urls or rec['url'].rstrip('/').split('/')[-1] in ALREADY_PRESENT:
            continue
        seen_urls.add(rec['url'])
        record = build(rec)
        if record['model_code'] in built:
            raise SystemExit(f"duplicate model code {record['model_code']} "
                             f"from {rec['url']} and {built[record['model_code']]['source_url']}")
        built[record['model_code']] = record

    result = sorted(built.values(), key=lambda r: (r['category'], r['model_code']))
    json.dump(result, open(out, 'w'), indent=2)
    print(f'{len(result)} records written to {out}')


if __name__ == '__main__':
    main()
