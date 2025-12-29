export interface MetadataSourceObj {
	file: string,
	isFrontMatter?: boolean;
}

export type MetadataSource = string | MetadataSourceObj;
