import {TemplateDelegate} from "handlebars";

import {IetmJson} from "./json-schemas/ietm.ts";
import {TemplateManager} from "./template-manager.js";


export interface Ietm {
	manualsDir: string;
	outputDir: string;
	templateManager: TemplateManager;
	getMetadata(): Promise<IetmJson>;
	getPageTemplate(): Promise<TemplateDelegate>;
	getFigureTemplate(): Promise<TemplateDelegate>;
}
