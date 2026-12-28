# ProRepair Studio

Professional mobile-device boardview, schematic, component intelligence, and visual repair workspace.

## Initial scope
- Dockable repair-workspace layout with dark/light themes.
- Device and board revision catalog foundation.
- Global Component Finder with separate exact, marking, pin-compatible, and functional-equivalent match classes.
- Visual Repair Intelligence for board images, component locations, evidence-backed fault hypotheses, and guided test paths.
- Repair records, measurements, source references, and verification status.
- Persian, English, and Arabic localization foundations.

## Important data policy
This starter contains interface scaffolding and clearly labeled sample/demo data only. It does not ship copyrighted schematics, boardviews, or unverified compatibility claims. Repair probabilities must be calculated from sourced, validated evidence; never fabricate percentages. A matching marking or package alone does not establish safe component interchangeability.

## Development
Requirements: Node.js LTS.

```powershell
npm.cmd install
npm.cmd run dev:desktop
```

Build Windows package:

```powershell
npm.cmd run build
npm.cmd run dist:win
```

## Technology
Electron, React, TypeScript, Vite, and electron-builder. Local database and document ingestion are planned as subsequent implementation milestones.
