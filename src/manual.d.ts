import {ManualMetadata} from "./schemas/manual-metadata.ts";


export interface Manual {
	srcDir: string;
	outputDir: string;
	getMetadata(): Promise<ManualMetadata>;
}
