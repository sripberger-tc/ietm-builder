import {resolve as resolvePath} from "node:path";

import {MetadataSource} from "./metadata-source.js";
import {RawMetadata} from "./raw-metadata.js";


export class MetadataFile {
	file: string;
	isFrontMatter: boolean;

	constructor(file: string, isFrontMatter = false) {
		this.file = file;
		this.isFrontMatter = isFrontMatter;
	}

	static create(dir: string, source: MetadataSource): MetadataFile {
		const {file, isFrontMatter} = typeof source === "string" ? {file: source} : source;
		return new MetadataFile(resolvePath(dir, file), isFrontMatter);
	}

	async read(): Promise<RawMetadata | undefined> {
		if (this.isFrontMatter) return RawMetadata.fromFrontMatter(this.file);
		return RawMetadata.fromFile(this.file);
	}
}
