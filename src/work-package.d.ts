import {WorkPackageJson} from "./json-schemas/work-package.ts";


export interface WorkPackage {
	name: string;
	getMetadata(): Promise<WorkPackageJson>;
}
