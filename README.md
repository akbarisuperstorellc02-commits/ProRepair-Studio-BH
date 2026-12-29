# ProRepair Studio

A local-first Windows desktop workspace for mobile-device repair documentation, component cataloging, and visual board annotation.

## Implemented foundation

- Electron + React + TypeScript desktop application.
- Dark/light appearance and Persian-first workspace UI with language selector scaffolding.
- Local repair cases with status tracking and input validation.
- Local resource library with file import, open, and delete operations.
- Component catalog with part number, marking, manufacturer, device model, board location/side, match classification, source reference, and user verification flag.
- Component search over records entered into the local catalog. The global search field forwards its query to this catalog.
- Board image import (PNG/JPG/JPEG/WEBP/BMP; 25 MB limit), point annotations, links to catalog records, editable markers, multiple measurement entries per marker, and reorderable numbered test route.
- CSV report export for cases, component records, board markers, and measurement history.
- Windows x64 NSIS installer workflow in GitHub Actions.

## Data integrity and repair safety

- The catalog is local to the user's computer; no worldwide device/component dataset is bundled.
- A source reference is required when adding a component record.
- "Verified" means the technician marked the record as verified. It is not an independent certification by this application.
- Similar marking, package, or appearance does not establish safe interchangeability. Confirm pinout, package, electrical limits, protocol, thermal requirements, and circuit role from reliable documentation before substitution.
- Board measurements are manually entered. The application does not read a multimeter or probe a live board.
- The board preview and sample component labels on the dashboard are illustrative only, not device-specific repair data.
- Fault probabilities are not fabricated. The interface leaves them unscored until evidence and a validated model are available.
- Do not import copyrighted schematics or boardviews unless you have the rights or a compatible license.

## Local data location

Workspace data is stored in Electron's `userData/workspace` directory. The app uses a JSON workspace manifest and a local library folder. Back up this directory before reinstalling or moving the application.

## Development

Requirements: Node.js 22 and npm.

```powershell
npm.cmd install
npm.cmd run dev:desktop
```

Build Windows installer:

```powershell
npm.cmd run build
npm.cmd run dist:win
```

## Current limitations / next milestones

- No built-in global phone model or component database yet.
- No automatic cross-device component equivalence engine yet.
- No schematic/Boardview renderer or electrical net extraction yet.
- No automatic fault probability engine; evidence-based diagnosis remains a future milestone.
- Language selector is a UI foundation; full translation coverage is not complete.
- Windows CI packaging is not a substitute for installation and hardware testing on Windows 10 and 11.
- Dependency lockfile and dependency audit remain release-hardening work; installer signing requires a code-signing certificate. The interface uses system font fallbacks and does not require a remote font download.

## Technology

Electron, React, TypeScript, Vite, and electron-builder. The project is currently marked `UNLICENSED`; review and define a distribution license before publishing source or binaries.


## Component catalog interchange

The local component catalog supports JSON backup/restore and UTF-8 CSV export. The versioned JSON envelope uses `format: ProRepairStudio.ComponentCatalog` and `formatVersion: 1`; its schema is published at `docs/component-catalog-v1.schema.json`. Legacy JSON arrays remain accepted for backward compatibility. Unsupported envelope identifiers or versions are rejected before import.

Imported component records are always stored as unverified. The `verified` field in an export is audit information only and is not trusted on import. A visual marking match does not establish electrical compatibility. Confirm package, pinout, voltage limits, function and circuit role against an authoritative datasheet or schematic before substituting a component.

## Board test route

Board markers can be ordered manually. The dashed directional line and arrowhead show the sequence selected by the technician; they are not an automatically inferred electrical net or a diagnostic recommendation. Measurements and conditions should be recorded from actual bench observations.

## Device catalog interchange and provenance

The local device catalog supports a versioned JSON envelope:
`format: ProRepairStudio.DeviceCatalog`, `formatVersion: 1`, `exportedAt`, and a `devices` array. The JSON Schema is published at `docs/device-catalog-v1.schema.json`. A legacy top-level array is also accepted by the desktop import UI for convenience.

Each record requires a brand, model, and a traceable source reference. Optional fields describe model code, regional variant, board revision, chipset, and technician notes. Imported records are always reset to unverified. The user verification flag means only that a technician reviewed the entry; it is not manufacturer certification and does not prove component interchangeability.

### Data source and licensing rules

- Record the original source URL or a human-readable reference for every imported device entry.
- Prefer manufacturer datasheets, service documentation distributed with permission, and sources whose terms explicitly allow the intended use.
- Before importing third-party datasets, check copyright, database rights, license compatibility, redistribution conditions, and attribution requirements.
- Do not scrape access-controlled services or bundle copyrighted schematics, boardviews, or service manuals without permission.
- Preserve source attribution and license metadata when a dataset license requires it. A source URL alone does not grant redistribution rights.
- Do not treat community reports, matching model names, or similar board markings as proof of electrical compatibility.
- Keep imported data unverified until a technician checks the model, variant, board revision, and source.

The application currently provides the local record-management and interchange framework; it does not ship with a global device dataset or independently certify source accuracy.


Device catalog CSV interchange

The device catalog also supports UTF-8 CSV import and export. CSV headers are fixed and case-sensitive: `Brand, Model, Model code, Variant, Board revision, Chipset, Notes, Source reference`. Values containing commas, quotes, or line breaks are quoted using standard CSV escaping. Imported rows are always unverified; the user-verification column is intentionally not accepted as proof during import. JSON exports use the versioned `ProRepairStudio.DeviceCatalog` envelope.


## Device-to-board cross-link

The board annotation view can prefill a board profile from a user-reviewed device catalog record. The technician can then link a board marker to component records whose device label matches the selected board model. This is a convenience filter over local records, not a validated hardware compatibility assertion. Board revision and variant remain technician-reviewed metadata; a prefilled profile must be checked against the physical PCB and its source documentation.

## Component finder filters and cross-reference evidence

The component finder can narrow the local catalog by manufacturer, exact device label, technician verification flag, and the record's declared match type. Search text also includes the source reference. Cross-reference candidates are grouped by literal normalized part-number match, literal normalized marking match, or matching recorded component role. These are catalog search signals only: the app does not infer pin compatibility, electrical equivalence, package identity, or probability from a text match. A user verification flag records technician review and is not independent validation. Results remain limited to records stored in the local catalog; no global dataset or online lookup is implied.


## Board variant and revision metadata for components

Component records now include optional `variant` and `boardRevision` fields. Existing workspace records and legacy CSV files remain readable; missing values are normalized to empty strings. New CSV exports include both columns. Search includes these fields, and the finder can filter by exact recorded variant and board revision. Cross-reference cards display the recorded values for side-by-side inspection. Missing or different values are not interpreted as compatible; all metadata is user-entered and does not establish electrical compatibility.


## Component import validation and duplicate identity

Component import now validates optional `variant` and `boardRevision` values against the same length limits used by component editing. Duplicate detection uses one normalized identity key across existing workspace records and imported records: device, variant, board revision, part number, board location, and board side. Legacy records without variant or revision are treated as empty values, preserving backward compatibility. The JSON Schema documents both fields as optional so older catalog exports remain valid.


## Component catalog quality audit

The component finder includes a read-only audit over the complete local catalog, independent of active search filters. It reports missing required fields, unverified records, exact duplicate identities, and likely same-part/model records whose recorded board location or side differs. Missing optional variant and board revision values are informational warnings only. The report can be exported as JSON. No record is automatically modified or deleted; technicians must review each finding against its source documentation. The audit does not establish electrical compatibility.


## Local library safety limits

Resource imports are limited to 100 files per batch, 250 MB per file, and 1 GB total per batch. Library file operations resolve stored names inside the application's workspace library and reject path traversal values from a modified or damaged workspace manifest. Board images retain the stricter 25 MB limit. These safeguards reduce accidental oversized imports and prevent a tampered manifest from directing open/delete operations outside the library; they are not a substitute for operating-system account security or backups.


## Responsive and offline interface notes

The main workspace adapts its navigation, dashboard grids, and data tables to narrow windows and mobile-sized viewports. The base interface no longer downloads web fonts at runtime; it uses locally available system font fallbacks. The component and device catalogs remain local user-managed datasets, not a preloaded worldwide database.


## Online smartphone model catalogue

The device database view can query the public TechAPI smartphone search catalogue when an internet connection is available. The upstream project documents 97,881 smartphone variant records (43,325 base products) in its 2026-12-11 data release. Search results can be added individually to the local workspace; imported entries are always marked unverified and retain a source reference and attribution note.

Data attribution: TechAPI (https://github.com/GetTechAPI/TechAPI), licensed CC BY-SA 4.0. See the upstream repository and its data license for the current terms. The app does not bundle the upstream dataset in its installer; the online catalogue is fetched at runtime and cached only in the current view. A network connection is required for this catalogue.

Important scope boundary: smartphone names and general specifications do not provide boardviews, schematics, component reference designators, PCB locations, pinouts, or cross-model electrical compatibility. Those repair records must come from separately licensed or manufacturer-authorized repair documentation and remain independently sourced and technician-reviewed.

## Board and schematic resource library

The desktop library stores user-selected repair resources locally and records resource type, exact device model, variant, board revision, source reference, license/provenance notes, and a user verification flag. PDF schematics and other documents open with the operating system's associated viewer; board photos can be used in the visual marker workspace. Files are not bundled with the application and are not scraped from paid databases.

Importing a boardview file catalogs the file but does not imply that every proprietary format can be rendered or electrically interpreted. A user-verified flag is an operator assertion, not independent validation. Do not use demo board artwork as real device data.
