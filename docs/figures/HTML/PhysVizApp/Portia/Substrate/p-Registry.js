// p-this.js
console.log("Loading Registry");


import { Assert, AssertNotNull, AssertNotImplemented } from "./p-assertions.js";
import { JsonFile } from "./p-FileJson.js";
import { PropertySet } from "./p-propertySet.js";
import { JSModule } from "./p-JSModule.js";
import { Index } from "./p-Index.js";
import { BaseAspect } from "./p-BaseAspect.js";


export class Registry extends BaseAspect {
    static singleton = null;

    constructor() {
        super("Registry", null);
 //       this.debugPS ??=[]; // for debugging, keep track of all the property sets that have been resolved, so we can see what has been loaded.
    }
    
    static getMe() {
        if (! this.singleton) {
            let reg = new Registry();
            reg.initialise();
            Registry.singleton = reg;
        }
        return Registry.singleton;
    }

    initialise() {

        if (this.initialised) {
            return;
        }
        this.vocabItems = new Index();
        this.vocab = this.loadJsonFile("./Metadata/metadata.Registry.vocab.json");
        this.initialised = true;
    }



      _resolveSemanticType(typeName){
        let item = this.vocab.tree[typeName];
        AssertNotNull(item, `this._resolveSemanticName - No item found for key: ${typeName}
            in file "./Metadata/metadata.Registry.vocab.json"`);
        const result = new PropertySet(item); 
        result.tree.semantic.name = typeName;
        result.tree.typeName = typeName;
        return result;
    }

      _resolveMetadata(roleName, typeName){
        let item = this._resolveSemanticType(roleName, typeName);
        this.loadJsonFile(item.tree.file);
        return item;
    }

      _expandFileReferences(ps, sectionName){
        if (ps.tree[sectionName].dehydrated === true ){
            this.resolveFile(ps, ps.tree[sectionName].language, ps.tree[sectionName].file);
            ps.tree[sectionName].dehydrated = false;
            ps.rebuildFlat();
        }
    }

     _resolveCapabilityComposition (ps,substitutions) {
        if (ps.tree.composition && ps.tree.composition.capabilities) {
            for (const [roleName,  capability] of Object.entries(ps.tree.composition.capabilities)) {
                

                console.log(`resolving ${roleName} capability ${capability.capabilityName}`);

                let ps2 = this.ResolveMetadata(roleName, capability.capabilityName, {roleName})

                console.log(
    Object.keys(ps.flat).filter(
        key => key.startsWith("implementation.aspects.")
    )
);
                ps.merge(ps2);
                console.log(
    Object.keys(ps.flat).filter(
        key => key.startsWith("implementation.aspects.")
    )
);
            }
        }
    }   _resolveRoleComposition (ps,substitutions) {
        if (ps.tree.composition && ps.tree.composition.roles) {
            for (const [roleName,  capability] of Object.entries(ps.tree.composition.roles)) {
                

                console.log(`resolving ${roleName} capability ${capability.reverseRoleName}`);

                let ps2 = this.ResolveMetadata(roleName, capability.reverseRoleName,substitutions )
                ps.merge(ps2);
            }
        }
    }

    _rehydrateSection(ps, sectionName, substitutions = {}) {
        let section = ps.tree[sectionName];
        if (section) {
//            console.log('=====> section ',sectionName,section);
            if (section.dehydrated === true) {
                ps=this.resolveDehydratedFile(ps,section.file, substitutions);
                ps.tree[sectionName].dehydrated = false;
                ps.rebuildFlat();
            }
        }
    }
       
     _rehydrateAll(ps, substitutions = {}) {
        this._rehydrateSection (ps, "semantic", substitutions);
        this._rehydrateSection (ps, "composition", substitutions);
        this._rehydrateSection (ps, "implementation", substitutions);

        //ps.rebuildFlat();     
        return ps;       
    }

     ResolveMetadata (roleName, typeName, substitutions = {}) {   
        let ps = this._resolveSemanticType( typeName);
        // debugging aid - keep track of all the property sets that have been resolved, so we can see what has been loaded.
//        ps.debugId = this.debugPS.length;
//        this.debugPS.push(structuredClone(ps));
        //
//       console.log(`after this._resolveSemanticType ps=`, ps);
        this._rehydrateAll(ps, substitutions);
//        console.log(`after this.rehydrateAll ps=`, ps);
        this._resolveCapabilityComposition(ps, substitutions);
//        this._resolveRoleComposition(ps, substitutions);
//        console.log(`after this._resolveCapabilityComposition ps=`, ps);
        return ps;
    }   

     async loadFromJavaScript(itemKey, fileName, className) {
        const file = new JSModule(fileName, className);
        const myText = await file.load();
        const obj = file.createObject();   // need to pass in obj?Instructions to here, or apply them later.
        this.vocabItems.addIndexEntry(itemKey, obj);
        return obj
    }

     loadJsonFile(fileName, substitutions = {}) {   
        const file = new JsonFile(fileName);
        let myText = file.readText();
        myText = file.applyTemplateSubstitutions(myText, substitutions);
        const obj = JSON.parse(myText);
        const ps = new PropertySet(obj);
        //this.vocabItems.addIndexEntry(itemKey, ps);
        return ps;
    }

    resolveDehydratedFile(ps,fileName, substitutions = {}) {
        AssertNotNull(fileName, `this.resolveDehydratedFile: fileName is null for item '${ps.tree.key}'`);
        let ps2= new PropertySet();        
        ps2=this.loadJsonFile(fileName, substitutions);
        ps.merge(ps2);
        return ps;  
    }      
}

console.log("Finished loading Registry");