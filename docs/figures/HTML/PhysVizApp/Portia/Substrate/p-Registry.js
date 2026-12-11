// p-Registry.js
console.log("Loading Registry");


import { Assert, AssertNotNull } from "./p-assertions.js";
import { JsonFile } from "./p-FileJson.js";
import { PropertySet } from "./p-propertySet.js";
import { JSModule } from "./p-JSModule.js";
import { Index } from "./p-Index.js";

export class Registry {
    constructor() {
        this.initialise()
    }   

    static async initialise() {

        if (Registry.initialised) {
            return;
        }
        Registry.vocabItems = new Index();
        Registry.vocabRaw = await Registry.loadJsonFile("vocab","./Metadata/metadata.registry.vocab.json");
        Registry.vocab = new PropertySet(Registry.vocabRaw);
        Registry.initialised = true;
    }


    static  _resolveSemanticName(name){
        let item = Registry.vocab.tree[name];
        AssertNotNull(item, `Registry._resolveSemanticName - No item found for key: ${name}
            in file "./Metadata/metadata.registry.vocab.json"`);
        const result = new PropertySet(item); 
        result.tree.semantic.name = name;
        result.tree.name = name;
        return result;
    }

    static  _resolveMetadata(name){
        let item = Registry._resolveSemanticName(name);
        Registry.loadJsonFile(name, item.tree.language, item.tree.file);
        return item;
    }

    static  _expandFileReferences(ps, sectionName){
        if (ps.tree[sectionName].dehydrated === true ){
            Registry.resolveFile(ps, ps.tree[sectionName].language, ps.tree[sectionName].file);
            ps.tree[sectionName].dehydrated = false;
        }
    }

    static _resolveCapabilityComposition (ps) {
        if (ps.tree.composition && ps.tree.composition.capabilities) {
            for (const capabilityName of ps.tree.composition.capabilities) {
                console.log( ` resolving capability ${capabilityName}`);
                let ps2 = Registry.ResolveMetadata(capabilityName);
                ps.merge(ps2);
            }
        }
    }

        static _rehydrateSection(ps, sectionName) {
        if (ps.tree[sectionName].dehydrated === true) {
            Registry.resolveFile(ps, ps.tree[sectionName].language, ps.tree[sectionName].file);
            ps.tree[sectionName].dehydrated = false;
        }
    }
       
    static _rehydrateAll(ps) {
        Registry._rehydrateSection (ps, "semantic");
        Registry._rehydrateSection (ps, "composition");
        Registry._rehydrateSection (ps, "implementation");
   
        ps.rebuildFlat();     
        return ps;       
    }

    static ResolveMetadata (name) {   
        let ps = Registry._resolveSemanticName(name);
        console.log(`after this._resolveSemanticName ps=`, ps);
        Registry._rehydrateAll(ps);
        console.log(`after this.rehydrateAll ps=`, ps);
        Registry._resolveCapabilityComposition(ps);
        console.log(`after this._resolveCapabilityComposition ps=`, ps);
        return ps;
    }

    static async loadFromJavaScript(itemKey, fileName, className) {
        const file = new JSModule(fileName, className);
        const myText = await file.load();
        const obj = file.createObject();   // need to pass in obj?Instructions to here, or apply them later.
        Registry.vocabItems.addIndexEntry(itemKey, obj);
        return obj
    }

    static loadJsonFile(itemKey, fileName) {   
        const file = new JsonFile(fileName);
        const myText = file.readText();
        const obj = JSON.parse(myText);
        const ps = new PropertySet(obj);
        Registry.vocabItems.addIndexEntry(itemKey, ps);
        return ps;
    }

    static async resolveFile(ps,language, fileName) {
        AssertNotNull(language, `Registry.resolveFile: language is null for item '${ps.tree.key}'`);
        AssertNotNull(fileName, `Registry.resolveFile: fileName is null for item '${ps.tree.key}'`); 
        let ps2= new PropertySet();        
        if (language === "json") {    // json is parsed as more metadata, and merged into the existing ps
            ps2=Registry.loadJsonFile(ps.tree.key, fileName);
            ps.rebuildFlat();
            ps2.rebuildFlat();
            ps.merge(ps2);
            return ps;
        } else if (language === "JavaScript") {  // javascript is loaded and an object made from it.
            AssertNotNull(fileName, `Registry.resolveFile: fileName is null for item '${ps.tree.key}'`);
            const file = new JSModule(fileName);
            const myText = await file.load();
            const obj = file.MakeObject(myText);
            return obj;
        }   
    }


            
}

console.log("Finished loading Registry");