#!/usr/bin/env node
// Entry point for `npx tasting-md`. A thin wrapper: the engine lives inside the
// skill folder, so a skill installed on its own carries the same CLI.
import { main } from '../skills/tasting-md/scripts/tasting-md.mjs';

main();
