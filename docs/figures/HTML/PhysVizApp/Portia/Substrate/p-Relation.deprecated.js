//p-Relation.js

console.log("Loading Relation");
import { Arc } from "./p-SmartPtr.js";
import { Vertex } from "./p-Vertex.js";


// a compound relation is kind-of an anti-vertex.   
// dependencies run form anti-vertexes to vertexes.
export class Relation extends Vertex{      
    constructor (cls) {
        super (cls)

        // make the Relation object, which is THIS
        // nothing to do


    }

    // host it where the tail of the arc attaches.
    // target is where the head of the arc attaches.
    // the arc must also be added to the ingoing/outgoing of the relation, and its element
    LinkWithArcs(cls, target) {
        let relation = this;                    //   just making it clear.


        // add the arc from relation to target.
        let toArc = new Arc(relation, cls, target);
        // add the reverse arc from target to relation.
        let fromArc = new Arc(target, cls, relation.host);

        Relation.LinkRelationWithArcs(this, target, toArc, fromArc);
        Relation.LinkVerticesWithArcs(this, target, toArc, fromArc);

    }

    static LinkVerticesDirectly (source, target, forwardRole, reverseRole) {
        // add the arc from relation to target.
        let toArc = new Arc(source, forwardRole, target);
        // add the reverse arc from target to relation.
        let fromArc = new Arc(target, reverseRole, source);

        Relation.LinkVerticesWithArcs (source, target, toArc, fromArc);
    }

    static LinkRelationWithArcs (relation, target, arcForward, arcReverse) {
        relation.as("Relation").outgoingArcs.addMember(arcForward); // add the arc to the relation's outgoing arcs
        target.as("Vertex").incomingArcs.addMember(arcForward); // add the arc to the target's incoming arcs
        relation.as("Relation").incomingArcs.addMember(arcReverse); // add the arc to the relation's incoming arcs
        target.as("Relation").outgoingArcs.addMember(arcReverse); // add the arc to the target's outgoing arcs
    }
    
    static LinkVerticesWithArcs (source, target, arcForward, arcReverse) {
        source.as("Relation").outgoingArcs.addMember(arcForward); // add the arc to the source's outgoing arcs
        target.as("Vertex").incomingArcs.addMember(arcForward); // add the arc to the target's incoming arcs
        source.as("Vertex").incomingArcs.addMember(arcReverse); // add the arc to the source's incoming arcs
        target.as("asRelation").outgoingArcs.addMember(arcReverse); // add the arc to the target's outgoing arcs
    }

}   


export class RelCls extends Relation{
    constructor(domain, range, 
        forwardName, reversename, 
        metadata) {
        super(metadata);     // Call the parent constructor
        this.domain = domain;           // 
        this.range = range;
        this.forwardName = forwardName;
        this.reversename = reversename;
        this.metadata = metadata;

    }
}

export class ArcCls extends Relation{
    constructor(range, 
        forwardName, reversename, 
        metadata) {
        super(metadata);     // Call the parent constructor
        this.range = range;
        this.forwardName = forwardName;
        this.reversename = reversename;
        this.metadata = metadata;

    }
}

