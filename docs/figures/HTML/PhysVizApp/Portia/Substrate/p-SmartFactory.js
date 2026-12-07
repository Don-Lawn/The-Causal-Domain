// ps-SmartFactory.js
console.log("Loading SmartFactory");
import { JsonFile } from "./p-FileJson.js";
import { Aggregate } from "./p-Aggregate.js";
import { Registry } from "./p-Registry.js";
import { AssertNotNull } from "./p-assertions.js";
import { PropertySet } from "./p-propertySet.js";
import { normalize } from "path";
import { Assert } from "assert";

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


    resolveComposition(ps) {
        if (ps.tree.metaLevel !== "composition") {
            return ps;
        }
        AssertNotNull(ps, "SmartFactory.resolveComposition - ps is null");
        let resolvedPropset = new PropertySet();
        for (const capabilityName of ps.tree.capabilities) {
            console.log(capabilityName);
            // load the more concrete version of the capability, and merge it into the resolvedPropSet
            let capabilityInstructions = Registry.loadVocabItemContents(capabilityName);
            let resolvedCapabilityInstructions = this.resolveComposition(capabilityInstructions);
            resolvedPropset.merge(resolvedCapabilityInstructions);
        }
        return resolvedPropset;
    }

    prepareInstructions(type, objInstructions) {
        let itemPS = Registry.loadVocabItem(type);
        AssertNotNull(itemPS, `SmartFactory.prepareInstructions: Could not load item '${type}' from registry`);
        let tempPS = itemPS

        let itemTypePS = Registry.loadJsonFile(type, itemPS.tree.file);
        AssertNotNull(itemTypePS, `SmartFactory.prepareInstructions: Could not load item type '${type}' from file '${itemPS.tree.file}'`);
        tempPS.merge(itemTypePS);

        // merge all of them
        let resolvedPS = this.resolveComposition(tempPS);
        tempPS.merge(resolvedPS);
        tempPS.merge(objInstructions);
        AssertNotNull(tempPS, `SmartFactory.prepareInstructions: Could not load item type '${type}' from file '${itemPS.tree.file}'`);
        return tempPS;
    }


    async build( type, objInstructions = null) {
        let instructions = this.prepareInstructions(type, objInstructions);

        let result;
        switch (instructions.tree.granularity) {
            case "aspect":
                //load the aspect definition file
                let aspectInstr = Registry.loadJsonFile(type, instructions.tree.file);
                //  need something here.
                await this.processInstructions(null, instructions); 
                break;
            case "aggregate":
                result = new Aggregate();
                await this.processInstructions(result, instructions);
                break;
            default:
                throw new Error(`SmartFactory.build: Unknown granularity '${instructions.tree.granularity}' for item '${type}'`);
        }
        return result;
    }

    MakeMinimalIdentityAspect( name, type, qualifiedType = null ) { 
        return new PropertySet ( { aspects: { Identity: { name: name, type: type, qualifiedType : qualifiedType } } });
    }
 
    MakeGodThing( name, qualifiedType, objInstructions = null )
    {   
        let type="God";
        // make a minimal identity aspect to hold name and type.
        let combinedLateInstructions =  this.MakeMinimalIdentityAspect (name, type, "Thing.God");
        if (objInstructions)
            combinedLateInstructions.merge(objInstructions);

        return this.build(type, combinedLateInstructions);
    }
}
console.log("Finished loading SmartFactory");