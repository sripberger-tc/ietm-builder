import {ManualJson} from "./json-schemas/manual.js";


export interface Manual {
	srcDir: string;
	outputDir: string;
	getMetadata(): Promise<ManualJson>;
}
