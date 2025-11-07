import {use as chaiUse} from "chai";
import chaiAsPromised from "chai-as-promised";
import deepEqualInAnyOrder from "deep-equal-in-any-order";
import sinonChai from "sinon-chai";


chaiUse(chaiAsPromised);
chaiUse(deepEqualInAnyOrder);
chaiUse(sinonChai);

// Place any additional setup for all tests here.
