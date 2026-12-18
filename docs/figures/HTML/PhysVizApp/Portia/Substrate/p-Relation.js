// p-Relation.js
console.log("Loading Relation");
import { Collection } from "./p-Collection.js";
import { BaseAspect } from "./p-BaseAspect.js";
import { Arc } from "./p-SmartPtr.js";
    


export class Relation extends BaseAspect{
    constructor (cls) {
        super("Relation", null);
        this.cls = cls;
        this.outgoingArcs = new Collection();
    }
    addArc (arc) {
        let source = this;
        let target = arc.target;
        this.outgoingArcs.addMember(arc);
        target.incomingArcs.addMember(arc);
    }
    removeArc (arc) {
        let source = this;
        let target = arc.target;
        this.outgoingArcs.removeMember(arc);
        target.incomingArcs.removeMember(arc);
    }  
    addNewArc (cls, target) {
        let source = this;
        let arc = new Arc(source, cls, target);
        this.addArc(arc);
    } 
    initialise (instructionsPs, initialisationPs) {
        this.roleConstraints = initialisationPs?.roleConstraints;
    }


}


