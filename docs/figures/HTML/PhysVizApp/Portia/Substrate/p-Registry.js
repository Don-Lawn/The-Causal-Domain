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
        this.debugPS ??=[]; // for debugging, keep track of all the property sets that have been resolved, so we can see what has been loaded.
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
        this.vocabRaw = this.loadJsonFile("vocab","./Metadata/metadata.Registry.vocab.json");
        this.vocab = new PropertySet(this.vocabRaw);
        this.initialised = true;
    }



      _resolveSemanticName(name){
        let item = this.vocab.tree[name];
        AssertNotNull(item, `this._resolveSemanticName - No item found for key: ${name}
            in file "./Metadata/metadata.Registry.vocab.json"`);
        const result = new PropertySet(item); 
        result.tree.semantic.name = name;
        result.tree.name = name;
        return result;
    }

      _resolveMetadata(name){
        let item = this._resolveSemanticName(name);
        this.loadJsonFile(name, item.tree.language, item.tree.file);
        return item;
    }

      _expandFileReferences(ps, sectionName){
        if (ps.tree[sectionName].dehydrated === true ){
            this.resolveFile(ps, ps.tree[sectionName].language, ps.tree[sectionName].file);
            ps.tree[sectionName].dehydrated = false;
            ps.rebuildFlat();
        }
    }

     _resolveCapabilityComposition (ps) {
        if (ps.tree.composition && ps.tree.composition.capabilities) {
            for (const capabilityName of ps.tree.composition.capabilities) {
                console.log( ` resolving capability ${capabilityName}`);
                let ps2 = this.ResolveMetadata(capabilityName);
                ps.merge(ps2);
            }
        }
    }

    _rehydrateSection(ps, sectionName) {
        let section = ps.tree[sectionName];
        if (section) {
            console.log('=====> section ',sectionName,section);
            if (section.dehydrated === true) {
                ps=this.resolveFile(ps, section.language, section.file);
                ps.tree[sectionName].dehydrated = false;
                ps.rebuildFlat();
            }
        }
    }
       
     _rehydrateAll(ps) {
        this._rehydrateSection (ps, "semantic");
        this._rehydrateSection (ps, "composition");
        this._rehydrateSection (ps, "implementation");
   
        //ps.rebuildFlat();     
        return ps;       
    }

     ResolveMetadata (name) {   
        let ps = this._resolveSemanticName(name);
        // debugging aid - keep track of all the property sets that have been resolved, so we can see what has been loaded.
        ps.debugId = this.debugPS.length;
        this.debugPS.push(structuredClone(ps));
        //
        console.log(`after this._resolveSemanticName ps=`, ps);
        this._rehydrateAll(ps);
        console.log(`after this.rehydrateAll ps=`, ps);
        this._resolveCapabilityComposition(ps);
        console.log(`after this._resolveCapabilityComposition ps=`, ps);
        return ps;
    }

     async loadFromJavaScript(itemKey, fileName, className) {
        const file = new JSModule(fileName, className);
        const myText = await file.load();
        const obj = file.createObject();   // need to pass in obj?Instructions to here, or apply them later.
        this.vocabItems.addIndexEntry(itemKey, obj);
        return obj
    }

     loadJsonFile(itemKey, fileName) {   
        const file = new JsonFile(fileName);
        const myText = file.readText();
        const obj = JSON.parse(myText);
        const ps = new PropertySet(obj);
        this.vocabItems.addIndexEntry(itemKey, ps);
        return ps;
    }

    resolveFile(ps,language, fileName) {
        AssertNotNull(language, `this.resolveFile: language is null for item '${ps.tree.key}'`);
        AssertNotNull(fileName, `this.resolveFile: fileName is null for item '${ps.tree.key}'`); 
        let ps2= new PropertySet();        
        if (language === "json") {    // json is parsed as more metadata, and merged into the existing ps
            ps2=this.loadJsonFile(ps.tree.key, fileName);
            //ps.rebuildFlat();
            //ps2.rebuildFlat();
            ps.merge(ps2);
            return ps;
        } else if (language === "JavaScript") {  // javascript is loaded and an object made from it.
            AssertNotImplemented(fileName, `this.resolveFile: language "JavaScript" is not supported for item '${fileName}'`);
        }   
    }           
}

console.log("Finished loading Registry");