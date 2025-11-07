export type TreeType = "ietm" | "manual" | "workPackage";

export class Tree {
	type: TreeType;
	dir: string;
	children?: Tree[];

	constructor(type: TreeType, dir: string) {
		this.type = type;
		this.dir = dir;
	}
}
