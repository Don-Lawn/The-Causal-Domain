// p-Relation.js
console.log("Loading Relation");
import { Collection } from "./p-Collection.js";
import { BaseAspect } from "./p-BaseAspect.js";


export class Relation extends BaseAspect{
    constructor (cls) {
        super("Relation", null);
        this.cls = cls;
        this.outgoingArcs = new Collection();
    }

}