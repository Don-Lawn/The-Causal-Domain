// p-BiGraph.js
console.log("Loading BiGraph");
import { Arc } from "./p-SmartPtr.js";
import { Collection } from "./p-Collection.js";
import { Vertex } from "./p-Vertex.js";
import { Relation } from "./p-Relation.deprecated.js";
import { BaseAspect } from "./p-BaseAspect.js";
import { Index } from "./p-Index.js";
import { SmartFactory } from "./p-SmartFactory.js";
import { Registry } from "./p-Registry.js";
import { CheckMetadataFor } from "./p-metadataChecking.js";

// a Bipartate Graph,  base on multi-way Relations linking Vertices.

export class BiGraph extends BaseAspect {   
    constructor () {
        super("BiGraph");   // collectionsadded via metadata
    }

    addVertex(vertex) {
        this.as("Vertexes").addMember(vertex);
    }

    linkToVertex(relation, vertex, role) {
        let arc = new Arc(relation, role, vertex);
        relation.as("Relations").outgoingArcs.addMember(arc);
        vertex.as("Vertex").incomingArcs.addMember(arc);
    }

    addRelation(relation) {
        this.as("Relations").addMember(relation);
    }   

    removeVertex(vertex) {
        this.as("Vertexes").removeMember(vertex); 
        for (let arc of vertex.as("Vertex").incomingArcs) {
            arc.relation.as("Relation").outgoingArcs.removeMember(arc);
        }
        vertex.as("Vertex").incomingArcs.clear(); 
    }

    removeRelation(relation) {
        this.as("Relations").removeMember(relation);
        for (let arc of relation.as("Relations").outgoingArcs) {
            arc.vertex.as("Vertex").incomingArcs.removeMember(arc);
        }   
        relation.as("Relations").outgoingArcs.clear();
    }   
}

//CheckMetadataFor ( "BiGraph");
let gr = await SmartFactory.getThing("x", "BiGraph");

CheckMetadataFor ( "Aggregate");
let ed = await SmartFactory.getThing("Edward", "Aggregate");
await ed.addNewAspect("vertex","Vertex");
let don = await SmartFactory.getThing("Donald", "Aggregate");
await don.addNewAspect("vertex", "Vertex");

gr.as("vertexes").addMember(ed);
gr.as("vertexes").addMember(don);
let fam = await SmartFactory.getThing("Family", "Aggregate");
fam.addNewAspect("relation", "Relation");
gr.addRelation(fam);
gr.linkToVertex (fam, ed, "parent");
gr.linkToVertex (fam, don, "child");  
gr.linkToVertex (fam, ed, "father");
gr.linkToVertex (fam, ed, "son");



console.log("Finished loading BiGraph");