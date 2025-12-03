import {WorkPackageJson} from "./json-schemas/work-package.ts";


export interface WorkPackage {
	name: string;
	metadata: WorkPackageJson;
}
