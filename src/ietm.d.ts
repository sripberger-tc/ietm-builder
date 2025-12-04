import {TemplateDelegate} from "handlebars";

import {IetmJson} from "./json-schemas/ietm.ts";


export interface Ietm {
	srcDir: string;
	manualsDir: string;
	outputDir: string;
	getMetadata(): Promise<IetmJson>;
	getPageTemplate(): Promise<TemplateDelegate>;
	getFigureTemplate(): Promise<TemplateDelegate>;
}
