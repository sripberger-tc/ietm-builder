import {resolve as resolvePath} from "node:path";

import {RawMetadata} from "./raw-metadata.js";


export interface MetadataSourceObj {
	file: string,
	isFrontMatter?: boolean;
}

export type MetadataSourceSpec = string | MetadataSourceObj;

export class MetadataSource {
	file: string;
	isFrontMatter: boolean;

	constructor(file: string, isFrontMatter = false) {
		this.file = file;
		this.isFrontMatter = isFrontMatter;
	}

	static create(dir: string, spec: MetadataSourceSpec): MetadataSource {
		const {file, isFrontMatter} = typeof spec === "string" ? {file: spec} : spec;
		return new MetadataSource(resolvePath(dir, file), isFrontMatter);
	}

	async read(): Promise<RawMetadata | undefined> {
		if (this.isFrontMatter) return RawMetadata.fromFrontMatter(this.file);
		return RawMetadata.fromFile(this.file);
	}
}
