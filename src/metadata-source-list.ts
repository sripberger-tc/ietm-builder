import {MetadataSource, MetadataSourceSpec} from "./metadata-source.js";
import {RawMetadata} from "./raw-metadata.js";


export class MetadataSourceList {
	sources: MetadataSource[];

	constructor(sources: MetadataSource[] = []) {
		this.sources = sources;
	}

	static create(dir: string, specs: MetadataSourceSpec[]): MetadataSourceList {
		return new MetadataSourceList(specs.map((s) => MetadataSource.create(dir, s)));
	}

	async readFirst(): Promise<RawMetadata | undefined> {
		for (const source of this.sources) {
			const raw = await source.read(); // eslint-disable-line no-await-in-loop
			if (raw) return raw;
		}
		return undefined;
	}
}
