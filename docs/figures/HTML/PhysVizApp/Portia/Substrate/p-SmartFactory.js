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
                aggr.addAspect (aspect, part);
            else if (cls) {
                let aspectInstr = instructionsPs.tree.aspects[aspect];
                await aggr.addNewAspect(aspect, cls, aspectInstr);
            }
            else if (instructionsPs.tree.aspects && instructionsPs.tree.aspects[aspect])
                aggr.addAspect(aspect, instructionsPs.tree.aspects[aspect]);
        }
    }

    async build( regItemKey, objInstructions = null) {
        this.objInstructions = objInstructions;
        this.itemType = Registry.loadVocabItem(regItemKey);
        let regItem =this.itemTypeContents = await Registry.loadVocabItemContents(regItemKey);

        
        while (regItem.tree.kind == "capability")  
            regItem.loadFromFile = await Registry.loadfromFile(regItem.tree.language, regItem.tree.file);    // replace capability with the actual class instructions.


        let typeInstructions = await Registry.loadType(regItem.tree.aspects.Identity.type);
        let result = new Aggregate(this.classInstructions, this.objInstructions);
        this.ps = new PropertySet (this.classInstructions);
        //this.objPs = new PropertySet (this.objInstructions);
        this.ps.merge(objInstructions);

        await this.processInstructions(result, this.ps);

        return result;
    }

 
    MakeGodThing( name, type, objinstructions = null )
    {   
        let metadata =  Registry.loadType("God");
        metadata.tree.aspects.Identity.name = name;  
        metadata.tree.aspects.Identity.type = type;
        metadata.rebuildFlat();
        metadata.merge(objinstructions);

        return this.build(metadata);
    }
}
console.log("Finished loading SmartFactory");