import sinon from "sinon";

import {SchemaManager} from "../../schema-manager.js";


afterEach(() => {
	sinon.restore();
	SchemaManager.reset();
});
