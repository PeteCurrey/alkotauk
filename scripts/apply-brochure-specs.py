#!/usr/bin/env python3
"""
Apply the Alkota series brochure specifications to the catalogue records that
were imported from alkota.com product pages.

Why this exists: an alkota.com product page publishes only flow, pressure,
series, voltage, power source, heating fuel and portability. Phase, amperage,
motor power, BTU, weight, dimensions, pump, coil and fuel data are published
only in the series brochure PDF that each page links. The brochures are
tabular, and extracting their text scrambles the column alignment, which would
put one model's amperage against another, so each chart was read visually and
transcribed into scripts/data/brochures/*.json with its source recorded.

Rules:
  * A model is only updated from the chart row that carries its own model code.
    Three models whose brochure has no matching row (7405HNL, 537SK, 5305EAD)
    are left alone and the reason is recorded in the brochure file.
  * Where the brochure and the product page disagree on flow or pressure, the
    page value is kept, because that is what the live listing states, and the
    disagreement is recorded on the record for a human to settle.
  * Metric pairs are computed with exact factors, matching the rest of the
    catalogue.

Usage: python3 scripts/apply-brochure-specs.py [--write]
"""
import glob
import json
import os
import re
import sys

CATALOGUE = 'scripts/data/alkota-canonical-catalogue.json'
BROCHURE_DIR = 'scripts/data/brochures'

LB_KG = 0.45359237
IN_MM = 25.4
HP_KW = 0.745699872
GAL_L = 3.785411784


def f_to_c(f):
    return round((f - 32) * 5 / 9)


def inches(token):
    """'38 1/2' -> 38.5, '29 1/4' -> 29.25, '46' -> 46.0"""
    token = token.strip().replace('"', '').replace('”', '').replace('“', '')
    mixed = re.match(r'^(\d+)\s+(\d+)/(\d+)$', token)
    if mixed:
        return int(mixed.group(1)) + int(mixed.group(2)) / int(mixed.group(3))
    frac = re.match(r'^(\d+)/(\d+)$', token)
    if frac:
        return int(frac.group(1)) / int(frac.group(2))
    try:
        return float(token)
    except ValueError:
        return None


def dimensions_to_mm(text):
    """'56" L x 27" W x 55" H' -> '1422 x 686 x 1397 mm', keeping the L/W/H order."""
    parts = re.findall(r'([\d\s/.]+)\s*(?:"|”|“)?\s*([LWH])?', text)
    numbers = []
    for raw, _label in parts:
        value = inches(raw)
        if value:
            numbers.append(value)
    if len(numbers) != 3:
        return None
    return ' x '.join(str(round(n * IN_MM)) for n in numbers) + ' mm'


def load_brochures():
    specs = {}
    for path in sorted(glob.glob(os.path.join(BROCHURE_DIR, '*.json'))):
        data = json.load(open(path))
        source = data.get('_source', os.path.basename(path))
        for code, row in data.items():
            if code.startswith('_'):
                continue
            row = dict(row)
            row['_brochure'] = source
            specs[code] = row
    return specs


def apply(product, row):
    changes = []
    extra = {s['label']: s for s in (product.get('extra_specs') or [])}

    def put(field, value):
        if value is not None and product.get(field) in (None, '', []):
            product[field] = value
            changes.append(field)

    def add_spec(label, value):
        if value is not None and label not in extra:
            spec = {'label': label, 'value': str(value)}
            product.setdefault('extra_specs', []).append(spec)
            extra[label] = spec
            changes.append(f'spec:{label}')

    # Flow and pressure: the page wins, disagreements are recorded.
    conflicts = []
    if row.get('gpm') is not None and product.get('flow_rate_gpm') is not None:
        if abs(row['gpm'] - product['flow_rate_gpm']) > 0.01:
            conflicts.append(f"brochure {row['gpm']} GPM vs page {product['flow_rate_gpm']} GPM")
    if row.get('psi') is not None and product.get('pressure_psi') is not None:
        if abs(row['psi'] - product['pressure_psi']) > 0.5:
            conflicts.append(f"brochure {row['psi']} PSI vs page {product['pressure_psi']} PSI")

    put('phase', row.get('phase'))
    put('amp_requirement', row.get('amps'))
    put('burner_btu', row.get('btu'))
    put('engine_details', row.get('engine'))
    put('pump_type', row.get('pump'))
    put('coil_type', row.get('coil'))
    put('coil_length_ft', row.get('coil_length_ft'))
    put('fuel_tank_capacity_gal', row.get('fuel_tank_gal'))

    if row.get('hp') is not None:
        put('motor_hp', row['hp'])
        put('motor_kw', round(row['hp'] * HP_KW, 1))
    if row.get('voltage') and not product.get('voltage'):
        put('voltage', row['voltage'])

    weight = row.get('weight_lbs') or row.get('shipping_weight_lbs')
    if weight is not None:
        put('weight_lbs', weight)
        put('weight_kg', round(weight * LB_KG))

    if row.get('dimensions_in'):
        put('dimensions_inches', row['dimensions_in'])
        put('dimensions_mm', dimensions_to_mm(row['dimensions_in']))

    if row.get('max_temp_f') is not None:
        put('max_temp_c', f_to_c(row['max_temp_f']))

    # Everything else the chart publishes, as spec rows. convertSpecText()
    # renders the metric equivalent of these at display time.
    add_spec('Gas Consumption', row.get('gas_consumption'))
    add_spec('Hose', row.get('hose'))
    add_spec('Hose Length', f"{row['hose_length_ft']} ft" if row.get('hose_length_ft') else None)
    add_spec('Exhaust Stack', f"{row['stack_in']} in" if row.get('stack_in') else None)
    add_spec('Heat Rise', f"{row['heat_rise_f']}°F" if row.get('heat_rise_f') else None)
    add_spec('Amps at 230V 3 Phase', row.get('amps_230_3ph'))
    add_spec('Amps at 460V 3 Phase', row.get('amps_460_3ph'))
    add_spec('Burner Voltage', row.get('burner_voltage'))
    add_spec('Coil Size', f"{row['coil_size_in']} in" if row.get('coil_size_in') else None)
    add_spec('Drive', row.get('drive'))
    add_spec('Wand', row.get('wand'))
    add_spec('Fuel Tank', row.get('fuel_tank'))
    add_spec('Float Tank', row.get('float_tank'))
    add_spec('Chemical Metering', row.get('chemical'))
    add_spec('Part Number', row.get('part_number'))
    add_spec('Certification', row.get('certification'))

    upstream = product.setdefault('upstream_data', {})
    upstream['brochure_source'] = row['_brochure']
    upstream.pop('needs_editorial_pass', None)
    upstream['needs_editorial_pass'] = True
    if row.get('_note'):
        upstream['brochure_note'] = row['_note']
    if conflicts:
        upstream['spec_conflicts'] = conflicts
    return changes, conflicts


def main():
    write = '--write' in sys.argv
    catalogue = json.load(open(CATALOGUE))
    brochures = load_brochures()

    updated = 0
    total_changes = 0
    all_conflicts = []
    unmatched = []
    for product in catalogue:
        row = brochures.get(product['model_code'])
        if not row:
            continue
        changes, conflicts = apply(product, row)
        if changes:
            updated += 1
            total_changes += len(changes)
        for c in conflicts:
            all_conflicts.append((product['model_code'], c))

    for code in brochures:
        if not any(p['model_code'] == code for p in catalogue):
            unmatched.append(code)

    print(f'{updated} machines updated, {total_changes} fields filled')
    if all_conflicts:
        print(f'\n{len(all_conflicts)} page/brochure disagreements, page value kept:')
        for code, c in all_conflicts:
            print(f'   {code:10} {c}')
    if unmatched:
        print(f'\n{len(unmatched)} brochure rows with no catalogue record: {", ".join(sorted(unmatched))}')

    if write:
        json.dump(catalogue, open(CATALOGUE, 'w'), indent=2)
        print(f'\nwritten to {CATALOGUE}')
    else:
        print('\n(dry run, pass --write to apply)')


if __name__ == '__main__':
    main()
