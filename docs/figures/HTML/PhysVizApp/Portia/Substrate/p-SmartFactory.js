// ps-SmartFactory.js
console.log("Loading SmartFactory");
import { JsonFile } from "./p-FileJson.js";
import { Aggregate } from "./p-Aggregate.js";
import { Registry } from "./p-Registry.js";
import { AssertNotNull } from "./p-assertions.js";
import { PropertySet } from "./p-propertySet.js";
import { normalize } from "path";

export class SmartFactory {
     constructor() {
         Registry.initialise();
    }

    async processInstructions(aggr, instructionsPs) {
        if (! instructionsPs)
            return;
        if (!instructionsPs.tree.aspects)
            return;

        for (const [aspect, {cls, type, name, part}] of Object.entries(instructionsPs.tree.aspects)) {
            if (part)
                if (aggr) 
                    aggr.addAspect (aspect, part);
            else if (cls) {
                let aspectInstr = instructionsPs.tree.aspects[aspect];
                await aggr.addNewAspect(aspect, cls, aspectInstr);
            }
            else if (instructionsPs.tree.aspects && instructionsPs.tree.aspects[aspect])
                aggr.addAspect(aspect, instructionsPs.tree.aspects[aspect]);
        }
    }


    resolveCapabilities(ps) {
        AssertNotNull(ps, "SmartFactory.resolveCapabilities - ps is null");
        if (ps.tree.kind === "capability"){
            // load the more concrete version of the capability, and merge it into the resolvedPropSet
            let capabilityInstructions = Registry.loadVocabItemContents(ps.tree.aspects.Identity.type);
            let resolvedPropset = this.resolveCapabilities(capabilityInstructions);
            return resolvedPropset;
        }
    }


    async build( regItemKey, objInstructions = null) {
        this.objInstructions = objInstructions;
        let itemPS = Registry.loadVocabItem(regItemKey);
        let itemTypePS = Registry.loadJsonFile(regItemKey, itemPS.tree.file);

        // merge all of them
        let resolvedPS = this.resolveCapabilities(itemTypePS);
        itemTypePS.merge(resolvedPS);
        itemTypePS.merge(objInstructions);

        let result;
        switch (itemPS.tree.granularity) {
            case "aspect":
                //load the aspect definition file
                let aspectInstr = Registry.loadJsonFile(regItemKey, itemPS.tree.file);
                //  need something here.
                await this.processInstructions(null, this.itemTypePS);
                break;
            case "aggregate":
                result = new Aggregate();
                await this.processInstructions(result, this.itemTypePS);
                break;
            default:
                throw new Error(`SmartFactory.build: Unknown granularity '${this.itemTypePS.tree.granularity}' for item '${regItemKey}'`);
        }
        return result;
    }

 
    MakeGodThing( name, type, objinstructions = null )
    {   
        let metadata =  Registry.loadVocabItem("God");
    //    metadata.tree.aspects.Identity.name = name;  
    //    metadata.tree.aspects.Identity.type = type;
    //    metadata.rebuildFlat();
        metadata.merge(objinstructions);

        return this.build(metadata);
    }
}
console.log("Finished loading SmartFactory");