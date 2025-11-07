import {Tree} from "./tree.js";


export class WorkPackageTree extends Tree {
	name: string;

	constructor(dir: string, name: string) {
		super("workPackage", dir);
		this.name = name;
	}
}
