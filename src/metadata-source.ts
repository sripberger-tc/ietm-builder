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

	static fromSpec(spec: MetadataSourceSpec): MetadataSource {
		if (typeof spec === "string") return new MetadataSource(spec);
		return new MetadataSource(spec.file, spec.isFrontMatter);
	}

	async read(): Promise<RawMetadata | undefined> {
		if (this.isFrontMatter) return RawMetadata.fromFrontMatter(this.file);
		return RawMetadata.fromFile(this.file);
	}
}
