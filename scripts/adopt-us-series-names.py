#!/usr/bin/env python3
"""
Rename UK catalogue series to the Alkota trade names used on alkota.com, so the
UK series names and URLs match what buyers search for, and so the 68 machines
imported from the US site group with the models already here.

A rename is applied only on evidence: for each UK series, every member model is
looked up on its own US product page, and the US "Series" attribute is taken as
the trade name when at least 75% of the members agree, or when at least two
members agree and no other name is proposed. Everything else is left alone,
including the series that have no counterpart on the US site (jetters, dry steam
generators, UK trailer configurations and the parts washer groupings).

Usage: python3 scripts/adopt-us-series-names.py <us-scraped.json> [--write]
"""
import json
import re
import sys
from collections import Counter, defaultdict

CATALOGUE = 'scripts/data/alkota-canonical-catalogue.json'
GAP = 'scripts/data/alkota-us-gap-machines.json'


def norm(code):
    return re.sub(r'[^A-Z0-9]', '', (code or '').upper())


def slugify(name):
    """Mirrors slugifySeries() in src/lib/catalogue/series.ts."""
    s = name.lower().replace('&', 'and')
    s = re.sub(r'[^a-z0-9]+', '-', s)
    return s.strip('-')


def us_code_to_series(us_records):
    mapping = {}
    for rec in us_records:
        series = rec['attributes'].get('Series')
        if not series:
            continue
        for word in rec['title'].split('|')[0].upper().split():
            word = word.strip('.,()/')
            if re.fullmatch(r'[A-Z0-9][A-Z0-9-]{2,11}', word) and re.search(r'\d', word):
                mapping.setdefault(norm(word), series)
    return mapping


def main():
    us_path = sys.argv[1]
    write = '--write' in sys.argv

    catalogue = json.load(open(CATALOGUE))
    code2series = us_code_to_series(json.load(open(us_path)))

    votes = defaultdict(Counter)
    size = Counter()
    for product in catalogue:
        size[product['series']] += 1
        trade = code2series.get(norm(product['model_code']))
        if trade:
            votes[product['series']][trade] += 1

    renames = {}
    for series, counter in votes.items():
        trade, count = counter.most_common(1)[0]
        if trade == series:
            continue
        agrees = count / size[series] >= 0.75
        uncontested = len(counter) == 1 and count >= 2
        if agrees or uncontested:
            renames[series] = trade

    redirects = []
    for old, new in sorted(renames.items()):
        if slugify(old) != slugify(new):
            redirects.append({'from': slugify(old), 'to': slugify(new)})

    print(f'{len(renames)} series renamed, {len(redirects)} series URLs changed\n')
    for old, new in sorted(renames.items()):
        print(f'  {old[:52]:54} -> {new}   ({size[old]} models)')
    print('\nseries left as they are:')
    for series in sorted(size):
        if series not in renames:
            top = votes[series].most_common(1)[0] if votes.get(series) else None
            why = f'only {top[1]}/{size[series]} members suggest "{top[0]}"' if top else 'no US counterpart'
            print(f'  {series[:52]:54} {why}')

    if not write:
        print('\n(dry run, pass --write to apply)')
        return

    changed = 0
    for product in catalogue:
        new = renames.get(product['series'])
        if new:
            product['series'] = new
            changed += 1
    json.dump(catalogue, open(CATALOGUE, 'w'), indent=2)
    json.dump(redirects, open('scripts/data/series-redirects.json', 'w'), indent=2)
    print(f'\n{changed} machines updated in {CATALOGUE}')
    print(f'{len(redirects)} redirects written to scripts/data/series-redirects.json')


if __name__ == '__main__':
    main()
