// ps-Aggregate.js
console.log("Loading Aggregate");
import { Collection }  from "./p-Collection.js";
import { SmartPtr } from "./p-SmartPtr.js";
import { Index } from "./p-Index.js";
import { JSModule } from "./p-JSModule.js"; 
import { Registry } from "./p-Registry.js";
import { Assert, AssertNotNull } from "./p-assertions.js";
import { ListNav, BaseIterator } from "./p-BaseIterator.js";
import { SmartFactory } from "./p-SmartFactory.js";

export class Aggregate   // not really the whole aggregate - just the part that acts as the facade and holds the other parts

{
    constructor(buildInstructions)
    {
        // add the parts Collection immediately, so that addPart can use it to keep metadata specufied parts in.
        this.indexAspectToParts = new Index();
        
        this.buildInstructions = buildInstructions;

 //       this.incomingArcs = new Collection();
 //       this.outgoingArcs = new Collection();

        this.usageCount=0;

    }

    addAspect(role, part) {
        AssertNotNull(part, "Aggregate.addAspect", "part cannot be null");
        this.indexAspectToParts.addIndexEntry(role, part);
        part.setHost(this);
        part.role = role;
    }


    async addNewAspect(role, cls, objInstructions) {
        const ps = Registry.getMe().ResolveMetadata(role, cls);
        const file = ps.tree.implementation.aspects[cls].file;
        const language = ps.tree.implementation.aspects[cls].language;
        const sf = SmartFactory.getMe();
        const obj = await sf.createObjectFromSource(cls, file, language, objInstructions);
        this.addAspect(role, obj);
    }

    removeAspect(role, metadata) {
        // Implementation for adding a part to the aggregate
    }

    as(role) {   
        let aspect = this.indexAspectToParts.findObjectByKey(role);
        AssertNotNull(aspect, `Aggregate.as: Aspect not found for role '${role}'`);
        return aspect;  
    }

    getAspectIterator () {
        return this.indexAspectToParts.getIterator();
    }
}
