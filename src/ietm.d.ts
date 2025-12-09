import {TemplateDelegate} from "handlebars";

import {IetmMetadata} from "./schemas/ietm-metadata.ts";


export interface Ietm {
	srcDir: string;
	manualsDir: string;
	outputDir: string;
	getMetadata(): Promise<IetmMetadata>;
	getPageTemplate(): Promise<TemplateDelegate>;
	getFigureTemplate(): Promise<TemplateDelegate>;
}
