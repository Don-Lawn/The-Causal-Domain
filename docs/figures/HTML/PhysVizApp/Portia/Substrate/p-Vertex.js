// p-vertex.js
console.log("Loading Vertex");
import { Collection } from "./p-Collection.js";
import { BaseAspect } from "./p-BaseAspect.js";
    


export class Vertex extends BaseAspect{
    constructor (cls) {
        super("Vertex", null);
        this.cls = cls;
        this.incomingArcs = new Collection();
    }
}


