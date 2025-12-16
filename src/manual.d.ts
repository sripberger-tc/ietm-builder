import {ManualMetadata} from "./metadata-validators/manual.ts";


export interface Manual {
	srcDir: string;
	outputDir: string;
	getMetadata(): Promise<ManualMetadata>;
}
