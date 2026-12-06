"""Export source rows without merging configurations or filling missing specs.
Usage: python scripts/export_workbooks.py ORIGINAL.xlsx NEW.xlsx
Requires openpyxl (export time only). The website has no runtime dependencies.
"""
import hashlib
import json
import sys
from collections import defaultdict
from pathlib import Path
import openpyxl

EXPECTED = ['brand', 'model', 'year', 'trim', 'engine', 'horsepower', 'transmission', 'drivetrain', 'oil_change_interval_miles', 'service_interval_miles']
IDENTITY_FIELDS = ('brand', 'model', 'year', 'trim', 'engine', 'transmission', 'drivetrain')

def mark_horsepower_conflicts(vehicles):
    """Classify every source row; retain conflicting values without choosing one."""
    groups = defaultdict(list)
    for vehicle in vehicles:
        vehicle['status'] = 'UNVERIFIED'
        groups[tuple(vehicle['raw'][field] for field in IDENTITY_FIELDS)].append(vehicle)
    for group in groups.values():
        horsepower_values = {vehicle['hp'] for vehicle in group if vehicle['hp'] not in (None, '')}
        if len(horsepower_values) > 1:
            for vehicle in group:
                vehicle['status'] = 'DISPUTED'

def export(paths, destination):
    vehicles, sources = [], []
    for index, path in enumerate(paths):
        path = Path(path)
        digest = hashlib.sha256(path.read_bytes()).hexdigest()
        book = openpyxl.load_workbook(path, read_only=True, data_only=True)
        sheet = book.active
        rows = iter(sheet.values)
        if list(next(rows)) != EXPECTED:
            raise ValueError(f'Unexpected columns: {path.name}')
        count = 0
        for row_number, values in enumerate(rows, 2):
            if not any(v is not None for v in values):
                continue
            raw = dict(zip(EXPECTED, values))
            engine = raw['engine'] or ''
            vehicles.append(dict(
                id=f'workbook-{index+1}-row-{row_number}',
                make=raw['brand'], model=raw['model'], year=int(raw['year']),
                engine=engine, hp=raw['horsepower'],
                trims=[raw['trim']] if raw['trim'] else [],
                trans=[raw['transmission']] if raw['transmission'] else [],
                drive=[raw['drivetrain']] if raw['drivetrain'] else [],
                status='UNVERIFIED',
                oil_interval=raw['oil_change_interval_miles'],
                service_interval=raw['service_interval_miles'],
                source=index, source_row=row_number, raw=raw))
            count += 1
        sources.append(dict(filename=['480 project sample pool.xlsx', 'New Cars Senior Design.xlsx'][index], sheet=sheet.title, sha256=digest, rows=count))
    mark_horsepower_conflicts(vehicles)
    meta = dict(mode='workbook snapshot', sources=sources, rows=len(vehicles), brands=len({v['make'] for v in vehicles}), models=len({(v['make'],v['model']) for v in vehicles}))
    destination.write_text('// Generated from uploaded workbooks. Do not edit rows by hand.\nconst SOURCE_META = '+json.dumps(meta, ensure_ascii=False)+';\nconst VEHICLES = '+json.dumps(vehicles, ensure_ascii=False, separators=(',', ':'))+';\n')
    print(json.dumps(meta, indent=2))

if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    export(sys.argv[1:], Path(__file__).resolve().parents[1] / 'data.js')
