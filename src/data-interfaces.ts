export interface IetmData {
	title: string;
	productCode: string;
	version: number;
	revision: string;
	date: string;
	manualGroups: ManualGroup[];
}

export interface ManualGroup {
	title: string;
	hideContentsTitle?: boolean;
	manualNames: string[]
}

export interface ManualData {
	label: string;
	title: string;
	update: boolean;
	workPackageNames: string[];
}

export interface WorkPackageData {
	label: string;
	title: string;
	paragraphs: WorkPackageItem[] | undefined;
	tables: WorkPackageItem[] | undefined;
	figures: Figure[] | undefined;
}

export interface WorkPackageItem {
	id: string;
	label: string;
	title: string;
}

export interface Figure extends WorkPackageItem {
	sheets: string[];
}
