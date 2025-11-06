/* eslint-disable @typescript-eslint/naming-convention */
import {Ajv as originalAjv} from "ajv";


export let Ajv = originalAjv;
export type Ajv = originalAjv;

export const ajvWrapper = {
	get Ajv() {
		return Ajv;
	},
	set Ajv(value) {
		Ajv = value;
	},
};
