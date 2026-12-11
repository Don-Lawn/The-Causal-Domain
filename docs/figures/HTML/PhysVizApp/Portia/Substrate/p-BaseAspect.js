// p-BaseAspect.js
console.log("Loading BaseAspect");
import { SmartPtr } from "./p-SmartPtr.js";

export class BaseAspect {
    constructor(cls, metadata) {
        this.AspectCls = cls;
        this.metadata = metadata;
    }

    setHost(host) {
        if (this.hostPtr)
            this.hostPtr.setTarget(host);
        else
            this.hostPtr = new SmartPtr(this, "host", host);
    }

    as (aspectName) {
        return this.hostPtr.as(aspectName);
    }
}
console.log("Finished Loading BaseAspect");