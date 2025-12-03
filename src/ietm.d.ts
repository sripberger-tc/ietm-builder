import {TemplateDelegate} from "handlebars";

import {IetmJson} from "./json-schemas/ietm.ts";


export interface Ietm {
	srcDir: string;
	manualsDir: string;
	outputDir: string;
	metadata: IetmJson;

	pageTemplate: TemplateDelegate;
	figureTemplate: TemplateDelegate;
}
