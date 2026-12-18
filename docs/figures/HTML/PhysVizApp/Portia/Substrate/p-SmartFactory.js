// ps-SmartFactory.js
console.log("Loading SmartFactory");

import { JsonFile } from "./p-FileJson.js";
import { JSModule } from "./p-JSModule.js";
import { Aggregate } from "./p-Aggregate.js";
import { Registry } from "./p-Registry.js";
import { AssertNotNull } from "./p-assertions.js";
import { PropertySet } from "./p-propertySet.js";
import { normalize } from "path";
import { Assert } from "assert";
import { Index } from "./p-Index.js";
import { AssertNotImplemented } from "./p-assertions.js";

export class SmartFactory {
    static singleton = null;  
       
    constructor() {        
        this.singletons = new Index();   
        this.reg = null
    }

    static getMe( ) {
        if (! this.singleton) {
            let sf = new SmartFactory();
            sf.initialise();
            SmartFactory.singleton = sf;
        }
        return SmartFactory.singleton;
    }

    initialise () {
        if (! this.reg) 
            this.reg = Registry.getMe();
    }

    static getRegistry() {
        let sf = SmartFactory.getMe();
        sf.reg = Registry.getMe();
        return sf.reg;
    }
    
    _registerSingleton (name, obj) {
            this.singletons.addIndexEntry(name, obj);
    }  
    getSingleton (name) {
        if (this.singletons) {
            return this.singletons.getIndexEntry(name);
        }
    }

    async processInstructions(aggr, instructionsPs) {
        if (! instructionsPs)
            return;
        if (!instructionsPs.tree.implementation.aspects)
            return;

        //first we should process all composition to aspects.

        for (const [aspect, {cls, type, name, part}] of Object.entries(instructionsPs.tree.implementation.aspects)) {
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
            let capabilityInstructions = Registry.expandVocabItem(capabilityName);
            let resolvedCapabilityInstructions = this.resolveComposition(capabilityInstructions);
            resolvedPropset.merge(resolvedCapabilityInstructions);
        }
        return resolvedPropset;
    }

    prepareInstructions(type, objInstructions) {
        let itemPS = Registry.lookupVocabItem(type);
        AssertNotNull(itemPS, `SmartFactory.prepareInstructions: Could not load item '${type}' from registry`);
        let tempPS = itemPS

        let itemTypePS = Registry.loadJsonFile(itemPS.tree.file);
        AssertNotNull(itemTypePS, `SmartFactory.prepareInstructions: Could not load item type '${type}' from file '${itemPS.tree.file}'`);
        tempPS.merge(itemTypePS);

        // merge all of them
        let resolvedPS = this.resolveComposition(tempPS);
        tempPS.merge(resolvedPS);
        tempPS.merge(objInstructions);
        AssertNotNull(tempPS, `SmartFactory.prepareInstructions: Could not load item type '${type}' from file '${itemPS.tree.file}'`);
        return tempPS;
    }

    // create from a cls/file/language
    async createObjectFromSource(cls, file, language, objInstructions) {   
        switch (language) {
            case "JavaScript":
                AssertNotNull(file, `SmartFactory._createObjectFromSource: file is null for cls '${cls}'`);
                const fileObj = new JSModule(file, cls);
                const myCode = await fileObj.load();
                const obj = fileObj.createObject(myCode);
                return obj;
            default:
                AssertNotImplemented(`SmartFactory._createObjectFromSource: Unknown language '${language}' for cls '${cls}'`);
        }
        // other languages here
 
        
    }
    static async getThing( roleName, type, objInstructions = null) {
//        let instructions = this.prepareInstructions(type, objInstructions);

        let sf = SmartFactory.getMe();        // this will force creation of smartFactory singleton.
        sf.reg =  Registry.getMe();

        let ps = sf.reg.ResolveMetadata(roleName, type, {"roleName"  : roleName });

        let result ;

        // make the base object first, so that we can add aspects to it.
        let baseObject = ps.tree.implementation.baseObject;
        if (!baseObject){
            baseObject = sf.reg.ResolveMetadata(roleName, "DefaultBaseObject");
            baseObject = baseObject.tree.implementation.baseObject;
        }
        result = await sf.createObjectFromSource(
            baseObject.cls, 
            baseObject.file, 
            baseObject.language, 
            objInstructions);

        // process each aspect in the implementation, and add it to the base object.
        // but we must do identity FIRST, so that its there for the smartptr generation to aggregate/host
        for (const [roleName, {cls, file, language}] of Object.entries(ps.tree.implementation?.aspects)) {
            let aspectObj = await sf.createObjectFromSource(cls, file, language, objInstructions);
            result.addAspect(roleName, aspectObj);
            
            if (typeof aspectObj.initialise === "function") {
                await aspectObj.initialise(objInstructions, ps.tree.implementation?.aspects[roleName].initialisation);
            }
        }

        if (type ==="Registry" )
            sf.reg = result;   // override the temporary registry with the real one.

        if (ps.tree.implementation.instantiation === "singleton") 
            sf._registerSingleton(type, result);

        return result;
    }

    addAspectToThing(thing, aspectRoleName,  aspectCls, objInstructions = null) {
        let sf = SmartFactory.getMe();
        let aspect = sf.getThing(aspectCls, objInstructions);
        thing.addAspect(aspectRoleName, aspect);
    }

    MakeMinimalIdentityAspect( name, type, qualifiedType = null ) { 
        return new PropertySet ( { aspects: { Identity: { name: name, type: type, qualifiedType : qualifiedType } } });
    }
 
    MakeGodThing( roleName, qualifiedType, objInstructions = null )
    {   
        let type="God";
        // make a minimal identity aspect to hold name and type.
        let combinedLateInstructions =  this.MakeMinimalIdentityAspect (roleName, type, "Thing.God");
        if (objInstructions)
            combinedLateInstructions.merge(objInstructions);

        return this.getThing(roleName, type, combinedLateInstructions);
    }
}
console.log("Finished loading SmartFactory");